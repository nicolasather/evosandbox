import '@/lib/expansion/envOn'; // every item of the game, as the players have it
import { RaceClient, type Send } from '../race';
import { ARENA_IDS, makes, START, TARGET } from '../arena';
import { record } from '../record';
import { raceEngine } from '../engine';
import { playDb } from '@/lib/processing/assemble';

const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const base = { match: 'm', key: 'k', target: TARGET, theirs: 0 };
beforeEach(() => { jest.useFakeTimers(); window.sessionStorage.clear(); window.localStorage.clear(); record.forget(); });
afterEach(() => jest.useRealTimers());

function make(answer: Send) { let t = 0; const c = new RaceClient(answer, () => t); return { c, at: (n: number) => { t = n; } }; }

test('nothing can be combined before the start; the target raises a claim until it is answered', async () => {
  let down = true; const ops: string[] = [];
  const { c, at } = make(async b => {
    const { op } = b as { op: string }; ops.push(op);
    if (op === 'claim') { if (down) { down = false; throw new Error('net'); } return { ...base, status: 'done', won: true, reason: 'made', took: 5000 }; }
    return { ...base, status: 'playing', startsIn: 6000 };
  });
  void c.find(); await flush();
  expect(c.state.phase).toBe('racing');
  expect(c.combine('fiber', 'fiber')).toBeNull();
  at(6001);
  for (let round = 0; round < 6 && !c.state.claiming; round++)
    for (const a of c.state.have) for (const b of c.state.have) if (makes(a, b)) c.combine(a, b);
  expect(c.state.claiming).toBe(true);
  await jest.advanceTimersByTimeAsync(1); await flush();
  expect(c.state.offline).toBe(true);
  await jest.advanceTimersByTimeAsync(300); await flush();
  expect(c.state).toMatchObject({ phase: 'done', won: true, claiming: false });
  expect(ops.filter(o => o === 'claim')).toHaveLength(2);
  expect(record.get()).toMatchObject({ w: 1, d: 0, l: 0 });
});

test('a reload comes back to the same race with the same finds', async () => {
  const answer: Send = async () => ({ ...base, status: 'playing', startsIn: -10 });
  const one = make(answer); void one.c.find(); await flush(); one.at(100);
  const made = one.c.combine(START[3], START[3]); expect(made?.isNew).toBe(true); one.c.stop();
  const two = make(answer); two.c.resume(); await jest.advanceTimersByTimeAsync(1); await flush();
  expect(two.c.state.phase).toBe('racing');
  expect(two.c.state.have).toContain(made!.id);
});

test('pressing Cancel while the answer is on its way gives the seat back', async () => {
  const ops: string[] = []; let give: (w: object) => void = () => {};
  const { c } = make(b => { const { op } = b as { op: string }; ops.push(op); return op === 'find' ? new Promise(r => { give = r; }) : Promise.resolve({}); });
  void c.find(); c.leave(); give({ ...base, status: 'waiting' }); await flush();
  expect(ops).toEqual(['find', 'leave']);
  expect(c.state.phase).toBe('lobby');
});

test('a draw and giving up are kept, each once', async () => {
  const draw = make(async () => ({ ...base, key: 'k1', status: 'done', won: null, reason: 'time', took: 600_000 }));
  void draw.c.find(); await flush();
  expect(draw.c.state).toMatchObject({ phase: 'done', won: null });
  const again = make(async () => ({ ...base, key: 'k1', status: 'done', won: null, reason: 'time', took: 600_000 }));
  void again.c.find(); await flush();
  const quit = make(async () => ({ ...base, key: 'k2', status: 'playing', startsIn: 10 }));
  void quit.c.find(); await flush(); quit.c.leave();
  expect(record.get()).toMatchObject({ w: 0, d: 1, l: 1 });
});

test('the race engine makes exactly what the referee accepts, and never touches the solo save', () => {
  window.localStorage.setItem('evo.sandbox.v1', 'mine');
  const e = raceEngine(playDb);
  expect(e.order).toEqual([...START]);
  let grew = true;
  while (grew) {
    grew = false;
    const have = [...e.order];
    for (const a of have) for (const b of have) {
      const r = e.combineMany([a, b]), want = makes(a, b);
      expect(r.status === 'new' || r.status === 'known' ? r.node.id : null).toBe(want);
      if (r.status === 'new') grew = true;
    }
  }
  expect(new Set(e.bag)).toEqual(new Set(ARENA_IDS));
  e.reset();
  expect(window.localStorage.getItem('evo.sandbox.v1')).toBe('mine');
});
