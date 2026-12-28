/**
 * @jest-environment node
 */
/* The numbers have to answer like reading every recipe does. */
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import { itemOf, ItemMap, recipeIndex } from '@/lib/recipe-index';

const t = recipeIndex(playDb);
const some = playDb.nodes.filter((_, i) => i % 37 === 0).slice(0, 400);

it('is shared by everything that reads the same database', () => { expect(recipeIndex(playDb)).toBe(t); });

it('knows what a set of pieces makes, in any order', () => {
  const first = new Map<string, string>();
  for (const n of playDb.nodes) for (const r of n.rec) { const k = multiKey(r); if (!first.has(k)) first.set(k, n.id); }
  for (const n of some) for (const r of n.rec) expect(t.ids[t.makes[t.find([...r].reverse())]]).toBe(first.get(multiKey(r)));
  expect(t.find(['stone', 'nothing_of_this_name'])).toBe(-1);
});

it('knows what a thing goes into', () => {
  for (const n of some.slice(0, 60)) { const here = playDb.nodes.filter(x => x.rec.some(r => r.includes(n.id))).map(x => x.id); expect(t.uses(t.at.get(n.id)!).map(k => t.ids[k])).toEqual(here); }
}, 300_000);

it('finds an item by name, and reads like a table', () => {
  expect(itemOf(playDb, 'stone')).toBe(playDb.nodes.find(n => n.id === 'stone')); expect(itemOf(playDb, 'nobody')).toBeUndefined();
  const m = new ItemMap(t, i => playDb.nodes[i].n); expect(m.size).toBe(playDb.nodes.length); expect(m.get('stone')).toBe(itemOf(playDb, 'stone')!.n); expect(m.has('nobody')).toBe(false);
});

it('keeps what can be made now in step with what is held', () => {
  const e = new Engine(playDb, { hands: false }); e.waiveEraLock();
  const slow = () => playDb.nodes.filter(n => !e.has(n.id) && e.isRecipeUnlocked(n.id) && n.rec.some(r => r.every(i => e.holds(i)))).map(n => n.id);
  for (let k = 0; k < 12; k++) { const now = e.withinReach(); expect(now.map(n => n.id)).toEqual(slow()); const n = now[(k * 7) % now.length]; e.combineMany(n.rec.find(r => r.every(i => e.holds(i)))!); }
  e.reset(); e.waiveEraLock(); expect(e.withinReach().map(n => n.id)).toEqual(slow());
}, 300_000);
