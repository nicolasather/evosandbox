/** @jest-environment node */
/* The race on the whole catalogue: what the table says can really be done at the bench, step by step, with the number going down by one each time. */
import '@/lib/expansion/envOn'; // every item of the game, as the players have it
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { playDb } from '@/lib/processing/assemble';
import { recipeIndex } from '@/lib/recipe-index';
import { raceEngine } from '../engine';
import { guideOf } from '../guide';
import { KIT_MOST, LADDER, rungOf, SHELF } from '../ladder';
import { draw, provesGoal } from '../server';
import { Book, fitPaths, packPaths, packReferee } from '../table';

const t = recipeIndex(playDb), paths = fitPaths(t, playDb.primitives, new Uint8Array(gunzipSync(readFileSync('data/online/paths.bin.gz'))));
const g = guideOf(playDb, 'x', packPaths(paths)), book = new Book(packReferee(t, playDb.primitives, paths));
let seed = 7; const dice = () => (seed = (seed * 48271) % 2147483647) / 2147483647;

test('nearly every item has a number', () => {
  expect(paths.num.filter(n => n > 0).length / playDb.nodes.length).toBeGreaterThan(0.9);
  LADDER.forEach((_, k) => expect(book.size(k)).toBeGreaterThan(300));
});

test.each(LADDER.map((r, k) => [r.id, k] as const))('%s: two dozen items drawn at random can be won, one step at a time, with never more than twenty on the shelf', (id, k) => {
  for (let n = 0; n < 24; n++) {
    const goal = draw(book, id, dice), shelf = new Set([...g.start, ...goal.kit]), moves: number[][] = [], basics = new Set(g.start), e = n ? null : raceEngine(playDb, [...shelf].map(g.id));
    let plan = g.plan(goal.t, shelf)!, left = plan.length;
    expect(rungOf(goal.n)).toBe(k); expect(goal.kit.length).toBeLessThanOrEqual(KIT_MOST); expect(left).toBeLessThanOrEqual(LADDER[k].steps + 2); expect(left).toBeGreaterThanOrEqual(k ? 7 : 3);
    if (goal.n >= 6) expect(goal.crates.length).toBe(2);
    const take = (m: number[]) => {
      const made = m[m.length - 1]; if (e && m.length > 2) expect(e.combineMany(m.slice(0, -1).map(g.id))).toMatchObject({ status: 'new', node: { id: g.id(made) } }); // the bench says the same
      moves.push(m); shelf.add(made); plan = g.plan(goal.t, shelf, plan, 14)!;
      if (shelf.size > SHELF && made !== goal.t) { const out = g.spare(goal.t, [...shelf], plan, new Set([...basics, made])); expect(plan.some(s => g.pieces(s.row).includes(out))).toBe(false); shelf.delete(out); moves.push([out]); }
      e?.hold([...shelf].map(g.id)); expect(plan.length).toBeLessThanOrEqual(left - 1); left = plan.length;
    };
    for (let i = 0; left; i++) {
      const box = i === 2 ? goal.crates[0] : undefined, good = box?.of.find(x => !shelf.has(x) && plan.some(s => s.item === x));
      if (good !== undefined) { take([0, good]); continue; }
      const s = plan.find(x => g.pieces(x.row).every(p => shelf.has(p)))!; expect(g.make(g.pieces(s.row))).toBe(s.item); take([...g.pieces(s.row), s.item]);
    }
    expect(provesGoal(book, goal, moves)).toBe(true); if (e) expect(e.found.has(g.id(goal.t))).toBe(true);
  }
});
