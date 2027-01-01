import { aheadFrom, between, aheadPlace, NOW_AT, nowAt, TODAY, onBar, pastPlace } from '../bar';

describe('the bar from 0 to 3', () => {
  it('ends at 3, starts at the first people, and has "Now" where it says', () => {
    expect(onBar(1, 1.2)).toEqual({ past: null, ahead: 3 }); expect(onBar(0, 1.2)).toEqual({ past: 0, ahead: null }); expect(onBar(NOW_AT, 1.2)).toEqual({ past: null, ahead: null });
  });
  it('what is put on it is read back the same', () => {
    for (const k of [0.73, 0.9, 1, 1.5, 2, 2.06, 2.5, 2.94, 3]) expect(onBar(aheadPlace(k, 0.4), 0.4).ahead).toBeCloseTo(k, 9);
    for (const now of [1.2, 2, 2.4]) for (const k of [2.45, 2.9]) expect(onBar(aheadPlace(k, now), now).ahead).toBeCloseTo(k, 9);
    for (const k of [0.1, 0.7, 1.1]) expect(onBar(pastPlace(k, 1.2), 1.2).past).toBeCloseTo(k, 9);
  });
  it('the way ahead begins with the real world of today, with room between Now, Type I and Type II', () => {
    expect(aheadFrom(0.01)).toBe(TODAY); expect(aheadFrom(1.4)).toBe(1.4); expect(aheadPlace(1, 0.01) - NOW_AT).toBeGreaterThan(0.1); expect(aheadPlace(2, 0.01) - aheadPlace(1, 0.01)).toBeGreaterThan(0.1);
  });
  it('one press of an arrow key leaves "Now" on either side', () => { expect(onBar(NOW_AT + 0.01, 1).ahead).not.toBeNull(); expect(onBar(NOW_AT - 0.01, 1).past).not.toBeNull(); });
  it('a world with nothing found yet has no past to look at', () => { expect(onBar(0.3, 0)).toEqual({ past: null, ahead: null }); });
  it('sets the real people of 2027 apart from the world of the player, while that is behind them', () => {
    const [a, b] = between(0.05)!; expect(a).toBe(NOW_AT); expect(b).toBeCloseTo(aheadPlace(TODAY, 0.05), 9); expect(b - a).toBeGreaterThan(0.06);
    expect(onBar(a + 0.02, 0.05)).toEqual({ past: null, ahead: null }); expect(onBar(b - 0.02, 0.05)).toEqual({ past: null, ahead: TODAY }); expect(between(0.9)).toBeNull();
  });
  it('moves the world toward the end as it nears 3, and puts it on the end there', () => {
    expect(nowAt(1.5)).toBe(NOW_AT); expect(nowAt(2)).toBe(NOW_AT); expect(nowAt(2.5)).toBeGreaterThan(0.8); expect(nowAt(3)).toBeCloseTo(1, 9);
    expect(pastPlace(3, 3)).toBeCloseTo(1, 9); expect(onBar(1, 3)).toEqual({ past: null, ahead: null }); expect(onBar(0.5, 3).past).toBeCloseTo(1.5, 9);
    for (const k of [0.5, 2.2, 2.6]) expect(onBar(pastPlace(k, 2.8), 2.8).past).toBeCloseTo(k, 9);
    expect(onBar(aheadPlace(2.9, 2.8), 2.8).ahead).toBeCloseTo(2.9, 9);
  });
});
