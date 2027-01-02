import { connectStars, done, joins, least, newBoard } from '../games/connect';
import { tuneFor } from '../games/echo';
import { newHouses, placed, settle, tilt, TURN } from '../games/spin';
import { barAt, biggerQuestion, bonesQuestion, distance, famousQuestion, jokeQuestion, yearAt } from '../games/questions';
const dice = (n: number) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; };
test('Connect: every board has a thread, and the shortest one is made of joined neighbours', () => {
  for (let i = 0; i < 20; i++) { const b = newBoard(dice(i + 1)), q = least(b.signs)!; expect(done(q.path)).toBe(true); expect(q.n).toBe(b.least); for (let k = 1; k < q.path.length; k++) expect(joins(b, q.path[k - 1], q.path[k])).toBe(true); expect(connectStars(b, q.n)).toBe(3); }
});
test('Keep it turning: the heaviest against each other can always be balanced, and no house stands on another', () => {
  const h = newHouses(dice(3)), by = [3, 3, 2, 2, 2, 1, 1, 1], order = by.map((w, k) => h.findIndex((q, i) => q.w === w && by.slice(0, k).filter(x => x === w).length === h.slice(0, i).filter(x => x.w === w).length));
  const at = [0, Math.PI, 1.2, 1.2 + Math.PI, Math.PI / 2 + 1.3, 2.2 + Math.PI, 2.7 + Math.PI, Math.PI * 1.5]; order.forEach((i, k) => { h[i].at = settle(h, i, at[k]); }); expect(placed(h)).toBe(true);
  // a greedy hand: move each to where it helps the most
  for (let t = 0; t < 30; t++) for (const q of h) { const i = h.indexOf(q); let best = q.at!, off = tilt(h).off; for (let a = 0; a < TURN; a += 0.05) { const was = q.at; q.at = settle(h, i, a); const o = tilt(h).off; if (o < off) { off = o; best = q.at; } q.at = was; } q.at = best; }
  expect(tilt(h).off).toBeLessThan(0.05);
});
test('Echo grows by a note a round', () => { expect([0, 1, 2, 3, 4].map(r => tuneFor(r, dice(r + 5)).length)).toEqual([2, 3, 4, 5, 6]); });
test('the bar of years goes both ways', () => { for (const y of [-3_000_000, -10_000, 1, 1800, 2000]) expect(Math.abs(yearAt(barAt(y)) - y)).toBeLessThan(Math.max(1, Math.abs(y) * 0.001)); expect(barAt(2020)).toBeLessThanOrEqual(1.01); });
test('questions have one right answer and get closer', () => {
  const u = new Set<string>(), r = dice(9);
  for (let n = 0; n < 25; n++) { const q = biggerQuestion(n, r, u); if (q.k !== 'pick') throw new Error(); expect(q.opts).toHaveLength(2); const b = bonesQuestion(n, r, u); if (b.k !== 'pick') throw new Error(); expect(new Set(b.opts.map(o => o.id)).size).toBe(4); expect(b.opts[b.right].id).toBe(b.bones); const f = famousQuestion(n, r, u); expect(f.k).toBe('pick'); const j = jokeQuestion(n, r, u); expect(j.k === 'joke' && j.text.length > 5).toBe(true); }
  expect(Math.round(distance([0, 0], [0, 90]))).toBe(10008);
});
