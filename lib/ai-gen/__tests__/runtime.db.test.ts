/** @jest-environment node */
import { createResolver } from '../resolver';
import { createGenStore } from '../store';
import { createTtlCache } from '../cache';
import { buildMultisetSet, buildStaticIndex, type StaticNode } from '../staticIndex';
import { parseModel25d } from '../model25d';
import { toAiItemPayload } from '../payload';
import { closeAllDbs, freshDb, sqlPortFor } from '../testing/pglite';
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import type { ItemProvider } from '../provider';
import type { Resolution } from '../types';

/* M4 + M5 on a real Postgres engine (PGlite): models are stored, ingredients are checked, AI + AI works,
   duplicates and races leave one item, and failures write nothing. */

class P implements ItemProvider {
  readonly name = 'test';
  calls = 0;
  constructor(private make: (n: number) => unknown = n => ({ name: `Run Item ${n}`, familyId: '10', colorHex: '#AA5533' })) {}
  async generate() { this.calls += 1; return this.make(this.calls); }
}

const STATIC_IDS = new Set(['stone', 'wood', 'bone', 'fiber', 'clay', 'reed']);
function build(db: Awaited<ReturnType<typeof freshDb>>, provider: ItemProvider | null, failing = { on: false }, extra: { multisets?: Set<string> } = {}) {
  return createResolver({
    staticIndex: buildStaticIndex([{ id: 'flint', rec: [['stone', 'stone']] }]),
    staticMultisets: extra.multisets,
    isKnownItem: id => STATIC_IDS.has(id),
    store: createGenStore(sqlPortFor(db, failing)),
    cache: createTtlCache({ ttlMs: 60_000, maxEntries: 100 }),
    provider, providerTimeoutMs: 2000, leaseSeconds: 60,
  });
}
const idOf = (r: Resolution) => (r as { itemId: string }).itemId;
const count = async (db: Awaited<ReturnType<typeof freshDb>>, t: string) => (await db.query<{ n: number }>(`SELECT count(*)::int AS n FROM ai_gen.${t}`)).rows[0].n;

afterAll(closeAllDbs);

describe('M4: the 2.5D model is made and stored with the item', () => {
  test('generated item has a valid model_2_5d and getItem returns a payload the browser accepts', async () => {
    const db = await freshDb();
    const res = build(db, new P());
    const r = await res.resolve('wood', 'bone');
    expect(r.kind).toBe('generated');
    const row = await db.query<{ model_2_5d: unknown }>('SELECT model_2_5d FROM ai_gen.items');
    expect(parseModel25d(row.rows[0].model_2_5d, idOf(r))).not.toBeNull();
    const item = await res.getItem(idOf(r));
    expect(item).not.toBeNull();
    expect(toAiItemPayload(item)).toEqual(item);
    expect(item!.model25d.tint).toBe('#AA5533');
  });

  test('no identifiable real-world colour: body colour from the family palette, model tint null', async () => {
    const db = await freshDb();
    const res = build(db, new P(() => ({ name: 'Plain Thing', familyId: '10', colorHex: null })));
    const item = await res.getItem(idOf(await res.resolve('wood', 'bone')));
    expect(item!.model25d.tint).toBeNull();
    expect(item!.colorHex).toMatch(/^#[0-9A-F]{6}$/);
  });

  test('a stored item whose model was tampered with is not served', async () => {
    const db = await freshDb();
    const res = build(db, new P());
    const id = idOf(await res.resolve('wood', 'bone'));
    await db.query(`UPDATE ai_gen.items SET model_2_5d = '{"schemaVersion":1}'::jsonb`);
    expect(await build(db, null).getItem(id)).toBeNull();
  });
});

describe('M5: ingredients, AI + static, AI + AI', () => {
  test('unknown ingredients are refused before anything is generated', async () => {
    const db = await freshDb();
    const p = new P();
    await expect(build(db, p).resolve('wood', 'not_an_item')).rejects.toThrow('unknown item');
    await expect(build(db, p).resolve('wood', 'ai-0000000000000000')).rejects.toThrow('unknown item');
    expect(p.calls).toBe(0);
    expect(await count(db, 'items')).toBe(0);
  });

  test('AI + static and AI + AI generate new items; repeats find them', async () => {
    const db = await freshDb();
    const p = new P();
    const res = build(db, p);
    const a1 = idOf(await res.resolve('wood', 'bone'));
    const a2r = await res.resolve(a1, 'stone');                 // AI + static
    expect(a2r.kind).toBe('generated');
    const a3r = await res.resolve(a1, idOf(a2r));               // AI + AI
    expect(a3r.kind).toBe('generated');
    expect(await build(db, p).resolve(idOf(a2r), a1)).toEqual({ kind: 'found', itemId: idOf(a3r), source: 'ai' });
    expect(new Set([a1, idOf(a2r), idOf(a3r)]).size).toBe(3);
    expect(p.calls).toBe(3);
  });

  test('concurrent AI + AI requests from two processes: one item, one recipe', async () => {
    const db = await freshDb();
    const slow = new P(n => new Promise(r => setTimeout(() => r({ name: `Race Item ${n}`, familyId: '34', colorHex: '#123456' }), 25)));
    const seed = build(db, new P());
    const a1 = idOf(await seed.resolve('wood', 'bone'));
    const a2 = idOf(await seed.resolve('clay', 'reed'));
    const x = build(db, slow), y = build(db, slow);
    const out = await Promise.all([x.resolve(a1, a2), y.resolve(a2, a1), x.resolve(a1, a2), y.resolve(a1, a2)]);
    expect(out.every(r => ['generated', 'found', 'pending'].includes(r.kind))).toBe(true);
    expect(slow.calls).toBe(1);
    expect(await count(db, 'items')).toBe(3);
    expect(await count(db, 'recipes')).toBe(3);
  });

  test('store down while checking an AI ingredient: unavailable, nothing created', async () => {
    const db = await freshDb();
    const id = idOf(await build(db, new P()).resolve('wood', 'bone'));
    const p = new P();
    const r = await build(db, p, { on: true }).resolve(id, 'stone');
    expect(r).toEqual({ kind: 'unavailable', reason: 'store_error' });
    expect(p.calls).toBe(0);
  });

  test('provider failure leaves no item and no recipe; the next request succeeds', async () => {
    const db = await freshDb();
    let fail = true;
    const p = new P(n => { if (fail) throw new Error('boom'); return { name: `Ok Item ${n}`, familyId: '01', colorHex: '#777777' }; });
    const res = build(db, p);
    expect(await res.resolve('wood', 'bone')).toEqual({ kind: 'unavailable', reason: 'provider_error' });
    expect(await count(db, 'items')).toBe(0);
    expect(await count(db, 'recipes')).toBe(0);
    fail = false;
    expect((await res.resolve('wood', 'bone')).kind).toBe('generated');
  });
});

describe('M5: catalog for restore after reload', () => {
  test('listCatalog returns ready items with their recipes, by id or newest first', async () => {
    const db = await freshDb();
    const res = build(db, new P());
    const a1 = idOf(await res.resolve('wood', 'bone'));
    const a2 = idOf(await res.resolve(a1, 'stone'));
    const store = createGenStore(sqlPortFor(db));
    const all = await store.listCatalog(100);
    expect(all.items.map(i => i.id).sort()).toEqual([a1, a2].sort());
    expect(all.recipes).toEqual(expect.arrayContaining([{ a: 'bone', b: 'wood', result: a1 }, { a: a1, b: 'stone', result: a2 }]));
    const one = await store.listCatalog(10, [a2]);
    expect(one.items.map(i => i.id)).toEqual([a2]);
    expect(one.recipes).toEqual([{ a: a1, b: 'stone', result: a2 }]);
    expect(all.items.every(i => toAiItemPayload(i) !== null)).toBe(true);
  });
});

describe('D11 on the game as played (playDb)', () => {
  const nodes = playDb.nodes as unknown as StaticNode[];
  const ms = buildMultisetSet(nodes);
  test('the server index covers every recipe the engine uses, of every size 2..5', () => {
    const sizes = new Map<number, number>();
    for (const n of playDb.nodes) for (const r of n.rec ?? []) {
      expect(ms.has(multiKey(r))).toBe(true);
      sizes.set(r.length, (sizes.get(r.length) ?? 0) + 1);
    }
    expect(sizes.get(4) ?? 0).toBeGreaterThan(0);  // 4- and 5-piece recipes exist in playDb (not in data/db.json)
    expect(sizes.get(5) ?? 0).toBeGreaterThan(0);
  });
  test('a pair the processing layer added (absent from data/db.json) is answered static, never generated', async () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const raw = require('../../../data/db.json') as { nodes: StaticNode[] };
    const rawKeys = new Set<string>();
    for (const n of raw.nodes) for (const r of n.rec ?? []) rawKeys.add(multiKey(r));
    const added = nodes.flatMap(n => (n.rec ?? []).filter(r => r.length === 2 && !rawKeys.has(multiKey(r))).map(r => ({ id: n.id, r })))[0];
    expect(added).toBeDefined();
    const db = await freshDb();
    const p = new P();
    const res = createResolver({
      staticIndex: buildStaticIndex(nodes), staticMultisets: ms, store: createGenStore(sqlPortFor(db)),
      cache: createTtlCache({ ttlMs: 1000, maxEntries: 10 }), provider: p, providerTimeoutMs: 1000, leaseSeconds: 10,
    });
    const r = await res.resolve(added.r[0], added.r[1]);
    expect(r.kind).toBe('found');
    expect(p.calls).toBe(0);
  });
});
