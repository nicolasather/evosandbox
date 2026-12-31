import { RaceClient, type Send } from '../race';
import { record } from '../record';
import { at, guide, ids, V, wayTo } from '../fixtures/world';

const g = guide(), flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const base = { match: 'm', key: 'k', status: 'playing' as const, target: at('boat'), kit: [] as number[], rung: 'easy' as const, round: 1, theirs: 0, hints: 0, hintIn: 0, limit: 180_000 };
beforeEach(() => { jest.useFakeTimers(); window.sessionStorage.clear(); window.localStorage.clear(); record.forget(); });
afterEach(() => jest.useRealTimers());

function make(answer: Send) { let t = 0; const c = new RaceClient(async () => g, answer, () => t); return { c, at: (n: number) => { t = n; } }; }
const craft = (c: RaceClient, m: number[]) => c.combine(...m.slice(0, -1).map(i => ids[i]));

test('the number goes down by one with every right craft, and stays where it is with any other', async () => {
  const { c, at: clock } = make(async () => ({ ...base, startsIn: -10 }));
  void c.find(); await flush(); clock(10);
  expect(c.state).toMatchObject({ phase: 'racing', target: 'boat', path: 6, left: 6, rung: 'easy' });
  expect(c.combine('stone', 'bone')).toEqual({ id: 'knife', isNew: true }); // not needed
  expect(c.state.left).toBe(6);
  expect(c.combine('stone', 'fiber')).toBeNull();
  let left = 6;
  for (const m of wayTo(g, at('boat'))) { expect(craft(c, m)?.isNew).toBe(true); expect(c.state.left).toBe(--left); expect(c.combine('stone', 'bone')?.isNew ?? false).toBe(false); }
  expect(c.state.claiming).toBe(true);
});

test('nothing can be combined before the start; the goal raises a claim until it is answered', async () => {
  let down = true; const ops: string[] = []; let claimed: unknown;
  const { c, at: clock } = make(async b => {
    const { op, moves } = b as { op: string; moves: unknown }; ops.push(op);
    if (op === 'claim') { claimed = moves; if (down) { down = false; throw new Error('net'); } return { ...base, status: 'done', won: true, reason: 'made', took: 5000 }; }
    return { ...base, startsIn: 6000 };
  });
  void c.find(); await flush();
  expect(c.combine('fiber', 'fiber')).toBeNull();
  clock(6001);
  for (const m of wayTo(g, at('boat'))) craft(c, m);
  await jest.advanceTimersByTimeAsync(1); await flush();
  expect(c.state.offline).toBe(true);
  await jest.advanceTimersByTimeAsync(300); await flush();
  expect(c.state).toMatchObject({ phase: 'done', won: true, claiming: false });
  expect(claimed).toEqual(wayTo(g, at('boat')));
  expect(ops.filter(o => o === 'claim')).toHaveLength(2);
  expect(record.get()).toMatchObject({ w: 1, d: 0, l: 0 });
});

test('a hint is a craft that takes one off, for where this player stands; it goes away once it is made', async () => {
  let hints = 0, theirLeft: number | null = 7; const ops: string[] = [];
  const { c, at: clock } = make(async b => { const { op } = b as { op: string }; ops.push(op); if (op === 'hint') hints++; return { ...base, startsIn: -10, hints, hintMine: true, hintIn: op === 'hint' ? 30_000 : 0, theirLeft }; });
  void c.find(); await flush(); clock(10);
  craft(c, wayTo(g, at('boat'))[0]);
  c.ask(); await flush();
  expect(c.state.hints).toHaveLength(1);
  c.ask(); await flush(); expect(ops.filter(o => o === 'hint')).toHaveLength(1); // not again so soon
  const h = c.state.hints[0], before = c.state.left!;
  expect(h.half).toBe(false);
  expect(c.combine(...h.pieces)).toEqual({ id: h.made, isNew: true });
  expect(c.state).toMatchObject({ left: before - 1, hints: [] });
  // the other one asks: this player gets one as well; two when they are far behind
  theirLeft = 0; hints++; await jest.advanceTimersByTimeAsync(900); await flush();
  expect(c.state.hints).toHaveLength(2);
});

test('the last step comes in two halves', async () => {
  let hints = 0; const { c, at: clock } = make(async () => ({ ...base, target: at('raft'), kit: [at('deck'), at('rope')], startsIn: -10, hints }));
  void c.find(); await flush(); clock(10);
  expect(c.state).toMatchObject({ left: 1, kit: ['deck', 'rope'] });
  hints = 1; await jest.advanceTimersByTimeAsync(900); await flush();
  expect(c.state.hints).toEqual([{ made: 'raft', pieces: ['deck'], half: true }]);
  hints = 2; await jest.advanceTimersByTimeAsync(900); await flush();
  expect(c.state.hints).toEqual([{ made: 'raft', pieces: ['deck', 'rope'], half: false }]);
});

test('a reload comes back to the same race with the same finds, the same number and the same hints', async () => {
  let hints = 0; const answer: Send = async () => ({ ...base, startsIn: -10, hints });
  const one = make(answer); void one.c.find(); await flush(); one.at(100);
  one.c.combine('fiber', 'fiber'); hints = 1; await jest.advanceTimersByTimeAsync(900); await flush(); one.c.stop();
  expect(one.c.state.hints).toHaveLength(1);
  const two = make(answer); void two.c.resume(); await flush(); await jest.advanceTimersByTimeAsync(1); await flush();
  expect(two.c.state).toMatchObject({ phase: 'racing', left: 5, path: 6, hints: one.c.state.hints, have: one.c.state.have });
  expect(two.c.crafts()).toEqual([['fiber', 'fiber', 'rope']]);
});

test('both agree on another item: the race starts over, an answer from before is not listened to', async () => {
  let w: object = { ...base, startsIn: -10 };
  const { c, at: clock } = make(async () => w);
  void c.find(); await flush(); clock(10); c.combine('fiber', 'fiber'); c.swap(); await flush();
  w = { ...base, round: 2, target: at('tent'), startsIn: 6000 }; await jest.advanceTimersByTimeAsync(900); await flush();
  expect(c.state).toMatchObject({ round: 2, target: 'tent', left: 2, have: ['stone', 'wood', 'bone', 'fiber'] });
  expect(c.combine('stone', 'bone')).toBeNull();
  w = { ...base, startsIn: -500 }; await jest.advanceTimersByTimeAsync(900); await flush();
  expect(c.state.target).toBe('tent');
});

test('pressing Cancel while the answer is on its way gives the seat back', async () => {
  const ops: string[] = []; let give: (w: object) => void = () => {};
  const { c } = make(b => { const { op } = b as { op: string }; ops.push(op); return op === 'find' ? new Promise(r => { give = r; }) : Promise.resolve({}); });
  void c.find(); await flush(); c.leave(); give({ ...base, status: 'waiting' }); await flush();
  expect(ops).toEqual(['find', 'leave']);
  expect(c.state.phase).toBe('lobby');
});

test('the version of the catalogue goes along; an old one is told to reload', async () => {
  let sent: unknown; const { c } = make(async b => { sent = b; return { error: 'old' }; });
  void c.room('hard'); await flush();
  expect(sent).toMatchObject({ op: 'room', rung: 'hard', v: V });
  expect(c.state).toMatchObject({ phase: 'lobby', error: 'The game has been updated. Reload the page to race.' });
});

test('a draw and giving up are kept, each once', async () => {
  for (let i = 0; i < 2; i++) { const { c } = make(async () => ({ ...base, key: 'k1', status: 'done', won: null, reason: 'time', took: 180_000 })); void c.find(); await flush(); expect(c.state).toMatchObject({ phase: 'done', won: null }); }
  const quit = make(async () => ({ ...base, key: 'k2', startsIn: 10 }));
  void quit.c.find(); await flush(); quit.c.leave();
  expect(record.get()).toMatchObject({ w: 0, d: 1, l: 1 });
});
