import { ITEM_CLASSES, type ItemClass } from '@/lib/classification';
import { validUnlocked } from './graph';
import { progressionState } from './modelC';
import type { ProgressionData } from './types';

/* CIVILIZATION INDEX: one number, 0..100, plus the parts it is made of, so the owner can see and retune it.
   It follows MODEL C (owner, 17/12/2026): discoveries feed it, but
     - only VALID items count (held with their whole recipe chain, graph.ts validUnlocked);
     - an era's share is  A * (0.7 + 0.3 * O)  where A = weighted share of its key technologies and O = share of its ordinary items.
       Ordinary items alone give nothing (A = 0 means 0), and they can add at most 30% on top of the key technologies: quantity cannot
       replace the chain of major advances;
     - key technologies weigh MAJOR_WEIGHT (4 to 10) against 1 for an ordinary item;
     - depth and the era reached come only from key technologies and the sequential era chain (modelC.ts).
   Weights and the 0.7 / 0.3 split are ASSUMED numbers [Giả định], not facts. Frontier items (future, speculative, AI) are reported
   but never add to the 0..100 score, so it stays comparable with the real historical record. */

export const INDEX_WEIGHTS = { progress: 0.4, depth: 0.2, era: 0.2, balance: 0.2 } as const;
/** Share of an era's slice that comes from its key technologies; the rest needs ordinary items too. */
export const KEY_SHARE = 0.7;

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
  parts: { progress: number; depth: number; era: number; balance: number };
  /** sector id -> weighted share of that sector's real-world items that are valid, 0..1 */
  sectors: Record<string, number>;
  /** held / total per item class */
  byClass: Record<ItemClass, { unlocked: number; total: number }>;
  /** future + speculative items held: shown next to the score, never inside it */
  frontier: number;
  /** items held whose recipe chain is NOT held (they count for nothing) */
  heldWithoutChain: number;
}

const r1 = (x: number) => Math.round(x * 10) / 10;
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

interface Whole { byClass: Record<ItemClass, number>; key: Map<string, number>; ord: Map<string, number>; secTotal: Record<string, number>; maxKeyDepth: number }
const wholes = new WeakMap<ProgressionData, Whole>();
/** The browser's copy comes with the sums (lib/play/tables.ts). */
export type WholeList = Omit<Whole, 'key' | 'ord'> & { key: [string, number][]; ord: [string, number][] };
export const giveWhole = (data: ProgressionData, w: WholeList): void => { wholes.set(data, { ...w, key: new Map(w.key), ord: new Map(w.ord) }); };
export const listWhole = (data: ProgressionData): WholeList => { const w = wholeOf(data); return { ...w, key: [...w.key], ord: [...w.ord] }; };
/** What the whole catalogue adds up to. It does not change while one plays. */
function wholeOf(data: ProgressionData): Whole {
  const had = wholes.get(data);
  if (had) return had;
  const w: Whole = { byClass: { real_world: 0, future: 0, speculative: 0, non_civilization: 0 }, key: new Map(), ord: new Map(), secTotal: {}, maxKeyDepth: 1 };
  for (const n of data.nodes.values()) {
    w.byClass[n.itemClass]++;
    if (n.itemClass !== 'real_world') continue;
    const bucket = n.weight > 1 ? w.key : w.ord;
    bucket.set(n.era, (bucket.get(n.era) ?? 0) + n.weight);
    if (n.weight > 1 && n.depth > w.maxKeyDepth) w.maxKeyDepth = n.depth;
    const s = SECTOR_OF_CATEGORY[n.cat];
    if (s) w.secTotal[s] = (w.secTotal[s] ?? 0) + n.weight;
  }
  wholes.set(data, w);
  return w;
}

/** `extra`: runtime AI items the player holds. They are counted per class (so future/speculative ones show as frontier) but never
 *  add to the 0..100 score, whose denominator is the static historical set. */
export function civilizationIndex(data: ProgressionData, unlocked: ReadonlySet<string>, extra: Iterable<{ id: string; itemClass: ItemClass }> = []): CivilizationIndex {
  const valid = validUnlocked(data, unlocked);
  const state = progressionState(data, unlocked);
  const byClass = Object.fromEntries(ITEM_CLASSES.map(c => [c, { unlocked: 0, total: 0 }])) as Record<ItemClass, { unlocked: number; total: number }>;
  const whole = wholeOf(data), { secTotal, maxKeyDepth } = whole;
  const secDone: Record<string, number> = {};
  const key = new Map([...whole.key].map(([e, all]) => [e, { all, held: 0 }]));
  const ord = new Map([...whole.ord].map(([e, all]) => [e, { all, held: 0 }]));
  for (const c of ITEM_CLASSES) byClass[c].total = whole.byClass[c];
  let reachedKeyDepth = 0;
  let heldWithoutChain = 0;
  // only what is held can have changed: the rest of the catalogue is counted once (wholeOf)
  for (const id of unlocked) {
    const n = data.nodes.get(id);
    if (!n) continue;
    byClass[n.itemClass].unlocked++;
    if (!valid.has(id)) { heldWithoutChain++; continue; }
    if (n.itemClass !== 'real_world') continue;
    const isKey = n.weight > 1;
    (isKey ? key : ord).get(n.era)!.held += n.weight;
    if (isKey && n.depth > reachedKeyDepth) reachedKeyDepth = n.depth;
    const s = SECTOR_OF_CATEGORY[n.cat];
    if (s) secDone[s] = (secDone[s] ?? 0) + n.weight;
  }
  for (const x of extra) { if (!unlocked.has(x.id) || data.nodes.has(x.id)) continue; byClass[x.itemClass].total++; byClass[x.itemClass].unlocked++; }
  const share = (m: Map<string, { all: number; held: number }>, era: string) => { const b = m.get(era); return b && b.all ? b.held / b.all : null; };
  let sum = 0;
  for (const e of data.eras) {
    const A = share(key, e.id);
    const O = share(ord, e.id) ?? 0;
    sum += A === null ? O : A * (KEY_SHARE + (1 - KEY_SHARE) * O);
  }
  // the ages ahead hold no real-world items: they are not part of this score
  const counted = data.eras.filter(e => whole.key.has(e.id) || whole.ord.has(e.id)).length;
  const progress = counted ? sum / counted : 0;
  const sectors: Record<string, number> = {};
  for (const s of SECTORS) if (secTotal[s]) sectors[s] = (secDone[s] ?? 0) / secTotal[s];
  const shares = Object.values(sectors);
  const hi = shares.length ? Math.max(...shares) : 0;
  // balance: the weakest sector relative to the strongest. 1 when every sector is equally developed, 0 when any sector is untouched.
  const balance = hi > 0 ? Math.min(...shares) / hi : 0;
  const depth = clamp01(reachedKeyDepth / maxKeyDepth);
  const era = clamp01(counted > 1 ? state.currentEra.index / (counted - 1) : 0);
  const w = INDEX_WEIGHTS;
  const score = r1(100 * (w.progress * progress + w.depth * depth + w.era * era + w.balance * clamp01(balance)));
  return {
    score, parts: { progress: clamp01(progress), depth, era, balance: clamp01(balance) }, sectors, byClass,
    frontier: byClass.future.unlocked + byClass.speculative.unlocked, heldWithoutChain,
  };
}

export * from './types';
export { buildProgressionData, techView, researchable, prerequisiteChain, validUnlocked, MAJOR_WEIGHT } from './graph';
export { progressionState, OPEN_THRESHOLD } from './modelC';
