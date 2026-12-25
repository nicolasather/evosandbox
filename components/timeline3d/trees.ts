import { isFine, Kit, SPRAY } from './shapes';

/* TREES. A trunk that forks into boughs, and at their ends cards full of leaves: materials.ts cuts the single leaves out of each card,
   lets the sun shine through them and moves them in the wind. Seen from afar a tree has the same outline with a tenth of the cards.
   The light on a leaf comes from the way out of the crown, so that a crown is round and not a heap of cards. */

type V = [number, number, number];
const TAU = Math.PI * 2, GOLD = 2.39996;
/** always the same tree for the same seed */
const dice = (seed: number) => { let a = seed * 7919 + 1; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

export interface Species {
  bark: string; leaf: readonly string[]; /** what is on a card */ kind?: number;
  /** height of the bare trunk, thickness at the foot */ trunk: number; thick: number;
  /** the crown: middle, half width, half height */ z: number; r: number; h: number;
  boughs: number; /** cards seen close by, and their size */ cards: number; size: number;
  /** -1 hangs down … 1 stands up */ lift?: number; /** how hollow: 0 filled, 1 only a shell */ hollow?: number; /** clumps, 0 = one round crown */ clumps?: number; bend?: number; /** flat below */ flat?: boolean;
}
export function tree(o: Species, seed = 1): Kit {
  const b = new Kit(), r = dice(seed), near = isFine(), kind = o.kind ?? SPRAY.broad, lean: V = [(r() - 0.5) * (o.bend ?? 0.3), (r() - 0.5) * (o.bend ?? 0.3), 0], fork: V = [lean[0], lean[1], o.trunk];
  b.as('wood');
  if (near) { const mid: V = [lean[0] * 0.3, lean[1] * 0.3, o.trunk * 0.5]; b.bar([0, 0, -0.25], mid, o.thick * 1.25, o.bark, 0, o.thick * 0.86).bar(mid, fork, o.thick * 0.86, o.bark, 0, o.thick * 0.7); for (let i = 0; i < 5; i++) { const a = i * 1.257 + r(); b.bar([Math.cos(a) * o.thick * 1.25, Math.sin(a) * o.thick * 1.25, -0.2], [Math.cos(a) * o.thick * 0.2, Math.sin(a) * o.thick * 0.2, o.thick * 1.5], o.thick * 0.5, o.bark, 0, o.thick * 0.24); } }
  else b.bar([0, 0, -0.2], fork, o.thick * 1.2, o.bark, 0, o.thick * 0.75);
  // boughs reach for places in the crown; around those the leaves are thickest
  const heads: V[] = []; for (let i = 0; i < o.boughs; i++) {
    const a = i * GOLD + r(), t = (i + 0.5) / o.boughs, e = Math.sqrt(1 - (t * 1.7 - 0.85) ** 2), h: V = [fork[0] + Math.cos(a) * e * o.r * 0.66, fork[1] + Math.sin(a) * e * o.r * 0.66, o.z + (t * 1.7 - 0.85) * o.h * 0.62]; heads.push(h);
    if (!near && i % 3) continue; const from = add(fork, lean, (i % 3) * -0.12), knee: V = [from[0] + (h[0] - from[0]) * 0.42, from[1] + (h[1] - from[1]) * 0.42, from[2] + (h[2] - from[2]) * 0.62];
    b.bar(from, knee, o.thick * 0.52, o.bark, 0, o.thick * 0.32).bar(knee, h, near ? o.thick * 0.32 : 0.1, o.bark, 0, o.thick * 0.1);
  }
  b.as();
  const n = near ? o.cards : Math.max(36, Math.round(o.cards * 0.13)), s = o.size * (near ? 1 : 2.35), clump = o.clumps ?? 0.62, lift = o.lift ?? 0.15, thin = lift < -0.3 ? 0.42 : 1;
  for (let i = 0; i < n; i++) {
    // even over the ball, then drawn towards the end of a bough
    const u = 1 - (2 * (i + 0.5)) / n, t = i * GOLD, e = Math.sqrt(1 - u * u), q = (o.hollow ?? 0.55) + (1 - (o.hollow ?? 0.55)) * Math.cbrt(r());
    let p: V = [fork[0] + Math.cos(t) * e * o.r * q, fork[1] + Math.sin(t) * e * o.r * q, o.z + u * o.h * q]; if (o.flat && p[2] < o.z) p[2] = o.z - (o.z - p[2]) * 0.25;
    const c = heads[Math.floor(r() * heads.length)], g = o.r * 0.42, d = unit([r() - 0.5, r() - 0.5, r() - 0.42]);
    if (r() < clump) p = add(c, d, g * (0.55 + 0.6 * r()));
    const out = unit([(p[0] - fork[0]) / o.r, (p[1] - fork[1]) / o.r, (p[2] - o.z) / o.h + 0.25]), away: V = unit([out[0] + (r() - 0.5) * 0.7, out[1] + (r() - 0.5) * 0.7, out[2] * 0.4 + lift + (r() - 0.5) * 0.5]);
    const side = unit(cross(away, [Math.cos(t * 3), Math.sin(t * 3), 0.6])), deep = Math.min(1, Math.hypot((p[0] - fork[0]) / o.r, (p[1] - fork[1]) / o.r, (p[2] - o.z) / o.h)), k = s * (0.75 + 0.5 * r());
    const v: V = lift < -0.3 ? unit([away[0] * 0.25, away[1] * 0.25, -1]) : away; // it hangs
    b.leaves(add(p, v, k * 0.3), [side[0] * k * thin, side[1] * k * thin, side[2] * k * thin], [v[0] * k, v[1] * k, v[2] * k], out, shade(o.leaf[i % o.leaf.length], (0.5 + 0.5 * deep) * (0.82 + 0.18 * (out[2] + 1))), kind);
  }
  return b;
}
/** needles in tiers, each hanging a little */
export function conifer(bark: string, leaf: readonly string[], h: number, r: number, tiers: number, seed = 1, from = 0.14): Kit {
  const b = new Kit(), q = dice(seed), near = isFine(), many = near ? tiers : Math.round(tiers * 0.5); b.as('wood').bar([0, 0, -0.2], [0, 0, h * 0.94], r * 0.17, bark, 0, 0.03).as();
  for (let i = 0; i < many; i++) {
    const t = i / (many - 1), z = h * (from + (0.97 - from) * t), R = r * (1 - t) ** 0.86 + 0.07, n = Math.max(3, Math.round((near ? 9 : 5) * (0.35 + 0.65 * (1 - t))));
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU + i * 0.9 + q() * 0.4, d: V = [Math.cos(a), Math.sin(a), 0], fall = -0.34 - 0.22 * q() + t * 0.62, L = R * (0.82 + 0.36 * q()), v = unit([d[0], d[1], fall]), w = L * (near ? 0.42 : 0.62), side: V = [-d[1] * w, d[0] * w, 0];
      const c: V = [v[0] * L * 0.52, v[1] * L * 0.52, z + v[2] * L * 0.52]; b.leaves(c, side, [v[0] * L * 0.54, v[1] * L * 0.54, v[2] * L * 0.54], unit([d[0], d[1], 0.55]), shade(leaf[(i + j) % leaf.length], 0.72 + 0.36 * t + 0.1 * q()), SPRAY.needle);
      if (near) b.leaves(add(c, [0, 0, -0.1 * L]), [side[0] * 0.55, side[1] * 0.55, 0.34 * w], [v[0] * L * 0.46, v[1] * L * 0.46, v[2] * L * 0.46 - 0.05], unit([d[0], d[1], 0.2]), shade(leaf[(i + j + 1) % leaf.length], 0.58 + 0.3 * t), SPRAY.needle);
    }
  }
  return b.leaves([0, 0, h * 0.97], [r * 0.12, 0, 0], [0, 0, h * 0.07], [0, 0, 1], leaf[0], SPRAY.needle).leaves([0, 0, h * 0.97], [0, r * 0.12, 0], [0, 0, h * 0.07], [0, 0, 1], leaf[0], SPRAY.needle);
}
/** a bare stem with a head of long leaves */
export function palm(bark: string, leaf: readonly string[], h: number, L: number, seed = 1): Kit {
  const b = new Kit(), q = dice(seed), near = isFine(), n = near ? 7 : 3; b.as('wood'); let p: V = [0, 0, -0.2]; const top: V = [0.55, 0.12, h];
  for (let i = 1; i <= n; i++) { const t = i / n, c: V = [top[0] * t * t, top[1] * t, h * t]; b.bar(p, c, 0.3 - 0.1 * t, bark, 0, 0.27 - 0.1 * t); p = c; } b.as();
  const m = near ? 17 : 9; for (let i = 0; i < m; i++) {
    const a = i * GOLD, up = 0.75 - (i / m) * 1.15, d: V = [Math.cos(a), Math.sin(a), 0], w = L * 0.24, col = shade(leaf[i % leaf.length], 0.8 + 0.3 * q()); let at: V = top, dir = unit([d[0], d[1], up]); const parts = near ? 4 : 2, len = L / parts;
    for (let j = 0; j < parts; j++) { const mid = add(at, dir, len / 2), k = 1 - Math.abs(j / parts - 0.35) * 0.7, m0 = b.m.length; b.leaves(mid, [-d[1] * w * k, d[0] * w * k, -0.12 * w], [dir[0] * len * 0.52, dir[1] * len * 0.52, dir[2] * len * 0.52], unit([d[0] * 0.4, d[1] * 0.4, 1]), col, SPRAY.frond); for (let e = m0; e < b.m.length; e += 3) b.m[e + 2] = (b.m[e + 2] + j) / parts; at = add(at, dir, len); dir = unit([dir[0], dir[1], dir[2] - 0.62 * (4 / parts) * 0.8]); }
  }
  return b;
}

const OAK = ['#4d6b2c', '#5a7a34', '#456128', '#688a3c'], BIRCH = ['#7d9a3e', '#8fab48', '#6c8a36'], WILLOW = ['#7a9446', '#8aa450', '#6a843c'], PINE = ['#2f4c2a', '#385a31', '#28432a'];
export const oak = () => tree({ bark: '#5b4634', leaf: OAK, trunk: 1.5, thick: 0.3, z: 3.05, r: 1.75, h: 1.4, boughs: 9, cards: 640, size: 0.36 }, 3);
export const beech = () => tree({ bark: '#6d675c', leaf: ['#55782f', '#648a38', '#4b6b2a'], trunk: 1.7, thick: 0.26, z: 3.6, r: 1.5, h: 2, boughs: 10, cards: 620, size: 0.35 }, 11);
export const birch = () => tree({ bark: '#d6d1c4', leaf: BIRCH, trunk: 2.1, thick: 0.13, z: 3.7, r: 0.95, h: 1.65, boughs: 8, cards: 380, size: 0.29, lift: -0.1, kind: SPRAY.small, clumps: 0.5 }, 5);
export const acacia = () => tree({ bark: '#6f5238', leaf: ['#66753a', '#75853f', '#5d6d34'], trunk: 2.3, thick: 0.24, z: 3.55, r: 2.35, h: 0.52, boughs: 9, cards: 520, size: 0.33, flat: true, lift: 0.5, kind: SPRAY.small, clumps: 0.45, bend: 0.9 }, 7);
export const willow = () => tree({ bark: '#5f5240', leaf: WILLOW, trunk: 1.7, thick: 0.3, z: 3.15, r: 1.8, h: 1.15, boughs: 9, cards: 640, size: 0.86, lift: -1, kind: SPRAY.frond, hollow: 0.7, clumps: 0.4 }, 13);
export const cherry = () => tree({ bark: '#5a3f36', leaf: ['#e6a9b8', '#f0c3cd', '#d98fa4'], trunk: 1.2, thick: 0.2, z: 2.5, r: 1.5, h: 0.95, boughs: 9, cards: 520, size: 0.3, kind: SPRAY.blossom }, 17);
export const cypress = () => tree({ bark: '#5b4634', leaf: ['#2f4a2b', '#38573a', '#294226'], trunk: 0.5, thick: 0.15, z: 3.05, r: 0.52, h: 2.65, boughs: 7, cards: 420, size: 0.24, lift: 1.4, kind: SPRAY.small, clumps: 0, hollow: 0.72 }, 19);
export const street = () => tree({ bark: '#5b4634', leaf: ['#4d6b2c', '#5f8036', '#567532'], trunk: 2.3, thick: 0.13, z: 3.6, r: 1.15, h: 1.05, boughs: 7, cards: 360, size: 0.29 }, 23);
export const pine = () => conifer('#5b4634', PINE, 4.9, 1.3, 17, 29);
export const palmTree = () => palm('#7c6242', ['#5f7a35', '#6d8a3c', '#56702f'], 4.6, 2.3, 31);
/** times to come: leaves that shine at night */
export const glowtree = () => tree({ bark: '#4b4a5a', leaf: ['#3fa08a', '#58c0a0', '#4a8fb0', '#7fd6c0'], trunk: 2, thick: 0.24, z: 3.9, r: 2, h: 1.35, boughs: 10, cards: 560, size: 0.36, kind: SPRAY.blossom, bend: 0.8 }, 37);
export const giant = () => tree({ bark: '#5f4c3a', leaf: ['#4a7a3a', '#5c9044', '#3f6b34', '#6fa24e'], trunk: 7.5, thick: 1.5, z: 11.8, r: 6.2, h: 3.9, boughs: 16, cards: 1500, size: 0.95, bend: 1.4 }, 41);
/** a bush: by the water, in gardens */
export const shrub = () => tree({ bark: '#5b4634', leaf: ['#5d7d38', '#6f9042', '#4f6c30'], trunk: 0.15, thick: 0.07, z: 0.55, r: 0.75, h: 0.55, boughs: 5, cards: 130, size: 0.25 }, 43);
