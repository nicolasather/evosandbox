import { canonicalPair, multisetKey, PairError, type CanonicalPair } from './pair';
import { validateDraft } from './validate';
import { chooseFamily } from './family';
import { generateItemArt } from './art/generate';
import { buildModel25d } from './model25d';
import { toAiItemPayload } from './payload';
import { familyInfo } from '@/lib/families/classify';
import { isUniqueViolation, aiItemId, type GenStore } from './store';
import type { ItemProvider } from './provider';
import type { StaticIndex } from './staticIndex';
import type { TtlCache } from './cache';
import type { AiItemPayload, Resolution, UnavailableReason } from './types';

/* Order of lookups (decision D8 and the hybrid rules):
   0. both ingredients must exist: a static id (the game's playDb, incl. worked states) or a READY AI item;
      otherwise PairError (HTTP 400) and nothing is looked up or generated (M5)
   1. static recipes (the game's playDb: every size 2..5) -> found
   2. positive cache                          -> found
   3. Supabase ai_gen.recipes                 -> found
   4. generation off                          -> not_found
   5. claim the pair (one job at a time)      -> pending when another job holds it
   6. provider + validation + commit          -> generated
   A store error at steps 2, 3 or 5 is `unavailable`. It is never treated as "not found", so a
   connection failure cannot create a duplicate item. */

export interface ResolverDeps {
  staticIndex: StaticIndex;
  /** every static recipe of every size, as game multiset keys (D11) */
  staticMultisets?: ReadonlySet<string>;
  /** lower-cased names and ids of static items: an AI item may not reuse them */
  reservedNames?: ReadonlySet<string>;
  /** true for an id the static game knows (nodes and worked states). When given, ingredients are checked (M5):
   *  an id that is neither static nor a READY AI item is refused with PairError. Absent: no check (old behaviour). */
  isKnownItem?: (id: string) => boolean;
  store: GenStore;
  cache: TtlCache<{ itemId: string }>;
  /** null means generation is off: unknown pairs answer not_found. */
  provider: ItemProvider | null;
  /** names of the ingredients for providers that need them (Gemini). Returns undefined when unknown. */
  describeItem?: (id: string) => { name: string; itemClass?: string } | undefined;
  providerTimeoutMs: number;
  leaseSeconds: number;
  onError?: (where: string, err: unknown) => void;
}

export interface Resolver {
  resolve(a: string, b: string, action?: string): Promise<Resolution>;
  /** The public payload of a READY AI item, checked by toAiItemPayload. null = not found or invalid.
   *  Throws on a store error (the caller answers `unavailable`). */
  getItem(id: string): Promise<AiItemPayload | null>;
  /** Number of requests currently inside this process (for tests and metrics). */
  readonly inFlight: number;
}

class Unavailable extends Error {
  constructor(readonly reason: UnavailableReason) { super(reason); this.name = 'Unavailable'; }
}

export function createResolver(deps: ResolverDeps): Resolver {
  const inflight = new Map<string, Promise<Resolution>>();
  /** READY AI items already seen by this process (items are never deleted or renamed once ready). */
  const knownAi = new Set<string>();
  const aiNames = new Map<string, { name: string; itemClass?: string }>();
  const describe = (id: string) => deps.describeItem?.(id) ?? aiNames.get(id);

  async function guardStore<T>(where: string, fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      deps.onError?.(where, err);
      throw new Unavailable('store_error');
    }
  }

  async function generate(pair: CanonicalPair): Promise<Resolution> {
    const jobId = await guardStore('claimJob', () => deps.store.claimJob(pair, deps.leaseSeconds));
    if (jobId === null) return { kind: 'pending' };

    // A recipe may have been stored between the first lookup and this claim: check again.
    const late = await guardStore('findRecipe(after claim)', () => deps.store.findRecipe(pair));
    if (late) {
      await guardStore('finishJob', () => deps.store.finishJob(jobId, 'succeeded', null, late)).catch(() => undefined);
      return { kind: 'found', itemId: late, source: 'ai' };
    }

    const fail = async (reason: UnavailableReason): Promise<Resolution> => {
      await deps.store.finishJob(jobId, 'failed', reason, null).catch(err => deps.onError?.('finishJob(failed)', err));
      return { kind: 'unavailable', reason };
    };

    let raw: unknown;
    try {
      raw = await withTimeout(deps.provider!.generate(pair, { describe }), deps.providerTimeoutMs);
    } catch (err) {
      return fail(err instanceof TimeoutError ? 'timeout' : 'provider_error');
    }

    const checked = validateDraft(raw);
    if (!checked.ok) return fail('invalid_output');
    const { name, familyId: hint, colorHex, itemClass } = checked.draft;

    // D11 / result identity: never add an item whose name or id already exists in the static data.
    if (deps.reservedNames?.has(name.trim().toLowerCase())) return fail('name_taken');

    const itemId = aiItemId(pair);
    const familyId = chooseFamily(name, itemId, hint);
    // No identifiable real-world colour: the 2D art follows the family palette, the 2.5D model keeps its material colours.
    const bodyColour = colorHex ?? familyInfo(familyId)?.palette[0]?.hex ?? null;
    if (!bodyColour) return fail('invalid_output');
    const art = generateItemArt({ familyId, colorHex: bodyColour, seed: pair.key });
    if (!art.ok) return fail('invalid_output');
    const model = buildModel25d({ itemId, familyId: art.familyId, tint: colorHex });
    if (!model.ok) return fail('invalid_output');

    let committed;
    try {
      committed = await deps.store.commitGenerated(jobId, pair, itemId, { name, familyId: art.familyId, colorHex: art.colorHex, svg2d: art.svg, model25d: model.model, itemClass, provider: deps.provider!.name === 'gemini' ? 'gemini' : 'mock' });
    } catch (err) {
      if (isUniqueViolation(err, 'ai_items_ready_name_key')) return fail('name_taken');
      deps.onError?.('commitGenerated', err);
      return fail('store_error');
    }

    await deps.store.finishJob(jobId, 'succeeded', null, committed.resultItemId).catch(err => deps.onError?.('finishJob(ok)', err));
    deps.cache.set(pair.key, { itemId: committed.resultItemId });
    if (!committed.created) return { kind: 'found', itemId: committed.resultItemId, source: 'ai' };
    return { kind: 'generated', itemId: committed.resultItemId };
  }

  async function resolveOnce(pair: CanonicalPair): Promise<Resolution> {
    // 1. static (pair index, then every recipe size through the game's multiset key)
    const staticHit = deps.staticIndex.get(pair.key);
    if (staticHit) return { kind: 'found', itemId: staticHit, source: 'static' };
    if (deps.staticMultisets?.has(multisetKey([pair.itemA, pair.itemB]))) {
      // a static recipe of another size covers this exact multiset: never generate over it
      return { kind: 'not_found' };
    }

    // 0. ingredients must exist (static or READY AI). Checked after the static lookup, which never touches the DB.
    if (deps.isKnownItem) {
      for (const id of new Set([pair.itemA, pair.itemB])) {
        if (deps.isKnownItem(id) || knownAi.has(id)) continue;
        if (!id.startsWith('ai-')) throw new PairError('unknown item');
        const row = await guardStore('findReadyItem(ingredient)', () => deps.store.findReadyItem(id));
        if (!row) throw new PairError('unknown item');
        knownAi.add(id);
        aiNames.set(id, { name: row.name, itemClass: row.itemClass });
      }
    }

    // 2. cache
    const cached = deps.cache.get(pair.key);
    if (cached) return { kind: 'found', itemId: cached.itemId, source: 'ai' };

    // 3. Supabase
    const stored = await guardStore('findRecipe', () => deps.store.findRecipe(pair));
    if (stored) {
      deps.cache.set(pair.key, { itemId: stored });
      return { kind: 'found', itemId: stored, source: 'ai' };
    }

    // 4. generation off
    if (!deps.provider) return { kind: 'not_found' };

    // 5-6. generate
    return generate(pair);
  }

  return {
    get inFlight() { return inflight.size; },
    async getItem(id) {
      if (!id.startsWith('ai-')) return null;
      const row = await deps.store.findReadyItem(id);
      const item = row ? toAiItemPayload(row) : null;
      if (item) { knownAi.add(item.id); aiNames.set(item.id, { name: item.name, itemClass: item.itemClass }); }
      else if (row) deps.onError?.('getItem', new Error(`stored item ${id} failed validation`));
      return item;
    },
    async resolve(a, b, action = '') {
      const pair = canonicalPair(a, b, action); // throws PairError on bad input (the promise rejects); callers map it to 400
      // Requests for the same pair inside this process share one lookup. Across processes the job row does it.
      const running = inflight.get(pair.key);
      if (running) return running;  // same process, same pair: callers share one outcome object
      const p = resolveOnce(pair)
        .catch(err => {
          if (err instanceof PairError) throw err;  // bad input: the route answers 400, nothing was generated
          if (err instanceof Unavailable) return { kind: 'unavailable', reason: err.reason } as Resolution;
          deps.onError?.('resolve', err);
          return { kind: 'unavailable', reason: 'store_error' } as Resolution;
        })
        .finally(() => inflight.delete(pair.key));
      inflight.set(pair.key, p);
      return p;
    },
  };
}

class TimeoutError extends Error {
  constructor() { super('provider timeout'); this.name = 'TimeoutError'; }
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new TimeoutError()), ms); });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}
