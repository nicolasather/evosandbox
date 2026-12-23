import cfg from '@/data/kardashev/config.json';
import vitalFile from '@/data/timeline/vital.json';
import { sortDiscoveries } from '@/lib/chronology';
import type { Discovery } from '@/lib/types';
import { PERIODS } from './periods';
import { SCENERY, type Thing } from './scenery';

/* THE ROAD OF TIME, as numbers. One road, oldest to newest. Four kinds of things lie along it, by the year they belong to:
   the vital finds (the major world inventions and data/timeline/vital.json), the player's other finds, the ages, and the changes of
   the land (periods.ts) with its famous buildings (scenery.ts). Each takes its own stretch, so the road grows with every line that
   is added to any of those files. Between two of them the years run evenly.

   Only finds with a real date stand here. An item whose date is a placeholder would put a stranger in the wrong century. */

export interface Stop { id: string; node: Discovery; vital: boolean; found: boolean; year: number; /** distance along the road */ s: number; side: 1 | -1; /** 0 = beside the road, 1 = further out */ lane: number; up: number }
export interface Gate { era: string; name: string; s: number }
export interface Road {
  stops: readonly Stop[]; /** vital finds still to come, unnamed */ ahead: readonly Stop[]; /** other unfound things with a real date */ posts: readonly number[];
  gates: readonly Gate[]; marks: readonly { thing: Thing; s: number }[]; length: number; /** the last find */ end: number; years: readonly { s: number; year: number }[]; /** finds left out for want of a date */ undated: number;
}

const AGES = Object.entries(cfg.eras).filter((e): e is [string, { k: number; year: number; label?: string }] => typeof e[1] === 'object').sort((a, b) => a[1].k - b[1].k);
const STARTS = AGES.slice(1).map(([id], i) => ({ id, year: AGES[i][1].year }));
const VITAL = new Map(vitalFile.vital.map(v => [v.id, v.year]));
export const vitalIds = (): string[] => [...VITAL.keys()];
const LAST = 2026;

/** Does the record itself say when this was? (A forecast counts, as a forecast.) */
export function sureDate(n: Discovery): boolean {
  if (/not yet sourced|provisional/i.test(n.date)) return false;
  return !(n.src ?? []).includes('source_required') || (n.ds > LAST && /^EST/.test(n.date));
}
/** The year a thing stands at on the road, or null when nobody knows. */
export function yearOf(n: Discovery): number | null { return sureDate(n) ? n.ds : VITAL.get(n.id) ?? null; }

export const LONG = { vital: 3.6, find: 0.62, post: 0.05, land: 3.4, mark: 1.6 } as const;

export function buildRoad(nodes: readonly Discovery[], has: (id: string) => boolean, isMajor: (id: string) => boolean, eras: readonly { id: string; name: string }[], reach = Infinity): Road {
  type Event = { year: number; order: number; node?: Discovery; era?: string; mark?: Thing };
  const all: Event[] = []; let undated = 0, last = -Infinity;
  sortDiscoveries([...nodes]).forEach((n, i) => {
    const found = has(n.id); if (n.hidden && !found) return; const vital = isMajor(n.id) || VITAL.has(n.id), year = yearOf(n) ?? (vital ? n.ds : null);
    if (year === null) { if (found) undated++; return; }
    if (found) last = Math.max(last, year); else if (year > reach) return;
    all.push({ year, order: 10 + i, node: n });
  });
  const open = Math.max(last, Math.min(reach, 1e9)), from = Math.min(...all.map(e => e.year), PERIODS[0].from);
  STARTS.forEach((e, i) => { if (e.year <= open) all.push({ year: i ? e.year : from, order: 1, era: e.id }); });
  PERIODS.forEach(p => { if (p.from <= open) all.push({ year: p.from, order: 0 }); });
  for (const t of SCENERY) if (t.zone === 'mark' && t.from <= open) all.push({ year: t.from, order: 2, mark: t });
  all.sort((a, b) => a.year - b.year || a.order - b.order);

  const stops: Stop[] = [], ahead: Stop[] = [], posts: number[] = [], gates: Gate[] = [], marks: { thing: Thing; s: number }[] = [], years: { s: number; year: number }[] = [];
  let s = 1.6, side: 1 | -1 = 1, k = 0; const at = (year: number) => { if (!years.length || year >= years[years.length - 1].year) years.push({ s, year }); };
  for (const e of all) {
    if (e.era) { s += 0.5; at(e.year); const name = eras.find(x => x.id === e.era)?.name; if (name) gates.push({ era: e.era, name, s }); s += 1.2; continue; }
    if (e.mark) { s += LONG.mark / 2; at(e.year); marks.push({ thing: e.mark, s }); s += LONG.mark / 2; continue; }
    const n = e.node; if (!n) { at(e.year); s += LONG.land; continue; }
    const found = has(n.id), vital = isMajor(n.id) || VITAL.has(n.id);
    if (!vital && !found) { at(e.year); posts.push(s); s += LONG.post; continue; }
    if (vital) s += LONG.vital * 0.45;
    at(e.year); (found ? stops : ahead).push({ id: n.id, node: n, vital, found, year: e.year, s, side, lane: vital ? 0 : ((k >> 1) * 0.7549 + (k & 1) * 0.37) % 1, up: vital ? 0.32 : ((k >> 1) * 0.5698 + (k & 1) * 0.21) % 1 });
    s += vital ? LONG.vital * 0.55 : LONG.find; side = side === 1 ? -1 : 1; k++;
  }
  return { stops, ahead, posts, gates, marks, length: s + 2, end: stops.length ? stops[stops.length - 1].s : 0, years, undated };
}
/** The date reached at a point of the road. */
export function yearAtRoad(r: Road, s: number): number {
  let lo = 0, hi = r.years.length - 1; if (hi < 0) return 0;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (r.years[m].s <= s) lo = m; else hi = m - 1; }
  const a = r.years[lo], b = r.years[lo + 1]; if (!b || s <= a.s) return a.year;
  return a.year + Math.min(0.999, (s - a.s) / (b.s - a.s)) * (b.year - a.year);
}

/* the shape of the land; the same formulas are in the shaders (scene.ts) */
export const STEP = 7;
export const roadX = (z: number): number => 13 * Math.sin(z * 0.0083) + 8 * Math.sin(z * 0.0191 + 1.3);
export const roadY = (z: number): number => 2.4 * Math.sin(z * 0.0117) + 1.3 * Math.sin(z * 0.0273 + 2);
/** `rise`: how much of the hills is left here, 0..1; they lie flat round the famous buildings. */
export function hillY(x: number, z: number, rise = 1): number {
  const d = Math.abs(x - roadX(z)), far = Math.min(1, Math.max(0, (d - 9) / 60)), e = far * far * (3 - 2 * far) * rise;
  return roadY(z) + e * (9 + 8 * Math.sin(x * 0.031 + z * 0.017) + 6 * Math.sin(x * 0.053 - z * 0.041 + 1) + 3 * Math.sin(x * 0.11 + z * 0.09));
}
