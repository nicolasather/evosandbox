import { aheadPlace, NOW_AT, onBar, pastPlace } from '../bar';

describe('the bar from 0 to 3', () => {
  it('ends at 3, starts at the first people, and has "Now" where it says', () => {
    expect(onBar(1, 1.2)).toEqual({ past: null, ahead: 3 }); expect(onBar(0, 1.2)).toEqual({ past: 0, ahead: null }); expect(onBar(NOW_AT, 1.2)).toEqual({ past: null, ahead: null });
  });
  it('what is put on it is read back the same', () => {
    for (const k of [2, 2.06, 2.5, 2.94, 3]) expect(onBar(aheadPlace(k), 0.4).ahead).toBeCloseTo(k, 9);
    for (const k of [0.1, 0.7, 1.1]) expect(onBar(pastPlace(k, 1.2), 1.2).past).toBeCloseTo(k, 9);
  });
  it('one press of an arrow key leaves "Now" on either side', () => { expect(onBar(NOW_AT + 0.01, 1).ahead).not.toBeNull(); expect(onBar(NOW_AT - 0.01, 1).past).not.toBeNull(); });
  it('a world with nothing found yet has no past to look at', () => { expect(onBar(0.3, 0)).toEqual({ past: null, ahead: null }); });
});
