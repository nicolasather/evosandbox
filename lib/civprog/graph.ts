import type { Discovery, Db } from '@/lib/types';
import type { ItemClass } from '@/lib/classification';
import { ItemMap, type RecipeIndex } from '@/lib/recipe-index';
import type { EraDef, ProgressionData, TechNode, TechStatus, TechView } from './types';

/* Technology prerequisites, taken from the recipes the game already has (playDb). A recipe lists ingredients that must all be
   unlocked first; several recipes are alternatives (the game allows different paths to the same item). No prerequisite is invented. */

/** Weight of a key technology (a world major) against 1 for an ordinary item. Tuning knobs [Giả định]. */
export const MAJOR_WEIGHT = { requiredA: 10, optionalA: 6, tierB: 4 } as const;

export function majorWeight(m: { tier?: string; required: boolean }): number {
  if (m.tier === 'B') return MAJOR_WEIGHT.tierB;
  return m.required ? MAJOR_WEIGHT.requiredA : MAJOR_WEIGHT.optionalA;
}

export function buildProgressionData(
  db: Pick<Db, 'nodes' | 'eras'> & { states?: readonly Discovery[] },
  classOf: (id: string) => ItemClass | undefined,
  majors: ReadonlyArray<{ id: string; required: boolean; tier?: string }>,
): ProgressionData {
  const nodes = new Map<string, TechNode>();
  for (const n of db.nodes) {
    nodes.set(n.id, {
      weight: 1,
      id: n.id, era: n.era, cat: n.cat, depth: typeof n.depth === 'number' ? n.depth : 0,
      itemClass: classOf(n.id) ?? 'real_world',
      recipes: (n.rec ?? []).filter(r => r.length >= 2 && r.length <= 5),
    });
  }
  return withKeys(nodes, db.eras, majors, (id, weight) => { nodes.get(id)!.weight = weight; });
}

/** The same data for the browser's packed database: an item is described when it is asked about. */
export function packedProgressionData(
  db: Pick<Db, 'nodes' | 'eras'>, index: RecipeIndex, classAt: (i: number) => ItemClass,
  majors: ReadonlyArray<{ id: string; required: boolean; tier?: string }>,
): ProgressionData {
  const weights = new Map<string, number>();
  const nodes = new ItemMap<TechNode>(index, i => {
    const n = db.nodes[i];
    return {
      weight: weights.get(n.id) ?? 1, id: n.id, era: n.era, cat: n.cat, depth: typeof n.depth === 'number' ? n.depth : 0, itemClass: classAt(i),
      get recipes() { return index.recipesOf(i).filter(r => r.length >= 2 && r.length <= 5); },
    };
  });
  return withKeys(nodes, db.eras, majors, (id, weight) => { weights.set(id, weight); });
}

function withKeys(nodes: ReadonlyMap<string, TechNode>, list: Db['eras'], majors: ReadonlyArray<{ id: string; required: boolean; tier?: string }>, setWeight: (id: string, w: number) => void): ProgressionData {
  const eras: EraDef[] = list.map((e, index) => ({ id: e.id, index, name: e.name }));
  const anchors = new Map<string, string[]>(eras.map(e => [e.id, []]));
  const keyTechs = new Map<string, string[]>(eras.map(e => [e.id, []]));
  for (const m of majors) {
    const n = nodes.get(m.id);
    if (!n) continue;
    setWeight(m.id, majorWeight(m));
    keyTechs.get(n.era)?.push(m.id);
    if (m.required) anchors.get(n.era)?.push(m.id);
  }
  return { nodes, eras, anchors, keyTechs };
}

/** Status of one item given the set of unlocked ids. Ingredients that are not nodes (worked states) count as available:
 *  they are intermediate steps the game hands out freely, never a tech the civilization has to research. */
export function techView(data: ProgressionData, id: string, unlocked: ReadonlySet<string>): TechView {
  const node = data.nodes.get(id);
  if (!node) return { id, status: 'locked', missing: [] };
  if (unlocked.has(id)) return { id, status: 'unlocked', missing: [] };
  if (node.recipes.length === 0) return { id, status: 'researchable', missing: [] }; // a raw resource has nothing to wait for
  let best: string[] | null = null;
  for (const r of node.recipes) {
    const miss = [...new Set(r.filter(i => data.nodes.has(i) && !unlocked.has(i)))];
    if (best === null || miss.length < best.length) best = miss;
    if (miss.length === 0) break;
  }
  const missing = best ?? [];
  const status: TechStatus = missing.length === 0 ? 'researchable' : missing.length === 1 ? 'near' : 'locked';
  return { id, status, missing };
}

/** Every item the player can make right now. */
export function researchable(data: ProgressionData, unlocked: ReadonlySet<string>, only?: (n: TechNode) => boolean): string[] {
  const out: string[] = [];
  for (const [id, n] of data.nodes) {
    if (unlocked.has(id) || (only && !only(n))) continue;
    if (techView(data, id, unlocked).status === 'researchable') out.push(id);
  }
  return out;
}

/** The set of items that must be unlocked, directly or not, before `id` (following the cheapest recipe at each step). Cycle-safe. */
export function prerequisiteChain(data: ProgressionData, id: string, unlocked: ReadonlySet<string> = new Set()): string[] {
  const seen = new Set<string>();
  const order: string[] = [];
  const walk = (cur: string) => {
    if (seen.has(cur)) return;
    seen.add(cur);
    const node = data.nodes.get(cur);
    if (!node || (cur !== id && unlocked.has(cur))) return;
    let best: readonly string[] | null = null;
    let bestCost = Infinity;
    for (const r of node.recipes) {
      const cost = r.filter(i => data.nodes.has(i) && !unlocked.has(i)).length;
      if (cost < bestCost) { best = r; bestCost = cost; }
    }
    for (const ing of best ?? []) if (data.nodes.has(ing) && !unlocked.has(ing)) walk(ing);
    if (cur !== id) order.push(cur);
  };
  walk(id);
  return order;
}


const remembered = new WeakMap<ProgressionData, { unlocked: ReadonlySet<string>; valid: ReadonlySet<string> }[]>();
const holdsAll = (big: ReadonlySet<string>, small: ReadonlySet<string>) => { for (const x of small) if (!big.has(x)) return false; return true; };

/** The items that are VALID: held, and made through a chain whose every ingredient is itself valid (or is not a tech node, such as a
 *  worked state). An item that is held without its chain (an old or hand-edited save) counts for nothing. Model C rule 2 and 3. */
export function validUnlocked(data: ProgressionData, unlocked: ReadonlySet<string>): Set<string> {
  // the same few questions are asked over and over while the player finds more: what was valid stays valid, so only the rest is looked at
  const known = remembered.get(data) ?? [];
  const same = known.find(k => k.unlocked.size === unlocked.size && holdsAll(unlocked, k.unlocked));
  if (same) return new Set(same.valid);
  const before = known.filter(k => k.unlocked.size < unlocked.size && holdsAll(unlocked, k.unlocked)).sort((a, b) => b.unlocked.size - a.unlocked.size)[0];
  const valid = new Set<string>(before?.valid);
  const held = [...unlocked].filter(id => !valid.has(id) && data.nodes.has(id));
  let changed = true;
  while (changed) {
    changed = false;
    for (const id of held) {
      if (valid.has(id)) continue;
      const rs = data.nodes.get(id)!.recipes;
      if (rs.length === 0 || rs.some(r => r.every(i => !data.nodes.has(i) || valid.has(i)))) { valid.add(id); changed = true; }
    }
  }
  remembered.set(data, [{ unlocked: new Set(unlocked), valid: new Set(valid) }, ...known].slice(0, 2));
  return valid;
}
