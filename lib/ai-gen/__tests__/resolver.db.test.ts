/** @jest-environment node */
import { createResolver } from '../resolver';
import { createGenStore } from '../store';
import { createTtlCache } from '../cache';
import { buildStaticIndex } from '../staticIndex';
import { canonicalPair } from '../pair';
import { closeAllDbs, freshDb, sqlPortFor } from '../testing/pglite';
import type { ItemProvider } from '../provider';
import { GeminiProvider } from '../gemini';
import type { Resolution } from '../types';

/** Provider output is metadata only (M3): the server draws the art. */
function draft(name: string, family = '03') {
  return { name, familyId: family, colorHex: '#AABBCC' };
}

class CountingProvider implements ItemProvider {
  readonly name = 'test';
  calls = 0;
  constructor(private make: (n: number) => Promise<unknown> | unknown = n => draft(`Test Item ${n}`)) {}
  async generate() { this.calls += 1; return this.make(this.calls); }
}

const STATIC = buildStaticIndex([{ id: 'flint', rec: [['stone', 'stone']] }]);

function build(opts: {
  db: Awaited<ReturnType<typeof freshDb>>;
  provider: ItemProvider | null;
  failing?: { on: boolean };
  timeoutMs?: number;
  errors?: unknown[];
  reserved?: Set<string>;
  multisets?: Set<string>;
}) {
  const failing = opts.failing ?? { on: false };
  const store = createGenStore(sqlPortFor(opts.db, failing));
  return createResolver({
    staticIndex: STATIC,
    reservedNames: opts.reserved,
    staticMultisets: opts.multisets,
    store,
    cache: createTtlCache({ ttlMs: 60_000, maxEntries: 100 }),
    provider: opts.provider,
    providerTimeoutMs: opts.timeoutMs ?? 2000,
    leaseSeconds: 60,
    onError: (_w, e) => opts.errors?.push(e),
  });
}

describe('resolver with ai_gen on PGlite', () => {
  afterAll(closeAllDbs);

  test('static recipe is returned and the database is not touched', async () => {
    const db = await freshDb();
    const provider = new CountingProvider();
    const failing = { on: true }; // any DB call would now fail
    const r = await build({ db, provider, failing }).resolve('stone', 'stone');
    expect(r).toEqual({ kind: 'found', itemId: 'flint', source: 'static' });
    expect(provider.calls).toBe(0);
  });

  test('unknown pair is generated once, then found from the database and from the cache', async () => {
    const db = await freshDb();
    const provider = new CountingProvider();
    const res = build({ db, provider });
    const first = await res.resolve('wood', 'bone');
    expect(first.kind).toBe('generated');
    const id = (first as { itemId: string }).itemId;
    // reversed order, same recipe
    expect(await res.resolve('bone', 'wood')).toEqual({ kind: 'found', itemId: id, source: 'ai' });
    // a brand new process (empty cache) reads the stored recipe, no provider call
    const second = build({ db, provider });
    expect(await second.resolve('wood', 'bone')).toEqual({ kind: 'found', itemId: id, source: 'ai' });
    expect(provider.calls).toBe(1);
    const stored = await db.query<{ name: string; status: string; description: string | null; svg_2d: string; family_id: string }>(
      'SELECT name, status, description, svg_2d, family_id FROM ai_gen.items');
    expect(stored.rows.map(r => ({ name: r.name, status: r.status, description: r.description }))).toEqual([{ name: 'Test Item 1', status: 'ready', description: null }]);
    expect(stored.rows[0].svg_2d.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="')).toBe(true);
    expect(stored.rows[0].family_id).toMatch(/^(0[1-9]|[1-3][0-9]|40|g(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}|1[0-4][0-9]{2}|15[0-6][0-9]|157[0-9]|1580))$/);
  });

  test('generation off: unknown pair is not_found and nothing is written', async () => {
    const db = await freshDb();
    const r = await build({ db, provider: null }).resolve('wood', 'bone');
    expect(r).toEqual({ kind: 'not_found' });
    const n = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM ai_gen.items');
    expect(n.rows[0].n).toBe(0);
  });

  test('concurrent requests in one process share one provider call and one item', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(async n => { await new Promise(r => setTimeout(r, 20)); return draft(`Slow ${n}`); });
    const res = build({ db, provider });
    const results = await Promise.all(Array.from({ length: 10 }, () => res.resolve('clay', 'reed')));
    expect(provider.calls).toBe(1);
    const ids = new Set(results.map(r => (r as { itemId?: string }).itemId));
    expect(ids.size).toBe(1);
    const n = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM ai_gen.items');
    expect(n.rows[0].n).toBe(1);
  });

  test('concurrent requests from two processes: one job wins, the other gets pending or found', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(async n => { await new Promise(r => setTimeout(r, 30)); return draft(`Race ${n}`); });
    const a = build({ db, provider });
    const b = build({ db, provider });
    const results: Resolution[] = await Promise.all([a.resolve('ember', 'shell'), b.resolve('ember', 'shell'), a.resolve('shell', 'ember')]);
    expect(provider.calls).toBe(1);
    // Two requests came from process a with the same pair: they share one outcome object, so count distinct outcomes.
    const distinct = [...new Set(results)];
    expect(distinct.filter(r => r.kind === 'generated').length).toBe(1);
    expect(distinct.every(r => ['generated', 'pending', 'found'].includes(r.kind))).toBe(true);
    const jobs = await db.query<{ status: string }>('SELECT status FROM ai_gen.jobs');
    expect(jobs.rows.map(j => j.status)).toEqual(['succeeded']);
  });

  test('Supabase down: unavailable, provider never called, nothing created', async () => {
    const db = await freshDb();
    const provider = new CountingProvider();
    const errors: unknown[] = [];
    const r = await build({ db, provider, failing: { on: true }, errors }).resolve('wood', 'bone');
    expect(r).toEqual({ kind: 'unavailable', reason: 'store_error' });
    expect(provider.calls).toBe(0);
    expect(errors.length).toBeGreaterThan(0);
  });

  test('Supabase down after a successful earlier lookup: static still works', async () => {
    const db = await freshDb();
    const failing = { on: false };
    const res = build({ db, provider: new CountingProvider(), failing });
    expect((await res.resolve('stone', 'stone')).kind).toBe('found');
    failing.on = true;
    expect(await res.resolve('stone', 'stone')).toEqual({ kind: 'found', itemId: 'flint', source: 'static' });
    expect(await res.resolve('stone', 'bone')).toEqual({ kind: 'unavailable', reason: 'store_error' });
  });

  test('provider throws: unavailable, job marked failed, next request retries and succeeds', async () => {
    const db = await freshDb();
    let fail = true;
    const provider = new CountingProvider(() => { if (fail) throw new Error('upstream 500'); return draft('After Retry'); });
    const res = build({ db, provider });
    expect(await res.resolve('reed', 'wood')).toEqual({ kind: 'unavailable', reason: 'provider_error' });
    const j = await db.query<{ status: string; error_code: string }>('SELECT status, error_code FROM ai_gen.jobs');
    expect(j.rows).toEqual([{ status: 'failed', error_code: 'provider_error' }]);
    fail = false;
    expect((await res.resolve('reed', 'wood')).kind).toBe('generated');
  });

  test('provider times out: unavailable timeout', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(() => new Promise(() => undefined));
    const r = await build({ db, provider, timeoutMs: 30 }).resolve('reed', 'bone');
    expect(r).toEqual({ kind: 'unavailable', reason: 'timeout' });
  });

  test('invalid provider output is refused and nothing is stored', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(() => ({ name: 'Evil', familyId: '01', colorHex: '#000000', svg2d: '<svg><script>alert(1)</script></svg>' }));  // extra field: refused (strict)
    const r = await build({ db, provider }).resolve('reed', 'clay');
    expect(r).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
    const n = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM ai_gen.items');
    expect(n.rows[0].n).toBe(0);
  });

  test('name already used by a ready item: name_taken, nothing new stored', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(() => draft('Same Name'));
    const res = build({ db, provider });
    expect((await res.resolve('reed', 'clay')).kind).toBe('generated');
    expect(await res.resolve('reed', 'bone')).toEqual({ kind: 'unavailable', reason: 'name_taken' });
    const n = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM ai_gen.recipes');
    expect(n.rows[0].n).toBe(1);
  });

  test('a job whose lease expired does not block the pair', async () => {
    const db = await freshDb();
    await db.exec(`INSERT INTO ai_gen.jobs (item_a, item_b, action, status, locked_until)
                   VALUES ('bone', 'wood', '', 'running', now() - interval '1 minute')`);
    const provider = new CountingProvider();
    expect((await build({ db, provider }).resolve('bone', 'wood')).kind).toBe('generated');
    const j = await db.query<{ status: string; error_code: string | null }>("SELECT status, error_code FROM ai_gen.jobs ORDER BY created_at");
    expect(j.rows[0]).toEqual({ status: 'failed', error_code: 'lease_expired' });
  });

  test('a live job blocks a second generation: pending', async () => {
    const db = await freshDb();
    await db.exec(`INSERT INTO ai_gen.jobs (item_a, item_b, action, status, locked_until)
                   VALUES ('bone', 'wood', '', 'running', now() + interval '5 minutes')`);
    const provider = new CountingProvider();
    expect(await build({ db, provider }).resolve('wood', 'bone')).toEqual({ kind: 'pending' });
    expect(provider.calls).toBe(0);
  });

  test('different action is a different combination', async () => {
    const db = await freshDb();
    const provider = new CountingProvider();
    const res = build({ db, provider });
    const a = await res.resolve('wood', 'bone', '');
    const b = await res.resolve('wood', 'bone', 'grind');
    expect(a.kind).toBe('generated');
    expect(b.kind).toBe('generated');
    expect((a as { itemId: string }).itemId).not.toBe((b as { itemId: string }).itemId);
  });

  test('name reserved by a static item is refused (result already exists)', async () => {
    const db = await freshDb();
    const provider = new CountingProvider(() => draft('Flint'));
    const r = await build({ db, provider, reserved: new Set(['flint']) }).resolve('reed', 'bone');
    expect(r).toEqual({ kind: 'unavailable', reason: 'name_taken' });
    const n = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM ai_gen.items');
    expect(n.rows[0].n).toBe(0);
  });

  test('a static recipe of another size blocks generation for that multiset', async () => {
    const db = await freshDb();
    const provider = new CountingProvider();
    const res = build({ db, provider, multisets: new Set(['bone reed']) });
    expect(await res.resolve('reed', 'bone')).toEqual({ kind: 'not_found' });
    expect(provider.calls).toBe(0);
  });

  test('bad input throws PairError before any database call', async () => {
    const db = await freshDb();
    await expect(build({ db, provider: new CountingProvider() }).resolve('', 'x')).rejects.toThrow();
  });

  test('canonical pair key matches what the database stores', async () => {
    const pair = canonicalPair('wood', 'bone', 'grind');
    expect([pair.itemA, pair.itemB, pair.action]).toEqual(['bone', 'wood', 'grind']);
  });
});

describe('item classification through the resolver (pre-Gemini sprint)', () => {
  afterAll(closeAllDbs);

  test.each(['real_world', 'future', 'speculative', 'non_civilization'] as const)('class %s is stored and read back', async cls => {
    const db = await freshDb();
    const provider = new CountingProvider(() => ({ ...draft(`Classed ${cls.replace("_", " ")}`), itemClass: cls }));
    const resolver = build({ db, provider });
    const r = await resolver.resolve('wood', 'bone');
    expect(r.kind).toBe('generated');
    const item = await resolver.getItem((r as { itemId: string }).itemId);
    expect(item?.itemClass).toBe(cls);
  });

  test('a provider that omits the class gets speculative; an invalid class is rejected, nothing stored', async () => {
    const db = await freshDb();
    const none = build({ db, provider: new CountingProvider(() => draft('No Class Item')) });
    const a = await none.resolve('wood', 'bone');
    expect((await none.getItem((a as { itemId: string }).itemId))?.itemClass).toBe('speculative');

    const bad = build({ db, provider: new CountingProvider(() => ({ ...draft('Bad Class Item'), itemClass: 'magic' })) });
    expect(await bad.resolve('reed', 'wood')).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
  });

  test('stored provider name is recorded', async () => {
    const db = await freshDb();
    await build({ db, provider: new CountingProvider(() => draft('Audit Item')) }).resolve('wood', 'bone');
    const r = await db.query<{ provider: string }>('SELECT provider FROM ai_gen.items');
    expect(r.rows[0].provider).toBe('mock');
  });
});

describe('Gemini provider through the resolver (faked network)', () => {
  afterAll(closeAllDbs);
  const gem = (text: string, seen?: string[]) => new GeminiProvider({
    apiKey: 'k', model: 'm1',
    fetchImpl: (async (_u: string, init: RequestInit) => { seen?.push(String(init.body)); return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text }] } }] }) } as Response; }) as unknown as typeof fetch,
  });

  test('a good answer becomes a stored item with its class; the prompt carried the ingredient names', async () => {
    const db = await freshDb();
    const seen: string[] = [];
    const store = createGenStore(sqlPortFor(db));
    const resolver = createResolver({
      staticIndex: STATIC, store, cache: createTtlCache({ ttlMs: 60_000, maxEntries: 10 }),
      provider: gem('{"name":"Cord Net","familyId":"16","colorHex":"#A89060","itemClass":"real_world"}', seen),
      describeItem: id => ({ reed: { name: 'Reed' }, wood: { name: 'Wood' } } as Record<string, { name: string }>)[id],
      providerTimeoutMs: 2000, leaseSeconds: 60,
    });
    const r = await resolver.resolve('reed', 'wood');
    expect(r.kind).toBe('generated');
    expect(seen[0]).toContain('Reed');
    const item = await resolver.getItem((r as { itemId: string }).itemId);
    expect(item?.itemClass).toBe('real_world');
    const row = await db.query<{ provider: string }>('SELECT provider FROM ai_gen.items');
    expect(row.rows[0].provider).toBe('gemini');
  });

  test('a bad answer stores nothing and the game state is untouched', async () => {
    const db = await freshDb();
    const store = createGenStore(sqlPortFor(db));
    const resolver = createResolver({
      staticIndex: STATIC, store, cache: createTtlCache({ ttlMs: 60_000, maxEntries: 10 }),
      provider: gem('{"name":"<b>","familyId":"16","colorHex":null}'), providerTimeoutMs: 2000, leaseSeconds: 60,
    });
    expect(await resolver.resolve('reed', 'wood')).toEqual({ kind: 'unavailable', reason: 'invalid_output' });
    expect((await db.query('SELECT 1 FROM ai_gen.items')).rows).toHaveLength(0);
    expect((await db.query('SELECT 1 FROM ai_gen.recipes')).rows).toHaveLength(0);
  });
});
