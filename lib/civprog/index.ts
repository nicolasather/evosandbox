import { ITEM_CLASSES, type ItemClass } from '@/lib/classification';
import type { ProgressionData } from './types';

/* CIVILIZATION INDEX: one number, 0..100, plus the parts it is made of, so the owner can see and retune it.
   Weights are an ASSUMPTION (docs/CIVILIZATION_PROGRESSION.md). Frontier items (future, speculative) are reported but never
   add to the 0..100 score, so the index stays comparable with the real historical record. */

export const INDEX_WEIGHTS = { breadth: 0.4, depth: 0.2, era: 0.2, balance: 0.2 } as const;

/** Which sector an item category belongs to. Raw nature (biology) has no sector. */
export const SECTOR_OF_CATEGORY: Readonly<Record<string, string>> = {
  material: 'crafts', technique: 'crafts',
  technology: 'engineering', engineering: 'engineering',
  science: 'knowledge', knowledge: 'knowledge',
  culture: 'society', society: 'society', economy: 'society', media: 'society',
  energy: 'energy', computing: 'information',
};
export const SECTORS = ['crafts', 'engineering', 'knowledge', 'society', 'energy', 'information'] as const;

export interface CivilizationIndex {
  /** 0..100, one decimal */
  score: number;
  parts: { breadth: number; depth: number; era: number; balance: number };
  /** sector id -> share of that sector's real-world items unlocked, 0..1 */
  sectors: Record<string, number>;
  /** unlocked / total per item class */
  byClass: Record<ItemClass, { unlocked: number; total: number }>;
  /** future + speculative items unlocked: shown next to the score, never inside it */
  frontier: number;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** `extra`: runtime AI items the player holds. They are counted per class (so future/speculative ones show as frontier) but never
 *  add to the 0..100 score, whose denominator is the static historical set. */
export function civilizationIndex(data: ProgressionData, unlocked: ReadonlySet<string>, eraReached: number, extra: Iterable<{ id: string; itemClass: ItemClass }> = []): CivilizationIndex {
  const byClass = Object.fromEntries(ITEM_CLASSES.map(c => [c, { unlocked: 0, total: 0 }])) as Record<ItemClass, { unlocked: number; total: number }>;
  const secTotal: Record<string, number> = {};
  const secDone: Record<string, number> = {};
  let maxDepth = 1;
  let reachedDepth = 0;
  let realTotal = 0;
  let realDone = 0;
  for (const [id, n] of data.nodes) {
    const has = unlocked.has(id);
    byClass[n.itemClass].total++;
    if (has) byClass[n.itemClass].unlocked++;
    if (n.itemClass !== 'real_world') continue;
    realTotal++;
    if (n.depth > maxDepth) maxDepth = n.depth;
    if (has) { realDone++; if (n.depth > reachedDepth) reachedDepth = n.depth; }
    const s = SECTOR_OF_CATEGORY[n.cat];
    if (s) { secTotal[s] = (secTotal[s] ?? 0) + 1; if (has) secDone[s] = (secDone[s] ?? 0) + 1; }
  }
  for (const x of extra) { if (!unlocked.has(x.id) || data.nodes.has(x.id)) continue; byClass[x.itemClass].total++; byClass[x.itemClass].unlocked++; }
  const sectors: Record<string, number> = {};
  for (const s of SECTORS) if (secTotal[s]) sectors[s] = (secDone[s] ?? 0) / secTotal[s];
  const shares = Object.values(sectors);
  const any = realDone > 0 && shares.length > 0;
  const breadth = realTotal ? realDone / realTotal : 0;
  const depth = clamp01(reachedDepth / maxDepth);
  const era = clamp01(data.eras.length > 1 ? eraReached / (data.eras.length - 1) : 0);
  // balance: the weakest sector relative to the strongest. 1 when every sector is equally developed, 0 when any sector is untouched.
  const hi = any ? Math.max(...shares) : 0;
  const balance = hi > 0 ? Math.min(...shares) / hi : 0;
  const w = INDEX_WEIGHTS;
  const score = r1(100 * (w.breadth * breadth + w.depth * depth + w.era * era + w.balance * clamp01(balance)));
  return {
    score, parts: { breadth, depth, era, balance: clamp01(balance) }, sectors, byClass,
    frontier: byClass.future.unlocked + byClass.speculative.unlocked,
  };
}

export * from './types';
export { buildProgressionData, techView, researchable, prerequisiteChain } from './graph';
export { progressionState, OPEN_THRESHOLD } from './modelC';
