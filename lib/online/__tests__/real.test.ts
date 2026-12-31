/** @jest-environment node */
/* The race on the whole catalogue: what the table says can really be done at the bench, step by step, with the number going down by one each time. */
import '@/lib/expansion/envOn'; // every item of the game, as the players have it
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { playDb } from '@/lib/processing/assemble';
import { recipeIndex } from '@/lib/recipe-index';
import { raceEngine } from '../engine';
import { guideOf } from '../guide';
import { FAR, LADDER, rungOf } from '../ladder';
import { draw, provesGoal } from '../server';
import { Book, fitPaths, packPaths, packReferee } from '../table';

const t = recipeIndex(playDb), paths = fitPaths(t, playDb.primitives, new Uint8Array(gunzipSync(readFileSync('data/online/paths.bin.gz'))));
const g = guideOf(playDb, 'x', packPaths(paths)), book = new Book(packReferee(t, playDb.primitives, paths));
let seed = 7; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('nearly every item has a number', () => {
  expect(paths.num.filter(n => n > 0).length / playDb.nodes.length).toBeGreaterThan(0.9);
  LADDER.forEach((_, k) => expect(book.size(k)).toBeGreaterThan(300));
});

test.each(LADDER.map((r, k) => [r.id, k] as const))('%s: a dozen items drawn at random can be made, one step at a time', (id, k) => {
  for (let n = 0; n < 12; n++) {
    const goal = draw(book, id, dice), have = new Set([...g.start, ...goal.kit]), moves: number[][] = [];
    let plan = g.plan(goal.t, have)!, left = plan.length;
    expect(rungOf(goal.n)).toBe(k);
    if (goal.n < FAR) { expect(left).toBeLessThanOrEqual(goal.n); expect(left).toBeGreaterThan(goal.n * 0.9 - 1); } else { expect(left).toBeGreaterThanOrEqual(18); expect(left).toBeLessThanOrEqual(34); }
    while (left) {
      const s = plan.find(x => g.pieces(x.row).every(p => have.has(p)))!, pieces = g.pieces(s.row);
      expect(g.make(pieces)).toBe(s.item); moves.push([...pieces, s.item]); have.add(s.item);
      plan = g.plan(goal.t, have, plan, 14)!; expect(plan.length).toBeLessThanOrEqual(left - 1); left = plan.length;
    }
    expect(provesGoal(book, goal, moves)).toBe(true);
    if (n) continue;
    const e = raceEngine(playDb, goal.kit.map(g.id)); // the bench says the same
    expect(e.order).toEqual([...g.start, ...goal.kit].map(g.id));
    for (const m of moves) expect(e.combineMany(m.slice(0, -1).map(g.id))).toMatchObject({ status: 'new', node: { id: g.id(m[m.length - 1]) } });
    expect(e.found.has(g.id(goal.t))).toBe(true);
  }
});
