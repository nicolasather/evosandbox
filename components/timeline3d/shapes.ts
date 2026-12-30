import * as THREE from 'three';

/* A small kit for building things out of solids. x = across the road, y = along it, z = up, 1 unit is a bit more than a metre.
   `m` says what a surface is: see M; `as` says what it is made of: see FINISH (else its colour tells).
   Everything is built twice: plainly for the distance, and `finely` for close by, with bevelled edges, round things rounder and leaves
   on the trees. scenery.ts does not have to know. */
export const M = { plain: 0, house: 1, office: 2, glass: 3, lamp: 4, fire: 5, cool: 6, leaf: 7, blade: 8, solar: 9, sign: 10, /** glass one can see through */ clear: 11, /** cloth in the colour of the house: awnings, flags, clothes */ cloth: 12, /** a leg: swings as it goes, about the height `hub` */ leg: 13,
  /** a card full of leaves, cut out by the graphics card (`leaves`) */ spray: 14,
  /** a part of somebody who walks (folk.ts): body 40, legs 41 42, arms 43 44, the hem of a robe 45 */ folk: 40 } as const;
/** what is on a card of leaves; the same numbers are in materials.ts */
export const SPRAY = { broad: 0, needle: 1, frond: 2, small: 3, blossom: 4 } as const;
/** the same numbers are in materials.ts, with roughness, metal and pattern */
export const FINISH = { plain: 0, wood: 1, stone: 2, brick: 3, tile: 4, slate: 5, plaster: 6, concrete: 7, metal: 8, paint: 9, gold: 10, straw: 11, ice: 12, marble: 13, /** cars: each has a colour of its own */ body: 14, porcelain: 15, bronze: 16, chrome: 17, /** clothes: matt, with a soft edge of light */ fabric: 18, skin: 19, /** clothes in a colour of the wearer's own */ dyed: 20, /** shines by itself, more at night */ glow: 21, bark: 22, /** the coat of an animal */ fur: 23, /** plates of a hull, bolted together */ plates: 24, /** living rock */ rock: 25 } as const;
const MADE: Record<string, readonly string[]> = {
  wood: ['#6f5238', '#46362a', '#77543c', '#7c6242', '#6b4a3c', '#6b4a34', '#54483d', '#33241a', '#2c2017'], stone: ['#a9a294', '#8c867a', '#d2bd94', '#c4b184', '#b9ae97', '#d2bb88', '#d5c39c'], marble: ['#d8d2c2', '#e6e2d6', '#e6e4da', '#dedcd4'],
  brick: ['#8d4a35', '#74402f'], tile: ['#a5512f'], slate: ['#4d5158'], plaster: ['#cfc3a4', '#b08c5c', '#9a784c', '#a47c4e', '#8f7046'], concrete: ['#9d9a93', '#c9c6bd', '#d9d7cf', '#4a4d50', '#30353a'], metal: ['#3e4146', '#8d949b', '#a0442f', '#8d9194', '#22252a', '#c9cdce', '#33373b'], gold: ['#b99a4d'], straw: ['#a88d4e', '#7d6a3c', '#a98860', '#7d7440', '#6a6a38'], ice: ['#cfe4f2', '#b4d3e8', '#eef6fb'], paint: ['#e8e6df', '#e4e6e6', '#e4e6e4', '#e8eeee'],
};
const OF = new Map(Object.entries(MADE).flatMap(([k, v]) => v.map(c => [c, FINISH[k as keyof typeof FINISH]] as const)));
export const finishOf = (col: string, mat: number): number => OF.get(col) ?? (mat === M.house || mat === M.office ? FINISH.plaster : FINISH.plain);

type V = readonly [number, number, number];
/** what stands out from a wall, and what lies back in it. The windows themselves are painted by materials.ts, at these distances. */
export interface Front { /** stone of sills, frames and bands */ trim: string; /** a ledge between the floors */ band?: boolean; /** a heavy edge under the roof */ cornice?: number; /** stones up the corners */ quoin?: boolean; shutter?: string; /** share of the windows with a box of flowers, with a balcony */ flowers?: number; balcony?: number; /** upright ribs between the windows (high buildings: they may be stretched) */ ribs?: number; /** no frames: only ribs and edges */ bare?: boolean }
const CELL: Record<number, readonly [w: number, h: number, a: number, b: number]> = { 1: [1.75, 2.35, 0.3325, 0.564], 2: [1.25, 1.75, 0.3375, 0.525], 3: [1.5, 2, 0.69, 0.89] };
const cache = new Map<string, readonly number[]>();
const rgb = (hex: string) => { let c = cache.get(hex); if (!c) { const k = new THREE.Color(hex); cache.set(hex, c = [k.r, k.g, k.b]); } return c; };
const unit = (x: number, y: number, z: number): V => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
const rnd = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

let fine = false;
/** what is built inside is built for a close look */
export function finely<X>(build: () => X): X { const was = fine; fine = true; try { return build(); } finally { fine = was; } }
/** the other way about: built for the distance, wherever it is asked for */
export function plainly<X>(build: () => X): X { const was = fine; fine = false; try { return build(); } finally { fine = was; } }
let drawn = false;
/** a surface of its own for what is only a stroke (scene3d/lines.ts) */
export const TWIG = 27;
/** what is built inside will be drawn in lines (scene3d): round things are round, but there are no bevels, leaves or mouldings, which would only be more lines */
let coarse = false;
/** Round bodies with few faces: beside the road of time they come in herds. Not while it is being drawn in lines, where one stands close. */
export function coarsely<X>(build: () => X): X { const was = coarse; coarse = !drawn; try { return build(); } finally { coarse = was; } }
export const isCoarse = (): boolean => coarse;
export const isFine = (): boolean => fine;
export const isDrawn = (): boolean => drawn;
export function forLines<X>(build: () => X): X { const was = drawn, f = fine; drawn = true; fine = false; try { return build(); } finally { drawn = was; fine = f; } }

export class Kit {
  p: number[] = []; n: number[] = []; c: number[] = []; /** three for each corner: surface, height of the hub (blades), finish */ m: number[] = [];
  hub = 0; private said: number | null = null; private relief: Front | null = null;
  /** how the walls that follow are dressed, seen from close by; without a word: bare again */
  front(f: Front | null = null) { this.relief = f; return this; }
  /** what the following parts are made of; without a name their colour tells */
  as(name?: keyof typeof FINISH) { this.said = name ? FINISH[name] : null; return this; }
  tri(a: V, b: V, c: V, col: string, mat = 0, na?: V, nb?: V, nc?: V) {
    const k = rgb(col), f = this.said ?? finishOf(col, mat); let q = na;
    if (!q) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; q = unit(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); }
    this.p.push(...a, ...b, ...c); this.n.push(...q, ...(nb ?? q), ...(nc ?? q)); for (let i = 0; i < 3; i++) { this.c.push(...k); this.m.push(mat, this.hub, f); }
    return this;
  }
  /** a card of leaves about `at`: `u` and `v` are half its width and height; `n` is the way its light comes from (out of the crown) */
  leaves(at: V, u: V, v: V, n: V, col: string, kind: number = SPRAY.broad) {
    const k = rgb(col), P = (s: number, t: number): V => [at[0] + u[0] * s + v[0] * t, at[1] + u[1] * s + v[1] * t, at[2] + u[2] * s + v[2] * t];
    for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { this.p.push(...P(s, t)); this.n.push(...n); this.c.push(...k); this.m.push(M.spray, (s + 1) / 2 + kind * 2, (t + 1) / 2); }
    return this;
  }
  quad(a: V, b: V, c: V, d: V, col: string, mat = 0, na?: V, nb?: V, nc?: V, nd?: V) { return this.tri(a, b, c, col, mat, na, nb, nc).tri(a, c, d, col, mat, na, nc, nd); }
  /** a block; `top` narrows its upper face */
  box(x: number, y: number, z: number, w: number, d: number, h: number, col: string, mat = 0, top = 1, roof = col) {
    if (fine && this.relief && CELL[mat] && h > 1.6 && top > 0.9) { const f = this.relief; this.relief = null; this.dress(f, x, y, z, w, d, h, mat); this.relief = f; }
    const a = w / 2, b = d / 2, edge = Math.min(0.14, Math.min(w, d, h) * 0.13);
    if (fine && edge > 0.018 && top > 0.45 && mat !== M.fire) return this.block(x, y, z, a, b, h, edge, col, mat, top, roof);
    const A = a * top, B = b * top, q: V[] = [[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z], [x - A, y - B, z + h], [x + A, y - B, z + h], [x + A, y + B, z + h], [x - A, y + B, z + h]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) this.quad(q[i], q[j], q[j + 4], q[i + 4], col, mat);
    return top > 0.02 ? this.quad(q[4], q[5], q[6], q[7], roof, mat === M.clear ? mat : 0) : this;
  }
  /** the same block with its upright and upper edges rounded: narrow faces whose light runs from one side to the next */
  private block(x: number, y: number, z: number, a: number, b: number, h: number, e: number, col: string, mat: number, top: number, roof: string) {
    const S = [[-1, -1], [1, -1], [1, 1], [-1, 1]], D = [[1, 0], [0, 1], [-1, 0], [0, -1]], up: V = [0, 0, 1], body = mat === M.house || mat === M.office ? M.plain : mat;
    const N = D.map(([u, v]) => unit(v, -u, ((1 - top) * (v ? a : b)) / h));
    const P = (corner: number, side: number, way: number, t: number, zz: number): V => [x + S[corner][0] * a * t + D[side][0] * e * way, y + S[corner][1] * b * t + D[side][1] * e * way, zz], t1 = 1 + ((top - 1) * (h - e)) / h, z1 = z + h - e;
    const T = S.map(([u, v]): V => [x + u * (a * top - e), y + v * (b * top - e), z + h]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4, s0 = P(i, i, 1, 1, z), e0 = P(j, i, -1, 1, z), e1 = P(j, i, -1, t1, z1), s1 = P(i, i, 1, t1, z1), n0 = P(j, j, 1, 1, z), n1 = P(j, j, 1, t1, z1);
      this.quad(s0, e0, e1, s1, col, mat).quad(e0, n0, n1, e1, col, body, N[i], N[j], N[j], N[i]).quad(s1, e1, T[j], T[i], col, body, N[i], N[i], up, up).tri(e1, n1, T[j], col, body, N[i], N[j], up);
    }
    return this.quad(T[0], T[1], T[2], T[3], roof, mat === M.clear ? mat : 0);
  }
  private dress(f: Front, x: number, y: number, z: number, w: number, d: number, h: number, mat: number) {
    const [cw, ch, pa, pb] = CELL[mat], said = this.said, t = f.trim; this.said = null;
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as const) {
      // u runs along the wall, o stands out from it
      const along = dx === 0, c = along ? x : y, half = (along ? w : d) / 2, wall = (along ? y + (dy * d) / 2 : x + (dx * w) / 2), out = along ? dy : dx;
      const slab = (u: number, zz: number, o: number, len: number, deep: number, high: number, col: string, m = 0) => (along ? this.box(u, wall + out * (o + deep / 2), zz, len, deep, high, col, m) : this.box(wall + out * (o + deep / 2), u, zz, deep, len, high, col, m));
      const cols: number[] = [], cut: number[] = []; for (let i = Math.floor((c - half) / cw) - 1; i <= (c + half) / cw + 1; i++) { const u = (i + 0.5) * cw; if (u + pa < c - half || u - pa > c + half) continue; if (u - pa > c - half + 0.12 && u + pa < c + half - 0.12) cols.push(u); else cut.push(u); }
      // a window that the corner would cut in two is walled up behind a pier
      for (const u of cut) { const a = Math.max(c - half - 0.02, u - pa - 0.06), b = Math.min(c + half + 0.02, u + pa + 0.06); if (b > a) slab((a + b) / 2, z, 0, b - a, 0.09, h, t); }
      if (f.quoin) for (const s of [-1, 1]) for (let q = 0; q < Math.floor(h / 0.62); q++) slab(c + s * (half - (q % 2 ? 0.17 : 0.25)), z + q * 0.62 + 0.03, 0.02, q % 2 ? 0.36 : 0.52, 0.09, 0.55, t);
      if (f.ribs) for (let i = Math.ceil((c - half + 0.05) / cw); i * cw <= c + half - 0.05; i++) slab(i * cw, z, 0, mat === 3 ? 0.09 : 0.2, f.ribs, h, t);
      if (f.band) for (let v = (Math.floor(z / ch) + 1) * ch; v < z + h - 0.6; v += ch) if (v > z + 0.5) slab(c, v - 0.07, 0, half * 2 + 0.14, 0.09, 0.13, t);
      if (f.cornice) { slab(c, z + h - 0.42, 0, half * 2 + 0.2, f.cornice * 0.45, 0.2, t); slab(c, z + h - 0.22, 0, half * 2 + f.cornice * 1.6, f.cornice, 0.24, t); for (let q = -Math.floor(half / 0.55); q <= half / 0.55; q++) slab(c + q * 0.55, z + h - 0.36, 0.03, 0.16, f.cornice * 0.72, 0.16, t); }
      if (f.bare) continue;
      for (const u of cols) for (let j = Math.floor(z / ch); (j + 0.5) * ch + pb < z + h - (f.cornice ? 0.44 : 0.1); j++) {
        const v = (j + 0.5) * ch; if (v - pb < z + 0.2) continue; const k = rnd(u * 3.7 + dx * 11 + dy * 5, v * 2.3), low = v - pb;
        slab(u, low - 0.12, 0, pa * 2 + 0.3, 0.2, 0.11, t); slab(u, v + pb, 0, pa * 2 + 0.26, 0.13, 0.17, t); if (f.cornice) slab(u, v + pb + 0.17, 0, pa * 2 + 0.4, 0.22, 0.07, t);
        for (const s of [-1, 1]) slab(u + s * (pa + 0.05), low, 0, 0.1, 0.09, pb * 2, t);
        if (f.shutter) for (const s of [-1, 1]) { slab(u + s * (pa + 0.27), low, 0.02, 0.32, 0.055, pb * 2, f.shutter); for (let q = 0; q < 5; q++) slab(u + s * (pa + 0.27), low + 0.1 + q * pb * 0.36, 0.075, 0.24, 0.02, 0.05, f.shutter); }
        if (f.flowers && k < f.flowers) { slab(u, low - 0.02, 0.06, pa * 2 + 0.06, 0.2, 0.17, '#6b4a34'); for (let q = -2; q <= 2; q++) { const p: V = along ? [u + q * 0.13, wall + out * 0.17, low + 0.2] : [wall + out * 0.17, u + q * 0.13, low + 0.2]; this.ball(p[0], p[1], p[2], 0.1, (q + (k > f.flowers * 0.5 ? 1 : 0)) % 2 ? '#c03a4a' : '#5c8a3c', 0, 1, 0.2); } }
        if (f.balcony && k > 1 - f.balcony) { const L = pa * 2 + 0.7; slab(u, low - 0.3, 0, L, 0.85, 0.13, t); slab(u, low + 0.52, 0.78, L, 0.06, 0.07, '#22252a'); for (const s of [-1, 1]) slab(u + (s * (L - 0.06)) / 2, low + 0.52, 0, 0.06, 0.82, 0.07, '#22252a'); for (let q = 0; q <= 5; q++) slab(u - L / 2 + 0.03 + (q / 5) * (L - 0.06), low - 0.17, 0.79, 0.04, 0.035, 0.7, '#22252a'); }
      }
    }
    this.said = said;
  }
  /** a striped sun-blind over a shop, along the wall at x (it hangs towards -x) or at y */
  awning(x: number, y: number, z: number, len: number, deep: number, dir: 'x' | 'y' = 'x', sign = -1) {
    const n = Math.max(3, Math.round(len / 0.42)); for (let i = 0; i < n; i++) { const a = -len / 2 + (i / n) * len, b = a + len / n, col = i % 2 ? '#efe6d2' : '#ffffff', m = i % 2 ? M.plain : M.cloth, P = (u: number, o: number, zz: number): V => (dir === 'x' ? [x + sign * o, y + u, zz] : [x + u, y + sign * o, zz]); this.quad(P(a, 0, z + 0.62), P(b, 0, z + 0.62), P(b, deep, z + 0.12), P(a, deep, z + 0.12), col, m).quad(P(a, deep, z + 0.12), P(b, deep, z + 0.12), P(b, deep, z - 0.12), P(a, deep, z - 0.12), col, m); }
    return this;
  }
  /** a round drum or cone */
  cyl(x: number, y: number, z: number, r: number, R: number, h: number, col: string, mat = 0, k = 9, cap = true) {
    const leaf = mat === M.leaf; if ((fine || (drawn && !leaf)) && k > 4) k = Math.min(30, k * 2); // needles and leaves stay jagged
    const jag = (i: number) => (leaf && fine ? (i % 2 ? 0.74 : 1.08) : 1), P = (i: number, q: number, zz: number): V => [x + q * jag(i) * Math.cos((i / k) * 6.2832), y + q * jag(i) * Math.sin((i / k) * 6.2832), zz - (leaf && fine && zz === z && !(i % 2) ? h * 0.12 : 0)];
    const round = !leaf && k > 6, up = (r - R) / (h || 1), N = (i: number): V | undefined => (round ? unit(Math.cos((i / k) * 6.2832), Math.sin((i / k) * 6.2832), up) : undefined);
    for (let i = 0; i < k; i++) { const a = N(i), b = N(i + 1); if (R > 0.01) this.quad(P(i, r, z), P(i + 1, r, z), P(i + 1, R, z + h), P(i, R, z + h), col, mat, a, b, b, a); else this.tri(P(i, r, z), P(i + 1, r, z), [x, y, z + h], col, mat, a, b, a); if (cap && R > 0.01) this.tri(P(i, R, z + h), P(i + 1, R, z + h), [x, y, z + h], col, mat > M.clear ? mat : 0); }
    return this;
  }
  /** a ridge roof, ridge along y (or along x) */
  gable(x: number, y: number, z: number, w: number, d: number, h: number, col: string, wall = col, turn = false) {
    const a = w / 2, b = d / 2, f = (u: number, v: number, t: number): V => (turn ? [x + v, y - u, z + t] : [x + u, y + v, z + t]);
    this.quad(f(-a, -b, 0), f(-a, b, 0), f(0, b, h), f(0, -b, h), col); this.quad(f(a, b, 0), f(a, -b, 0), f(0, -b, h), f(0, b, h), col);
    if (fine && w > 1.5) { const o = 0.07; this.bar(f(0, -b - o, h), f(0, b + o, h), 0.2, col); for (const s of [-1, 1]) { this.bar(f(s * a, -b, -0.03), f(s * a, b, -0.03), 0.13, '#46362a'); for (const v of [-b, b]) this.bar(f(s * a, v, 0), f(0, v, h), 0.13, '#46362a'); } } // ridge, gutters and barge boards
    return this.tri(f(-a, -b, 0), f(a, -b, 0), f(0, -b, h), wall).tri(f(a, b, 0), f(-a, b, 0), f(0, b, h), wall);
  }
  dome(x: number, y: number, z: number, r: number, h: number, col: string, mat = 0, k = 10, s = 4) {
    if (fine || drawn) { k = Math.min(32, Math.round(k * 1.7)); s = Math.round(s * 1.7); }
    const P = (i: number, j: number): V => { const t = (j / s) * 1.5708, q = r * Math.cos(t); return [x + q * Math.cos((i / k) * 6.2832), y + q * Math.sin((i / k) * 6.2832), z + h * Math.sin(t)]; }, N = (i: number, j: number): V => { const t = (j / s) * 1.5708; return unit((Math.cos(t) * Math.cos((i / k) * 6.2832)) / r, (Math.cos(t) * Math.sin((i / k) * 6.2832)) / r, Math.sin(t) / h); };
    for (let j = 0; j < s; j++) for (let i = 0; i < k; i++) if (j === s - 1) this.tri(P(i, j), P(i + 1, j), [x, y, z + h], col, mat, N(i, j), N(i + 1, j), [0, 0, 1]); else this.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), col, mat, N(i, j), N(i + 1, j), N(i + 1, j + 1), N(i, j + 1));
    return this;
  }
  /** a rough ball: leaves, stones */
  ball(x: number, y: number, z: number, r: number, col: string, mat = 0, flat = 1, rough = 0.16, lod = 0) {
    const more = (fine || drawn) && r > 0.3 ? 1 : 0, g = new THREE.IcosahedronGeometry(r, lod + more), q = g.getAttribute('position');
    const v = (i: number): V => { const a = q.getX(i), b = q.getY(i), c = q.getZ(i), w = 1 + rough * Math.sin(a * 7.1 / r + b * 3.7 / r + c * 5.3 / r + x * 3 + y * 5) + (more ? rough * 0.45 * Math.sin((a * 13.3) / r + (c * 17.1) / r + (b * 11.7) / r + y * 7) : 0); return [x + a * w, y + b * w, z + c * w * flat]; };
    for (let i = 0; i < q.count; i += 3) this.tri(v(i), v(i + 1), v(i + 2), col, mat); g.dispose();
    if (more && fine && mat === M.leaf) for (let i = 0; i < 64; i++) { // sprays of leaves standing out of the crown
      const u = 1 - (2 * (i + 0.5)) / 64, t = i * 2.39996 + x, e = Math.sqrt(1 - u * u), d: V = [e * Math.cos(t), e * Math.sin(t), u], o = r * (0.93 + 0.22 * rnd(i, x + z)), s = Math.min(0.4, r * 0.3) * (0.7 + 0.7 * rnd(i, y)), tw = rnd(i, r) * 6.28;
      const A = unit(-d[1] + 0.01, d[0], 0.2 * Math.sin(tw)), B: V = [d[1] * A[2] - d[2] * A[1], d[2] * A[0] - d[0] * A[2], d[0] * A[1] - d[1] * A[0]], c = Math.cos(tw), n = Math.sin(tw), C: V = [x + d[0] * o, y + d[1] * o, z + d[2] * o * flat], at = (h: number, k: number, l: number): V => [C[0] + (A[0] * c + B[0] * n) * h * s + (B[0] * c - A[0] * n) * k * s + d[0] * l * s, C[1] + (A[1] * c + B[1] * n) * h * s + (B[1] * c - A[1] * n) * k * s + d[1] * l * s, C[2] + (A[2] * c + B[2] * n) * h * s + (B[2] * c - A[2] * n) * k * s + d[2] * l * s];
      this.quad(at(-1, 0, -0.35), at(0, -0.55, 0), at(1, 0, 0.45), at(0, 0.55, 0), col, mat, d, d, d, d);
    }
    return this;
  }
  /** a beam between two points */
  bar(a: V, b: V, t: number, col: string, mat = 0, T = t) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(0, 0, 1); if (Math.abs(d.z) > 0.9) u.set(1, 0, 0); const s = new THREE.Vector3().crossVectors(d, u).normalize(), e = new THREE.Vector3().crossVectors(d, s);
    const P = (o: V, i: number, j: number, k: number): V => [o[0] + (s.x * i + e.x * j) * k, o[1] + (s.y * i + e.y * j) * k, o[2] + (s.z * i + e.z * j) * k];
    if (drawn && Math.max(t, T) < 0.075) { const m = mat || TWIG; return this.tri(P(a, -1, 0, t / 2), P(a, 1, 0, t / 2), b, col, m).tri(P(a, 1, 0, t / 2), P(a, -1, 0, t / 2), b, col, m); } // too thin for two sides: one stroke
    if ((fine && t >= 0.16 && T !== t) || (drawn && t >= 0.1)) { // something grown or cast: round, and it tapers
      const k = 9, C = (i: number) => Math.cos((i / k) * 6.2832), S = (i: number) => Math.sin((i / k) * 6.2832), N = (i: number): V => [s.x * C(i) + e.x * S(i), s.y * C(i) + e.y * S(i), s.z * C(i) + e.z * S(i)];
      for (let i = 0; i < k; i++) this.quad(P(a, C(i), S(i), t * 0.6), P(a, C(i + 1), S(i + 1), t * 0.6), P(b, C(i + 1), S(i + 1), T * 0.6), P(b, C(i), S(i), T * 0.6), col, mat, N(i), N(i + 1), N(i + 1), N(i)); return this;
    }
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [p, q] = c[i], [r, w] = c[(i + 1) % 4]; this.quad(P(a, p, q, t / 2), P(a, r, w, t / 2), P(b, r, w, T / 2), P(b, p, q, T / 2), col, mat); }
    return this;
  }
  /** turning blades about the axis y, hub at (x=0, y, z) */
  blades(y: number, z: number, r: number, k: number, wide: number, col: string) {
    const h = this.hub; this.hub = z; for (let i = 0; i < k; i++) { const a = (i / k) * 6.2832, c = Math.cos(a), s = Math.sin(a), P = (t: number, w: number): V => [c * t - s * w, y, z + s * t + c * w]; this.quad(P(r * 0.06, -wide / 2), P(r * 0.3, -wide * 0.7), P(r, -wide * 0.12), P(r * 0.06, wide / 2), col, M.blade); }
    this.hub = h; return this;
  }
  /** the four sails of a mill: a stock of dark wood, and on one side of it a frame of laths with cloth in it */
  sails(y: number, z: number, r: number, wide: number, cloth: string, wood: string) {
    const h = this.hub; this.hub = z; for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.2832 + 0.4, c = Math.cos(a), s = Math.sin(a), Q = (t0: number, t1: number, w0: number, w1: number, d: number, col: string) => { const P = (t: number, w: number): V => [c * t - s * w, y + d, z + s * t + c * w]; this.quad(P(t0, w0), P(t1, w0), P(t1, w1), P(t0, w1), col, M.blade); };
      Q(r * 0.2, r, 0.05, wide, 0, cloth); for (const d of [-0.05, 0.05]) { Q(0, r, -0.1, 0.1, d * 1.2, wood); Q(r * 0.2, r, wide - 0.09, wide, d, wood); for (let k = 0; k < 7; k++) { const t = r * (0.2 + k * 0.133) - 0.035; Q(t, t + 0.07, 0.05, wide, d, wood); } } }
    this.hub = h; return this;
  }
  /** a wall pierced by round arches, along x or y */
  arcade(x: number, y: number, z: number, len: number, d: number, h: number, bays: number, col: string, along: 'x' | 'y' = 'y') {
    const w = len / bays, R = w * 0.36, put = (u: number, zz: number, a: number, hh: number) => (along === 'y' ? this.box(x, y + u, zz, d, a, hh, col) : this.box(x + u, y, zz, a, d, hh, col)), spring = h - R - w * 0.16, many = fine ? 9 : 6;
    for (let i = 0; i <= bays; i++) put(-len / 2 + i * w, z, w * 0.28, spring);
    put(0, z + h - w * 0.16, len + w * 0.28, w * 0.16); const was = fine; fine = false; // the stones of an arch lie close, without edges
    for (let i = 0; i < bays; i++) for (let k = 0; k < many; k++) { const a = ((k + 0.5) / many) * Math.PI, cx = -len / 2 + (i + 0.5) * w + Math.cos(a) * R, t = Math.sin(a) * R; put(cx, z + spring + t, (R * 2.3) / many, R - t + 0.02); }
    fine = was; return this;
  }
  /** all of another kit, moved */
  add(k: Kit, x = 0, y = 0, z = 0) { for (let i = 0; i < k.p.length; i += 3) this.p.push(k.p[i] + x, k.p[i + 1] + y, k.p[i + 2] + z); for (const q of ['n', 'c', 'm'] as const) for (const v of k[q]) this[q].push(v); return this; }
  has(mat: number): boolean { for (let i = 0; i < this.m.length; i += 3) if (this.m[i] === mat) return true; return false; }
  /** Corners that are the same in everything are worked out once: the triangles name them. Glass has a list of its own (`glass`). */
  geometry(): THREE.InstancedBufferGeometry {
    const from = [this.p, this.n, this.c, this.m], count = this.p.length / 3, all = new Float32Array(count * 12), bits = new Int32Array(all.buffer);
    for (let i = 0; i < count; i++) for (let a = 0; a < 4; a++) for (let k = 0; k < 3; k++) all[i * 12 + a * 3 + k] = from[a][i * 3 + k] + 0;
    let size = 64; while (size < count * 2) size *= 2; const table = new Int32Array(size).fill(-1), solid: number[] = [], clear: number[] = [], spray: number[] = []; let many = 0;
    for (let i = 0; i < count; i++) {
      const o = i * 12; let h = 2166136261; for (let k = 0; k < 12; k++) h = Math.imul(h ^ bits[o + k], 16777619) ^ (h >>> 13); let at = (h ^ (h >>> 15)) & (size - 1);
      for (; ; at = (at + 1) & (size - 1)) { const j = table[at]; if (j < 0) { table[at] = many; if (many !== i) bits.copyWithin(many * 12, o, o + 12); many++; break; } let same = true; for (let k = 0; k < 12 && same; k++) same = bits[j * 12 + k] === bits[o + k]; if (same) break; }
      (this.m[i * 3] === M.clear ? clear : this.m[i * 3] === M.spray ? spray : solid).push(table[at]);
    }
    const g = new THREE.InstancedBufferGeometry(), part = (a: number) => { const x = new Float32Array(many * 3); for (let i = 0; i < many; i++) for (let k = 0; k < 3; k++) x[i * 3 + k] = all[i * 12 + a * 3 + k]; return new THREE.BufferAttribute(x, 3); };
    g.setAttribute('position', part(0)); g.setAttribute('normal', part(1)); g.setAttribute('tint', part(2)); g.setAttribute('mat', part(3)); g.setIndex(solid); if (clear.length) g.userData.clear = clear; if (spray.length) g.userData.spray = spray; return g;
  }
}
