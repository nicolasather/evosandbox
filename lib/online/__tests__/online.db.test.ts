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
  expect(c.path).toBe(paths.num[c.target]); expect(c.path).toBeGreaterThanOrEqual(3); expect([t.crates, t.gift]).toEqual([c.crates, []]); expect(d.crates).toEqual([]);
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
  const host = await ask({ op: 'room', rung: 'm10' });
  expect(host.code).toMatch(/^[A-Z2-9]{5}$/);
  expect((await ask({ op: 'find' })).match).not.toBe(host.match);
  const guest = await ask({ op: 'join', code: host.code.toLowerCase() });
  expect(guest).toMatchObject({ match: host.match, rung: 'm10', limit: 600_000 }); expect(guest.kit).toHaveLength(1);
  expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'no_room' });
  expect(await ask({ op: 'join', code: 'ZZZZZ' })).toEqual({ error: 'no_room' });
  await ask({ op: 'leave', ...seat(host) });
  const [x, y] = await Promise.all([ask({ op: 'again', ...seat(guest) }), ask({ op: 'again', ...seat(host) })]);
  expect(x.match).toBe(y.match); expect(x.match).not.toBe(host.match); expect(y).toMatchObject({ status: 'playing', rung: 'm10' });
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

/** the way to the target as one player has it: so many crafts done, the rest still to do */
const part = (r: Record<string, any>, n: number) => { const all = way(r); return { moves: all.slice(0, n), rest: all.slice(n), round: 1 }; };
test('when the time is up whoever has fewer crafts left wins, as soon as both have shown it; level is a draw', async () => {
  for (const [mine, theirs, won] of [[2, 1, true], [1, 2, false], [1, 1, null]] as const) {
    const [a, c] = await pair(), s = a.limit / 1000;
    await begin(s - 1); expect((await ask({ op: 'final', ...seat(a), ...part(a, mine) })).status).toBe('playing');
    await begin(s + 1); expect((await ask({ op: 'tick', ...seat(a), made: 0 })).status).toBe('playing');
    expect((await ask({ op: 'final', ...seat(a), ...part(a, mine) })).status).toBe('playing');
    expect(await ask({ op: 'final', ...seat(c), ...part(c, theirs) })).toMatchObject({ status: 'done', reason: 'time', won: won === null ? null : !won, took: a.limit, theirLeft: way(a).length - mine });
    expect(await ask({ op: 'tick', ...seat(a), made: 0 })).toMatchObject({ status: 'done', won });
  }
});

test('nobody has to be waited for: six seconds after the end it is decided; what cannot be shown does not count, a claim a moment late does', async () => {
  const [a] = await pair(), s = a.limit / 1000; await begin(s + 1); await ask({ op: 'final', ...seat(a), ...part(a, 0) });
  await begin(s + 7); expect(await ask({ op: 'tick', ...seat(a), made: 0 })).toMatchObject({ status: 'done', reason: 'time', won: true });
  const [d, e] = await pair(); await begin(s + 1); await ask({ op: 'final', ...seat(d), moves: [], rest: [], round: 1 });
  expect(await ask({ op: 'final', ...seat(e), ...part(e, 1) })).toMatchObject({ status: 'done', won: true });
  const [f, h] = await pair(); await begin(s + 1); await ask({ op: 'final', ...seat(f), ...part(f, 2) });
  expect(await ask({ op: 'claim', ...seat(h), moves: way(h), round: 1 })).toMatchObject({ status: 'done', reason: 'time', won: true, theirLeft: way(f).length - 2 });
  const [i, j] = await pair(); await begin(s + 7); expect(await ask({ op: 'tick', ...seat(i), made: 0 })).toMatchObject({ status: 'done', won: null }); expect(j.status).toBe('playing');
});

test('only who chose the same length meet', async () => {
  await ask({ op: 'find', rung: 'm3' }); expect((await ask({ op: 'find', rung: 'm8' })).status).toBe('waiting');
  expect(await ask({ op: 'find', rung: 'm8' })).toMatchObject({ status: 'playing', rung: 'm8' }); expect(await ask({ op: 'find', rung: 'm3' })).toMatchObject({ status: 'playing', rung: 'm3' });
});

test('whoever has a like record comes first; the longer one waits the less it matters, and somebody new stands in the middle', async () => {
  const good = { w: 40, d: 0, l: 4 }, poor = { w: 4, d: 0, l: 40 }, fair = { w: 9, d: 2, l: 10 };
  const [x, y, z] = [await ask({ op: 'find', card: good }), await ask({ op: 'find', card: poor }), await ask({ op: 'find', card: fair })];
  expect([x, y, z].map(r => r.status)).toEqual(['waiting', 'waiting', 'waiting']);
  expect((await ask({ op: 'find' })).match).toBe(z.match); // new, beside the fair one
  // the two that are left are far apart: not yet …
  expect((await ask({ op: 'tick', ...seat(x), made: 0 })).status).toBe('waiting');
  await db.exec("update online_matches set created_at = now() - interval '9 seconds' where status = 'waiting'"); expect((await ask({ op: 'tick', ...seat(x), made: 0 })).status).toBe('waiting');
  // … but after twenty seconds of waiting they are put together: one of them changes the seat
  await db.exec("update online_matches set created_at = now() - interval '20 seconds' where status = 'waiting'");
  const moved = await ask({ op: 'tick', ...seat(x), made: 0 }); expect(moved).toMatchObject({ status: 'playing', match: y.match, them: { w: 4, l: 40 } }); expect(moved.key).not.toBe(x.key);
  expect(await ask({ op: 'tick', ...seat(y), made: 0 })).toMatchObject({ status: 'playing', target: moved.target, them: { w: 40, l: 4 } });
  expect((await db.query('select 1 from online_matches')).rows).toHaveLength(2);
});

test('dust once, from the thirtieth second on; once more for whoever is four behind; the other one is told, and sees a face', async () => {
  const [a, c] = await pair(); await begin(10); expect((await ask({ op: 'dust', ...seat(a) })).dust).toBe(0);
  await begin(31); expect(await ask({ op: 'dust', ...seat(a) })).toMatchObject({ dust: 1 }); expect((await ask({ op: 'dust', ...seat(a) })).dust).toBe(1);
  const seen = await ask({ op: 'tick', ...seat(c), made: 0, left: 3 }); expect(seen).toMatchObject({ dusted: 1, dust: 0 }); expect(seen.dustedFor).toBeLessThan(3000);
  await ask({ op: 'tick', ...seat(a), made: 0, left: 7 }); expect((await ask({ op: 'dust', ...seat(a) })).dust).toBe(2); expect((await ask({ op: 'dust', ...seat(a) })).dust).toBe(2);
  await ask({ op: 'face', ...seat(a), face: 3 }); expect(await ask({ op: 'tick', ...seat(c), made: 0 })).toMatchObject({ face: 3 });
  for (const face of [-1, 99, 'x', null]) expect(await ask({ op: 'face', ...seat(a), face })).toEqual({ error: 'bad_request' });
});

test('whoever lost finds a gift in the next race, the other one does not', async () => {
  const host = await ask({ op: 'room', rung: 'm10' }), guest = await ask({ op: 'join', code: host.code }); await begin();
  await ask({ op: 'claim', ...seat(host), moves: way(guest), round: 1 });
  const x = await ask({ op: 'again', ...seat(guest) }), y = await ask({ op: 'again', ...seat(host) }), z = await ask({ op: 'tick', ...seat(x), made: 0 });
  expect(y.gift).toEqual([]); expect(z.gift.length).toBeGreaterThan(1); expect(z.crates).toHaveLength(2);
  // it may be used in a claim by the one who has it only
  await begin(); const took = [[9, z.gift[0]]], rest = wayTo(g, z.target, [...z.kit, z.gift[0]]);
  expect(await ask({ op: 'claim', ...seat(y), moves: [...took, ...rest], round: 1 })).toMatchObject({ refused: true }); expect(await ask({ op: 'claim', ...seat(z), moves: [...took, ...rest], round: 1 })).toMatchObject({ won: true });
});

test('each player is shown the other one\'s record and scale; rubbish becomes zeros', async () => {
  const a = await ask({ op: 'find', card: { k: 0.51234, w: 3, d: 1, l: 2, p: 7 } });
  expect((await ask({ op: 'find', card: { k: 'x', w: -4, d: 1.5, name: 'Bob' } })).them).toEqual({ k: 0.512, w: 3, d: 1, l: 2, p: 7 });
  expect((await ask({ op: 'tick', ...seat(a), made: 0 })).them).toEqual({ k: 0, w: 0, d: 0, l: 0, p: 0 });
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

test('every thing of three steps or more can come up', () => { expect(ids.filter(id => paths.num[at(id)] >= 3).length).toBe([0, 1, 2, 3].reduce((n, k) => n + b.size(k), 0)); });
