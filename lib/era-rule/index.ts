import recipesJson from '@/data/era/recipes.json';
import datesJson from '@/data/era/dates.json';
import { EXPANSION_ENABLED, EXPANSION_IDS, NOTE_ESTIMATE, NOTE_FUTURE } from '../expansion';
import { computeDepths, multiKey } from '../processing/overlay';
import type { Db, Discovery } from '../types';

/* ============================================================================
   THE ERA RULE — no jumping across time (anh Tuấn, 25/12/2026).

   A way of making a thing may only use pieces close to it in time. How close
   depends on the age of the RESULT: thousands of years in deep prehistory, a
   few decades today. It is applied to the finished database, so it holds for
   every recipe whatever file it came from. A recipe that jumps is left out of
   the game; data/era/recipes.json holds the ways made to replace them
   (tools/era-rule/README.md says how to rebuild it). Nothing in the source data
   is edited: NEXT_PUBLIC_ERA_RULE=off gives the old game back.
   ========================================================================== */

const MODE = process.env.NEXT_PUBLIC_ERA_RULE;
/** 'dates' applies the corrected years only: the input tools/era-rule builds from. */
export const ERA_DATES_ENABLED = EXPANSION_ENABLED && MODE !== 'off';
export const ERA_RULE_ENABLED = ERA_DATES_ENABLED && MODE !== 'dates';

/** [result year below, widest gap in years]. Later than the last row: LAST. */
const BANDS: [number, number][] = [
  [-10_000, 500_000], [-3_000, 10_000], [1, 3_000], [500, 1_000], [1500, 700], [1800, 300], [1900, 100], [1950, 60], [2101, 40], [2501, 150],
];
const LAST = 400;
/** Before this the Stone Age counts as one period. */
const DEEP = -500_000;
const PREHISTORY = -10_000;
/** The four starting pieces carry no date ("Older than us"): usable for anything made before 10,000 BCE. */
const UNDATED = new Set(['stone', 'wood', 'bone', 'fiber']);

export function eraWindow(year: number): number {
  return BANDS.find(([below]) => year < below)?.[1] ?? LAST;
}

/** May a thing made in `year` use this piece? */
export function fitsInTime(year: number, id: string, ingredientYear: number): boolean {
  if (year < PREHISTORY && UNDATED.has(id)) return true;
  if (year < DEEP) return ingredientYear <= PREHISTORY;
  const window = eraWindow(year);
  const gap = year - ingredientYear;
  // a piece may be a little newer than the result, a tenth of the window at most
  return gap <= window && gap >= -Math.floor(window / 10);
}

interface Packed { ids: string[]; add: Record<string, string>; keep: Record<string, string> }
const PACKED = recipesJson as unknown as Packed;

function unpack(part: Record<string, string>): Map<string, string[][]> {
  const { ids } = PACKED;
  return new Map(Object.entries(part).map(([t, list]) => [ids[+t], list.split(' ').map(r => r.split('.').map(i => ids[+i]))]));
}

const YEARS = (datesJson as { years: Record<string, number> }).years;
/** Items whose stage came long before their year: they open with a later stage, where pieces of their own time exist. */
const STAGES = (datesJson as unknown as { eras: Record<string, Discovery['era']> }).eras;
const label = (year: number) => `EST. ${Math.abs(year)} ${year < 0 ? 'BCE' : 'CE'}`;

/** Put the corrected years on items that only had a placeholder year, and move the few whose stage did not fit. */
export function withEraDates(db: Db): Db {
  if (!ERA_DATES_ENABLED) return db;
  return {
    ...db,
    nodes: db.nodes.map(n => {
      const year = YEARS[n.id], era = STAGES[n.id];
      if (year === undefined && !era) return n;
      // the player's note says "a guess about the future" only for what is ahead of today
      const caution = year !== undefined && EXPANSION_IDS.has(n.id) ? (year > 2026 ? NOTE_FUTURE : NOTE_ESTIMATE) : n.caution;
      return { ...n, ...(era ? { era } : {}), ...(year === undefined ? {} : { ds: year, date: label(year), caution }) };
    }),
  };
}

/** Leave out every way that jumps across time, add the replacements, then work out depth and uses again. */
export function applyEraRule(db: Db): Db {
  if (!ERA_RULE_ENABLED) return db;
  const add = unpack(PACKED.add);
  const keep = unpack(PACKED.keep);
  const all = [...db.nodes, ...(db.states ?? [])];
  const year = new Map(all.map(n => [n.id, n.ds]));
  const fits = (n: Discovery, r: string[]) => r.every(i => fitsInTime(n.ds, i, year.get(i)!));
  const known = (r: string[]) => r.every(i => year.has(i));
  const nodes: Discovery[] = db.nodes.map(n => {
    const rec = n.rec.filter(r => fits(n, r));
    const have = new Set(rec.map(multiKey));
    for (const r of [...(add.get(n.id) ?? []).filter(x => known(x) && fits(n, x)), ...(keep.get(n.id) ?? []).filter(known)]) {
      const key = multiKey(r);
      if (!have.has(key)) { have.add(key); rec.push(r); }
    }
    return { ...n, rec };
  });
  const states = (db.states ?? []).map(s => ({ ...s }));
  if (db.proc) {
    // oldest first: most ways point back in time, so the fixed point settles in a few passes
    const depth = computeDepths([...nodes].sort((a, b) => a.ds - b.ds), db.proc, db.primitives);
    for (const n of [...nodes, ...states]) n.depth = depth.get(n.id) ?? n.depth;
  }
  const uses = new Map<string, Set<string>>();
  const use = (from: string, to: string) => { (uses.get(from) ?? uses.set(from, new Set()).get(from)!).add(to); };
  for (const n of nodes) { n.rec.forEach(r => r.forEach(i => use(i, n.id))); n.via?.forEach(v => use(v.from, n.id)); }
  for (const s of states) s.via?.forEach(v => use(v.from, s.id));
  for (const n of [...nodes, ...states]) n.uses = [...(uses.get(n.id) ?? [])];
  return { ...db, nodes, states };
}
