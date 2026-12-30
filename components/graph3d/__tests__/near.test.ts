import { LIT_UP, traceOf } from '../model';
import { Lines, Near } from '../near';

const N = 5000, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const r = Math.sqrt(i) * 2, a = i * 2.4; pos.set([Math.cos(a) * r, 0, Math.sin(a) * r], i * 3); }
const far = (i: number, x: number, z: number) => Math.hypot(pos[i * 3] - x, pos[i * 3 + 2] - z);
describe('what stands near a point', () => {
  const near = new Near(pos, N, 150);
  it('finds the same as looking at every single one', () => {
    for (const [x, z, r] of [[0, 0, 10], [60, -40, 25], [-141, 3, 40], [400, 0, 30]]) { const got: number[] = [], want: number[] = []; near.around(x, z, r, i => got.push(i)); for (let i = 0; i < N; i++) if (far(i, x, z) <= r) want.push(i); expect(got.sort((a, b) => a - b)).toEqual(want); }
  });
  it('finds the nearest that is wanted, or none', () => {
    const odd = (i: number) => i % 97 === 5, want = Array.from({ length: N }, (_, i) => i).filter(odd).sort((a, b) => far(a, 30, 30) - far(b, 30, 30))[0]; expect(near.nearest(30, 30, 900, odd)).toBe(want); expect(near.nearest(30, 30, 900, () => false)).toBe(-1);
  });
});
it('knows the lines of a thing from both ends', () => { const l = new Lines([0, 1, 1, 2, 0, 2], 4), of = (i: number) => { const o: number[] = []; l.of(i, x => o.push(x)); return o.sort(); }; expect(of(0)).toEqual([0, 2]); expect(of(1)).toEqual([0, 1]); expect(of(2)).toEqual([1, 2]); expect(of(3)).toEqual([]); expect(l.n).toBe(3); });
it('a trace of a late invention is cut to the nearest part, and still reaches the beginning', () => {
  const routes = new Map<string, string[]>(); for (let g = 1; g <= 60; g++) for (let k = 0; k < 40; k++) routes.set(`${g}.${k}`, [`${g - 1}.${k}`, `${g - 1}.${(k * 7 + 1) % 40}`]);
  const t = traceOf('60.0', routes, new Map()); expect(t.cut).toBe(true); expect(t.up.size).toBeLessThan(LIT_UP + 70); expect([...t.up].some(x => x.startsWith('0.'))).toBe(true); expect(t.up.has('59.0')).toBe(true);
  expect(traceOf('2.0', routes, new Map()).cut).toBe(false);
});
