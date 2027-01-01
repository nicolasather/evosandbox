import { byDay, dayKey, monthGrid, shares } from '../archive-days';

const at = (d: number, h = 12) => new Date(2026, 11, d, h).getTime();

describe('history by day', () => {
  it('groups by the local day and keeps what has no time apart', () => {
    const days = byDay([{ t: at(31, 23) }, { t: at(31, 0) }, { t: at(30) }, { t: undefined }], x => x.t);
    expect(days.get(dayKey(at(31)))).toHaveLength(2);
    expect(days.get(dayKey(at(30)))).toHaveLength(1);
    expect(days.get('')).toHaveLength(1);
  });

  it('gives whole per cents that add up to a hundred, the best day first, the rest in one', () => {
    const many = [1, 2, 3, 4, 5, 6].flatMap(d => Array.from({ length: d === 6 ? 3 : 1 }, () => ({ t: at(d) })));
    const parts = shares(byDay([...many, { t: undefined }], x => x.t));
    expect(parts[0]).toMatchObject({ day: dayKey(at(6)), count: 3 });
    expect(parts[parts.length - 1]).toMatchObject({ day: '', count: 2 });
    expect(parts.reduce((n, p) => n + p.percent, 0)).toBe(100);
    expect(parts.reduce((n, p) => n + p.count, 0)).toBe(8); // the one without a date is not counted
    expect(shares(new Map())).toEqual([]);
  });

  it('lays a month out in weeks that begin on Monday', () => {
    const dec = monthGrid(2026, 11); // 1 December 2026 is a Tuesday
    expect(dec[0]).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(dec.flat().filter(Boolean)).toHaveLength(31);
    expect(dec.every(w => w.length === 7)).toBe(true);
    expect(monthGrid(2027, 1).flat().filter(Boolean)).toHaveLength(28);
  });
});
