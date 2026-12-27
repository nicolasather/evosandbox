import { DAILY, dailyEvent, nextDaily } from '../daily';
import { addEvents, emptyFeed, NEWS_CAP, toldIn } from '../feed';

describe('everyday news', () => {
  it('has every line once, short enough for the band, with nothing left to fill in', () => {
    expect(new Set(DAILY.map(d => d.i)).size).toBe(DAILY.length); expect(new Set(DAILY.map(d => d.t)).size).toBe(DAILY.length);
    for (const d of DAILY) { expect(d.t).not.toMatch(/[{}|]/); expect(d.t.length).toBeLessThanOrEqual(150); expect(d.a).toBeLessThan(d.z); }
  });
  it('fits its year, and is never told twice', () => {
    for (const y of [-3.2e6, -1.5e6, -300000, -5000, 1200, 1930, 2020]) {
      const told = new Set<string>(); let recent: string[] = [];
      for (let i = 0; i < 40; i++) for (const d of nextDaily(told, y, 1, recent, 'x')) { expect(d.a).toBeLessThanOrEqual(y); expect(d.z).toBeGreaterThanOrEqual(y); expect(told.has(`d:${d.i}`)).toBe(false); told.add(`d:${d.i}`); recent = [...recent, `d:${d.i}`]; }
      expect(told.size).toBe(40);
    }
  });
  it('says that it is a guess, stays silent about the future, and is remembered after it has left the feed', () => {
    expect(nextDaily(new Set(), 2400, 3, [], 'x')).toEqual([]); const e = dailyEvent(DAILY[0], -2e6, 0.03); expect(e).toMatchObject({ sure: 'guess', kind: 'humanity' });
    let f = addEvents(emptyFeed(), [e]); for (let i = 0; i <= NEWS_CAP; i++) f = addEvents(f, [{ id: `x${i}`, kind: 'discovery', seq: i, headline: 'x', source: 'template' }]);
    expect(f.events.some(x => x.id === e.id)).toBe(false); expect(toldIn(f).has(e.id)).toBe(true);
  });
});
