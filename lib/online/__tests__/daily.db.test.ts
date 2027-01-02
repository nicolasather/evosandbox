/** @jest-environment node */
/* The item of the day: the player's side against the real referee and a real PostgreSQL in memory, every migration applied. */
import { localRpc } from '@/tools/online/dev-server';
import { referee, type Rpc } from '../server';
import { DailyRun, dayOf, itemOfDay, LIMIT_MS, scoreOf, type DailyView } from '../daily';
import { at, book, guide, V } from '../fixtures/world';

const store = new Map<string, string>();
const box = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
let rpc: Rpc, sql: (q: string) => Promise<unknown>; const g = guide(), b = book(), target = at('boat');
Object.assign(g, { daily: [target] }); Object.assign(b, { daily: [target] });
beforeAll(async () => { const l = await localRpc(); rpc = l.rpc; sql = q => l.db.query(q); (globalThis as Record<string, unknown>).window = { localStorage: box, sessionStorage: box }; }, 120_000);
const send = async (body: object) => (await referee(JSON.stringify(body), rpc, async v => (v === V ? b : null))).body;
const today = dayOf(Date.now());
beforeEach(() => store.clear());
const solve = (r: DailyRun) => { for (const s of g.plan(target, new Set(g.start))!) r.combine(...g.pieces(s.row).map(g.id)); };
const later = () => new Promise(r => setTimeout(r, 60));

test('the same item for everybody, another each day, and an item that is gone is passed over', () => {
  expect(itemOfDay([7, 8, 9], '2027-01-01')).toBe(7); expect(itemOfDay([7, 8, 9], '2027-01-02')).toBe(8); expect(itemOfDay([7, -1, 9], '2027-01-02')).toBe(9); expect(itemOfDay([7, 8, 9], '2027-01-04')).toBe(7); expect(itemOfDay([], today)).toBe(-1);
});
test('1,000 points, less 40 a craft too many and one a second, never under 100, nothing after 20 minutes', () => {
  expect(scoreOf(0, 0)).toBe(1000); expect(scoreOf(65_999, 2)).toBe(855); expect(scoreOf(900_000, 5)).toBe(100); expect(scoreOf(LIMIT_MS + 1, 0)).toBeNull();
});
test('the first try is ranked; a second one is not, and the day counts once', async () => {
  const days: string[] = [], r = new DailyRun(async () => g, d => days.push(d), () => 'tale-1', send as never);
  await r.look(); expect(r.state).toMatchObject({ phase: 'ready', day: today, path: b.num[target] });
  await r.play(); expect(r.state).toMatchObject({ phase: 'playing', ranked: true }); solve(r); await later();
  expect(r.state).toMatchObject({ phase: 'done', won: true }); expect(r.state.score).toBeGreaterThan(990); expect(days).toEqual([today]);
  const v = r.state.view!; expect(v).toMatchObject({ players: 1, place: 1, done: true }); expect(v.top[0]).toMatchObject({ me: true, face: 'tale-1', made: b.num[target] }); expect(JSON.stringify(v)).not.toContain(store.get('evo.daily.id'));
  const again = new DailyRun(async () => g, () => {}, () => null, send as never); await again.look(); await later(); expect(again.state).toMatchObject({ phase: 'done', score: v.score });
  await again.play(); expect(again.state.ranked).toBe(false); again.stop(); await later();
  expect((await send({ op: 'day_view', id: store.get('evo.daily.id'), day: today }) as DailyView).score).toBe(v.score);
  await r.forget(); expect(((await sql('select * from public.online_daily')) as { rows: unknown[] }).rows).toEqual([]);
});
test('crafts that are not real give no points, and a day nobody began cannot be handed in', async () => {
  const id = '00000000-0000-4000-8000-000000000001'; expect(await send({ op: 'day_done', id, v: V, day: today, moves: [] })).toEqual({ error: 'gone' });
  await send({ op: 'day_start', id, v: V }); expect(await send({ op: 'day_done', id, v: V, day: today, moves: [[0, 1, target]] })).toMatchObject({ done: true, score: null, players: 0 });
});
test('the clock is the server’s, and the time is up after 20 minutes', async () => {
  const id = '00000000-0000-4000-8000-000000000002', moves = g.plan(target, new Set(g.start))!.map(s => [...g.pieces(s.row), s.item]);
  await send({ op: 'day_start', id, v: V }); await sql(`update public.online_daily set started_at = now() - interval '100 seconds' where id = '${id}'`);
  expect(await send({ op: 'day_done', id, v: V, day: today, moves })).toMatchObject({ score: 900 });
  const late = '00000000-0000-4000-8000-000000000003'; await send({ op: 'day_start', id: late, v: V }); await sql(`update public.online_daily set started_at = now() - interval '21 minutes' where id = '${late}'`);
  expect(await send({ op: 'day_done', id: late, v: V, day: today, moves })).toMatchObject({ done: true, score: null });
});
test('without the referee the day is played here, and a reload goes on with it', async () => {
  const days: string[] = [], r = new DailyRun(async () => g, d => days.push(d), () => null, async () => { throw new Error('off'); });
  await r.look(); await r.play(); expect(r.state).toMatchObject({ phase: 'playing', ranked: false }); const s = g.plan(target, new Set(g.start))![0]; r.combine(...g.pieces(s.row).map(g.id));
  const back = new DailyRun(async () => g, d => days.push(d), () => null, async () => { throw new Error('off'); }); await back.look(); expect(back.state).toMatchObject({ phase: 'playing', made: 1, startAt: r.state.startAt });
  solve(back); expect(back.state).toMatchObject({ phase: 'done', won: true }); expect(days).toEqual([today]);
});
test('rows older than 30 days go when a new day is begun', async () => {
  await sql(`insert into public.online_daily (day, id) values ((now() at time zone 'utc')::date - 31, '00000000-0000-4000-8000-000000000009')`); await send({ op: 'day_start', id: '00000000-0000-4000-8000-000000000010', v: V });
  expect(((await sql(`select 1 from public.online_daily where id = '00000000-0000-4000-8000-000000000009'`)) as { rows: unknown[] }).rows).toEqual([]);
});
