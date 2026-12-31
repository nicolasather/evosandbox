import { STOPS, THINGS } from '../things';
import { along, link, nearest } from '../way';
const all = THINGS.map((_, i) => i), last = all.length - 1;
describe('the line through the Scale', () => {
  it('finds the nearest in a list', () => { expect(nearest([1, 4, 9], 5)).toBe(1); expect(nearest([1, 4, 9], 7)).toBe(2); expect(nearest([1, 4, 9], 99)).toBe(2); });
  it('steps to the neighbour with both sides in sight', () => { const a = link([400], 0, 400, all, [])!, b = link(a.line, a.at, 401, all, [])!; expect(b.line[b.to]).toBe(401); expect(b.line[b.at]).toBe(400); expect(b.to - b.at).toBe(1); expect(b.line).toContain(405); });
  it('jumps far past a few that are built, and never moves what one is looking at', () => {
    const a = link([20], 0, 20, all, [])!, b = link(a.line, a.at, 700, all, [100, 101, 220, 330, 440, 560])!; expect(b.line[b.to]).toBe(700); expect(b.to - b.at).toBeLessThan(24);
    for (const f of [0.3, 0.77]) { const at = b.at + 3 + f, w = along(b.line, at), c = link(b.line, at, 5, all, [100, 330])!, v = along(c.line, c.at); expect(v.z).toBeCloseTo(w.z, 9); for (const s of v.seen.filter(q => q.big > 0.4 && q.big < 3)) { const o = w.seen.find(q => q.i === s.i); if (o) expect(s.x).toBeCloseTo(o.x, 6); } }
  });
  it('says so when the goal lies between the two that one is between', () => { expect(link([10, 200, 201], 0.5, 50, all, [])).toBeNull(); });
  it('walks from end to end without a jump', () => { let l = link([0], 0, 0, all, [])!; for (let n = 1; n <= last; n += 1) { l = link(l.line, l.to, n, all, [])!; expect(l.line[l.to]).toBe(n); const w = along(l.line, l.to); expect(w.at).toBe(n); expect(w.z).toBeCloseTo(STOPS[n], 9); const me = w.seen.find(q => q.i === n)!; expect(Math.abs(me.x)).toBeLessThan(1e-9); expect(me.big).toBeGreaterThan(0.9); expect(w.seen.length).toBeLessThan(12); } });
});
