import { atRail, howMany, RAIL, sizeWords, STOPS, THINGS, ZONES } from '../things';
describe('the journey through all sizes', () => {
  it('has more than twice as many things as the fullest scale on the web (365)', () => { expect(THINGS.length).toBeGreaterThan(730); });
  it('goes from small to large, each with something to tell', () => { for (let i = 1; i < THINGS.length; i++) expect(STOPS[i]).toBeGreaterThanOrEqual(STOPS[i - 1]); for (const t of THINGS) { expect([t.n, t.more.length >= 2]).toEqual([t.n, true]); expect(t.t.length).toBeGreaterThan(15); expect(t.n.length).toBeLessThan(52); } });
  it('names nothing twice', () => { const n = THINGS.map(t => t.n.toLowerCase()), i = THINGS.map(t => t.id); expect(n.filter((q, k) => n.indexOf(q) !== k)).toEqual([]); expect(new Set(i).size).toBe(i.length); });
  it('keeps the zones together, and none is empty', () => { const order = THINGS.map(t => ZONES.findIndex(z => z.id === t.zone)); expect([...order].sort((a, b) => a - b).join() === order.join()).toBe(true); for (const z of ZONES) expect([z.id, THINGS.filter(t => t.zone === z.id).length > 5]).toEqual([z.id, true]); });
  it('finds a thing again from its place on the rail', () => { expect(RAIL[0]).toBe(0); expect(RAIL[RAIL.length - 1]).toBeCloseTo(1); for (let i = 1; i < RAIL.length; i++) expect(RAIL[i]).toBeGreaterThan(RAIL[i - 1]); for (const i of [0, 17, 400, THINGS.length - 1]) expect(atRail(RAIL[i])).toBe(i); });
  it('says sizes in words', () => { expect(sizeWords(1.7)).toBe('1.7 m'); expect(sizeWords(12742000)).toBe('12,742 km'); expect(sizeWords(9.461e20)).toBe('100,000 light years'); expect(sizeWords(1.6e-35)).toBe('1.6 x 10^-35 m'); });
  it('counts how many fit', () => { expect(howMany(1.27e7, 1.4e8)).toBe('11'); expect(howMany(1.7, 1.39e9)).toBe('820 million'); });
});
