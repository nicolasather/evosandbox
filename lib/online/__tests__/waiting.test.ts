import { average, cold, gapOf, lifeOf, SOME, strike, tickWarmUp, topOf, worth } from '../warmup';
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
test('the average is the time from a thing coming to its being struck, once there are a few', () => {
  let s = cold(0), now = 700; for (let i = 0; i < SOME; i++) { expect(average(s)).toBeNull(); s = tickWarmUp(s, now, ['a'], Math.random); s = strike(s, i, now + 400 + i * 100); now += 5000; }
  expect(average(s)).toBe(600);
});
test('a share of the best is never better than it is', () => { expect(topOf(1, 1)).toBe(100); expect(topOf(1, 1000)).toBe(1); expect(topOf(38, 100)).toBe(38); expect(topOf(100, 100)).toBe(100); });
test('two rings do not lie on each other', () => {
  for (let round = 0; round < 40; round++) { let s = cold(0); for (let t = 700; t < 6000; t += 70) { s = tickWarmUp(s, t, ['a'], Math.random, { w: 1100, h: 200 }); s.sparks.forEach((p, i) => s.sparks.slice(i + 1).forEach(q => expect(Math.hypot((p.x - q.x) * 11, (p.y - q.y) * 2)).toBeGreaterThan(88))); } }
});
