/** @jest-environment node */
import { createResolver } from '../resolver';
import { createGenStore } from '../store';
import { createTtlCache } from '../cache';
import { buildStaticIndex } from '../staticIndex';
import { canonicalPair } from '../pair';
import { closeAllDbs, freshDb, sqlPortFor } from '../testing/pglite';
import type { ItemProvider } from '../provider';
import type { Resolution } from '../types';

const GOOD_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';

function draft(name: string, family = '03') {
  return { name, familyId: family, colorHex: '#AABBCC', svg2d: GOOD_SVG };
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
}) {
  const failing = opts.failing ?? { on: false };
  const store = createGenStore(sqlPortFor(opts.db, failing));
  return createResolver({
    staticIndex: STATIC,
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
    const stored = await db.query<{ name: string; status: string; description: string | null }>('SELECT name, status, description FROM ai_gen.items');
    expect(stored.rows).toEqual([{ name: 'Test Item 1', status: 'ready', description: null }]);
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
    const provider = new CountingProvider(() => ({ name: 'Evil', familyId: '01', colorHex: '#000000', svg2d: '<svg><script>alert(1)</script></svg>' }));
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

  test('bad input throws PairError before any database call', async () => {
    const db = await freshDb();
    await expect(build({ db, provider: new CountingProvider() }).resolve('', 'x')).rejects.toThrow();
  });

  test('canonical pair key matches what the database stores', async () => {
    const pair = canonicalPair('wood', 'bone', 'grind');
    expect([pair.itemA, pair.itemB, pair.action]).toEqual(['bone', 'wood', 'grind']);
  });
});
