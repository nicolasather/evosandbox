import type { PGlite } from '@electric-sql/pglite';
import { referee, type Rpc } from '../server';
import { localRpc } from '../../../tools/online/dev-server';
import { makes, provesTarget, START, TARGET, ARENA_IDS, type Move } from '../arena';

let db: PGlite, rpc: Rpc;
const ask = async (body: object) => (await referee(JSON.stringify(body), rpc)).body as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
beforeAll(async () => { ({ db, rpc } = await localRpc()); }, 60_000);
afterAll(() => db.close());
beforeEach(() => db.exec('delete from online_matches'));
const begin = () => db.exec("update online_matches set starts_at = now() - interval '10 seconds' where status = 'playing'");
const seat = (r: Record<string, any>) => ({ match: r.match, key: r.key }); // eslint-disable-line @typescript-eslint/no-explicit-any

/** A real way to the target, found by trying everything. */
function solve(): Move[] {
  const moves: Move[] = [], have = [...START];
  while (!have.includes(TARGET)) {
    let grew = false;
    for (const a of [...have]) for (const b of [...have]) { const r = makes(a, b); if (r && !have.includes(r)) { have.push(r); moves.push([a, b, r]); grew = true; } }
    if (!grew) throw new Error('target cannot be made');
  }
  return moves;
}
const way = solve();

test('the target can be made from the four pieces, and only a real way counts', () => {
  expect(START).toHaveLength(4);
  expect(ARENA_IDS).toContain(TARGET);
  expect(provesTarget(way)).toBe(true);
  expect(provesTarget(way.slice(0, -1).filter(m => m[2] !== TARGET))).toBe(false);
  expect(provesTarget([['stone', 'wood', TARGET]])).toBe(false);
  expect(provesTarget([...way].reverse())).toBe(false);
  expect(provesTarget('x')).toBe(false);
});

test('two strangers looking at the same instant meet; a third waits', async () => {
  const [a, b, c] = await Promise.all([ask({ op: 'find' }), ask({ op: 'find' }), ask({ op: 'find' })]);
  expect(a.match).toBe(b.match);
  expect(a.key).not.toBe(b.key);
  expect(b.status).toBe('playing');
  expect(b.startsIn).toBeGreaterThan(5000);
  expect(c.status).toBe('waiting');
  expect((await ask({ op: 'tick', ...seat(a), made: 0 })).status).toBe('playing');
});

test('someone who stopped looking is not matched', async () => {
  await ask({ op: 'find' });
  await db.exec("update online_matches set seen1 = now() - interval '9 seconds'");
  expect((await ask({ op: 'find' })).status).toBe('waiting');
});

test('a room is private, opens with its code once, and strangers never land in it', async () => {
  const host = await ask({ op: 'room' });
  expect(host.code).toMatch(/^[A-Z2-9]{5}$/);
  expect((await ask({ op: 'find' })).match).not.toBe(host.match);
  const guest = await ask({ op: 'join', code: host.code.toLowerCase() });
  expect(guest.match).toBe(host.match);
  expect(await ask({ op: 'join', code: host.code })).toEqual({ error: 'no_room' });
  expect(await ask({ op: 'join', code: 'ZZZZZ' })).toEqual({ error: 'no_room' });
});

test('first claim wins, the second is told; neither counts before the start', async () => {
  const a = await ask({ op: 'find' }), b = await ask({ op: 'find' });
  expect((await ask({ op: 'claim', ...seat(a), moves: way })).status).toBe('playing');
  await begin();
  await ask({ op: 'tick', ...seat(a), made: 3 });
  expect((await ask({ op: 'tick', ...seat(b), made: 1 })).theirs).toBe(3);
  const [x, y] = await Promise.all([ask({ op: 'claim', ...seat(b), moves: way }), ask({ op: 'claim', ...seat(a), moves: way })]);
  expect([x.won, y.won].filter(Boolean)).toHaveLength(1);
  expect(x.won).toBe(true);
  expect(y).toMatchObject({ status: 'done', won: false, reason: 'made' });
  expect(y.took).toBeGreaterThan(9000);
  expect(y.theirs).toBe(way.length);
});

test('a false claim, a wrong key and rubbish change nothing', async () => {
  const a = await ask({ op: 'find' }); await ask({ op: 'find' }); await begin();
  expect((await referee(JSON.stringify({ op: 'claim', ...seat(a), moves: [['stone', 'wood', TARGET]] }), rpc)).status).toBe(400);
  expect(await ask({ op: 'claim', match: a.match, key: a.match, moves: way })).toEqual({ error: 'gone' });
  expect((await referee('nonsense', rpc)).status).toBe(400);
  expect((await referee('null', rpc)).status).toBe(400);
  expect((await ask({ op: 'tick', ...seat(a), made: 0 })).status).toBe('playing');
});

test('leaving, or 30 seconds of silence, gives the race to the other', async () => {
  const a = await ask({ op: 'find' }), b = await ask({ op: 'find' });
  await ask({ op: 'leave', ...seat(a) });
  expect(await ask({ op: 'tick', ...seat(b), made: 0 })).toMatchObject({ status: 'done', won: true, reason: 'left' });
  const c = await ask({ op: 'find' }); await ask({ op: 'find' });
  await db.exec("update online_matches set seen2 = now() - interval '31 seconds' where status = 'playing'");
  expect(await ask({ op: 'tick', ...seat(c), made: 0 })).toMatchObject({ status: 'done', won: true, reason: 'left' });
});

test('each player is shown the other one\'s record and scale; rubbish becomes zeros', async () => {
  const a = await ask({ op: 'find', card: { k: 0.51234, w: 3, d: 1, l: 2 } });
  const b = await ask({ op: 'find', card: { k: 'x', w: -4, d: 1.5, name: 'Bob' } });
  expect(b.them).toEqual({ k: 0.512, w: 3, d: 1, l: 2 });
  expect((await ask({ op: 'tick', ...seat(a), made: 0 })).them).toEqual({ k: 0, w: 0, d: 0, l: 0 });
  expect(b.limit).toBe(600_000);
});

test('after ten minutes it is a draw, for a late claim too', async () => {
  for (const op of ['tick', 'claim']) {
    const a = await ask({ op: 'find' }), b = await ask({ op: 'find' });
    await db.exec("update online_matches set starts_at = now() - interval '599 seconds' where status = 'playing'");
    expect((await ask({ op: 'tick', ...seat(a), made: 0 })).status).toBe('playing');
    await db.exec("update online_matches set starts_at = now() - interval '601 seconds' where status = 'playing'");
    expect(await ask({ op, ...seat(a), made: 1, moves: way })).toMatchObject({ status: 'done', reason: 'time', won: null, took: 600_000 });
    expect(await ask({ op: 'claim', ...seat(b), moves: way })).toMatchObject({ status: 'done', reason: 'time', won: null });
  }
});

test('again: both end up in one new race', async () => {
  const a = await ask({ op: 'find' }), b = await ask({ op: 'find' }); await begin();
  await ask({ op: 'claim', ...seat(a), moves: way });
  const [x, y] = await Promise.all([ask({ op: 'again', ...seat(b) }), ask({ op: 'again', ...seat(a) })]);
  expect(x.match).toBe(y.match);
  expect(x.match).not.toBe(a.match);
  expect(y.status).toBe('playing');
});

test('at most 100 open matches', async () => {
  await db.exec("insert into online_matches (target, code) select 'x', 'c' || g from generate_series(1, 100) g");
  expect(await ask({ op: 'find' })).toEqual({ error: 'full' });
});

test('browser roles can neither read the table nor call a function', async () => {
  for (const q of ['select * from public.online_matches', "select public.online_find('x', '{}')"]) {
    await db.exec('set role anon');
    await expect(db.query(q)).rejects.toThrow(/permission denied/);
    await db.exec('reset role');
  }
});

test('a hand is ranked among all that were counted, once for each seat', async () => {
  await db.exec('delete from online_pace');
  const a = await ask({ op: 'room' }), b = await ask({ op: 'room' }), c = await ask({ op: 'room' });
  expect(await ask({ op: 'pace', ...seat(a), ms: 900 })).toEqual({ place: 1, of: 1 });
  expect(await ask({ op: 'pace', ...seat(b), ms: 700 })).toEqual({ place: 1, of: 2 });
  expect(await ask({ op: 'pace', ...seat(c), ms: 1200 })).toEqual({ place: 3, of: 3 });
  expect(await ask({ op: 'pace', ...seat(c), ms: 800 })).toEqual({ place: 2, of: 3 });
  expect(await ask({ op: 'pace', ...seat(c), ms: 800 })).toEqual({ place: 2, of: 3 });
  expect(await ask({ op: 'pace', ...seat(a), key: b.key, ms: 500 })).toEqual({ error: 'gone' });
  for (const ms of [5, 99999, 'x', null, 800.5]) expect(await ask({ op: 'pace', ...seat(a), ms })).toEqual({ error: 'bad_request' });
});
