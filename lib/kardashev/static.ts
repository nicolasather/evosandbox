import cfg from '@/data/kardashev/config.json';
import { playDb } from '@/lib/processing';
import { staticProgressionData } from '@/lib/civprog/static';
import type { ItemClass } from '@/lib/classification';
import { buildKardashev, isFrontier, type KItem, type KModel } from './index';
import { playTables } from '@/lib/play/tables';
import { reservedAt } from './rules';
import { weigh, type Weighed } from './weigh';
import { AGES, LAST_KNOWN } from '../ages';
import { currentChapter } from '../chapters';
import { chapterModel } from './chapter';

const AHEAD: ReadonlySet<string> = new Set(AGES.map(a => a.id));

export interface GameKModel extends KModel { why: ReadonlyMap<string, Weighed> }

let base: { items: KItem[]; why: Map<string, Weighed>; eras: string[] } | null = null;
function shipped() {
  if (base) return base;
  const d = staticProgressionData();
  const opens = new Map<string, number>();
  for (const n of d.nodes.values()) for (const i of new Set(n.recipes.flat())) opens.set(i, (opens.get(i) ?? 0) + 1);
  const names = new Map(playDb.nodes.map(n => [n.id, n.n])), years = new Map(playDb.nodes.map(n => [n.id, n.ds]));
  const why = new Map<string, Weighed>();
  const items: KItem[] = [];
  for (const n of d.nodes.values()) {
    const w = weigh({ id: n.id, name: names.get(n.id) ?? n.id, cat: n.cat, itemClass: n.itemClass, key: n.weight, opens: opens.get(n.id) ?? 0 }, cfg.weights);
    why.set(n.id, w);
    // the ages ahead have no slice of their own (their things go by the forecast): what is no civilization's work counts with the last age that has one
    items.push({ id: n.id, era: !isFrontier(n.itemClass) && AHEAD.has(n.era) ? LAST_KNOWN : n.era, itemClass: n.itemClass, weight: w.weight, key: w.key, year: years.get(n.id), last: reservedAt(n.id) !== undefined || undefined });
  }
  base = { items, why, eras: d.eras.map(e => e.id) };
  return base;
}

/** Model for the game as shipped, plus the AI items the player holds. Built from the data, so new items need no change here. */
export function kardashevModel(extra: Iterable<{ id: string; name?: string; itemClass: ItemClass }> = []): GameKModel { return chapterModel(wholeModel(extra), currentChapter()); }
/** The scale of the first chapter: all of history. */
export function wholeModel(extra: Iterable<{ id: string; name?: string; itemClass: ItemClass }> = []): GameKModel {
  const added = [...extra], ready = added.length ? null : playTables();
  if (ready) return ready.model;
  const b = shipped();
  const items = [...b.items]; const why = new Map(b.why);
  const last = b.eras[b.eras.length - 1];
  for (const x of added) {
    if (why.has(x.id)) continue;
    const w = weigh({ id: x.id, name: x.name ?? x.id, cat: '', itemClass: x.itemClass, key: 1, opens: 0 }, cfg.weights);
    why.set(x.id, w); items.push({ id: x.id, era: last, itemClass: x.itemClass, weight: w.weight });
  }
  return { ...buildKardashev(b.eras, items, cfg), why };
}
