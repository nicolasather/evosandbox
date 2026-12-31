import type { PGlite } from '@electric-sql/pglite';
import { referee, type Rpc } from '../server';
import { localRpc } from '../../../tools/online/dev-server';
import { book, guide, V, wayTo } from '../fixtures/world';

/* eslint-disable @typescript-eslint/no-explicit-any */
let db: PGlite, rpc: Rpc;
const g = guide(), b = book(), books = async (v: string) => (v === V ? b : null);
type R = Record<string, any>;
const ask = async (body: object) => (await referee(JSON.stringify({ v: V, ...body }), rpc, books)).body as R;
const seat = (r: R) => ({ match: r.match, key: r.key, crowd: true }), way = (r: R) => wayTo(g, r.target, r.kit);
const tick = (r: R, more: object = {}) => ask({ op: 'tick', ...seat(r), made: 0, ...more });
const claim = (r: R, x: R) => ask({ op: 'claim', ...seat(r), moves: way(x), round: x.round });
const begin = (s = 10) => db.exec(`update online_crowds set starts_at = now() - interval '${s} seconds' where status = 'playing'`);
const places = (x: R) => x.players.map((p: R) => p.place);
beforeAll(async () => { ({ db, rpc } = await localRpc()); }, 60_000);
afterAll(() => db.close());
beforeEach(() => db.exec('delete from online_crowds; delete from online_matches'));
/** a room of so many, begun */
async function room(n: number, rung = 'm3') {
  const host = await ask({ op: 'room', rung, crowd: true }), all = [host]; for (let i = 1; i < n; i++) all.push(await ask({ op: 'join', code: host.code.toLowerCase() }));
  const x = await ask({ op: 'begin', ...seat(host) }); return { all, x };
}

test('strangers: the third one starts a clock of fifteen seconds, more may come until then; eight start at once', async () => {
  const [a, c] = [await ask({ op: 'find', crowd: true }), await ask({ op: 'find', crowd: true })]; expect(c).toMatchObject({ match: a.match, status: 'waiting', crowd: true, seat: 2, opensIn: null, target: null, host: false, most: 8 });
  expect(await ask({ op: 'find' })).toMatchObject({ status: 'waiting' }); // two and many never mix
  const d = await ask({ op: 'find', crowd: true }); expect(d.opensIn).toBeGreaterThan(14_000); expect(d.players).toHaveLength(3); expect((await ask({ op: 'begin', ...seat(a) })).status).toBe('waiting');
  await db.exec("update online_crowds set opens_at = now() - interval '1 second'"); const x = await tick(a); expect(x).toMatchObject({ status: 'playing', seat: 1 }); expect(x.target).not.toBeNull(); expect(x.startsIn).toBeGreaterThan(5000);
  const e = await ask({ op: 'find', crowd: true }); expect(e.match).not.toBe(a.match); let last: R = e; for (let i = 0; i < 7; i++) last = await ask({ op: 'find', crowd: true }); expect(last).toMatchObject({ match: e.match, status: 'playing', seat: 8 });
});

test('strangers: whoever closes the page is not counted, and the clock stops when they are fewer than three again', async () => {
  const [a, c, d] = [await ask({ op: 'find', crowd: true }), await ask({ op: 'find', crowd: true }), await ask({ op: 'find', crowd: true })];
  await db.exec("update online_crowd_seats set seen = now() - interval '9 seconds' where no = 2"); expect(await tick(a)).toMatchObject({ opensIn: null }); expect((await tick(c)).error).toBe('gone');
  await ask({ op: 'leave', ...seat(d) }); expect((await tick(a)).players).toHaveLength(1); await ask({ op: 'leave', ...seat(a) }); expect((await db.query('select 1 from online_crowds')).rows).toHaveLength(0);
});

test('a room: whoever opened it starts it, from three on; the code works for both kinds; nobody comes in later', async () => {
  const host = await ask({ op: 'room', rung: 'm10', crowd: true }), c = await ask({ op: 'join', code: host.code }); expect(host).toMatchObject({ host: true, most: 30 }); expect(c).toMatchObject({ host: false, crowd: true });
  expect((await ask({ op: 'begin', ...seat(host) })).status).toBe('waiting'); await ask({ op: 'join', code: host.code });
  expect((await ask({ op: 'begin', ...seat(c) })).status).toBe('waiting'); const x = await ask({ op: 'begin', ...seat(host) }); expect(x).toMatchObject({ status: 'playing', rung: 'm10' }); expect(x.startsIn).toBeGreaterThan(9000);
  expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'begun' });
  const two = await ask({ op: 'room' }); expect(await ask({ op: 'join', code: two.code })).toMatchObject({ match: two.match, status: 'playing' }); expect(await ask({ op: 'join', code: 'ZZZZZ' })).toEqual({ error: 'no_room' });
});

test('when whoever opened the room goes, the next one may start it; thirty fit', async () => {
  const host = await ask({ op: 'room', crowd: true }), next = await ask({ op: 'join', code: host.code }); await ask({ op: 'leave', ...seat(host) }); expect((await tick(next)).host).toBe(true);
  for (let i = 0; i < 29; i++) expect((await ask({ op: 'join', code: host.code })).error).toBeUndefined(); expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'packed' });
});

test('the first has a place and the others race on; it is over when all are there, and everybody is told the same order', async () => {
  const { all: [a, c, d], x } = await room(3); expect((await claim(a, x)).players[0].place).toBe(1); await begin(); // before the start nothing counts
  expect((await tick(a)).players.map((p: R) => p.took)).toEqual([null, null, null]);
  await tick(a, { left: 2 }); await tick(d, { left: 1 });
  const one = await claim(c, x); expect(one).toMatchObject({ status: 'playing' }); expect(places(one)).toEqual([3, 1, 2]); expect(one.players[1]).toMatchObject({ left: 0, place: 1 }); expect(one.players[1].took).toBeGreaterThan(9000); expect(one.took).toBe(one.players[1].took);
  expect((await tick(a, { left: 1 })).status).toBe('playing'); expect((await claim(c, x)).players[1].took).toBe(one.players[1].took);
  expect(places(await claim(a, x))).toEqual([2, 1, 3]); expect(await claim(d, x)).toMatchObject({ status: 'done' }); for (const r of [a, c, d]) expect(places(await tick(r))).toEqual([2, 1, 3]);
});

test('whose claim came first is first, even when the check of it takes longer; a false one changes nothing', async () => {
  const { all: [a, c, d], x } = await room(3); await begin(); expect(await ask({ op: 'claim', ...seat(d), moves: [[0, 1, x.target]], round: 1 })).toMatchObject({ refused: true, status: 'playing' });
  await rpc('online_crowd_look', { p_match: a.match, p_key: a.key, p_claim: true }); expect((await claim(c, x)).players[1].took).toBeNull();
  await rpc('online_crowd_claim', { p_match: a.match, p_key: a.key, p_made: 4, p_round: 1, p_true: true }); expect(places(await claim(c, x))).toEqual([1, 2, 3]);
});

test('time is up: whoever shows fewer crafts left is ahead, the same number shares the place, whoever left is last', async () => {
  const { all: [a, c, d, e, f], x } = await room(5); await begin(181); await db.exec("update online_crowds set starts_at = now() - interval '100 seconds'"); await claim(f, x); await ask({ op: 'leave', ...seat(e) }); await begin(181);
  const w = way(x), show = (r: R, n: number) => ask({ op: 'final', ...seat(r), moves: w.slice(0, n), rest: w.slice(n), round: 1 });
  expect((await show(a, 0)).status).toBe('playing'); await show(c, 1); const over = await show(d, 1); expect(over).toMatchObject({ status: 'done', took: 180_000 });
  expect(over.players.map((p: R) => [p.place, p.ties, p.gone])).toEqual([[4, 1, false], [2, 2, false], [2, 2, false], [5, 1, true], [1, 1, false]]);
});

test('whoever says nothing when the time is up is waited for six seconds, not longer', async () => {
  const { all: [a, c] } = await room(3); await begin(183); expect((await tick(a)).status).toBe('playing'); await begin(187); expect((await tick(c)).status).toBe('done');
});

test('the last one who is still there has won; whoever comes back within half a minute plays on', async () => {
  const { all: [a, c, d] } = await room(3); await begin(60); await ask({ op: 'leave', ...seat(c) });
  await db.exec("update online_crowd_seats set seen = now() - interval '20 seconds' where no = 3"); expect((await tick(a)).players[2].quiet).toBe(true); expect((await tick(d)).players[2].quiet).toBe(false);
  await db.exec("update online_crowd_seats set seen = now() - interval '31 seconds' where no = 3"); const x = await tick(a, { left: 3 }); expect(x.status).toBe('done'); expect(x.players.map((p: R) => [p.place, p.gone])).toEqual([[1, false], [2, true], [2, true]]);
});

test('anybody may ask for a hint and all get it: after a minute, then another one every half minute, whoever asked last after a minute', async () => {
  const { all: [a, c, d] } = await room(3); await begin(20); expect((await ask({ op: 'hint', ...seat(a) })).hints).toBe(0); await begin(58); expect((await ask({ op: 'hint', ...seat(a) })).hints).toBe(0); await begin(61);
  expect(await ask({ op: 'hint', ...seat(a) })).toMatchObject({ hints: 1, hintMine: true }); const x = await ask({ op: 'hint', ...seat(c) }); expect(x).toMatchObject({ hints: 1, hintMine: false }); expect(x.hintIn).toBeGreaterThan(28_000); expect(x.hintIn).toBeLessThanOrEqual(30_000);
  await db.exec("update online_crowds set hint_at = now() - interval '30 seconds'"); expect((await ask({ op: 'hint', ...seat(a) })).hints).toBe(1); expect((await ask({ op: 'hint', ...seat(d) })).hints).toBe(2);
  await db.exec("update online_crowds set hint_at = now() - interval '60 seconds'"); expect((await ask({ op: 'hint', ...seat(d) })).hints).toBe(3);
});

test('ten minutes in a crowd: nobody asks more than nine times, nobody gets more than eighteen', async () => {
  const { all: [a, c, d] } = await room(3); await begin(0); await db.exec("update online_crowds set goal = goal || '{\"s\":600}'"); const by = [0, 0, 0]; let all = 0;
  for (let s = 0; s < 599; s++) {
    await db.exec("update online_crowds set starts_at = starts_at - interval '1 second', hint_at = hint_at - interval '1 second'"); await db.exec('update online_crowd_seats set seen = now()');
    for (const [i, x] of [a, c, d].entries()) { const n = (await ask({ op: 'hint', ...seat(x) })).hints; by[i] += n - all; all = n; }
  }
  expect(all).toBe(18); for (const n of by) expect(n).toBeLessThanOrEqual(9);
}, 60_000);

test('another item when more than half want one, once, in the first half minute', async () => {
  const { all: [a, c, d, e], x } = await room(4); await begin(5); await ask({ op: 'swap', ...seat(a) }); expect((await ask({ op: 'swap', ...seat(c) })).round).toBe(1);
  const y = await ask({ op: 'swap', ...seat(d) }); expect(y).toMatchObject({ round: 2, rung: x.rung }); expect(y.startsIn).toBeGreaterThan(5000); await begin(5); for (const r of [a, c, d, e]) await ask({ op: 'swap', ...seat(r) }); expect((await tick(e)).round).toBe(2);
});

test('again with the same people: it starts by itself once all who raced to the end are back; one who arrived may ask while others race', async () => {
  const { all: [a, c, d, e], x } = await room(4); await begin(); await claim(a, x); expect(await ask({ op: 'again', ...seat(c) })).toEqual({ error: 'gone' });
  const n = await ask({ op: 'again', ...seat(a) }); expect(n).toMatchObject({ status: 'waiting', host: true, seat: 1 }); await ask({ op: 'leave', ...seat(e) }); await claim(c, x); await claim(d, x);
  expect((await ask({ op: 'again', ...seat(c) })).match).toBe(n.match); expect(await ask({ op: 'again', ...seat(d) })).toMatchObject({ match: n.match, status: expect.stringMatching(/waiting|playing/) });
});

test('a card goes along, rubbish does not; a wrong key gets nothing; a hand is ranked', async () => {
  const a = await ask({ op: 'room', crowd: true, card: { k: 0.5, w: 3, d: 1, l: 2, p: 7, name: 'Bob' } }); expect(a.players[0].card).toEqual({ k: 0.5, w: 3, d: 1, l: 2, p: 7 });
  expect(await tick({ ...a, key: a.match })).toEqual({ error: 'gone' }); expect(await ask({ op: 'pace', ...seat(a), ms: 900 })).toMatchObject({ place: 1 }); expect(await ask({ op: 'face', ...seat(a), face: 1 })).toEqual({ error: 'bad_request' });
  for (const t of ['online_crowds', 'online_crowd_seats']) { await db.exec('set role anon'); await expect(db.query(`select * from public.${t}`)).rejects.toThrow(/permission denied/); await db.exec('reset role'); }
  const all = (await db.query<{ ok: boolean }>("select has_function_privilege('anon', p.oid, 'execute') ok from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and proname like 'online\\_%'")).rows; expect(all.some(x => x.ok)).toBe(false);
});
