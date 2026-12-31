import cfg from '@/data/kardashev/config.json';
import vitalFile from '@/data/timeline/vital.json';
import humanity from '@/data/news/humanity.json';
import world from '@/data/earth/world.json';
import { AGES } from '@/lib/ages';
import { sortDiscoveries } from '@/lib/chronology';
import type { Discovery } from '@/lib/types';
import rules from '@/data/kardashev/rules.json';
import { periodAt, PERIODS } from './periods';
import { SCENERY, type Thing } from './scenery';

/* THE ROAD OF TIME, as numbers. One road, oldest to newest. Three kinds of things lie along it, by the year they belong to: the
   great finds everybody knows (data/timeline/vital.json, a list chosen by hand; nothing else a player finds takes a place here), the
   ages, and the changes of the land (periods.ts) with its famous buildings (scenery.ts). Each takes its own stretch, so the road
   grows with every line that is added to any of those files. Between two of them the years run evenly.

   Beyond today two more things join by themselves, so that nothing has to be written down twice:
     signs   what the Earth tab foretells (data/news/humanity.json and the events in data/earth/world.json), each at its year
     fills   where the hand-made list leaves a gap in the times to come, one item of the catalogue stands in for it (`fillsOf`).
             New items with later dates therefore lengthen the road the moment they are in the game. */

export interface Stop { id: string; node: Discovery; found: boolean; year: number; /** distance along the road */ s: number; side: 1 | -1 }
/** something foretold: what the Earth tab says about a year to come */
export interface Sign { id: string; year: number; /** a name, when it has one */ name?: string; text: string; guess: boolean; s: number; side: 1 | -1 }
export interface Gate { era: string; name: string; s: number }
export interface Road {
  stops: readonly Stop[]; /** great finds still to come, unnamed */ ahead: readonly Stop[];
  signs: readonly Sign[]; gates: readonly Gate[]; marks: readonly { thing: Thing; s: number }[]; length: number; /** the last find */ end: number; years: readonly { s: number; year: number }[];
}

const PAST = Object.entries(cfg.eras).filter((e): e is [string, { k: number; year: number; label?: string }] => typeof e[1] === 'object').sort((a, b) => a[1].k - b[1].k);
const STARTS = [...PAST.slice(1).map(([id], i) => ({ id, year: PAST[i][1].year })), ...AGES.map(a => ({ id: a.id as string, year: a.from }))];
/** Every item on the road, with the year to use while its own record has none. */
export const VITAL: ReadonlyMap<string, number> = new Map(vitalFile.vital.map(v => [v.id, v.year]));
const LAST = 2026;
/** the year the road ends in. The scale reads much later years (rules.horizon), but the road laid out year by year stops here. */
export const END = rules.roadEnd;

/** Does the record itself say when this was? (A forecast counts, as a forecast.) */
export function sureDate(n: Discovery): boolean {
  if (/not yet sourced|provisional/i.test(n.date)) return false;
  return !(n.src ?? []).includes('source_required') || (n.ds > LAST && /^EST/.test(n.date));
}

export const LONG = { vital: 3.8, land: 3.4, mark: 1.6, sign: 2.6 } as const;

/** Everything the Earth tab foretells, oldest first. Lines added there turn up here by themselves. */
export const FORETOLD: readonly Omit<Sign, 's' | 'side'>[] = [
  ...(humanity.humanity as { y: number; t: string; d?: string; guess?: boolean }[]).filter(h => h.y > LAST).map(h => ({ id: `h${h.y}`, year: h.y, text: h.t, guess: !!h.guess })),
  ...(world.events as { y: number; n: string; t: string }[]).filter(e => e.y > LAST).map(e => ({ id: `e${e.y}`, year: e.y, name: e.n, text: e.t.replace(/^A guess: (.)/, (_, c: string) => c.toUpperCase()), guess: /^A guess/.test(e.t) })),
].sort((a, b) => a.year - b.year);

/** Years between two finds in the times to come, before an item of the catalogue is asked to stand in the gap. After Type II the road goes on in
    ever longer strides: there it is a share of the year itself, or thousands of items would crowd in. */
const GAP = 55, FAR = 5118, SHARE = 0.13;
const RANK: Record<string, number> = { rare: 2, uncommon: 1 };
const filled = new WeakMap<readonly Discovery[], Map<string, number>>();
/** Items that stand in the gaps of the hand-made list after today: in each gap the one that matters most (rarity, then how much is made
    from it). It depends on the catalogue only, never on the player, so nothing on the road changes its place while one plays. */
export function fillsOf(nodes: readonly Discovery[], list: ReadonlyMap<string, number> = VITAL): ReadonlyMap<string, number> {
  const own = list === VITAL, had = own ? filled.get(nodes) : undefined; if (had) return had;
  const out = new Map<string, number>(), later = nodes.filter(n => n.ds > LAST && n.ds <= END && !n.hidden && !n.state && !list.has(n.id)).sort((a, b) => a.ds - b.ds || (a.id < b.id ? -1 : 1)), taken = nodes.filter(n => list.has(n.id)).map(n => (sureDate(n) ? n.ds : list.get(n.id)!)).filter(y => y > LAST).sort((a, b) => a - b);
  /** the first of `later` from this year on */
  const first = (y: number) => { let lo = 0, hi = later.length; while (lo < hi) { const m = (lo + hi) >> 1; if (later[m].ds < y) lo = m + 1; else hi = m; } return lo; };
  const end = later.length ? later[later.length - 1].ds : LAST, at = [LAST, ...taken.filter(y => y < end), end + (end > FAR ? end * SHARE : GAP)], heads = new Set<string>();
  if (end > FAR && !at.includes(FAR)) { at.push(FAR); at.sort((a, b) => a - b); }
  for (let i = 1; i < at.length; i++) {
    const a = at[i - 1], b = at[i], far = a >= FAR, wide = far ? Math.log(b / a) / Math.log(1 + SHARE) : (b - a) / GAP, many = Math.floor(wide) - (wide >= 2 ? 1 : 0); if (many < 1) continue;
    for (let k = 1; k <= many; k++) {
      const mid = far ? a * (b / a) ** (k / (many + 1)) : a + ((b - a) / (many + 1)) * k, step = far ? mid * ((b / a) ** (1 / (many + 1)) - 1) : (b - a) / (many + 1); let best: Discovery | undefined, top = -Infinity;
      for (let q = first(mid - step * 0.42); q < later.length && later[q].ds <= mid + step * 0.42; q++) {
        const n = later[q], off = Math.abs(n.ds - mid); if (out.has(n.id)) continue; const word = n.n.split(' ').pop()!;
        const v = (RANK[n.rar] ?? 0) * 3 + Math.min(6, n.uses?.length ?? 0) + Math.min(3, n.n.split(' ').length) - off / step - (heads.has(word) ? 5 : 0);
        if (v > top || (v === top && best && n.id < best.id)) { top = v; best = n; }
      }
      if (best) { out.set(best.id, best.ds); heads.add(best.n.split(' ').pop()!); }
    }
  }
  if (own) filled.set(nodes, out); return out;
}

export function buildRoad(nodes: readonly Discovery[], has: (id: string) => boolean, eras: readonly { id: string; name: string }[], /** how far things have been unlocked: what lies beyond is not on the road at all until it is */ reach = Infinity, chosen: ReadonlyMap<string, number> = VITAL, signs: readonly Omit<Sign, 's' | 'side'>[] = FORETOLD): Road {
  type Event = { year: number; order: number; node?: Discovery; era?: string; mark?: Thing; sign?: Omit<Sign, 's' | 'side'> };
  const list = new Map([...fillsOf(nodes, chosen), ...chosen]);
  const all: Event[] = [];
  sortDiscoveries(nodes.filter(n => list.has(n.id))).forEach((n, i) => {
    const found = has(n.id); if (n.hidden && !found) return; const year = sureDate(n) ? n.ds : list.get(n.id)!;
    if (!found && year > reach) return;
    all.push({ year, order: 10 + i, node: n });
  });
  // the land, the ages and what is foretold are there for everybody, up to the end
  const from = Math.min(...all.map(e => e.year), PERIODS[0].from);
  STARTS.forEach((e, i) => { all.push({ year: i ? e.year : from, order: 1, era: e.id }); });
  PERIODS.forEach(p => { all.push({ year: p.from, order: 0 }); });
  for (const t of SCENERY) if (t.zone === 'mark') all.push({ year: t.from, order: 2, mark: t });
  for (const g of signs) all.push({ year: g.year, order: 5, sign: g });
  all.sort((a, b) => a.year - b.year || a.order - b.order);

  const stops: Stop[] = [], ahead: Stop[] = [], told: Sign[] = [], gates: Gate[] = [], marks: { thing: Thing; s: number }[] = [], years: { s: number; year: number }[] = [];
  let s = 1.6, side: 1 | -1 = 1; const at = (year: number) => { if (!years.length || year >= years[years.length - 1].year) years.push({ s, year }); };
  for (const e of all) {
    if (e.era) { s += 0.5; at(e.year); const name = eras.find(x => x.id === e.era)?.name; if (name) gates.push({ era: e.era, name, s }); s += 1.2; continue; }
    if (e.mark) { s += LONG.mark / 2; at(e.year); marks.push({ thing: e.mark, s }); s += LONG.mark / 2; continue; }
    if (e.sign) { s += LONG.sign / 2; at(e.year); told.push({ ...e.sign, s, side }); s += LONG.sign / 2; side = side === 1 ? -1 : 1; continue; }
    const n = e.node; if (!n) { at(e.year); s += LONG.land * (periodAt(e.year).place === 'climb' ? 4 : 1); continue; } // the way up takes its time
    const found = has(n.id); s += LONG.vital * 0.45; at(e.year);
    (found ? stops : ahead).push({ id: n.id, node: n, found, year: e.year, s, side }); s += LONG.vital * 0.55; side = side === 1 ? -1 : 1;
  }
  if (years[years.length - 1].year < END) { years.push({ s, year: END }); }
  return { stops, ahead, signs: told, gates, marks, length: s + 2, end: stops.length ? stops[stops.length - 1].s : 0, years };
}
/** From here one reads what stands at s: so far before it. */
export const READ_FROM = 2.15;
/** Where the traveller comes to rest: before every board, sign and gate; and where there is nothing for long, now and then. In order, none closer than 0.9. */
export function restsOf(r: Pick<Road, 'stops' | 'ahead' | 'signs' | 'gates' | 'length'>, wide = 6): number[] {
  const at = [...r.stops, ...r.ahead, ...r.signs].map(p => p.s - READ_FROM).concat(r.gates.map(g => g.s - 3.2)).map(s => Math.min(r.length, Math.max(0, s))).sort((a, b) => a - b), out = [0];
  for (const s of at) { let last = out[out.length - 1]; if (s - last < 0.9) continue; for (const n = Math.ceil((s - last) / wide), gap = (s - last) / n; s - last > gap * 1.01; ) out.push(last += gap); out.push(s); }
  return out;
}
/** The next one that way, or null at the end. */
export function nextRest(rests: readonly number[], from: number, way: number): number | null {
  if (way > 0) { for (const s of rests) if (s > from + 0.25) return s; } else for (let i = rests.length - 1; i >= 0; i--) if (rests[i] < from - 0.25) return rests[i];
  return null;
}
export { Turns } from '@/components/space/turns';
/** The date reached at a point of the road. */
export function yearAtRoad(r: Road, s: number): number {
  let lo = 0, hi = r.years.length - 1; if (hi < 0) return 0;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (r.years[m].s <= s) lo = m; else hi = m - 1; }
  const a = r.years[lo], b = r.years[lo + 1]; if (!b || s <= a.s) return a.year;
  return a.year + Math.min(0.999, (s - a.s) / (b.s - a.s)) * (b.year - a.year);
}

/* the shape of the land; the same formulas are in the shaders (materials.ts) */
export const STEP = 7;
export const roadX = (z: number): number => 13 * Math.sin(z * 0.0083) + 8 * Math.sin(z * 0.0191 + 1.3);
/** how high the road has climbed above the ground at z. The scene lays it (scene.ts, setRoad) and hands the same heights to the shaders */
let climbed: (z: number) => number = () => 0;
export const setClimb = (f: (z: number) => number): void => { climbed = f; };
/** The slopes of a road, one height for each sample: up only after the ground has ended, down again before it begins, never steeper than `steep`.
    `lift` = how high each sample would like to be, `step` = metres between two samples. */
export function slopes(lift: readonly number[], step: number, steep = 0.4): number[] {
  const n = lift.length, up = steep * step, wait = Math.round(9 / step), edge = lift.map((_, i) => { let m = Infinity; for (let j = Math.max(0, i - wait); j <= Math.min(n - 1, i + wait); j++) m = Math.min(m, lift[j]); return m; });
  for (let i = 1; i < n; i++) edge[i] = Math.min(edge[i], edge[i - 1] + up);
  for (let i = n - 2; i >= 0; i--) edge[i] = Math.min(edge[i], edge[i + 1] + up);
  // round the foot and the top of each slope, inside the stretch that has no ground
  const reach = Math.max(1, wait - 1), sum = [0]; for (const x of edge) sum.push(sum[sum.length - 1] + x);
  return edge.map((_, i) => { const a = Math.max(0, i - reach), b = Math.min(n, i + reach + 1); return (sum[b] - sum[a]) / (b - a); });
}
export const roadY = (z: number): number => 2.4 * Math.sin(z * 0.0117) + 1.3 * Math.sin(z * 0.0273 + 2) + climbed(z);
/** THE CROSS-SECTION: how much higher than the road the land beside it lies, `d` from its middle. The same as `verge` in materials.ts. */
export function verge(d: number, l: { w: number; road: number; yard: number; deck: number }): number {
  const up = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a: number, b: number, k: number) => a + (b - a) * k, e = d - l.w, k = l.road;
  let h = mix(0.24 * up(-0.4, 0.6, e), 0.5 * up(0.02, 0.85, e), up(0.2, 0.8, k)); h = mix(h, 0.36 * up(0, 0.55, e), up(1.4, 1.7, k) * (1 - up(2.3, 2.6, k)) + up(3.4, 3.7, k) * (1 - up(4.3, 4.6, k)));
  h = mix(h, -0.3 * up(1.3, 1.75, e) + 0.72 * up(1.95, 2.9, e), up(5.4, 5.7, k) * (1 - up(7.4, 7.7, k))); h = mix(h, 0.14 * up(0, 0.04, e) + 0.2 * up(1.6, 2.6, e), up(7.4, 7.7, k));
  h = mix(h, 0.17 * up(0, 0.035, e) + 0.1 * up(2.36, 2.62, e), up(0.42, 0.72, l.yard) * up(3.3, 4, k)); return mix(h, 0.16 * up(0, 0.035, e), up(0.3, 0.7, l.deck));
}
/** A river runs along on the right: how far its middle lies from the road, and half its width. The water stands 0.8 below the road (water.ts). */
export interface River { off: number; half: number }
/** `rise`: how much of the hills is left here, 0..1; they lie flat round the famous buildings. */
export function hillY(x: number, z: number, rise = 1, river?: River): number {
  const d = Math.abs(x - roadX(z)), far = Math.min(1, Math.max(0, (d - 9) / 60)), e = far * far * (3 - 2 * far) * rise;
  const y = roadY(z) + e * (9 + 8 * Math.sin(x * 0.031 + z * 0.017) + 6 * Math.sin(x * 0.053 - z * 0.041 + 1) + 3 * Math.sin(x * 0.11 + z * 0.09));
  if (!river) return y; const r = Math.abs(x - roadX(z) - river.off) - river.half, t = Math.min(1, Math.max(0, (r - 1) / 15)), k = 1 - t * t * (3 - 2 * t), q = Math.min(1, Math.max(0, (r + 4.5) / 6.5)), b = 1 - q * q * (3 - 2 * q);
  return y + (roadY(z) - y) * k - b * 2.9;
}
