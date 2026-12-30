import { headTurn } from '../headTurn';
import { yearOnTheWay, yearWords } from '../warp';

test('a head turns towards the pointer and never past its neck', () => {
  expect(headTurn(0, 0)).toEqual({ x: 0, y: 0 });
  expect(headTurn(400, 0).x).toBeGreaterThan(0.4); expect(headTurn(-400, 0).x).toBeLessThan(-0.4); expect(headTurn(0, 300).y).toBeGreaterThan(0.4);
  for (const d of [1, 50, 900, 90_000]) { const t = headTurn(d, -d); expect(Math.abs(t.x)).toBeLessThanOrEqual(1); expect(Math.abs(t.y)).toBeLessThanOrEqual(1); }
});
test('the counter in the tunnel only runs forwards, from the first tools to today', () => {
  let last = -Infinity; for (let u = 0; u <= 1.0001; u += 0.01) { const y = yearOnTheWay(u); expect(y).toBeGreaterThanOrEqual(last); last = y; }
  expect(Math.round(yearOnTheWay(1))).toBe(2026); expect(yearWords(yearOnTheWay(0))).toBe('3,300,000 BCE'); expect(yearWords(1879.4)).toBe('1879'); expect(yearWords(-18_004)).toBe('18,000 BCE');
});
