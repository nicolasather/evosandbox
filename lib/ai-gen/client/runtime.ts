import { innerOf } from '../art/validateSvg';
import { toAiItemPayload, toAiRecipePayload } from '../payload';
import { registerRuntimeArt } from '@/lib/glyphs';
import type { RuntimeAddResult, RuntimeItemInput } from '@/lib/engine';
import type { AiItemPayload, AiRecipePayload } from '../types';

/* M5: the browser side of runtime AI items. No React here.
   - resolvePair(): asks POST /api/ai-gen/combine once per pair at a time (concurrent calls share one request), follows
     `pending` with a few spaced re-asks, and always ends by a deadline: the player never waits indefinitely.
   - register(): checks the payload (same check as the server), adds it to the engine (Engine.addRuntimeItem) and its
     drawing to the glyph table, then mirrors it in localStorage. A failure at any step registers nothing.
   - restore(): before the save is loaded, re-registers every mirrored item so a reload keeps AI discoveries
     (Engine.load() drops ids it does not know). Works with the backend down.
   Every outcome is explicit: found | generated | pending | not_found | unavailable. */

export const AI_MIRROR_KEY = 'evo.aigen.v1';
const MAX_MIRROR_ITEMS = 2000;

export type AiOutcome =
  | { kind: 'found' | 'generated'; item: AiItemPayload }
  | { kind: 'pending' }
  | { kind: 'not_found' }
  | { kind: 'unavailable'; reason: string };

export interface RuntimeEngine { addRuntimeItem(input: RuntimeItemInput): RuntimeAddResult }

export interface AiRuntimeDeps {
  fetchImpl?: typeof fetch;
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  /** total time one resolvePair may take, re-asks included */
  deadlineMs?: number;
  /** waits before each re-ask while the server answers `pending` */
  pendingDelaysMs?: number[];
  sleep?: (ms: number) => Promise<void>;
  endpoint?: string;
}

interface Mirror { v: 1; items: AiItemPayload[]; recipes: AiRecipePayload[] }

export function aiGenEnabled(): boolean {
  return process.env.NEXT_PUBLIC_AI_GEN_ENABLED === 'true';
}

export function createAiRuntime(deps: AiRuntimeDeps = {}) {
  const doFetch = deps.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
  const storage = deps.storage === undefined ? (typeof window !== 'undefined' ? safeStorage() : null) : deps.storage;
  const deadlineMs = deps.deadlineMs ?? 20_000;
  const delays = deps.pendingDelaysMs ?? [1000, 2000, 4000];
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>(r => setTimeout(r, ms)));
  const endpoint = deps.endpoint ?? '/api/ai-gen/combine';
  const inflight = new Map<string, Promise<AiOutcome>>();

  async function askOnce(a: string, b: string, until: number): Promise<AiOutcome> {
    const left = until - Date.now();
    if (left <= 0) return { kind: 'unavailable', reason: 'timeout' };
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = setTimeout(() => ctrl?.abort(), left);
    let body: Record<string, unknown>;
    try {
      const res = await doFetch(endpoint, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ a, b }),
        signal: ctrl?.signal, cache: 'no-store',
      });
      body = await res.json().catch(() => ({}));
    } catch (err) {
      return { kind: 'unavailable', reason: (err as Error)?.name === 'AbortError' ? 'timeout' : 'network' };
    } finally {
      clearTimeout(timer);
    }
    switch (body?.kind) {
      case 'generated':
      case 'found': {
        if (body.kind === 'found' && body.source === 'static') return { kind: 'not_found' }; // the engine already said no recipe
        const item = toAiItemPayload(body.item);
        if (!item || item.id !== body.itemId) return { kind: 'unavailable', reason: 'invalid_output' };
        return { kind: body.kind, item };
      }
      case 'pending': return { kind: 'pending' };
      case 'not_found':
      case 'invalid': return { kind: 'not_found' };
      case 'unavailable': return { kind: 'unavailable', reason: typeof body.reason === 'string' ? body.reason : 'store_error' };
      default: return { kind: 'unavailable', reason: 'bad_response' };
    }
  }

  async function resolveLoop(a: string, b: string): Promise<AiOutcome> {
    const until = Date.now() + deadlineMs;
    let out = await askOnce(a, b, until);
    for (const d of delays) {
      if (out.kind !== 'pending') break;
      if (Date.now() + d >= until) break;
      await sleep(d);
      out = await askOnce(a, b, until);
    }
    return out;
  }

  function readMirror(): Mirror {
    try {
      const raw = storage?.getItem(AI_MIRROR_KEY);
      const d = raw ? JSON.parse(raw) as Partial<Mirror> : null;
      if (d && d.v === 1 && Array.isArray(d.items) && Array.isArray(d.recipes)) return d as Mirror;
    } catch { /* unreadable mirror: start empty, the server still has the data */ }
    return { v: 1, items: [], recipes: [] };
  }

  function writeMirror(item: AiItemPayload, recipe: AiRecipePayload): void {
    if (!storage) return;
    try {
      const m = readMirror();
      if (!m.items.some(i => i.id === item.id)) m.items.push(item);
      if (!m.recipes.some(r => r.a === recipe.a && r.b === recipe.b)) m.recipes.push(recipe);
      if (m.items.length > MAX_MIRROR_ITEMS) m.items = m.items.slice(-MAX_MIRROR_ITEMS);
      storage.setItem(AI_MIRROR_KEY, JSON.stringify(m));
    } catch { /* storage full or blocked: the item stays registered for this session; the server keeps it */ }
  }

  function registerChecked(engine: RuntimeEngine, item: AiItemPayload, recipes: AiRecipePayload[]): RuntimeAddResult {
    const res = engine.addRuntimeItem({
      id: item.id, name: item.name, archetype: item.model25d.archetype, family: item.model25d.family,
      tint: item.model25d.tint, recipes: recipes.map(r => [r.a, r.b]),
    });
    if (res.ok) registerRuntimeArt(item.id, innerOf(item.svg2d));
    return res;
  }

  return {
    /** Concurrent calls for the same pair (either order) share one request and one outcome. */
    resolvePair(a: string, b: string): Promise<AiOutcome> {
      const key = a <= b ? `${a} ${b}` : `${b} ${a}`;
      const running = inflight.get(key);
      if (running) return running;
      const p = resolveLoop(a, b).finally(() => inflight.delete(key));
      inflight.set(key, p);
      return p;
    },

    /** Checks and registers one AI item made by `a + b`. Returns false (and registers nothing) on any problem. */
    register(engine: RuntimeEngine, rawItem: unknown, a: string, b: string): boolean {
      const item = toAiItemPayload(rawItem);
      const recipe = toAiRecipePayload({ a, b, result: item?.id ?? '' });
      if (!item || !recipe) return false;
      const res = registerChecked(engine, item, [recipe]);
      if (!res.ok) return false;
      writeMirror(item, recipe);
      return true;
    },

    /** Re-registers mirrored items (call before Engine.load()). AI + AI items wait for their ingredients. Returns how many. */
    restore(engine: RuntimeEngine): number {
      const m = readMirror();
      const items = m.items.map(toAiItemPayload).filter((x): x is AiItemPayload => x !== null);
      const recipes = m.recipes.map(toAiRecipePayload).filter((x): x is AiRecipePayload => x !== null);
      let pending = items;
      let done = 0;
      for (let pass = 0; pass < 50 && pending.length; pass++) {
        const next: AiItemPayload[] = [];
        for (const item of pending) {
          const res = registerChecked(engine, item, recipes.filter(r => r.result === item.id));
          if (res.ok) done++;
          else if (res.reason === 'no_recipe') next.push(item);   // an AI ingredient is not registered yet
        }
        if (next.length === pending.length) break;
        pending = next;
      }
      return done;
    },

    /** The checked AI items this browser has received (for read-only views such as the Earth page). */
    mirroredItems(): AiItemPayload[] {
      return readMirror().items.map(toAiItemPayload).filter((x): x is AiItemPayload => x !== null);
    },

    get inFlight() { return inflight.size; },
  };
}

function safeStorage(): Storage | null {
  try { return window.localStorage; } catch { return null; }
}

export type AiRuntime = ReturnType<typeof createAiRuntime>;
