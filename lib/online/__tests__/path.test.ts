/** @jest-environment node */
import { headStart } from '../path';
import { drawRung, hintSteps, LADDER, rungOf } from '../ladder';
import { draw, provesGoal } from '../server';
import { fitPaths, keepPaths, nameMark } from '../table';
import { recipeIndex } from '@/lib/recipe-index';
import { at, book, db, guide, ids, paths, wayTo } from '../fixtures/world';

const g = guide(), start = new Set(g.start);

test('a part that is needed twice is made once', () => {
  expect(g.plan(at('raft'), start)).toHaveLength(4); // rope, plank, deck, raft
  expect(g.plan(at('boat'), start)).toHaveLength(6); // rope, plank, cloth, sail, raft (of sail and plank), boat
});

test('a way with three pieces counts too, and what is held is not counted', () => {
  expect(g.plan(at('tent'), start)!.map(s => ids[s.item])).toEqual(['knife', 'tent']);
  expect(g.plan(at('tent'), new Set([...start, at('knife')]))).toHaveLength(1);
  expect(g.plan(at('raft'), new Set([...start, at('raft')]))).toEqual([]);
});

test('whatever is on the plan takes exactly one off, in any order it can be made; anything else takes nothing off', () => {
  const have = new Set(start); let plan = g.plan(at('boat'), have)!;
  expect(g.plan(at('boat'), new Set([...have, at('knife')]), plan)).toHaveLength(6);
  while (plan.length) {
    const can = plan.filter(s => g.pieces(s.row).every(p => have.has(p))), next = can[can.length - 1], before: number = plan.length;
    have.add(next.item); plan = g.plan(at('boat'), have, plan)!;
    expect(plan).toHaveLength(before - 1);
  }
});

test('another way in is found once it is the shorter one', () => {
  // with the sail and a plank in hand the raft is one craft away, though the plan was the deck
  expect(g.plan(at('raft'), new Set([...start, at('sail'), at('plank')]))!.map(s => ids[s.item])).toEqual(['raft']);
});

test('the same shelf gives the same plan every time', () => {
  expect(guide().plan(at('boat'), start)).toEqual(g.plan(at('boat'), start));
});

test('something far away: both are handed what the last thirty things are made of', () => {
  const b = book(), kit = headStart(b, at('far70'), 30);
  expect(kit).toEqual([at('far40')]);
  expect(g.plan(at('far70'), new Set([...start, ...kit]))).toHaveLength(30);
});

test('classes', () => {
  expect([2, 3, 9, 10, 19, 20, 34, 35, 59, 60, 5000].map(n => LADDER[rungOf(n)]?.id)).toEqual([undefined, 'easy', 'easy', 'medium', 'medium', 'hard', 'hard', 'expert', 'expert', 'legend', 'legend']);
  expect(LADDER.reduce((a, r) => a + r.share, 0)).toBe(100);
  expect(LADDER[drawRung(0)].id).toBe('easy'); expect(LADDER[drawRung(0.999)].id).toBe('legend'); expect(LADDER[drawRung(0, 'hard')].id).toBe('hard'); expect(LADDER[drawRung(0, 'nonsense')].id).toBe('easy');
  expect([hintSteps(9, 5), hintSteps(9, 6), hintSteps(5, 9), hintSteps(5, null)]).toEqual([2, 1, 1, 1]);
});

test('only things three steps away or more are drawn, and a claim has to be a real way from what was handed out', () => {
  const b = book(), seen = new Set<string>(); let n = 0.017;
  const dice = () => (n = (n * 9301 + 0.4929) % 1);
  for (let i = 0; i < 3000; i++) { const x = draw(b, null, dice); seen.add(ids[x.t]); expect(x.n).toBeGreaterThanOrEqual(3); expect(rungOf(x.n)).toBe(LADDER.findIndex(r => r.id === x.rung)); }
  for (const id of ids) expect(seen.has(id)).toBe(paths.num[at(id)] >= 3);
  const goal = { t: at('raft'), kit: [] }, way = wayTo(g, goal.t);
  expect(provesGoal(b, goal, way)).toBe(true);
  expect(provesGoal(b, goal, [...way].reverse())).toBe(false);
  expect(provesGoal(b, goal, way.slice(0, -1))).toBe(false);
  for (const lie of [[[0, 1, goal.t]], 'x', [], [[0, 'a', goal.t]], [[goal.t]], null]) expect(provesGoal(b, goal, lie)).toBe(false);
  const far = draw(b, 'legend', () => 0.99), farWay = wayTo(g, far.t, far.kit);
  expect(provesGoal(b, far, farWay)).toBe(true); expect(provesGoal(b, { ...far, kit: [] }, farWay)).toBe(false);
});

test('the kept table finds its items again in a catalogue that has changed', () => {
  const kept = keepPaths(recipeIndex(db), paths), same = fitPaths(recipeIndex(db), db.primitives, kept);
  expect([same.way, same.num, same.left, same.plans.get(at('boat')), same.lost]).toEqual([paths.way, paths.num, paths.left, [...paths.plans.get(at('boat'))!].sort((a, b) => a - b), 0]);
  // two new items in front, and the plank is made in another way now: whatever needs it has no number any more
  const nodes = [{ id: 'new1', rec: [] }, ...db.nodes.map(n => (n.id === 'plank' ? { ...n, rec: [['wood', 'bone']] } : n)), { id: 'new2', rec: [['stone', 'stone']] }];
  const other = { ...db, nodes } as unknown as typeof db, t = recipeIndex(other), fit = fitPaths(t, db.primitives, kept);
  const num = (id: string) => fit.num[t.at.get(id)!];
  expect([num('rope'), num('cloth'), num('far70'), num('plank'), num('deck'), num('raft'), num('boat'), num('new2')]).toEqual([1, 2, 70, 0, 0, 0, 0, 0]);
  expect(fit.lost).toBe(4);
  expect(nameMark('rope')).not.toEqual(nameMark('robe'));
});
