import cfg from '@/data/kardashev/config.json';
import { sortDiscoveries } from '@/lib/chronology';
import { levelsOf, type Levels } from '@/lib/kardashev/features';
import type { Discovery } from '@/lib/types';

/* THE ROAD OF TIME, as numbers. One road, oldest to newest, by the one comparator the game uses for dates (lib/chronology.ts).
   Every find gets a place beside it; what is not found yet only leaves a small unnamed post, packed close together. The spacing is
   ordinal, not to scale: deep time and the last two centuries cannot share one ruler. */

export interface Stop { id: string; node: Discovery; major: boolean; /** distance along the road */ s: number; side: 1 | -1; /** 0 = beside the road, 1 = further out */ lane: number; up: number }
export interface Gate { era: string; name: string; s: number }
export interface Road { stops: readonly Stop[]; /** unfound: distance along the road, and whether it is a major invention */ ahead: readonly { s: number; major: boolean }[]; gates: readonly Gate[]; length: number; /** the last find */ end: number; years: readonly { s: number; year: number }[] }

/* what the land looks like in a year: the same levels as the Earth, read off the real history of the ages */
const AGES = Object.entries(cfg.eras).filter((e): e is [string, { k: number; year: number; label?: string }] => typeof e[1] === 'object').sort((a, b) => a[1].k - b[1].k);
const STARTS = AGES.slice(1).map(([id], i) => ({ id, year: AGES[i][1].year }));

export function buildRoad(nodes: readonly Discovery[], has: (id: string) => boolean, isMajor: (id: string) => boolean, eras: readonly { id: string; name: string }[]): Road {
  const name = (id: string) => eras.find(e => e.id === id)?.name; let age = 0; // the ages begin where the real world entered them, whatever a single early find says
  const all = sortDiscoveries(nodes.filter(n => !(n.hidden && !has(n.id)))), stops: Stop[] = [], ahead: { s: number; major: boolean }[] = [], gates: Gate[] = [], years: { s: number; year: number }[] = [];
  let s = 1.6, side: 1 | -1 = 1, k = 0, gap = 0;
  for (const n of all) {
    const major = isMajor(n.id);
    if (has(n.id)) {
      let now = age; while (now < STARTS.length - 1 && n.ds >= STARTS[now + 1].year) now++;
      const label = name(STARTS[now].id); if (label && (now !== age || !gates.length)) { s += 0.7; gates.push({ era: STARTS[now].id, name: label, s }); s += 1.3; } age = now;
      if (major) s += 0.9;
      stops.push({ id: n.id, node: n, major, s, side, lane: major ? 0 : ((k >> 1) * 0.7549 + (k & 1) * 0.37) % 1, up: major ? 0.32 : ((k >> 1) * 0.5698 + (k & 1) * 0.21) % 1 });
      s += major ? 1.2 : 0.55; side = side === 1 ? -1 : 1; k++; gap = 0;
    } else { ahead.push({ s, major }); gap++; s += gap > 60 ? 0.004 : 0.03; }
    if (!years.length || n.ds > years[years.length - 1].year) years.push({ s, year: n.ds });
  }
  return { stops, ahead, gates, length: s + 4, end: stops.length ? stops[stops.length - 1].s : 0, years };
}
/** The date reached at a point of the road. */
export function yearAtRoad(r: Road, s: number): number {
  let lo = 0, hi = r.years.length - 1; if (hi < 0) return 0;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (r.years[m].s <= s) lo = m; else hi = m - 1; }
  return r.years[lo].year;
}

export function landIn(year: number): Levels {
  const share: Record<string, number> = {};
  for (let i = 1; i < AGES.length; i++) { const a = AGES[i - 1][1].year, b = AGES[i][1].year; const t = (year - a) / (b - a || 1); share[AGES[i][0]] = Math.min(1, Math.max(0, year < -8000 ? (Math.log(2030 - a) - Math.log(Math.max(1, 2030 - year))) / (Math.log(2030 - a) - Math.log(2030 - b)) : t)); }
  const future = Math.min(1, Math.max(0, (year - 2030) / 400));
  return levelsOf({ k: 0.5, watts: 0, share, frontier: future, held: 0, total: 0 });
}

/* the shape of the land; the same formulas are in the shaders (scene.ts) */
export const STEP = 7;
export const roadX = (z: number): number => 13 * Math.sin(z * 0.0083) + 8 * Math.sin(z * 0.0191 + 1.3);
export const roadY = (z: number): number => 2.4 * Math.sin(z * 0.0117) + 1.3 * Math.sin(z * 0.0273 + 2);
export function hillY(x: number, z: number): number {
  const d = Math.abs(x - roadX(z)), far = Math.min(1, Math.max(0, (d - 9) / 60)), e = far * far * (3 - 2 * far);
  return roadY(z) + e * (9 + 8 * Math.sin(x * 0.031 + z * 0.017) + 6 * Math.sin(x * 0.053 - z * 0.041 + 1) + 3 * Math.sin(x * 0.11 + z * 0.09));
}
