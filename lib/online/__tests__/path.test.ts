/** @jest-environment node */
import { headStart } from '../path';
import { hintSteps, KIT_MOST, LADDER, rungOf, SHELF, titleOf, worth } from '../ladder';
import { draw, provesGoal, provesLeft } from '../server';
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

test('something far away: both are handed what the last things are made of, and that is little', () => {
  const b = book(), kit = headStart(b, at('far70'), 12);
  expect(kit).toEqual([at('far58')]);
  expect(g.plan(at('far70'), new Set([...start, ...kit]))).toHaveLength(12);
  expect(headStart(b, at('raft'), 4)).toEqual([]); // near enough: nothing has to be handed out
});

test('the lengths one can choose, and what they are worth', () => {
  expect([2, 3, 9, 10, 19, 20, 59, 60, 5000].map(n => LADDER[rungOf(n)]?.id)).toEqual([undefined, 'm3', 'm3', 'm5', 'm5', 'm8', 'm8', 'm10', 'm10']);
  for (let i = 1; i < LADDER.length; i++) { const [a, b] = [LADDER[i - 1], LADDER[i]]; expect(b.points / b.minutes).toBeGreaterThan(a.points / a.minutes); expect(b.steps).toBeGreaterThan(a.steps); }
  expect([worth(LADDER[2], 'w'), worth(LADDER[2], 'd'), worth(LADDER[2], 'l'), worth(LADDER[2], 'w', true), worth(null, 'w')]).toEqual([4, 2, 0, 1, 0]);
  expect([0, 4, 5, 500].map(titleOf)).toEqual(['Gatherer', 'Gatherer', 'Toolmaker', 'Star sailor']);
  expect([hintSteps(9, 5), hintSteps(9, 6), hintSteps(5, 9), hintSteps(5, null)]).toEqual([2, 1, 1, 1]);
});

const seeded = () => { let n = 0.017; return () => (n = (n * 9301 + 0.4929) % 1); };
test('what is drawn is as long as was asked for; everything three steps away or more can come up', () => {
  const b = book(), seen = new Set<string>(), dice = seeded();
  for (const r of LADDER) for (let i = 0; i < 1500; i++) { const x = draw(b, r.id, dice); seen.add(ids[x.t]); expect(LADDER[rungOf(x.n)].id).toBe(x.rung); expect(x.kit.length).toBeLessThanOrEqual(KIT_MOST); if (b.size(LADDER.indexOf(r))) expect(x.rung).toBe(r.id); }
  for (const id of ids) expect(seen.has(id)).toBe(paths.num[at(id)] >= 3);
  expect(draw(b, 'nonsense', dice).rung).toBe('m5');
});

test('a crate holds things of the way, never the goal, never what ends the race; the same ones do not come up twice while there are others', () => {
  const b = book(), dice = seeded();
  for (let i = 0; i < 300; i++) {
    const x = draw(b, 'm10', dice), plan = g.plan(x.t, new Set([...start, ...x.kit]))!.map(s => s.item), all = [...x.crates.map(c => c.of), x.gift];
    expect(x.crates.map(c => c.at)).toEqual([120, 270]);
    for (const of of all) { expect(of).not.toContain(x.t); for (const it of of) { expect(plan).toContain(it); expect(plan.length - g.plan(x.t, new Set([...start, ...x.kit, it]))!.length).toBeLessThanOrEqual(3); } }
  }
});

const whole = (t: number, kit: number[] = []) => ({ t, kit, crates: [{ at: 60, of: [at('sail'), at('rope')] }], gift: [at('cloth')] });
test('a claim has to be a real way from what was handed out', () => {
  const b = book(), goal = whole(at('raft')), way = wayTo(g, goal.t);
  expect(provesGoal(b, goal, way)).toBe(true);
  expect(provesGoal(b, goal, [...way].reverse())).toBe(false);
  expect(provesGoal(b, goal, way.slice(0, -1))).toBe(false);
  for (const lie of [[[0, 1, goal.t]], 'x', [], [[0, 'a', goal.t]], [[goal.t]], null, [[0, goal.t]], [[]]]) expect(provesGoal(b, goal, lie)).toBe(false);
  const far = draw(b, 'm10', () => 0.99), farWay = wayTo(g, far.t, far.kit);
  expect(provesGoal(b, far, farWay)).toBe(true); expect(provesGoal(b, { ...far, kit: [] }, farWay)).toBe(false);
});

test('a crate counts once, from its time on, for what lay in it; the gift only for whoever got it', () => {
  const b = book(), goal = whole(at('raft')), plank = [at('wood'), at('stone'), at('plank')], end = [at('sail'), at('plank'), at('raft')], took = [plank, [0, at('sail')], end];
  expect(provesGoal(b, goal, took, 60_000)).toBe(true); expect(provesGoal(b, goal, took, 50_000)).toBe(false);
  expect(provesGoal(b, goal, [[0, at('rope')], ...took], 60_000)).toBe(false); expect(provesGoal(b, goal, [plank, [0, at('deck')], end], 60_000)).toBe(false); expect(provesGoal(b, goal, [plank, [1, at('sail')], end], 60_000)).toBe(false);
  const gift = [[9, at('cloth')], [at('fiber'), at('fiber'), at('rope')], [at('rope'), at('cloth'), at('sail')], plank, end];
  expect(provesGoal(b, goal, gift, 9000, true)).toBe(true); expect(provesGoal(b, goal, gift, 9000, false)).toBe(false);
});

test('never more than twenty things on the shelf: what went cannot be used, the four pieces cannot go', () => {
  const b = book(), goal = whole(at('raft')), way = wayTo(g, goal.t), junk = wayTo(g, at('junk16')); // seventeen of them: one too many
  expect(junk).toHaveLength(SHELF - 4 + 1);
  expect(provesGoal(b, goal, [...junk, ...way])).toBe(false);
  let gone = 0; const tidy = [...junk, ...way].flatMap((m, i) => (i >= 16 && gone < 16 ? [m, [junk[gone++][2]]] : [m]));
  expect(provesGoal(b, goal, tidy)).toBe(true);
  expect(provesGoal(b, goal, [way[0], [way[0][2]], ...way.slice(1)])).toBe(false);
  expect(provesGoal(b, goal, [[at('stone')], ...way])).toBe(false);
});

test('of a full shelf goes what the way does not need, what lay there longest first; when all is needed, what is quickest to have again', () => {
  const basics = new Set(g.start), t = at('boat'), have = [...g.start, at('knife'), at('junk0'), at('rope')], plan = g.plan(t, new Set(have));
  expect(ids[g.spare(t, have, plan, basics)]).toBe('knife');
  expect(ids[g.spare(t, [...g.start, at('rope'), at('sail')], g.plan(t, new Set([...g.start, at('rope'), at('sail')])), basics)]).toBe('rope');
  // the raft of sail and plank, both held: the plank is one craft, the sail three
  const two = [...g.start, at('sail'), at('plank')]; expect(ids[g.spare(at('raft'), two, g.plan(at('raft'), new Set(two)), basics)]).toBe('plank');
  expect(g.spare(t, [...g.start], null, basics)).toBe(-1);
});

test('when the time is up the crafts that were left have to be shown', () => {
  const b = book(), goal = whole(at('raft')), way = wayTo(g, goal.t);
  expect(provesLeft(b, goal, way.slice(0, 1), way.slice(1))).toBe(3); expect(provesLeft(b, goal, way, [])).toBe(0);
  expect(provesLeft(b, goal, [], way.slice(1))).toBeNull(); expect(provesLeft(b, goal, [], [])).toBeNull(); expect(provesLeft(b, goal, [], 'x')).toBeNull();
});

test('the kept table finds its items again in a catalogue that has changed', () => {
  const kept = keepPaths(recipeIndex(db), paths), same = fitPaths(recipeIndex(db), db.primitives, kept);
  expect([same.way, same.num, same.left, same.plans.get(at('boat')), same.lost]).toEqual([paths.way, paths.num, paths.left, [...paths.plans.get(at('boat'))!].sort((a, b) => a - b), 0]);
  expect(same.gifts).toEqual(paths.gifts);
  // two new items in front, and the plank is made in another way now: whatever needs it has no number any more
  const nodes = [{ id: 'new1', rec: [] }, ...db.nodes.map(n => (n.id === 'plank' ? { ...n, rec: [['wood', 'bone']] } : n)), { id: 'new2', rec: [['stone', 'stone']] }];
  const other = { ...db, nodes } as unknown as typeof db, t = recipeIndex(other), fit = fitPaths(t, db.primitives, kept);
  const num = (id: string) => fit.num[t.at.get(id)!];
  expect([num('rope'), num('cloth'), num('far70'), num('plank'), num('deck'), num('raft'), num('boat'), num('new2')]).toEqual([1, 2, 70, 0, 0, 0, 0, 0]);
  expect(fit.lost).toBe(4);
  expect(nameMark('rope')).not.toEqual(nameMark('robe'));
});
