import { cold, gapOf, lifeOf, strike, tickWarmUp, worth } from '../warmup';
import { CHATTER, HOLD_MS, holdLeft, pickAt, PLACES, waitClock } from '../waiting';

test('cancelling is held back for the first five seconds, no longer', () => {
  expect(HOLD_MS).toBe(5000); expect(holdLeft(0)).toBe(5); expect(holdLeft(4001)).toBe(1); expect(holdLeft(5000)).toBe(0); expect(holdLeft(60_000)).toBe(0);
});
test('the clock of the wait', () => { expect(waitClock(0)).toBe('0:00'); expect(waitClock(9999)).toBe('0:09'); expect(waitClock(754_000)).toBe('12:34'); });
test('nothing is said twice in a row', () => {
  for (const list of [PLACES, CHATTER]) for (const seed of [0, 13, 96]) for (let i = 0; i < 60; i++) expect(pickAt<unknown>(list, i, seed)).not.toBe(pickAt<unknown>(list, i + 1, seed));
});
test('the warm-up: things come, are struck for points, and are gone when the ring is shut', () => {
  let n = 0; const dice = () => (n = (n * 7 + 3) % 10) / 10, items = ['a', 'b'];
  let s = cold(0); expect(tickWarmUp(s, 100, items, dice)).toBe(s);
  s = tickWarmUp(s, 700, items, dice); expect(s.sparks).toHaveLength(1);
  s = strike(s, 0, 900); expect(s).toMatchObject({ score: 1, row: 1, hits: 1, sparks: [] }); expect(strike(s, 0, 950)).toBe(s);
  s = tickWarmUp(s, 2000, items, dice); s = tickWarmUp(s, 2000 + lifeOf(1), items, dice); expect(s).toMatchObject({ row: 0, missed: 1, score: 1 });
  expect(worth(4)).toBe(1); expect(worth(5)).toBe(2); expect(lifeOf(500)).toBeGreaterThan(1000); expect(gapOf(500)).toBeGreaterThan(400);
});
