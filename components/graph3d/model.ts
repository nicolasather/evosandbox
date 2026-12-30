import { catalogueInOrder, sortDiscoveries } from '@/lib/chronology';
import type { Engine } from '@/lib/engine';
import type { Discovery } from '@/lib/types';

/* THE GRAPH IN SPACE, as numbers. Time runs outwards: the first materials stand in the middle and every ring is a little later.
   Inside a ring a thing stands as near as it can to what it is made from, so crafting lines run outwards instead of across. */

/** Room between two things. The owner asked for more of it twice (30/12/2026: 1.6, then 3): two neighbours never touch, and a line between them can be
    followed with the eye. What one sees at once is decided by `FIRST` in scene.ts, not by this. */
export const GAP = 6.4;
export interface Spot { id: string; x: number; y: number; z: number; r: number; a: number }
export interface Space { nodes: readonly Discovery[]; at: Pick<ReadonlyMap<string, number>, 'get' | 'has'>; spots: readonly Spot[]; radius: number; eras: readonly { id: string; name: string; r: number }[] }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
/** How high the bowl stands at a distance from the middle: round in the middle, a gentle slope far out. */
export const bowl = (r: number): number => (0.00105 * r * r) / (1 + r / 300);

export function buildSpace(nodes0: readonly Discovery[], eras: readonly { id: string; name: string }[], isMajor: (id: string) => boolean): Space {
  const nodes = sortDiscoveries([...nodes0]), at = new Map(nodes.map((n, k) => [n.id, k]));
  return settle(nodes, eras, isMajor, at, k => (nodes[k].rec?.[0] ?? nodes[k].via?.slice(0, 1).map(v => v.from) ?? []).map(id => at.get(id) ?? -1));
}

/** `madeFrom`: the places of the pieces of the first way to make a thing, -1 for one that does not stand here. */
function settle(nodes: readonly Discovery[], eras: readonly { id: string; name: string }[], isMajor: (id: string) => boolean, at: Space['at'], madeFrom: (k: number) => readonly number[]): Space {
  const count = nodes.length, spots: Spot[] = new Array(count);
  let i = 0, ring = 0, turn = 0;
  while (i < count) {
    const r = ring === 0 ? GAP * 0.9 : GAP * (ring + 0.6), room = ring === 0 ? 4 : Math.floor((2 * Math.PI * r) / GAP), n = Math.min(room, count - i), wish = new Float64Array(n), order = new Array<number>(n);
    // where each would like to stand: the direction of its ingredients
    for (let k = 0; k < n; k++) {
      const id = nodes[i + k].id; let sx = 0, sy = 0; for (const p of madeFrom(i + k)) { const s = p < 0 ? undefined : spots[p]; if (s) { const w = 1 / (1 + (r - s.r) * 0.1); sx += Math.cos(s.a) * w; sy += Math.sin(s.a) * w; } }
      wish[k] = sx * sx + sy * sy > 1e-9 ? Math.atan2(sy, sx) + (hash(id) - 0.5) * 0.5 : hash(id) * Math.PI * 2; order[k] = k;
    }
    order.sort((p, q) => wish[p] - wish[q]);
    // even places round the ring, in that order, turned to fit the wishes best
    const step = (2 * Math.PI) / Math.max(n, room * 0.5); let cx = 0, cy = 0; for (let j = 0; j < n; j++) { const e = wish[order[j]] - j * step; cx += Math.cos(e); cy += Math.sin(e); }
    turn = Math.atan2(cy, cx);
    for (let j = 0; j < n; j++) { const k = i + order[j], id = nodes[k].id, a = turn + j * step; spots[k] = { id, a, r, x: Math.cos(a) * r, z: Math.sin(a) * r, y: bowl(r) + (hash(id + 'y') - 0.5) * 2.6 + (isMajor(id) ? 2.4 : 0) }; }
    i += n; ring++;
  }
  // the things stand from the middle outwards, so the middle one of an age is the one half way through its list
  const of = new Map<string, number[]>(); for (let k = 0; k < count; k++) { const e = nodes[k].era, l = of.get(e); if (l) l.push(k); else of.set(e, [k]); }
  const middle = eras.flatMap(e => { const l = of.get(e.id); return l ? [{ id: e.id, name: e.name, r: spots[l[l.length >> 1]].r }] : []; });
  return { nodes, at, spots, radius: count ? Math.max(...spots.slice(-200).map(s => s.r)) : GAP, eras: middle };
}

let last: { nodes: unknown; hidden: number; space: Space } | null = null;
/** The place of the player's own game. It changes only when a hidden thing is found, so coming back to the tab does not build it again. */
export function spaceOf(engine: Engine): Space {
  const { nodes, eras } = engine.db, { hidden } = engine.stats(), t = engine.recipes;
  if (last?.nodes === nodes && last.hidden === hidden) return last.space;
  const sorted = catalogueInOrder(nodes).filter(n => !n.hidden || engine.has(n.id)), item = new Uint32Array(sorted.length), place = new Int32Array(t.ids.length).fill(-1);
  sorted.forEach((n, k) => { const i = t.at.get(n.id)!; item[k] = i; place[i] = k; });
  const of = (id: string): number | undefined => { const i = t.at.get(id); return i === undefined || place[i] < 0 ? undefined : place[i]; };
  const space = settle(sorted, eras, id => engine.isMajor(id), { get: of, has: id => of(id) !== undefined }, k => {
    const row = t.first[item[k]], out: number[] = [];
    if (row === t.first[item[k] + 1]) return sorted[k].via?.slice(0, 1).map(v => of(v.from) ?? -1) ?? out;
    for (let p = t.start[row]; p < t.start[row + 1]; p++) out.push(place[t.piece[p]]);
    return out;
  });
  last = { nodes, hidden, space };
  return space;
}

/** What each find was really made from: the last recorded step, else a route the player holds all the pieces of. */
export function usedRoutes(engine: Engine): Map<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  for (const s of engine.steps) if (engine.found.has(s.r)) out.set(s.r, s.p ? [s.a] : [...new Set([s.a, s.b, ...(s.x ?? [])])]);
  for (const id of engine.found) {
    if (out.has(id)) continue;
    const n = engine.get(id); if (!n) continue;
    const r = n.rec?.find(x => engine.hasRouteOf(id, x)) ?? n.rec?.find(x => x.every(i => engine.found.has(i)));
    if (r) out.set(id, [...new Set(r)]); else { const v = n.via?.find(x => engine.found.has(x.from)); if (v) out.set(id, [v.from]); }
  }
  return out;
}
export interface Trace { up: Set<string>; down: Set<string>; from: readonly string[]; into: readonly string[]; /** there is more behind it than is lit */ cut?: boolean }
/** Finds lit behind a chosen one, and after it. A late invention stands on ten thousand others: all of them lit is a white blot, and no machine draws it smoothly. */
export const LIT_UP = 220, LIT_DOWN = 140;
/** Everything a find came from, the nearest first and no more than `most`, with one thread that runs all the way back to the first materials; and everything it went on to make. */
export function traceOf(id: string, routes: ReadonlyMap<string, readonly string[]>, uses: ReadonlyMap<string, readonly string[]>, most = LIT_UP): Trace {
  let cut = false;
  const walk = (next: ReadonlyMap<string, readonly string[]>, most: number) => { const seen = new Set<string>(), todo = [id]; for (let k = 0; k < todo.length; k++) for (const x of next.get(todo[k]) ?? []) if (x !== id && !seen.has(x)) { if (seen.size >= most) { cut = true; return seen; } seen.add(x); todo.push(x); } return seen; };
  const down = walk(uses, Infinity), up = walk(routes, most);
  if (cut) { const thread = new Set([id]); for (let at: string | undefined = id; at && thread.size < 400;) { at = routes.get(at)?.find(x => !thread.has(x)); if (at) { thread.add(at); up.add(at); } } }
  return { up, down, from: routes.get(id) ?? [], into: uses.get(id) ?? [], cut };
}
export function usesOf(routes: ReadonlyMap<string, readonly string[]>): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [r, xs] of routes) for (const x of xs) { const l = out.get(x); if (l) l.push(r); else out.set(x, [r]); }
  return out;
}
