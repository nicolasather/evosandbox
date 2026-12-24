import { ANIMALS, animalsAt, factsAt, kindsAt, on, people, rareAt, rowsAt } from '../story';

const YEARS = [-3300000, -2000000, -1000000, -240000, -60000, -20000, -8000, -3000, -500, 1, 1000, 1500, 1800, 1900, 1950, 1990, 2025, 2080, 3000];
describe('what the world was like', () => {
  it('has something to say in every age, and never a broken figure', () => {
    for (const y of YEARS) {
      const rows = rowsAt(y, y < 0 ? 0.2 : 0.7); expect(rows.length).toBeGreaterThan(1); for (const r of rows) expect(`${r.value} ${r.note ?? ''}`).not.toMatch(/NaN|undefined|null|Infinity/);
      for (const near of [true, false]) expect({ y, n: factsAt(y, near).length > 5 }).toEqual({ y, n: true });
      const z = animalsAt(y); if (y < 2000) expect(z.alive.length + z.lost.length).toBeGreaterThan(0);
    }
  });
  it('the figures are the known ones', () => {
    const at = (y: number, id: string) => rowsAt(y, 0.7).find(r => r.id === id)?.value;
    expect(at(1804, 'people')).toBe('1 billion'); expect(at(2022, 'people')).toBe('8 billion'); expect(at(2023, 'life')).toBe('73 years'); expect(at(1900, 'life')).toBe('32 years'); expect(at(1750, 'air')).toBe('278 ppm'); expect(at(-20000, 'sea')).toBe('125 m lower than today');
    expect(rowsAt(2025, 0.73).find(r => r.id === 'power')!.value).toMatch(/^2,4\d\d watts$/);
    expect(kindsAt(-240000)).toEqual(expect.arrayContaining(['Homo sapiens', 'Neanderthals', 'Homo naledi', 'Homo erectus'])); expect(kindsAt(-20000)).toEqual(['Homo sapiens']);
  });
  it('nobody is alive after the last one has died, and today nothing on the list is', () => {
    for (const a of ANIMALS) { expect(a.gone).toBeGreaterThan(a.from); expect(animalsAt(a.gone).alive).not.toContain(a); expect(animalsAt(a.gone - 1).alive).toContain(a); }
    expect(animalsAt(2025).alive).toEqual([]); expect(animalsAt(2025).lost.map(a => a.n)).toContain('Thylacine'); expect(rareAt(2025).length).toBeGreaterThan(3); expect(rareAt(1800)).toEqual([]);
    expect(animalsAt(-20000).alive.map(a => a.n)).toEqual(expect.arrayContaining(['Woolly mammoth', 'Cave lion', 'Dodo']));
  });
  it('reads between two figures', () => { expect(on([[0, 10], [10, 20]], 5)).toBe(15); expect(on([[0, 10], [10, 1000]], 5, true)).toBeCloseTo(100); expect(on([[0, 1], [1, 2]], -1)).toBeNull(); expect(people(8231613070)).toBe('8.2 billion'); });
});
