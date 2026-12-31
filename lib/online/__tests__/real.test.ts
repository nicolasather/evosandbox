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
import { RaceClient } from '../race';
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
    expect(rungOf(goal.n)).toBe(k); expect(goal.kit.length).toBeLessThanOrEqual(KIT_MOST); expect(left).toBeLessThanOrEqual(LADDER[k].steps); expect(left).toBeGreaterThanOrEqual(k ? 7 : 3);
    const take = (m: number[]) => {
      const made = m[m.length - 1]; if (e) expect(e.combineMany(m.slice(0, -1).map(g.id))).toMatchObject({ status: 'new', node: { id: g.id(made) } }); // the bench says the same
      moves.push(m); shelf.add(made); plan = g.plan(goal.t, shelf, plan, 14)!;
      if (shelf.size > SHELF && made !== goal.t) { const out = g.spare(goal.t, [...shelf], plan, new Set([...basics, made])); expect(plan.some(s => g.pieces(s.row).includes(out))).toBe(false); shelf.delete(out); moves.push([out]); }
      e?.hold([...shelf].map(g.id)); expect(plan.length).toBeLessThanOrEqual(left - 1); left = plan.length;
    };
    while (left) {
      const s = plan.find(x => g.pieces(x.row).every(p => shelf.has(p)))!; expect(g.make(g.pieces(s.row))).toBe(s.item); take([...g.pieces(s.row), s.item]);
    }
    expect(provesGoal(book, goal, moves)).toBe(true); if (e) expect(e.found.has(g.id(goal.t))).toBe(true);
  }
});

/* A player who wanders: half of what they make is of no use, the shelf overflows, the page is loaded again in the middle. Whatever they hold, a hint is a
   craft of the shortest way from there, can be made at once, and takes one off. */
test.each(LADDER.map((r, k) => [r.id, k] as const))('%s: every hint fits what is held at that moment and brings the number down', async id => {
  jest.useFakeTimers(); const kept = new Map<string, string>(), store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => { kept.set(k, v); }, removeItem: (k: string) => { kept.delete(k); } };
  (globalThis as { window?: unknown }).window = { sessionStorage: store, localStorage: store };
  let pressed = 0, junk = 0, full = 0;
  for (let n = 0; n < 6; n++) {
    kept.clear(); const goal = draw(book, id, dice); let hints = 0;
    const sit = () => new RaceClient(async () => g, async () => ({ match: `m${n}`, key: 'k', status: 'playing', target: goal.t, kit: goal.kit, rung: id, round: 1, hints, hintMine: true, hintIn: 0, theirLeft: n % 2 ? 0 : 99, limit: 6e6, startsIn: -10 }), () => Date.now());
    let c = sit(); void c.find(id); await jest.advanceTimersByTimeAsync(50);
    for (let turn = 0; turn < 60 && c.state.left; turn++) {
      if (turn % 7 === 5) { // load the page again
        const was = { left: c.state.left, hints: c.state.hints, have: c.state.have }; c.stop(); c = sit(); void c.resume(); await jest.advanceTimersByTimeAsync(50); expect(c.state).toMatchObject(was);
      }
      if (dice() < 0.5) for (let i = 0; i < 400; i++) { // something that makes the way no shorter
        const h = c.state.have, a = h[Math.floor(dice() * h.length)], b = h[Math.floor(dice() * h.length)], m = g.make([g.at(a), g.at(b)]); if (m < 0 || h.includes(g.id(m)) || m === goal.t) continue;
        const before = c.state.left!; c.combine(a, b); expect(c.state.left!).toBeLessThanOrEqual(before); junk++; break;
      }
      if (c.state.have.length === SHELF) full++;
      if (!c.state.left) break;
      if (!c.state.hints.length || c.state.hints[0].half) { hints++; await jest.advanceTimersByTimeAsync(1000); }
      const h = c.state.hints[0], left = c.state.left!; expect(h).toBeDefined(); if (h.half) { expect(left).toBe(1); continue; }
      for (const p of h.pieces) expect(c.state.have).toContain(p);
      expect(c.combine(...h.pieces)).toMatchObject({ id: h.made, isNew: true }); expect(c.state.left!).toBeLessThan(left); pressed++;
    }
    expect(c.state.left).toBe(0); c.stop();
  }
  expect(pressed).toBeGreaterThan(20); expect(junk).toBeGreaterThan(10); if (id === 'm10') expect(full).toBeGreaterThan(0);
  delete (globalThis as { window?: unknown }).window; jest.useRealTimers();
}, 120_000);
