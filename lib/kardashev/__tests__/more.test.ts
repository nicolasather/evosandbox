import { folkAt, moreAt, type Told } from '../story';

const TABS = ['figures', 'people', 'nature', 'animals'] as const;
const count = (g: Told[]) => g.reduce((n, q) => n + q.sides.length, 0), find = (tab: (typeof TABS)[number], y: number, id: string) => moreAt(tab, y).flatMap(g => g.sides).find(s => s.id === id);
describe('more figures beside the globe', () => {
  it('has plenty to say in every tab at any time there were people', () => {
    for (const y of [-3_300_000, -2_300_000, -300_000, -9000, 1, 1500, 1900, 2025, 2100, 3100, 45_000, 765_000]) for (const t of TABS) expect([t, y, count(moreAt(t, y)) >= 5]).toEqual([t, y, true]);
    for (const t of TABS) expect(count(moreAt(t, 2025))).toBeGreaterThan(12);
  });
  it('says nothing before there were people', () => { for (const t of TABS) expect(count(moreAt(t, -60_000_000))).toBe(0); });
  it('marks what lies ahead as a guess and nothing before it', () => { for (const t of TABS) { expect(moreAt(t, 2400).flatMap(g => g.sides).every(s => s.guess)).toBe(true); expect(moreAt(t, 2020).flatMap(g => g.sides).some(s => s.guess)).toBe(false); } });
  it('writes figures the way they are read', () => {
    expect(find('nature', -3_300_000, 'moon')?.value).toBe('125 km nearer than today'); expect(find('animals', 1900, 'tigers')?.value).toBe('about 100,000'); expect(find('people', 2018, 'earn')?.value).toBe('15,200 dollars'); expect(find('figures', 2024, 'sunny')?.value).toBe('15 in a hundred');
    for (let y = 1800; y < 2030; y += 1) for (const t of TABS) for (const s of moreAt(t, y).flatMap(g => g.sides)) { expect(s.value).not.toMatch(/NaN|undefined|\{\}/); if (s.bar) { expect(s.bar.then).toBeLessThanOrEqual(1.0001); expect(s.bar.now).toBeLessThanOrEqual(1.0001); } }
  });
  it('never falls back to an old row between the last count and the first guess', () => {
    expect(find('people', 2044, 'births')?.value).toBe('251'); expect(find('people', 2044, 'births')?.note).toBe('As it was in 2025.'); expect(find('figures', 2044, 'steel')?.value).toBe('1,880 million tonnes'); expect(find('animals', 2044, 'hives')?.value).toBe('102 million'); expect(find('people', 2044, 'lamp')?.value).toBe('92 in a hundred');
    expect(find('people', 2060, 'births')?.value).toBe('about 260'); expect(find('people', 2044, 'births')?.guess).toBe(true);
  });
  it('left the older figures as they were', () => { expect(folkAt(2025).flatMap(g => g.sides).find(s => s.id === 'kids')?.value).toBe('about 2.2'); });
});
