import type { PGlite } from '@electric-sql/pglite';
import { referee, type Rpc } from '../server';
import { localRpc } from '../../../tools/online/dev-server';
import { at, book, guide, ids, paths, V, wayTo } from '../fixtures/world';

/* eslint-disable @typescript-eslint/no-explicit-any */
let db: PGlite, rpc: Rpc;
const g = guide(), b = book(), books = async (v: string) => (v === V ? b : null);
const ask = async (body: object) => (await referee(JSON.stringify({ v: V, ...body }), rpc, books)).body as Record<string, any>;
beforeAll(async () => { ({ db, rpc } = await localRpc()); }, 60_000);
afterAll(() => db.close());
beforeEach(() => db.exec('delete from online_matches'));
/** the race has been going for so many seconds */
const begin = (s = 10) => db.exec(`update online_matches set starts_at = now() - interval '${s} seconds' where status = 'playing'`);
const seat = (r: Record<string, any>) => ({ match: r.match, key: r.key });
const pair = async () => { const a = await ask({ op: 'find' }), c = await ask({ op: 'find' }); return [await ask({ op: 'tick', ...seat(a), made: 0 }), c]; };
const way = (r: Record<string, any>) => wayTo(g, r.target, r.kit);

test('two strangers looking at the same instant meet and race for the same thing; a third waits and is not told for what', async () => {
  const [a, c, d] = await Promise.all([ask({ op: 'find' }), ask({ op: 'find' }), ask({ op: 'find' })]);
  expect(a.match).toBe(c.match); expect(a.key).not.toBe(c.key);
  expect(c.status).toBe('playing'); expect(c.startsIn).toBeGreaterThan(5000);
  expect(d).toMatchObject({ status: 'waiting', target: null, path: null, kit: [] });
  const t = await ask({ op: 'tick', ...seat(a), made: 0 });
  expect([t.target, t.path, t.kit, t.rung, t.limit]).toEqual([c.target, c.path, c.kit, c.rung, c.limit]);
  expect(c.path).toBe(paths.num[c.target]); expect(c.path).toBeGreaterThanOrEqual(3);
});

test('different versions of the catalogue never meet; an unknown one is told', async () => {
  await ask({ op: 'find' });
  expect(await ask({ op: 'find', v: 'ffffffffffff' })).toEqual({ error: 'old' });
  expect(await ask({ op: 'find', v: '../../x' })).toEqual({ error: 'old' });
  await db.exec("update online_matches set v = 'aaaaaaaaaaaa'");
  expect((await ask({ op: 'find' })).status).toBe('waiting');
  const host = await ask({ op: 'room' }); await db.exec(`update online_matches set v = 'aaaaaaaaaaaa' where code = '${host.code}'`);
  expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'versions' });
});

test('someone who stopped looking is not matched', async () => {
  await ask({ op: 'find' });
  await db.exec("update online_matches set seen1 = now() - interval '9 seconds'");
  expect((await ask({ op: 'find' })).status).toBe('waiting');
});

test('a room is private, opens with its code once, and is as hard as was asked for, again too', async () => {
  const host = await ask({ op: 'room', rung: 'legend' });
  expect(host.code).toMatch(/^[A-Z2-9]{5}$/);
  expect((await ask({ op: 'find' })).match).not.toBe(host.match);
  const guest = await ask({ op: 'join', code: host.code.toLowerCase() });
  expect(guest).toMatchObject({ match: host.match, rung: 'legend', limit: 720_000 }); expect(guest.kit).toHaveLength(1);
  expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'no_room' });
  expect(await ask({ op: 'join', code: 'ZZZZZ' })).toEqual({ error: 'no_room' });
  await ask({ op: 'leave', ...seat(host) });
  const [x, y] = await Promise.all([ask({ op: 'again', ...seat(guest) }), ask({ op: 'again', ...seat(host) })]);
  expect(x.match).toBe(y.match); expect(x.match).not.toBe(host.match); expect(y).toMatchObject({ status: 'playing', rung: 'legend' });
});

test('first claim wins, the second is told; neither counts before the start', async () => {
  const [a, c] = await pair(), moves = way(a);
  expect((await ask({ op: 'claim', ...seat(a), moves, round: 1 })).status ?? 'playing').toBe('playing');
  await begin();
  await ask({ op: 'tick', ...seat(a), made: 3, left: 2 });
  expect(await ask({ op: 'tick', ...seat(c), made: 1, left: 5 })).toMatchObject({ theirs: 3, theirLeft: 2 });
  const x = await ask({ op: 'claim', ...seat(c), moves, round: 1 }), y = await ask({ op: 'claim', ...seat(a), moves, round: 1 });
  expect(x).toMatchObject({ status: 'done', won: true, reason: 'made' });
  expect(y).toMatchObject({ status: 'done', won: false, reason: 'made', theirs: moves.length, theirLeft: 0 });
  expect(y.took).toBeGreaterThan(9000);
});

test('whose claim came in first wins, even when the check of it takes longer', async () => {
  const [a, c] = await pair(), moves = way(a); await begin();
  await rpc('online_look', { p_match: a.match, p_key: a.key }); // a came first and is still being checked
  expect((await ask({ op: 'claim', ...seat(c), moves, round: 1 })).status).toBe('playing');
  expect(await rpc('online_claim', { p_match: a.match, p_key: a.key, p_made: 4, p_round: 1, p_true: true })).toMatchObject({ status: 'done', won: true });
  expect(await ask({ op: 'claim', ...seat(c), moves, round: 1 })).toMatchObject({ status: 'done', won: false });
});

test('a false claim, a wrong key and rubbish change nothing', async () => {
  const [a, c] = await pair(); await begin();
  expect(await ask({ op: 'claim', ...seat(a), moves: [[0, 1, a.target]], round: 1 })).toMatchObject({ status: 'playing', refused: true });
  expect(await ask({ op: 'claim', match: a.match, key: a.match, moves: way(a), round: 1 })).toEqual({ error: 'gone' });
  for (const t of ['nonsense', 'null', '7']) expect((await referee(t, rpc, books)).status).toBe(400);
  // the false claim does not stand in the way of a true one
  expect(await ask({ op: 'claim', ...seat(c), moves: way(a), round: 1 })).toMatchObject({ status: 'done', won: true });
});

test('leaving, or 30 seconds of silence, gives the race to the other', async () => {
  const [a, c] = await pair();
  await ask({ op: 'leave', ...seat(a) });
  expect(await ask({ op: 'tick', ...seat(c), made: 0 })).toMatchObject({ status: 'done', won: true, reason: 'left' });
  const [d] = await pair();
  await db.exec("update online_matches set seen2 = now() - interval '31 seconds' where status = 'playing'");
  expect(await ask({ op: 'tick', ...seat(d), made: 0 })).toMatchObject({ status: 'done', won: true, reason: 'left' });
});

test('one asks, both get the hint; each may ask again after thirty seconds', async () => {
  const [a, c] = await pair(); await begin(10);
  expect(await ask({ op: 'hint', ...seat(a) })).toMatchObject({ hints: 0 }); // not in the first thirty seconds
  await begin(31);
  expect(await ask({ op: 'hint', ...seat(a) })).toMatchObject({ hints: 1, hintMine: true });
  expect((await ask({ op: 'hint', ...seat(a) })).hints).toBe(1);
  const other = await ask({ op: 'tick', ...seat(c), made: 0, left: 5 });
  expect(other).toMatchObject({ hints: 1, hintMine: false, hintIn: 0 });
  expect(await ask({ op: 'hint', ...seat(c) })).toMatchObject({ hints: 2, hintMine: true });
  await db.exec("update online_matches set hint1 = now() - interval '30 seconds'");
  expect((await ask({ op: 'hint', ...seat(a) })).hints).toBe(3);
});

test('another item only when both want it, once, in the first thirty seconds, and as hard as the first one', async () => {
  const [a, c] = await pair(); await begin(5); await ask({ op: 'tick', ...seat(a), made: 2, left: 1 });
  expect(await ask({ op: 'swap', ...seat(a) })).toMatchObject({ round: 1, swapMine: true, swapTheirs: false, target: a.target });
  expect(await ask({ op: 'tick', ...seat(c), made: 0 })).toMatchObject({ round: 1, swapMine: false, swapTheirs: true });
  const r = await ask({ op: 'swap', ...seat(c) });
  expect(r).toMatchObject({ round: 2, status: 'playing', rung: a.rung, theirs: 0, theirLeft: null }); expect(r.startsIn).toBeGreaterThan(5000);
  await begin(5); await ask({ op: 'swap', ...seat(a) }); expect((await ask({ op: 'swap', ...seat(c) })).round).toBe(2);
  // a claim for the item of before is not one
  expect(await ask({ op: 'claim', ...seat(a), moves: way(r), round: 1 })).toMatchObject({ status: 'playing' });
  await db.exec('delete from online_matches'); const [d, e] = await pair(); await begin(40); await ask({ op: 'swap', ...seat(d) });
  expect(await ask({ op: 'swap', ...seat(e) })).toMatchObject({ round: 1, swapMine: false });
});

test('when the time of the class is up it is a draw, for a late claim too', async () => {
  for (const op of ['tick', 'claim']) {
    const [a, c] = await pair(), s = a.limit / 1000;
    await begin(s - 1); expect((await ask({ op: 'tick', ...seat(a), made: 0 })).status).toBe('playing');
    await begin(s + 1);
    expect(await ask({ op, ...seat(a), made: 1, moves: way(a), round: 1 })).toMatchObject({ status: 'done', reason: 'time', won: null, took: a.limit });
    expect(await ask({ op: 'claim', ...seat(c), moves: way(a), round: 1 })).toMatchObject({ status: 'done', reason: 'time', won: null });
  }
});

test('each player is shown the other one\'s record and scale; rubbish becomes zeros', async () => {
  const a = await ask({ op: 'find', card: { k: 0.51234, w: 3, d: 1, l: 2 } });
  expect((await ask({ op: 'find', card: { k: 'x', w: -4, d: 1.5, name: 'Bob' } })).them).toEqual({ k: 0.512, w: 3, d: 1, l: 2 });
  expect((await ask({ op: 'tick', ...seat(a), made: 0 })).them).toEqual({ k: 0, w: 0, d: 0, l: 0 });
});

test('at most 100 open matches', async () => {
  await db.exec("insert into online_matches (code) select 'c' || g from generate_series(1, 100) g");
  expect(await ask({ op: 'find' })).toEqual({ error: 'full' });
});

test('browser roles can neither read the table nor call a function', async () => {
  const all = (await db.query<{ f: string }>("select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and proname like 'online\\_%'")).rows;
  expect(all.length).toBeGreaterThan(12);
  for (const { f } of all) for (const who of ['anon', 'authenticated']) expect((await db.query<{ ok: boolean }>(`select has_function_privilege('${who}', '${f}', 'execute') ok`)).rows[0].ok).toBe(false);
  await db.exec('set role anon');
  await expect(db.query('select * from public.online_matches')).rejects.toThrow(/permission denied/);
  await db.exec('reset role');
});

test('a hand is ranked among all that were counted, once for each seat', async () => {
  await db.exec('delete from online_pace');
  const a = await ask({ op: 'room' }), c = await ask({ op: 'room' }), d = await ask({ op: 'room' });
  expect(await ask({ op: 'pace', ...seat(a), ms: 900 })).toEqual({ place: 1, of: 1 });
  expect(await ask({ op: 'pace', ...seat(c), ms: 700 })).toEqual({ place: 1, of: 2 });
  expect(await ask({ op: 'pace', ...seat(d), ms: 1200 })).toEqual({ place: 3, of: 3 });
  expect(await ask({ op: 'pace', ...seat(d), ms: 800 })).toEqual({ place: 2, of: 3 });
  expect(await ask({ op: 'pace', ...seat(a), key: c.key, ms: 500 })).toEqual({ error: 'gone' });
  for (const ms of [5, 99999, 'x', null, 800.5]) expect(await ask({ op: 'pace', ...seat(a), ms })).toEqual({ error: 'bad_request' });
});

test('every thing of three steps or more can come up', () => { expect(ids.filter(id => paths.num[at(id)] >= 3).length).toBe(b.size(0) + b.size(1) + b.size(2) + b.size(3) + b.size(4)); });
