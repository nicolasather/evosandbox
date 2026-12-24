import { ANIMALS, animalsAt, factsAt, kinAt, kindsAt, on, people, rareAt, rowsAt, untilUs, versus } from '../story';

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
    expect(at(1804, 'people')).toBe('1 billion'); expect(at(2022, 'people')).toBe('8 billion'); expect(at(2023, 'life')).toBe('73 years'); expect(at(1900, 'life')).toBe('32 years'); expect(at(1750, 'air')).toBe('278 ppm'); expect(at(-20000, 'sea')).toBe('125 m lower');
    expect(rowsAt(2025, 0.73).find(r => r.id === 'power')!.value).toMatch(/^2,4\d\d watts$/);
    expect(kindsAt(-240000)).toEqual(expect.arrayContaining(['Homo sapiens', 'Neanderthals', 'Homo naledi', 'Homo erectus'])); expect(kindsAt(-20000)).toEqual(['Homo sapiens']);
  });
  it('nobody is alive after the last one has died, and today nothing on the list is', () => {
    for (const a of ANIMALS) { expect(a.gone).toBeGreaterThan(a.from); expect(animalsAt(a.gone).alive).not.toContain(a); expect(animalsAt(a.gone - 1).alive).toContain(a); }
    expect(animalsAt(2025).alive).toEqual([]); expect(animalsAt(2025).lost.map(a => a.n)).toContain('Thylacine'); expect(rareAt(2025).length).toBeGreaterThan(3); expect(rareAt(1800)).toEqual([]);
    expect(animalsAt(-20000).alive.map(a => a.n)).toEqual(expect.arrayContaining(['Woolly mammoth', 'Cave lion', 'Dodo']));
  });
  it('says how a figure stands beside today', () => {
    expect(versus(280, 425)).toMatchObject({ text: '34% less than today', way: 'less' }); expect(versus(1000, 425)).toMatchObject({ text: '135% more than today', way: 'more' }); expect(versus(2500, 425).text).toBe('5.9 times today');
    expect(versus(9, 15, 'degrees').text).toBe('6 °C colder than today'); expect(versus(425, 425).way).toBe('same'); expect(versus(0, 21).way).toBe('less');
    const air = rowsAt(-700000, 0.1).find(r => r.id === 'air')!; expect(air.vs!.text).toBe('29 to 58% less than today'); expect(rowsAt(2025, 0.73).every(r => !r.vs)).toBe(true);
    for (const y of YEARS) for (const r of rowsAt(y, 0.4)) if (r.vs) { expect(r.vs.text).not.toMatch(/NaN|undefined|Infinity/); expect(Math.max(r.vs.then ?? 1, r.vs.now ?? 1)).toBe(1); }
  });
  it('knows which kind of human is us, and how long until we come', () => {
    expect(kinAt(-240000)[0]).toMatchObject({ n: 'Homo sapiens', role: 'us' }); expect(kinAt(-240000).filter(k => k.role === 'us')).toHaveLength(1); expect(kinAt(-700000).some(k => k.role === 'us')).toBe(false);
    expect(untilUs(-700000)).toMatch(/400,000 years/); expect(untilUs(-200000)).toBeNull();
  });
  it('every fact, animal and human can be gone to', () => {
    for (const y of YEARS) { for (const near of [true, false]) for (const f of factsAt(y, near)) expect(f.place?.p).toHaveLength(2); for (const a of [...animalsAt(y).alive, ...animalsAt(y).lost, ...kinAt(y)]) expect(a.p).toHaveLength(2); }
  });
  it('reads between two figures', () => { expect(on([[0, 10], [10, 20]], 5)).toBe(15); expect(on([[0, 10], [10, 1000]], 5, true)).toBeCloseTo(100); expect(on([[0, 1], [1, 2]], -1)).toBeNull(); expect(people(8231613070)).toBe('8.2 billion'); });
});
