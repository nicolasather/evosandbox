import { frame, layOut, look } from '../beside';
import { breadth, indexOf, THINGS } from '../things';

const you = indexOf('person'), sun = THINGS.findIndex(t => t.n === 'The Sun'), LAST = THINGS.length - 1;
describe('things side by side', () => {
  it('stand next to one another, none over the other, and stay where they are when one more comes', () => {
    const a = layOut([], [you, sun]), b = layOut(a, [you, sun, 0]); expect(b.slice(0, 2)).toEqual(a); const [p, q] = a; expect(q.x - p.x).toBeGreaterThan((breadth(THINGS[you]) + breadth(THINGS[sun])) / 2); expect(layOut(b, [sun]).map(l => l.i)).toEqual([sun]);
  });
  it('are all in the picture at first, at one scale', () => { const l = layOut([], [you, you + 4, you - 6]), v = look(l, you, 0); for (const s of v.seen) expect(Math.abs(s.x) + s.big / 2).toBeLessThan(1.1); expect(v.seen[1].big / v.seen[0].big).toBeCloseTo(breadth(THINGS[you + 4]) / breadth(THINGS[you]), 9); expect(frame(l).m).toBeGreaterThan(0); });
  it('come near one by one, even the smallest beside the largest, without shaking', () => { const l = layOut([], [LAST, 0]); for (const n of [0, 0.5, 0.9, 0.999, 1]) { const s = look(l, 0, n).seen.find(q => q.i === 0)!; expect(Number.isFinite(s.x)).toBe(true); expect(Math.abs(s.x)).toBeLessThan(1.6); } expect(look(l, 0, 1).seen.find(q => q.i === 0)).toMatchObject({ x: 0 }); expect(look(l, 0, 1).seen.find(q => q.i === 0)!.big).toBeCloseTo(1, 6); });
});
