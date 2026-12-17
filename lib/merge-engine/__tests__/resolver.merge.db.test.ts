/** @jest-environment node */
import { createResolver, type MergeHook } from '@/lib/ai-gen/resolver';
import { createGenStore } from '@/lib/ai-gen/store';
import { createTtlCache } from '@/lib/ai-gen/cache';
import { buildStaticIndex } from '@/lib/ai-gen/staticIndex';
import { closeAllDbs, freshDb, sqlPortFor } from '@/lib/ai-gen/testing/pglite';
import type { ItemProvider } from '@/lib/ai-gen/provider';
import { runMerge } from '../engine';
import { createCatalogIndex } from '../match';
import { buildProfile } from '../profile';
import { MERGE_ENGINE_VERSION } from '../types';
import { cand, verdict, ScriptedProvider } from '../testing/scripted';

const NAMES: Record<string, string> = { wood: 'Wood', bone: 'Bone', stone: 'Stone', fire: 'Fire', water: 'Water', steam: 'Steam' };
const staticProfile: MergeHook['staticProfile'] = id => NAMES[id] ? buildProfile({ itemId: id, name: NAMES[id], sourceType: 'static' }) : undefined;

class ItemProv implements ItemProvider {
  readonly name = 'test';
  calls = 0;
  lastCtx: unknown;
  async generate(_p: unknown, ctx?: unknown) { this.calls++; this.lastCtx = ctx; return { name: 'Ignored Name', familyId: '03', colorHex: '#AABBCC' }; }
}

/** reasoning provider: `byPair` maps "a+b" (any order) to the candidate name to propose; null = propose nothing */
function reasoning(byPair: Record<string, string | null>, counters = { gen: 0 }) {
  return new ScriptedProvider(req => {
    counters.gen++;
    const key = [req.a.name, req.b.name].sort().join('+');
    const name = byPair[key];
    return req.pass === 1 && name ? [cand({ name, a: req.a.name, b: req.b.name })] : [];
  }, req => req.candidates.map(c => verdict({ ...cand({ name: c.canonicalName, a: req.a.name, b: req.b.name }), id: c.id }, req.a.name, req.b.name)));
}

function build(db: Awaited<ReturnType<typeof freshDb>>, mp: ScriptedProvider, item: ItemProv | null, opts: { failing?: { on: boolean }; catalog?: Parameters<typeof createCatalogIndex>[0]; errors?: unknown[] } = {}) {
  const store = createGenStore(sqlPortFor(db, opts.failing));
  const catalog = createCatalogIndex(opts.catalog ?? [{ id: 'steam', name: 'Steam', origin: 'static' as const }]);
  return createResolver({
    staticIndex: buildStaticIndex([]),
    isKnownItem: id => id in NAMES,
    store, cache: createTtlCache({ ttlMs: 60_000, maxEntries: 100 }), provider: item,
    merge: { run: (a, b) => runMerge(a, b, { provider: mp, catalog, timeoutMs: 500 }), staticProfile, negativeTtlSeconds: 3600 },
    providerTimeoutMs: 1000, leaseSeconds: 60,
    onError: (_w, e) => opts.errors?.push(e),
  });
}

describe('merge engine inside the resolver (PGlite)', () => {
  afterAll(closeAllDbs);

  test('new concept: the engine names it, item generation only adds family/colour, decision and trace are stored, the pair is canonical', async () => {
    const db = await freshDb();
    const item = new ItemProv();
    const counters = { gen: 0 };
    const res = build(db, reasoning({ 'Bone+Wood': 'Bone Handle' }, counters), item);
    const first = await res.resolve('wood', 'bone');
    expect(first.kind).toBe('generated');
    const id = (first as { itemId: string }).itemId;
    const payload = await res.getItem(id);
    expect(payload!.name).toBe('Bone Handle');                       // concept name wins over the item provider's own name
    expect((item.lastCtx as { concept: { name: string } }).concept.name).toBe('Bone Handle');
    // reversed order and a second ask: same item, no new reasoning, no new item
    expect(await res.resolve('bone', 'wood')).toEqual({ kind: 'found', itemId: id, source: 'ai' });
    expect(counters.gen).toBe(1);
    expect(item.calls).toBe(1);
    const rows = await db.query<{ outcome: string; engine_version: string; trace: { chosen: string } }>('SELECT outcome, engine_version, trace FROM ai_gen.merge_decisions');
    expect(rows.rows).toHaveLength(1);
    expect(rows.rows[0]).toMatchObject({ outcome: 'new_concept', engine_version: MERGE_ENGINE_VERSION });
    expect(rows.rows[0].trace.chosen).toBe('Bone Handle');
  });

  test('no_valid_merge is remembered (negative cache): the second ask does not call the reasoning provider again', async () => {
    const db = await freshDb();
    const counters = { gen: 0 };
    const item = new ItemProv();
    const res = build(db, reasoning({}, counters), item);
    expect(await res.resolve('fire', 'bone')).toEqual({ kind: 'not_found' });
    const callsAfterFirst = counters.gen;
    expect(callsAfterFirst).toBe(2);                                   // first pass + expansion pass
    // a NEW resolver (empty memory cache) still sees the stored decision
    const res2 = build(db, reasoning({}, counters), item);
    expect(await res2.resolve('bone', 'fire')).toEqual({ kind: 'not_found' });
    expect(counters.gen).toBe(callsAfterFirst);
    expect(item.calls).toBe(0);
    const dec = await db.query<{ outcome: string; expires_at: string | null }>('SELECT outcome, expires_at FROM ai_gen.merge_decisions');
    expect(dec.rows).toEqual([expect.objectContaining({ outcome: 'no_valid_merge' })]);
    expect(dec.rows[0].expires_at).not.toBeNull();
  });

  test('negative cache expires: after the TTL the pair is judged again, and may now succeed', async () => {
    const db = await freshDb();
    const byPair: Record<string, string | null> = {};
    const res = build(db, reasoning(byPair), new ItemProv());
    expect(await res.resolve('stone', 'water')).toEqual({ kind: 'not_found' });
    await db.query("UPDATE ai_gen.merge_decisions SET expires_at = now() - interval '1 second'");
    byPair['Stone+Water'] = 'Wet Gravel';
    const again = build(db, reasoning(byPair), new ItemProv());
    expect((await again.resolve('stone', 'water')).kind).toBe('generated');
    const dec = await db.query<{ outcome: string }>('SELECT outcome FROM ai_gen.merge_decisions ORDER BY created_at');
    expect(dec.rows.map(r => r.outcome)).toEqual(['new_concept']);   // the expired negative row is replaced by the new decision; the pair now has a recipe
  });

  test('provider failure is "unavailable", nothing is cached as a refusal, and a later ask can succeed', async () => {
    const db = await freshDb();
    let broken = true;
    const mp = new ScriptedProvider(req => { if (broken) throw new Error('quota'); return [cand({ name: 'Ash Pile', a: req.a.name, b: req.b.name })]; },
      req => req.candidates.map(c => verdict({ ...cand({ name: c.canonicalName, a: req.a.name, b: req.b.name }), id: c.id }, req.a.name, req.b.name)));
    const res = build(db, mp, new ItemProv());
    expect(await res.resolve('fire', 'wood')).toEqual({ kind: 'unavailable', reason: 'provider_error' });
    expect((await db.query('SELECT 1 FROM ai_gen.merge_decisions')).rows).toHaveLength(0);
    expect((await db.query<{ status: string }>('SELECT status FROM ai_gen.jobs')).rows).toEqual([{ status: 'failed' }]);   // the job does not block the pair
    broken = false;
    expect((await res.resolve('fire', 'wood')).kind).toBe('generated');
  });

  test('database down while the engine runs is "unavailable", not a refusal', async () => {
    const db = await freshDb();
    const failing = { on: false };
    const res = build(db, reasoning({ 'Fire+Water': 'Steam Cloud' }), new ItemProv(), { failing });
    failing.on = true;
    const out = await res.resolve('fire', 'water');
    expect(out).toEqual({ kind: 'unavailable', reason: 'store_error' });
  });

  test('an existing AI item with the concept name is REUSED by a second pair (no duplicate item, no name collision)', async () => {
    const db = await freshDb();
    const res = build(db, reasoning({ 'Bone+Wood': 'Bone Handle', 'Stone+Wood': 'bone handle' }), new ItemProv());
    const first = await res.resolve('wood', 'bone') as { itemId: string };
    const second = await res.resolve('wood', 'stone');
    expect(second).toEqual({ kind: 'found', itemId: first.itemId, source: 'ai' });
    expect((await db.query('SELECT 1 FROM ai_gen.items')).rows).toHaveLength(1);
    expect((await db.query('SELECT 1 FROM ai_gen.recipes')).rows).toHaveLength(2);
  });

  test('a concept that IS a static item creates nothing (answer not_found, trace stored)', async () => {
    const db = await freshDb();
    const item = new ItemProv();
    const res = build(db, reasoning({ 'Fire+Water': 'Steam' }), item);
    expect(await res.resolve('fire', 'water')).toEqual({ kind: 'not_found' });
    expect(item.calls).toBe(0);
    expect((await db.query('SELECT 1 FROM ai_gen.items')).rows).toHaveLength(0);
    expect((await db.query<{ outcome: string; result_item_id: string }>('SELECT outcome, result_item_id FROM ai_gen.merge_decisions')).rows).toEqual([{ outcome: 'existing_item', result_item_id: 'steam' }]);
  });

  test('concurrent asks for one pair: one reasoning run, one item (spec 16.3)', async () => {
    const db = await freshDb();
    const counters = { gen: 0 };
    const item = new ItemProv();
    const res1 = build(db, reasoning({ 'Bone+Water': 'Bone Broth' }, counters), item);
    const res2 = build(db, reasoning({ 'Bone+Water': 'Bone Broth' }, counters), item);
    const out = await Promise.all([res1.resolve('bone', 'water'), res2.resolve('water', 'bone'), res1.resolve('bone', 'water')]);
    const ids = new Set(out.filter(o => o.kind === 'generated' || o.kind === 'found').map(o => (o as { itemId: string }).itemId));
    expect(ids.size).toBe(1);
    expect(out.every(o => ['generated', 'found', 'pending'].includes(o.kind))).toBe(true);
    expect((await db.query('SELECT 1 FROM ai_gen.items')).rows).toHaveLength(1);
    expect((await db.query('SELECT 1 FROM ai_gen.recipes')).rows).toHaveLength(1);
  });

  test('an AI item made earlier takes part in a later merge as an ordinary input (spec 18.8)', async () => {
    const db = await freshDb();
    const res = build(db, reasoning({ 'Bone+Wood': 'Bone Handle', 'Bone Handle+Stone': 'Hand Axe Head' }), new ItemProv());
    const handle = await res.resolve('wood', 'bone') as { itemId: string };
    const axe = await res.resolve(handle.itemId, 'stone');
    expect(axe.kind).toBe('generated');
    expect((await res.getItem((axe as { itemId: string }).itemId))!.name).toBe('Hand Axe Head');
  });

  test('merge hook absent: behaviour is exactly the old one (item provider names the item, no decision rows)', async () => {
    const db = await freshDb();
    const store = createGenStore(sqlPortFor(db));
    const res = createResolver({ staticIndex: buildStaticIndex([]), store, cache: createTtlCache({ ttlMs: 1000, maxEntries: 10 }), provider: new ItemProv(), providerTimeoutMs: 1000, leaseSeconds: 60 });
    const out = await res.resolve('wood', 'bone') as { itemId: string };
    expect((await res.getItem(out.itemId))!.name).toBe('Ignored Name');
    expect((await db.query('SELECT 1 FROM ai_gen.merge_decisions')).rows).toHaveLength(0);
  });

});
