import { sortDiscoveries } from '@/lib/chronology';
import type { Engine } from '@/lib/engine';
import type { Discovery } from '@/lib/types';

/* THE GRAPH IN SPACE, as numbers. Time runs outwards: the first materials stand in the middle and every ring is a little later.
   Inside a ring a thing stands as near as it can to what it is made from, so crafting lines run outwards instead of across. */

export const GAP = 1.6;
export interface Spot { id: string; x: number; y: number; z: number; r: number; a: number }
export interface Space { nodes: readonly Discovery[]; at: ReadonlyMap<string, number>; spots: readonly Spot[]; radius: number; eras: readonly { id: string; name: string; r: number }[] }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) / 4294967296; };
/** How high the bowl stands at a distance from the middle. */
export const bowl = (r: number): number => 0.0021 * r * r;

export function buildSpace(nodes0: readonly Discovery[], eras: readonly { id: string; name: string }[], isMajor: (id: string) => boolean): Space {
  const nodes = sortDiscoveries([...nodes0]), at = new Map(nodes.map((n, i) => [n.id, i])), spots: Spot[] = new Array(nodes.length);
  let i = 0, ring = 0, turn = 0;
  while (i < nodes.length) {
    const r = ring === 0 ? GAP * 0.9 : GAP * (ring + 0.6), room = ring === 0 ? 4 : Math.floor((2 * Math.PI * r) / GAP), part = nodes.slice(i, i + room), n = part.length;
    // where each would like to stand: the direction of its ingredients
    const wish = part.map((d, k) => {
      let sx = 0, sy = 0; for (const p of d.rec?.[0] ?? d.via?.slice(0, 1).map(v => v.from) ?? []) { const s = spots[at.get(p) ?? -1]; if (s) { const w = 1 / (1 + (r - s.r) * 0.1); sx += Math.cos(s.a) * w; sy += Math.sin(s.a) * w; } }
      return { d, k: i + k, a: sx * sx + sy * sy > 1e-9 ? Math.atan2(sy, sx) + (hash(d.id) - 0.5) * 0.5 : hash(d.id) * Math.PI * 2 };
    }).sort((p, q) => p.a - q.a);
    // even places round the ring, in that order, turned to fit the wishes best
    const step = (2 * Math.PI) / Math.max(n, room * 0.5); let cx = 0, cy = 0; wish.forEach((w, j) => { const e = w.a - j * step; cx += Math.cos(e); cy += Math.sin(e); });
    turn = Math.atan2(cy, cx);
    wish.forEach((w, j) => { const a = turn + j * step; spots[w.k] = { id: w.d.id, a, r, x: Math.cos(a) * r, z: Math.sin(a) * r, y: bowl(r) + (hash(w.d.id + 'y') - 0.5) * 2.6 + (isMajor(w.d.id) ? 2.4 : 0) }; });
    i += n; ring++;
  }
  const middle = eras.flatMap(e => { const rs = spots.filter((_, k) => nodes[k].era === e.id).map(s => s.r).sort((a, b) => a - b); return rs.length ? [{ id: e.id, name: e.name, r: rs[rs.length >> 1] }] : []; });
  return { nodes, at, spots, radius: spots.length ? Math.max(...spots.slice(-200).map(s => s.r)) : GAP, eras: middle };
}

/** What each find was really made from: the last recorded step, else a route the player holds all the pieces of. */
export function usedRoutes(engine: Engine): Map<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  for (const s of engine.steps) if (engine.found.has(s.r)) out.set(s.r, s.p ? [s.a] : [...new Set([s.a, s.b, ...(s.x ?? [])])]);
  for (const id of engine.found) {
    if (out.has(id)) continue;
    const n = engine.byId[id]; if (!n) continue;
    const r = n.rec?.find(x => engine.hasRouteOf(id, x)) ?? n.rec?.find(x => x.every(i => engine.found.has(i)));
    if (r) out.set(id, [...new Set(r)]); else { const v = n.via?.find(x => engine.found.has(x.from)); if (v) out.set(id, [v.from]); }
  }
  return out;
}
export interface Trace { up: Set<string>; down: Set<string>; from: readonly string[]; into: readonly string[] }
/** Everything a find came from, and everything it went on to make. */
export function traceOf(id: string, routes: ReadonlyMap<string, readonly string[]>, uses: ReadonlyMap<string, readonly string[]>): Trace {
  const walk = (next: ReadonlyMap<string, readonly string[]>) => { const seen = new Set<string>(), todo = [id]; while (todo.length) for (const x of next.get(todo.pop()!) ?? []) if (x !== id && !seen.has(x)) { seen.add(x); todo.push(x); } return seen; };
  return { up: walk(routes), down: walk(uses), from: routes.get(id) ?? [], into: uses.get(id) ?? [] };
}
export function usesOf(routes: ReadonlyMap<string, readonly string[]>): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [r, xs] of routes) for (const x of xs) { const l = out.get(x); if (l) l.push(r); else out.set(x, [r]); }
  return out;
}
