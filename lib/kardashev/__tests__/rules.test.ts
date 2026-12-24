import '@/lib/expansion/envOn';
import file from '@/data/kardashev/rules.json';
import removed from '@/data/expansion/removed.json';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { buildKardashev } from '../index';
import { gameScale, scaleRules } from '../engine';
import { giftsOf, horizonAt, milestonesUpTo, nextMilestone, reachable, scaleFor, timeLock } from '../rules';
import { kardashevModel } from '../static';
import { liveK } from '../live';

const m = kardashevModel();
const nodes = new Map(playDb.nodes.map(n => [n.id, n]));

describe('the year a civilization can make things from', () => {
  test('at 0.1 nothing made after 2000 BCE', () => {
    expect(horizonAt(0.1)).toBe(-2000);
    const late = playDb.nodes.find(n => typeof n.ds === 'number' && n.ds > -1900 && n.ds < 0)!, early = playDb.nodes.find(n => typeof n.ds === 'number' && n.ds < -2100)!;
    expect(timeLock(late, 0.1)?.message).toMatch(/^Too early\. This belongs to .* BCE, and your world stands at 0\.100\./);
    expect(timeLock(early, 0.1)).toBeNull();
    expect(timeLock(late, timeLock(late, 0.1)!.opensAt + 1e-6)).toBeNull();
  });
  test('it only moves forward, has an inverse, and ends', () => {
    let last = -Infinity; for (let k = 0; k < 1; k += 0.005) { expect(horizonAt(k)).toBeGreaterThanOrEqual(last); last = horizonAt(k); }
    expect(horizonAt(scaleFor(1700))).toBeCloseTo(1700, 6); expect(horizonAt(5)).toBe(Infinity);
  });
});

describe('milestones', () => {
  test('every listed item exists, and can be made by the time it is given', () => {
    for (const x of file.milestones) for (const id of x.items) { expect([x.k, id, nodes.has(id)]).toEqual([x.k, id, true]); expect([id, (nodes.get(id)!.ds ?? 0) <= horizonAt(x.k)]).toEqual([id, true]); }
  });
  test('the list never runs out: steps without one choose for themselves', () => {
    expect(milestonesUpTo(0.35).map(x => x.k)).toEqual([0.1, 0.2, 0.3]);
    expect(nextMilestone(0.3).k).toBe(0.4); expect(nextMilestone(1.05).k).toBe(1.1);
    const auto = giftsOf(nextMilestone(1.05), m, nodes, new Set());
    expect(auto).toHaveLength(file.automatic); expect(new Set(auto).size).toBe(file.automatic);
    expect(giftsOf(nextMilestone(1.05), m, nodes, new Set(auto)).some(id => auto.includes(id))).toBe(false);
    expect(milestonesUpTo(7.25)).toHaveLength(72);
  });
});

test('the Type III item is gone and nothing needs it', () => {
  expect(removed.ids).toContain('kardashev_type_iii_civilization');
  for (const id of removed.ids) { expect(nodes.has(id)).toBe(false); for (const n of playDb.nodes) { expect(n.rec?.some(r => r.includes(id)) ?? false).toBe(false); expect(n.via?.some(v => v.from === id) ?? false).toBe(false); } }
});

describe('Type II', () => {
  test('the Dyson sphere cannot be made by hand and comes by itself at 2', () => {
    const sphere = nodes.get('dyson_sphere')!;
    expect(timeLock(sphere, 1.99)?.reserved).toBe(true);
    // a catalogue so large that the scale passes 2: every number re-fits, and the sphere is given
    const big = buildKardashev(m.eraIds, [...m.items.values(), ...Array.from({ length: 40000 }, (_, i) => ({ id: `n${i}`, era: 'simulation', itemClass: 'future' as const, weight: 9 }))], { startK: m.startK, todayK: m.todayK, eras: {}, frontier: { typeOneAt: 18000, exponent: 0.75 }, forecast: m.forecast });
    expect(big.maxK).toBeGreaterThan(2);
    const rules = scaleRules({ ...big, why: m.why } as typeof m, nodes);
    const held = new Set([...big.items.keys()].filter(id => id !== 'dyson_sphere' && id !== 'kardashev_type_ii_civilization'));
    const given = new Set(milestonesUpTo(1.95).map(x => x.k));
    expect(rules.due(held, given)[0].ids).toEqual(['dyson_sphere', 'kardashev_type_ii_civilization']);
  });
  test('today it is out of reach: with the 11,000 master items the scale passes Type I and stops far below Type II', () => { expect(reachable(m)).toBeLessThan(1.5); expect(reachable(m)).toBeGreaterThan(m.todayK); });
});

test('a whole game with the rules on: no dead end, only the reserved items stay closed', () => {
  const save = jest.spyOn(Engine.prototype, 'save').mockImplementation(() => undefined);
  const e = new Engine(playDb, { scale: gameScale() });
  const given: number[] = [];
  for (let round = 0; round < 200; round++) {
    let made = 0;
    for (const n of e.withinReach(true)) {
      const before = e.found.size;
      for (const r of n.rec ?? []) if (!e.found.has(n.id) && r.every(i => e.holds(i))) e.combineMany(r);
      for (const v of n.via ?? []) if (!e.found.has(n.id) && e.canWork(v)) e.process(v.from, v.action);
      if (e.found.size > before) made++;
    }
    given.push(...e.takeScaleGifts().map(g => g.k));
    if (!made) break;
  }
  save.mockRestore();
  expect(playDb.nodes.filter(n => !e.found.has(n.id)).map(n => n.id).sort()).toEqual(['dyson_sphere', 'kardashev_type_ii_civilization']);
  expect(given.slice(0, 4)).toEqual([0.1, 0.2, 0.3, 0.4]);
  expect(liveK(e).state.k).toBeCloseTo(reachable(m), 6);
}, 120000);

test('milestones are remembered: a reloaded game is not given them twice, and an engine without the rules plays as before', () => {
  localStorage.clear();
  const e = new Engine(playDb, { scale: gameScale() });
  let guard = 0; while (!e.takeScaleGifts().length && guard++ < 60) for (const n of e.withinReach(true)) { for (const r of n.rec ?? []) if (!e.found.has(n.id) && r.every(i => e.holds(i))) e.combineMany(r); for (const v of n.via ?? []) if (!e.found.has(n.id) && e.canWork(v)) e.process(v.from, v.action); }
  e.save();
  const again = new Engine(playDb, { scale: gameScale() }); again.load();
  expect(again.found.size).toBe(e.found.size); expect(again.takeScaleGifts()).toEqual([]);
  expect(new Engine(playDb).timeLock(nodes.get('dyson_sphere')!)).toBeNull();
  localStorage.clear();
}, 60000);
