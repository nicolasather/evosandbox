import { alone, ordinal, outcomeIn, pauseFor, pointsIn, standing, type Player } from '../crowd';
import { LADDER } from '../ladder';
import { RaceClient, type Send } from '../race';
import { cleanCard, record } from '../record';
import { at, guide, ids, wayTo } from '../fixtures/world';

const g = guide(), flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const p = (no: number, place: number, more: Partial<Player> = {}): Player => ({ no, place, ties: 1, left: 3, made: 0, took: null, card: cleanCard(null), gone: false, quiet: false, swap: false, ...more });
beforeEach(() => { jest.useFakeTimers(); window.sessionStorage.clear(); window.localStorage.clear(); record.forget(); });
afterEach(() => jest.useRealTimers());

test('the first wins, the last loses, all between draw; sharing a place is a draw; over a whole crowd that is as much won as lost', () => {
  const all = [1, 2, 3, 4, 5].map(n => p(n, n)); expect(all.map(x => outcomeIn(all, x))).toEqual(['w', 'd', 'd', 'd', 'l']);
  const level = [p(1, 1, { ties: 2 }), p(2, 1, { ties: 2 }), p(3, 3)]; expect(level.map(x => outcomeIn(level, x))).toEqual(['d', 'd', 'l']);
  const left = [p(1, 1), p(2, 2), p(3, 3, { gone: true })]; expect(left.map(x => outcomeIn(left, x))).toEqual(['w', 'd', 'l']);
});
test('points as between two: first has won, last has lost, between is a draw; one when everybody else just left', () => {
  const m10 = LADDER[3], all = [1, 2, 3, 4, 5].map(n => p(n, n)); expect(all.map(x => pointsIn(m10, all, x))).toEqual([6, 4, 4, 4, -2]);
  const three = [1, 2, 3].map(n => p(n, n)); expect(three.map(x => pointsIn(LADDER[0], three, x))).toEqual([2, 1, -1]);
  const lone = [p(1, 1), p(2, 2, { gone: true, ties: 2 }), p(3, 2, { gone: true, ties: 2 })]; expect(alone(lone, lone[0])).toBe(true); expect(lone.map(x => pointsIn(m10, lone, x))).toEqual([1, -2, -2]);
});
test('small things: how often is asked, the names of the places, the order', () => {
  expect([2, 3, 8, 30].map(pauseFor)).toEqual([900, 900, 2000, 3000]); expect([1, 2, 3, 4, 11, 12, 21, 22].map(ordinal)).toEqual(['1st', '2nd', '3rd', '4th', '11th', '12th', '21st', '22nd']);
  expect(standing([p(1, 2), p(2, 1), p(3, 2)]).map(x => x.no)).toEqual([2, 1, 3]);
});

const base = { match: 'm', key: 'k', crowd: true, seat: 2, most: 8, status: 'playing' as const, target: at('raft'), kit: [] as number[], rung: 'm3' as const, round: 1, hints: 0, hintIn: 0, limit: 180_000, startsIn: -10 };
function make(answer: Send) { let t = 0; const c = new RaceClient(async () => g, answer, () => t); return { c, at: (n: number) => { t = n; } }; }

test('a crowd: every call says so; whoever arrives is told their place, it is counted once, and they see the others come in', async () => {
  const sent: Record<string, unknown>[] = []; let players = [p(1, 2, { left: 1 }), p(2, 1), p(3, 3, { left: 4 })], status: 'playing' | 'done' = 'playing', took: number | null = null;
  const { c, at: clock } = make(async b => { sent.push(b as Record<string, unknown>); return { ...base, status, took, players }; });
  void c.find('m3', true); await flush(); clock(10); expect(c.state).toMatchObject({ phase: 'racing', theirLeft: 1, left: 4, crowd: { seat: 2, on: true } });
  for (const m of wayTo(g, at('raft'))) c.combine(...m.slice(0, -1).map(i => ids[i]));
  players = [p(1, 2, { left: 1 }), p(2, 1, { left: 0, took: 9000 }), p(3, 3)]; took = 9000;
  await jest.advanceTimersByTimeAsync(1); await flush(); expect(sent[sent.length - 1]).toMatchObject({ op: 'claim', crowd: true, match: 'm' });
  expect(c.state).toMatchObject({ phase: 'done', won: true, points: 2, took: 9000, crowd: { on: true } }); expect(record.get()).toMatchObject({ w: 1, p: 2, won: ['raft'] });
  players = [p(1, 2, { left: 0, took: 20_000 }), players[1], p(3, 3)]; status = 'done'; const n = sent.length; await jest.advanceTimersByTimeAsync(3000); await flush(); expect(sent.length).toBe(n + 1); expect(sent[n].op).toBe('tick');
  expect(c.state).toMatchObject({ phase: 'done', won: true, crowd: { on: false } }); expect(record.get().w).toBe(1); await jest.advanceTimersByTimeAsync(9000); expect(sent.length).toBe(n + 1);
  await c.again(); expect(sent[n + 1]).toMatchObject({ op: 'again', crowd: true });
});
test('a crowd that waits: only whoever opened the room can start it; a reload comes back to it; far behind the best a hint is still one step', async () => {
  const ops: unknown[] = []; let w: object = { ...base, status: 'waiting', code: 'ABCDE', target: null, seat: 1, host: true, opensIn: null, players: [p(1, 1), p(2, 1), p(3, 1)] };
  const answer: Send = async b => { ops.push((b as { op: string }).op); return w; }, one = make(answer); void one.c.room('m3', true); await flush(); expect(one.c.state).toMatchObject({ phase: 'waiting', code: 'ABCDE', crowd: { host: true, opensAt: null } });
  one.c.start(); await flush(); expect(ops).toContain('begin'); w = { ...w, host: false }; await jest.advanceTimersByTimeAsync(900); await flush(); one.c.start(); expect(ops.filter(o => o === 'begin')).toHaveLength(1); one.c.stop();
  w = { ...base, target: at('boat'), seat: 1, hints: 1, players: [p(1, 2), p(2, 1, { left: 0, took: 5 }), p(3, 3)] }; const two = make(answer); void two.c.resume(); await flush(); await jest.advanceTimersByTimeAsync(1); await flush();
  expect(two.c.state).toMatchObject({ phase: 'racing', crowd: { seat: 1 }, theirLeft: 0 }); expect(two.c.state.hints).toHaveLength(1); two.c.leave(); expect(record.get().l).toBe(1);
});

test('points never go below zero, and a race counted once answers the same again', () => {
  expect(record.add('l', 'first', -2)).toBe(0); expect(record.get().p).toBe(0);
  expect(record.add('w', 'second', 3)).toBe(3); expect(record.add('l', 'third', -2)).toBe(-2);
  expect([record.add('l', 'third', -2), record.get().p, record.get().l]).toEqual([-2, 1, 2]);
});
