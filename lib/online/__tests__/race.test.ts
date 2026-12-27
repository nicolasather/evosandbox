import { RaceClient, type Send } from '../race';
import { makes, START, TARGET } from '../arena';

const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
const base = { match: 'm', key: 'k', target: TARGET, theirs: 0 };
beforeEach(() => { jest.useFakeTimers(); window.sessionStorage.clear(); });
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
