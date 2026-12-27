/** @jest-environment node */
import { readFileSync } from 'node:fs';
import { arrive, coverOf, FROM, lightIn, reach, RIM, shareAt, yearOf } from '../scale';

const file = (n: string) => readFileSync(`public/galaxy/1/${n}`);
const f32 = (b: Buffer, n: number) => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + n * 4));

describe('the road from 2 to 3', () => {
  it('the border only ever moves outwards, from the Sun to the far rim', () => {
    let last = 0; for (let i = 0; i <= 1000; i++) { const r = reach(2 + i / 1000); expect(r).toBeGreaterThan(last); last = r; }
    expect(reach(2)).toBeLessThan(4); expect(reach(3)).toBeCloseTo(RIM, 0); expect(yearOf(2)).toBeCloseTo(FROM, -1);
  });
  it('the light taken is what the number says: 10^(10(K-2)) suns', () => {
    for (const k of [2.3, 2.5, 2.7]) expect((1 + 0.58 * lightIn(reach(k))) / 10 ** (10 * (k - 2))).toBeCloseTo(1, 1);
  });
  it('nothing beyond the border is taken, and near home nearly all is', () => {
    expect(coverOf(101, 0, 100)).toBe(0); expect(arrive(101, 100, 1500)).toBe(0); expect(shareAt(1, 100)).toBeCloseTo(0.95, 3); expect(coverOf(1, 0.99, 100)).toBe(0);
  });
});

describe('the star lists', () => {
  const names = JSON.parse(file('names.json').toString()) as { n: number; names: Record<string, string[]>; planets: Record<string, [string, number, number, number, number, number][]> };
  const things = JSON.parse(file('objects.json').toString()) as [string[], string, number, number, number, number][];
  const at = (n: string) => Number(Object.keys(names.names).find(i => names.names[i].includes(n)));
  it('the first file has the length that its number of stars asks for, and every place is a number', () => {
    const b = file('stars.bin'); expect(b.length).toBe(names.n * 22); expect(f32(b, names.n * 3).every(Number.isFinite)).toBe(true);
  });
  it('well-known stars stand at their distance', () => {
    const p = f32(file('stars.bin'), names.n * 3), d = (n: string) => { const i = at(n) * 3; return Math.hypot(p[i], p[i + 1], p[i + 2]); };
    expect(d('Sirius')).toBeCloseTo(8.6, 1); expect(d('Vega')).toBeCloseTo(25, 0); expect(d('Proxima Centauri')).toBeCloseTo(4.25, 1);
  });
  it('the eight other files hold whole stars', () => { let n = 0; for (let i = 0; i < 8; i++) { const l = file(`more${i}.bin`).length; expect(l % 14).toBe(0); n += l / 14; } expect(n + names.n).toBeGreaterThan(2.4e6); });
  it('the heart of the galaxy, the Messier clusters and the planets of TRAPPIST-1 are there', () => {
    const t = (n: string) => things.find(o => o[0].includes(n)); expect(t('Sagittarius A*')?.slice(2, 5)).toEqual([0, 0, -26000]); for (const m of ['M 13', 'M 42', 'M 45', 'M 57']) expect(t(m)).toBeDefined();
    expect(names.planets[at('TRAPPIST-1')]).toHaveLength(7); expect(things.every(o => o[0].length > 0 && o.slice(2).every(Number.isFinite))).toBe(true);
  });
});
