import { HUMANITY } from '@/lib/news/people';
import { ANIMALS, FUTURE, factsAt, folkAt, futureAt, livesAt, mightAt, rowsAt } from '@/lib/kardashev/story';
import { DEEP_ANIMALS, eventsAt } from '@/lib/kardashev/deep';
import world from '@/data/earth/world.json';
import { background, subject } from '../cutout';
import { extent, isScene } from '../ground2d';
import { hasShape, shapeOf, shapeSize, thingShape } from '../silhouettes';
import { ofFuture } from '../visit';

describe('beside a person', () => {
  it('every animal and robot has a shape of its own kind, and a size that makes sense', () => {
    for (const a of [...ANIMALS, ...DEEP_ANIMALS]) { const n = shapeOf(a.n); expect({ a: a.n, ok: !!n && hasShape(n) }).toEqual({ a: a.n, ok: true }); const z = shapeSize(n!, a.s[0], a.s[1]); expect(z.w).toBeGreaterThan(0); expect(z.h).toBeLessThan(a.s[1] * 6); const e = extent({ beast: a }); expect(Number.isFinite(e.h + e.w)).toBe(true); }
    for (const a of FUTURE) { expect({ a: a.n, ok: hasShape(a.shape!) }).toEqual({ a: a.n, ok: true }); expect(isScene(a.h!)).toBe(true); expect(ofFuture(a).guess).toBe(true); }
  });
  it('measures what was measured', () => { expect(shapeSize('shark', 'l', 16).w).toBeCloseTo(16); expect(shapeSize('moa', 't', 3.6).h).toBeCloseTo(3.6); expect(shapeSize('mammoth', 's', 3).h).toBeGreaterThan(3); });
  it('knows what the things look like', () => { for (const x of [...world.facts, ...world.tales, ...world.deepFacts] as { f?: { k: string; l: string } }[]) { const t = x.f?.k === 'thing' ? thingShape(x.f.l) : undefined; if (t) expect(hasShape(t.shape)).toBe(true); } expect(thingShape('Lucy')?.shape).toBe('apeman'); });
});
describe('cutting a picture free', () => {
  const paint = (back: (x: number, y: number) => number[]) => { const w = 40, h = 30, d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = x > 10 && x < 30 && y > 8 && y < 22 ? [90, 60, 40] : back(x, y); d.set([...c, 255], (y * w + x) * 4); } return { d, w, h }; };
  it('takes an animal off white', () => { const { d, w, h } = paint(() => [252, 250, 251]), s = subject(background(d, w, h)!, w, h)!; expect([s.x0, s.y0, s.x1, s.y1]).toEqual([11, 9, 29, 21]); });
  it('leaves a photograph alone', () => { const { d, w, h } = paint((x, y) => [(x * 37) % 255, (y * 53) % 255, 90]); expect(background(d, w, h)).toBeNull(); });
});
describe('times to come and the strongest', () => {
  it('there is always something about after 2030, robots and animals', () => { for (const y of [2035, 2101, 2300, 2999, 5000]) { const f = futureAt(y); expect(f.length).toBeGreaterThan(3); } expect(futureAt(2101).some(a => a.robot)).toBe(true); expect(futureAt(2101).some(a => !a.robot)).toBe(true); expect(futureAt(2000)).toEqual([]); });
  it('the way from today to Type II is as full as the way to today', () => {
    for (let y = 2050; y <= 5100; y += 50) { const facts = [...factsAt(y, true), ...factsAt(y, false)], near = eventsAt(y).length; expect({ y, beings: futureAt(y).length > (y < 2150 ? 8 : 25), facts: new Set(facts.map(f => f.t)).size > 20, rows: rowsAt(y, 1).length >= 9, might: !!mightAt(y) }).toEqual({ y, beings: true, facts: true, rows: true, might: true }); expect(near).toBeGreaterThan(0); for (const r of rowsAt(y, 1)) expect(`${r.value}${r.note}`).not.toMatch(/NaN|Infinity/); }
    const gap = HUMANITY.filter(s => s.y > 2025 && s.y <= 5118).map(s => s.y); for (let i = 1; i < gap.length; i++) expect(gap[i] - gap[i - 1]).toBeLessThan(125); expect(new Set(HUMANITY.map(s => s.y)).size).toBe(HUMANITY.length);
    expect(new Set(FUTURE.map(a => a.n)).size).toBe(FUTURE.length); for (const a of FUTURE) expect(a.gone).toBeGreaterThan(a.from);
  });
  it('and so is the way from there to Type III, with something new all along', () => {
    for (const y of [5200, 6000, 8000, 12000, 20000, 45000, 90000, 200000, 400000, 765118]) { const f = futureAt(y); expect({ y, new_: f.slice(0, 3).every(a => a.from > y * 0.4), robot: f.some(a => a.robot), events: eventsAt(y).length > 0, lives: livesAt(y).length > 8 }).toEqual({ y, new_: true, robot: true, events: true, lives: true }); for (const r of rowsAt(y, 2.5)) expect(`${r.value}${r.note}`).not.toMatch(/NaN|Infinity|undefined|nobody knows/); }
  });
  it('tells more of a life than its length, at every time, and marks what is a guess', () => {
    for (const y of [-3e6, -4e5, -20000, -3000, 100, 1500, 1820, 1900, 1975, 2025, 2060, 2371, 3000, 5118, 50000, 765118]) { const g = folkAt(y), all = g.flatMap(q => q.sides); expect({ y, groups: g.length, enough: all.length >= 11 }).toEqual({ y, groups: 3, enough: true }); expect(new Set(all.map(s => s.id)).size).toBe(all.length); for (const s of all) { expect(`${s.value}${s.note ?? ''}`).not.toMatch(/NaN|undefined|\{/); expect([y, s.id, s.guess]).toEqual([y, s.id, y > 2026]); } }
    const at = (y: number, id: string) => folkAt(y).flatMap(g => g.sides).find(s => s.id === id)?.value; expect(at(1965, 'kids')).toBe('about 5.1'); expect(at(1900, 'school')).toBe('1 year'); expect(at(1990, 'poor')).toBe('36 in a hundred');
  });
  it('says what is a guess', () => { const at = (y: number, n: string) => livesAt(y).find(l => l.n === n)!; expect(at(2023, 'People')).toMatchObject({ guess: false }); expect(at(2080, 'People').guess).toBe(false); expect(at(2080, 'Dogs').guess).toBe(true); expect(at(2200, 'People').guess).toBe(true); expect(livesAt(1900)).toEqual([]); });
  it('names the strongest, and nobody where nobody can know', () => { expect(mightAt(-20000)).toBeNull(); expect(mightAt(-1300)!.who).toMatch(/Hittites/); expect(mightAt(1820)!.rows[0]).toMatchObject({ n: 'China', pct: 33, share: 1 }); expect(mightAt(2025)!.rows.map(r => r.n)).toEqual(['China', 'United States', 'India']); expect(mightAt(2050)!.who).toBeUndefined(); expect(mightAt(2500)!.rows).toEqual([]); });
});
