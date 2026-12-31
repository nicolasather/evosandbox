import { breadth, howMany, lookAt, PLACES, sizeWords, STOPS, THINGS, ZONES } from '../things';
describe('the journey through all sizes', () => {
  it('goes from small to large, each with something to tell', () => { for (let i = 1; i < THINGS.length; i++) expect(STOPS[i]).toBeGreaterThan(STOPS[i - 1]); for (const t of THINGS) { expect(t.more.length).toBeGreaterThanOrEqual(3); expect(t.t.length).toBeGreaterThan(20); } expect(THINGS.length).toBeGreaterThan(45); });
  it('keeps the zones together', () => { const order = THINGS.map(t => ZONES.findIndex(z => z.id === t.zone)); expect([...order].sort((a, b) => a - b)).toEqual(order); });
  it('lets none stand in another', () => { for (let i = 1; i < THINGS.length; i++) { const r = (k: number) => breadth(THINGS[k]) / 2; expect(PLACES[i] - r(i)).toBeGreaterThan(PLACES[i - 1] + r(i - 1) * 0.999); } });
  it('looks at a thing when it stands before it, and moves without a jump', () => { THINGS.forEach((_, i) => { const l = lookAt(STOPS[i]); expect(l.x / PLACES[i]).toBeCloseTo(1, 6); expect(l.at).toBe(i); }); for (let z = -34; z < 30; z += 0.01) { const a = lookAt(z), b = lookAt(z + 0.01); expect(Math.abs(b.x - a.x) / 10 ** z).toBeLessThan(0.3); } });
  it('says sizes in words', () => { expect(sizeWords(1.7)).toBe('1.7 m'); expect(sizeWords(12742000)).toBe('12,742 km'); expect(sizeWords(9.461e20)).toBe('100,000 light years'); expect(sizeWords(1.6e-35)).toBe('1.6 x 10^-35 m'); });
  it('counts how many fit', () => { expect(howMany(1.27e7, 1.4e8)).toBe('11'); expect(howMany(1.7, 1.39e9)).toBe('820 million'); });
});
