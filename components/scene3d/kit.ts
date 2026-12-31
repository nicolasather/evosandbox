import * as THREE from 'three';
import { drawnBody, linear } from '@/components/people/folk';
import { isCoarse, Kit, M } from '@/components/timeline3d/shapes';

/* What moves in the living background is built out of the same solids as the Timeline (timeline3d/shapes), with one thing added: a part can
   be a LIMB, which the graphics card turns about its own joint. x = right, y = away from the viewer, z = up. A creature faces +y. */
export const LIMB = { still: 0, /** a leg: swings about a cross-axis */ leg: 1, /** a head: nods now and then */ head: 2, /** a tail, a flag: swings from side to side */ tail: 3, /** a wing: beats about the length of the body */ wing: 4, /** a wheel: turns with the way it has gone */ wheel: 5, /** an arm at work */ arm: 6 } as const;
/** surfaces of our own, beside those of the kit */
export const OWN = { water: 30, cloth: 21, grass: 22, snow: 23, puff: 24, glow: 25 } as const;
type V = [number, number, number];

export class Model {
  p: number[] = []; n: number[] = []; c: number[] = []; m: number[] = []; l: number[] = [];
  /** add a kit; with a joint, it is a limb that turns there */
  add(k: Kit, limb: number = LIMB.still, joint: V = [0, 0, 0], phase = 0): this {
    for (const [a, b] of [[this.p, k.p], [this.n, k.n], [this.c, k.c], [this.m, k.m]] as const) for (const v of b) a.push(v);
    for (let i = 0; i < k.p.length / 3; i++) this.l.push(limb + phase, joint[0], joint[1], joint[2]); // phase: 0 … 0.99 of a turn
    return this;
  }
  geometry(): THREE.InstancedBufferGeometry {
    const g = new THREE.InstancedBufferGeometry(), set = (n: string, a: number[], k: number) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
    set('position', this.p, 3); set('normal', this.n, 3); set('tint', this.c, 3); set('mat', this.m, 3); set('limb', this.l, 4); return g;
  }
}
export const model = (k: Kit) => new Model().add(k);
const k = () => new Kit();

/* ---------- creatures ---------- */
/** a round body along a spine: at each point how thick it is, sideways and up. One smooth skin, so that it is drawn with one contour. */
export type Joint = readonly [x: number, y: number, z: number, thick: number, tall?: number];
export function tube(b: Kit, J: readonly Joint[], col: string, mat = 0, n = 12, steps = 3): Kit {
  if (isCoarse()) { n = Math.max(4, Math.round(n * 0.45)); steps = 1; }
  const S: Joint[] = []; for (let i = 0; i < J.length - 1; i++) { const p = [J[Math.max(0, i - 1)], J[i], J[i + 1], J[Math.min(J.length - 1, i + 2)]], m = J.length > 2 ? steps : 1; for (let q = 0; q < m; q++) { const t = q / m, c = (k: number, or: number) => { const [A, B, C, D] = p.map(v => v[k] ?? v[or]) as [number, number, number, number]; return 0.5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }; S.push([c(0, 0), c(1, 1), c(2, 2), Math.max(0.004, c(3, 3)), Math.max(0.004, c(4, 3))]); } } S.push(J[J.length - 1]);
  const v = (a: Joint, q: Joint) => new THREE.Vector3(q[0] - a[0], q[1] - a[1], q[2] - a[2]), ring = S.map((s, i) => { const d = v(S[Math.max(0, i - 1)], S[Math.min(S.length - 1, i + 1)]).normalize(), side = Math.abs(d.x) > 0.95 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0), up = new THREE.Vector3().crossVectors(side, d).normalize(); side.crossVectors(d, up).normalize(); const w = s[3], h = s[4] ?? s[3]; return Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.28319, C = Math.cos(a), N = Math.sin(a), e = side.clone().multiplyScalar(C / w).addScaledVector(up, N / h).normalize(); return { p: [s[0] + side.x * C * w + up.x * N * h, s[1] + side.y * C * w + up.y * N * h, s[2] + side.z * C * w + up.z * N * h] as V, n: [e.x, e.y, e.z] as V }; }); });
  for (let i = 0; i < ring.length - 1; i++) for (let k = 0; k < n; k++) { const [A, B, C, D] = [ring[i][k], ring[i][(k + 1) % n], ring[i + 1][(k + 1) % n], ring[i + 1][k]]; b.quad(D.p, C.p, B.p, A.p, col, mat, D.n, C.n, B.n, A.n); }
  for (const [r, s, w] of [[ring[0], S[0], 1], [ring[ring.length - 1], S[S.length - 1], 0]] as const) for (let k = 0; k < n; k++) { const A = r[k], B = r[(k + 1) % n], c: V = [s[0], s[1], s[2]]; if (w) b.tri(A.p, B.p, c, col, mat, A.n, B.n, A.n); else b.tri(B.p, A.p, c, col, mat, B.n, A.n, B.n); }
  return b;
}
interface Four { body: string; belly?: string; len: number; wide: number; tall: number; leg: number; /** thickness of a leg */ foot?: number; neck: [y: number, z: number, thick: number]; head: number; horn?: 'fork' | 'ring' | 'cow' | 'tusk'; ear?: number; tail?: [len: number, thick: number]; hump?: number; coat?: string; mark?: string; mane?: boolean }
/** anything on four legs */
export function beast(o: Four): Model {
  const A = new Model(), m = o.len < 1.2 ? 1 : 3, r = (n: number) => (m < 3 ? Math.round(n * 0.7) : n), L = o.len / 2, w = o.wide / 2, f = o.foot ?? 0.09, belly = o.belly ?? o.body, z = o.leg + o.tall / 2, H = o.tall / 2, up = o.hump ?? 0, col = o.body;
  // croup, back, withers, chest: higher before and behind than in the middle
  const b = tube(k(), [[0, -L * 1.02, z + H * 0.32, w * 0.3, H * 0.3], [0, -L * 0.86, z + H * 0.16, w * 0.82, H * 0.8], [0, -L * 0.42, z + H * 0.04, w, H * 0.98], [0, 0.02, z - H * 0.02 + up * 0.25, w * 0.98, H * 0.92 + up * 0.3], [0, L * 0.45, z + H * 0.06 + up * 0.42, w, H * 1.06 + up * 0.5], [0, L * 0.86, z + H * 0.14 + up * 0.1, w * 0.78, H * 0.86], [0, L * 1.02, z + H * 0.2, w * 0.34, H * 0.4]], col, 0, r(16), m);
  if (o.coat) for (let i = 0; i < 18; i++) { const y = -L * 0.8 + (i / 17) * L * 1.6; for (const s of [-1, 1]) b.bar([s * w * 0.86, y, z - H * 0.45], [s * w * 0.8, y - 0.1, o.leg * 0.34 + (i % 3) * 0.1], 0.03, o.coat, OWN.grass, 0.01); }
  if (o.mark) for (let i = 0; i < 7; i++) { const y = -L * 0.72 + i * L * 0.24, q = Math.sqrt(Math.max(0, 1 - (y / L / 1.15) ** 2)); for (const s of [-1, 1]) b.bar([s * w * 0.55 * q, y, z + H * 0.86 * q], [s * w * 1.04 * q, y + 0.03, z + H * 0.1], 0.05, o.mark, 0, 0.05).bar([s * w * 1.04 * q, y + 0.03, z + H * 0.1], [s * w * 0.74 * q, y - 0.03, z - H * 0.62], 0.05, o.mark, 0, 0.03); }
  A.add(b);
  const [ny, nz, nt] = o.neck, base: V = [0, L * 0.8, z + H * 0.3], T: V = [0, L * 0.72 + ny, z + nz], h = o.head, hd = k();
  tube(hd, [[0, base[1] - L * 0.12, base[2] - H * 0.12, nt * 1.0, nt * 1.35], [0, base[1] + ny * 0.42, base[2] + (T[2] - base[2]) * 0.38, nt * 0.74, nt * 0.92], [0, T[1] - h * 0.02, T[2] - h * 0.02, nt * 0.52, nt * 0.56]], col, 0, r(12), m);
  // the head: skull, brow, muzzle
  tube(hd, [[0, T[1] - h * 0.3, T[2] + h * 0.04, h * 0.12, h * 0.16], [0, T[1] - h * 0.08, T[2] + h * 0.06, h * 0.27, h * 0.33], [0, T[1] + h * 0.34, T[2] - h * 0.05, h * 0.24, h * 0.29], [0, T[1] + h * 0.86, T[2] - h * 0.3, h * 0.16, h * 0.18], [0, T[1] + h * 1.14, T[2] - h * 0.42, h * 0.13, h * 0.13]], col, 0, r(12), m);
  if (o.mane) for (let i = 0; i < 9; i++) { const t = i / 8, y = base[1] + (T[1] - base[1]) * t - nt * 0.55, q = base[2] + (T[2] - base[2]) * t + nt * 0.7; hd.bar([0, y, q], [0.02, y - 0.13, q - 0.02 + (i % 2) * 0.05], 0.03, '#2b221b', OWN.grass, 0.01); }
  for (const s of [-1, 1]) { const e = o.ear ?? h * 0.4;
    if (o.horn === 'tusk') { const at = (a: number, r: number): V => [s * (h * 0.24 + e * 0.52 * r * (0.55 + 0.45 * Math.cos(a))), T[1] - h * 0.06 - e * 0.18 * r, T[2] + h * 0.1 + e * 0.52 * r * Math.sin(a) - e * 0.12 * r]; for (let i = 0; i < 12; i++) { const a = i * 0.5236, p = at(a, 1), q = at(a + 0.5236, 1), c = at(0, 0); hd.tri(c, p, q, belly).tri(c, q, p, belly); } }
    else tube(hd, [[s * h * 0.17, T[1] - h * 0.06, T[2] + h * 0.27, e * 0.1], [s * (h * 0.22 + e * 0.34), T[1] - h * 0.12, T[2] + h * 0.3 + e * 0.34, e * 0.2, e * 0.09], [s * (h * 0.24 + e * 0.6), T[1] - h * 0.16, T[2] + h * 0.3 + e * 0.6, 0.008]], belly, 0, r(8), m);
    hd.ball(s * h * 0.235, T[1] + h * 0.22, T[2] + h * 0.09, h * 0.045, '#120e0b', 0, 1, 0.02, m < 3 ? 0 : 1);
    const up2 = (p: Joint[]) => tube(hd, p, o.horn === 'cow' ? '#d9cfb4' : o.horn === 'tusk' ? '#e8dfc8' : '#3a2d20', 0, 7);
    if (o.horn === 'fork') { up2([[s * h * 0.12, T[1] - h * 0.02, T[2] + h * 0.3, 0.03], [s * h * 0.5, T[1] - h * 0.5, T[2] + h * 0.95, 0.026], [s * h * 0.62, T[1] - h * 0.3, T[2] + h * 1.75, 0.01]]); up2([[s * h * 0.3, T[1] - h * 0.26, T[2] + h * 0.66, 0.02], [s * h * 0.42, T[1] + h * 0.12, T[2] + h * 1.05, 0.008]]); up2([[s * h * 0.52, T[1] - h * 0.46, T[2] + h * 1.15, 0.02], [s * h * 0.8, T[1] - h * 0.5, T[2] + h * 1.6, 0.008]]); }
    if (o.horn === 'ring') up2([[s * h * 0.12, T[1], T[2] + h * 0.3, 0.032], [s * h * 0.2, T[1] - h * 0.32, T[2] + h * 0.8, 0.026], [s * h * 0.3, T[1] - h * 0.42, T[2] + h * 1.35, 0.008]]);
    if (o.horn === 'cow') up2([[s * h * 0.22, T[1] - h * 0.04, T[2] + h * 0.28, 0.05], [s * h * 0.66, T[1], T[2] + h * 0.34, 0.042], [s * h * 0.86, T[1] + h * 0.12, T[2] + h * 0.8, 0.008]]);
    if (o.horn === 'tusk') up2([[s * h * 0.2, T[1] + h * 0.52, T[2] - h * 0.3, 0.075], [s * h * 0.4, T[1] + h * 1.2, T[2] - h * 0.86, 0.066], [s * h * 0.42, T[1] + h * 1.85, T[2] - h * 0.8, 0.05], [s * h * 0.24, T[1] + h * 2.15, T[2] - h * 0.3, 0.012]]);
  }
  if (o.horn === 'tusk') tube(hd, [[0, T[1] + h * 0.62, T[2] - h * 0.2, h * 0.2], [0, T[1] + h * 1.06, T[2] - h * 0.72, h * 0.16], [0, T[1] + h * 1.1, T[2] - h * 1.5, h * 0.115], [0, T[1] + h * 0.98, T[2] - h * 2.1, h * 0.08], [0, T[1] + h * 1.16, T[2] - h * 2.36, h * 0.055]], col, 0, 10);
  A.add(hd, LIMB.head, base);
  for (const [sx, sy, ph] of [[-1, 1, 0], [1, 1, 0.5], [-1, -1, 0.5], [1, -1, 0]]) { const x = sx * (w * 0.62), y = sy * L * 0.66, l = o.leg, back = sy < 0 ? 1 : 0, thick = o.horn === 'tusk';
    A.add(tube(k(), thick ? [[x, y, l + H * 0.7, f * 1.35, f * 1.6], [x, y, l * 0.7, f * 1.08], [x, y + 0.02, l * 0.3, f * 0.9], [x, y + 0.03, 0.02, f * 1.02]] : [[x, y, l + H * 0.75, f * 1.5, f * (back ? 3.1 : 2.3)], [x, y + (back ? 0.05 : 0) * l, l * 0.82, f * 1.05, f * 1.35], [x, y - (back ? 0.1 : -0.02) * l, l * 0.5, f * 0.68, f * 0.74], [x, y - (back ? 0.05 : 0) * l, l * 0.2, f * 0.46, f * 0.5], [x, y, 0.05, f * 0.62, f * 0.66], [x, y + f * 0.3, 0.01, f * 0.66, f * 0.9]], col, 0, r(9), m), LIMB.leg, [x, y, l + H * 0.4], ph * 0.9); }
  if (o.tail) { const at: V = [0, -L * 0.98, z + H * 0.42], [tl, tt] = o.tail; A.add(tube(k(), [[at[0], at[1], at[2], tt * 0.6], [0, at[1] - tl * 0.24, at[2] - tl * 0.4, tt * 0.44], [0, at[1] - tl * 0.2, at[2] - tl * 0.82, tt * (tl > 0.5 ? 0.8 : 0.5)], [0, at[1] - tl * 0.22, at[2] - tl, 0.008]], col, 0, r(7), m), LIMB.tail, at); }
  return A;
}
export const antelope = () => beast({ body: '#b9824a', belly: '#e6d3ad', len: 1.5, wide: 0.42, tall: 0.6, leg: 0.8, foot: 0.05, neck: [0.42, 0.72, 0.17], head: 0.3, horn: 'ring', tail: [0.25, 0.06] });
export const deer = () => beast({ body: '#8f6238', belly: '#cdb48a', len: 1.7, wide: 0.46, tall: 0.66, leg: 0.95, foot: 0.055, neck: [0.42, 0.95, 0.2], head: 0.34, horn: 'fork', tail: [0.2, 0.08] });
export const zebra = () => beast({ body: '#e4ddcd', belly: '#e4ddcd', len: 1.8, wide: 0.52, tall: 0.72, leg: 0.78, foot: 0.07, neck: [0.5, 0.72, 0.28], head: 0.36, mark: '#26211d', tail: [0.6, 0.06], mane: true });
export const horse = (c = '#6b4226') => beast({ body: c, len: 2, wide: 0.56, tall: 0.78, leg: 0.95, foot: 0.08, neck: [0.62, 0.92, 0.32], head: 0.42, tail: [0.85, 0.13], mane: true });
export const giraffe = () => { const g = beast({ body: '#d9a45a', belly: '#ead9b4', len: 2, wide: 0.6, tall: 0.9, leg: 2, foot: 0.085, neck: [1.15, 2.75, 0.24], head: 0.42, horn: 'ring', tail: [0.9, 0.06], mane: true }), s = k(); for (let i = 0; i < 22; i++) { const t = i % 2 ? 1 : -1, y = -0.72 + ((i >> 1) % 6) * 0.29, z = 2.34 + ((i * 5) % 3) * 0.19, q: V[] = [0, 1, 2, 3, 4].map(e => { const a = e * 1.2566 + i, r = 0.1 + 0.03 * ((i + e) % 3), dz = Math.sin(a) * r; return [t * (0.315 * Math.sqrt(1 - ((z - 2.45) / 0.55) ** 2) + 0.012) - t * dz * (z - 2.45) * 0.5, y + Math.cos(a) * r, z + dz]; }); for (let e = 1; e < 4; e++) s.tri(q[0], q[e], q[e + 1], '#8a5426').tri(q[0], q[e + 1], q[e], '#8a5426'); } return g.add(s); };
export const elephant = () => beast({ body: '#8b8379', belly: '#7a7269', len: 3, wide: 1.4, tall: 1.75, leg: 1.1, foot: 0.24, neck: [0.55, 0.55, 0.8], head: 0.9, horn: 'tusk', ear: 1.15, tail: [0.9, 0.08] });
export const mammoth = () => beast({ body: '#6d4a30', belly: '#54371f', len: 3, wide: 1.4, tall: 1.8, leg: 1, foot: 0.24, neck: [0.6, 0.85, 0.9], head: 0.95, horn: 'tusk', ear: 0.45, tail: [0.7, 0.1], hump: 0.75, coat: '#5b3b24' });
export const ox = () => beast({ body: '#7b4b2c', belly: '#a1754c', len: 2.1, wide: 0.74, tall: 0.95, leg: 0.72, foot: 0.1, neck: [0.42, 0.3, 0.45], head: 0.44, horn: 'cow', tail: [0.75, 0.06] });
export const sheep = () => beast({ body: '#ddd4c0', belly: '#3a322b', len: 1.05, wide: 0.5, tall: 0.62, leg: 0.34, foot: 0.045, neck: [0.2, 0.22, 0.22], head: 0.24, coat: undefined, tail: [0.12, 0.08] });
export const camel = () => beast({ body: '#c39a62', len: 2, wide: 0.6, tall: 0.85, leg: 1.25, foot: 0.085, neck: [0.85, 0.95, 0.24], head: 0.36, hump: 0.42, tail: [0.6, 0.06] });

/** somebody. `cloth` takes the colour the place gives it; `tool` is what is in the hand. */
function real(skin: string, tool?: string, hat?: string): Model | null {
  const b = drawnBody(hat === 'top' ? 'suitM' : hat === 'helmet' || hat === 'cap' ? 'jacketM' : tool === 'spear' && !hat ? 'hideM' : 'tunicM'); if (!b) return null; const P = new Model(), tone = linear(skin), hair = linear('#231a14'), FLAT: Record<number, number[]> = { 2: [1, 1, 1], 3: linear('#4a4f5c'), 4: linear('#7d6242'), 6: linear('#6b4a32') };
  for (const i of b.i) { const j = i * 3, k = b.k[i], l = b.l[i], s = l === 1 || l === 3 ? 1 : -1; /* turned round: here they look to +y */ P.p.push(-b.p[j] / 8000, -b.p[j + 1] / 8000, b.p[j + 2] / 8000); P.n.push(-b.n[j] / 127, -b.n[j + 1] / 127, b.n[j + 2] / 127); P.c.push(...(FLAT[k] ?? (k === 1 ? hair : tone))); /* one colour for each cloth: this is a drawing, and every change of colour would be a line */ P.m.push(k === 2 || (k === 4 && l !== 0) ? OWN.cloth : 0, 0, 0);
    if (l === 1 || l === 2) P.l.push(LIMB.leg + (s > 0 ? 0.45 : 0), s * 0.09, 0, 0.93); else if (l === 3 || (l === 4 && !tool)) P.l.push(LIMB.leg + (s > 0 ? 0 : 0.45), s * 0.19, 0, 1.4); else P.l.push(0, 0, 0, 0); }
  return P;
}
export function person(skin = '#8a5a3c', tool?: 'spear' | 'hoe' | 'staff' | 'pole' | 'case', hat?: 'straw' | 'top' | 'cap' | 'helmet'): Model {
  const body = real(skin, tool, hat), c = '#ffffff', P = body ?? new Model(), b = body ? k() : tube(k(), [[0, 0, 0.62, 0.21, 0.17], [0, 0, 0.95, 0.165, 0.125], [0, 0.01, 1.2, 0.2, 0.125], [0, 0, 1.37, 0.14, 0.095], [0, 0, 1.42, 0.05, 0.05]], c, OWN.cloth, 12); if (!body) tube(b, [[0, 0, 1.38, 0.05], [0, 0.005, 1.48, 0.05], [0, 0.015, 1.54, 0.085, 0.1], [0, 0.01, 1.64, 0.108, 0.125], [0, 0, 1.74, 0.07, 0.08], [0, 0, 1.765, 0.01]], skin, 0, 11);
  if (hat === 'straw') b.cyl(0, 0, 1.68, 0.34, 0.03, 0.17, '#c9a860', 0, 18); if (hat === 'top') b.cyl(0, 0, 1.66, 0.22, 0.22, 0.03, '#1d1b1b', 0, 10).cyl(0, 0, 1.69, 0.14, 0.15, 0.24, '#1d1b1b', 0, 10);
  if (hat === 'cap') b.cyl(0, 0, 1.66, 0.17, 0.12, 0.09, '#3d3a38', 0, 9).box(0, 0.16, 1.66, 0.2, 0.12, 0.03, '#3d3a38'); if (hat === 'helmet') b.dome(0, 0, 1.6, 0.18, 0.18, '#e8b23a', 0, 10, 3);
  P.add(b);
  if (!body) for (const s of [-1, 1]) P.add(tube(k(), [[s * 0.09, 0, 0.82, 0.085], [s * 0.1, 0.02, 0.46, 0.055], [s * 0.1, -0.01, 0.12, 0.038], [s * 0.1, 0.03, 0.03, 0.045], [s * 0.1, 0.14, 0.02, 0.03, 0.02]], hat ? '#4a3f38' : skin, 0, 8), LIMB.leg, [s * 0.09, 0, 0.78], s > 0 ? 0.45 : 0);
  if (!body) P.add(tube(k(), [[-0.17, 0, 1.32, 0.05], [-0.235, 0, 1.08, 0.042], [-0.25, 0.05, 0.84, 0.03], [-0.25, 0.07, 0.76, 0.035]], skin, 0, 7), LIMB.leg, [-0.17, 0, 1.3], 0.45);
  const arm = body ? k() : tube(k(), [[0.17, 0, 1.32, 0.05], [0.25, 0.02, 1.1, 0.042], [0.27, 0.14, 0.93, 0.034], [0.28, 0.18, 0.9, 0.035]], skin, 0, 7);
  if (tool === 'spear') arm.bar([0.29, 0.16, 0.05], [0.29, 0.2, 2.15], 0.035, '#6b4a2c').bar([0.29, 0.2, 2.15], [0.29, 0.205, 2.4], 0.09, '#c9c3b4', 0, 0.01); if (tool === 'staff') arm.bar([0.29, 0.18, 0.02], [0.29, 0.2, 1.75], 0.045, '#6b4a2c');
  if (tool === 'hoe') arm.bar([0.27, 0.12, 0.95], [0.27, 0.8, 0.12], 0.04, '#6b4a2c').box(0.27, 0.8, 0.02, 0.2, 0.06, 0.16, '#4c4a48'); if (tool === 'pole') arm.bar([0.27, 0.12, 0.9], [0.27, 1.9, 1.95], 0.03, '#6b4a2c', 0, 0.012); if (tool === 'case') arm.box(0.28, 0.12, 0.5, 0.09, 0.36, 0.26, '#5a3a22');
  return P.add(arm, tool === 'hoe' || tool === 'pole' ? LIMB.arm : LIMB.leg, [0.2, 0, 1.28], 0);
}
/** a bird on the wing, wings half open */
export const bird = (c = '#2a2622', s = 1) => { const B = new Model().add(tube(k(), [[0, -0.42 * s, 0.01, 0.03 * s, 0.012 * s], [0, -0.2 * s, 0, 0.05 * s], [0, 0.08 * s, 0, 0.075 * s], [0, 0.26 * s, 0.03 * s, 0.05 * s], [0, 0.42 * s, 0.02 * s, 0.008]], c, 0, 8));
  for (const t of [-1, 1]) { const P: V[] = [[t * 0.04, 0.12, 0.02], [t * 0.3, 0.2, 0.1], [t * 0.62, 0.1, 0.1], [t * 1.05, -0.16, 0.02], [t * 0.6, -0.08, 0.07], [t * 0.04, -0.14, 0.02]].map(([x, y, z]) => [x * s, y * s, z * s] as V), w = k(); for (let i = 1; i < 5; i++) w.tri(P[0], P[i], P[i + 1], c).tri(P[0], P[i + 1], P[i], c); B.add(w, LIMB.wing, [0, 0, 0.03], t > 0 ? 0.5 : 0); } return B; };
/** a wading bird, standing */
export const heron = () => { const b = k().ball(0, 0, 1, 0.24, '#cfd3d6', 0, 0.8, 0.03, 1).bar([0, -0.1, 1], [0, -0.55, 0.92], 0.18, '#8d99a4', 0, 0.05); for (const s of [-1, 1]) b.bar([s * 0.07, 0, 0.85], [s * 0.07, 0.03, 0], 0.035, '#4a4238'); return new Model().add(b).add(k().bar([0, 0.15, 1.08], [0, 0.28, 1.5], 0.09, '#dfe2e3', 0, 0.06).bar([0, 0.28, 1.5], [0, 0.22, 1.75], 0.06, '#dfe2e3').ball(0, 0.26, 1.78, 0.085, '#dfe2e3', 0, 1, 0.02).bar([0, 0.32, 1.78], [0, 0.72, 1.7], 0.045, '#d9a23c', 0, 0.01), LIMB.head, [0, 0.15, 1.08]); };
export const fish = () => { const b = k().ball(0, 0, 0, 0.3, '#9fb4bd', 0, 0.62, 0.02, 1); return new Model().add(b).add(k().tri([0, -0.22, 0], [0, -0.52, 0.18], [0, -0.52, -0.18], '#7d949e').tri([0, -0.22, 0], [0, -0.52, -0.18], [0, -0.52, 0.18], '#7d949e'), LIMB.tail, [0, -0.2, 0]); };

/* ---------- boats, carts and other things that go ---------- */
function hull(b: Kit, len: number, wide: number, h: number, col: string, deck: string, sheer = 0.5) {
  const n = 8, at = (i: number, s: number, up: number): V => { const t = i / n, y = (t - 0.5) * len, q = Math.sin(Math.PI * (0.08 + t * 0.86)) ** 0.6, z = up * h + sheer * (2 * t - 1) ** 2 * up; return [s * wide * 0.5 * q * (up ? 1 : 0.45), y, z]; };
  for (let i = 0; i < n; i++) { for (const s of [-1, 1] as const) { const q = [at(i, s, 0), at(i + 1, s, 0), at(i + 1, s, 1), at(i, s, 1)] as const; if (s > 0) b.quad(q[0], q[1], q[2], q[3], col); else b.quad(q[1], q[0], q[3], q[2], col); } const d = (j: number, s: number): V => { const v = at(j, s, 1); return [v[0] * 0.92, v[1], v[2] - h * 0.18]; }; b.quad(d(i, -1), d(i, 1), d(i + 1, 1), d(i + 1, -1), deck); }
  return b;
}
export const dugout = () => hull(k(), 4.4, 0.85, 0.42, '#6b4a2e', '#4a3220', 0.28);
export const raft = () => { const b = k(); for (let i = 0; i < 6; i++) b.bar([-1 + i * 0.4, -2, 0.15], [-1 + i * 0.4, 2, 0.15], 0.36, i % 2 ? '#7a5636' : '#6b4a2e', 0, 0.3); return b.bar([-1.2, -1.2, 0.32], [1.2, -1.2, 0.32], 0.12, '#46362a').bar([-1.2, 1.2, 0.32], [1.2, 1.2, 0.32], 0.12, '#46362a'); };
export const sailer = (sail = '#e8dcbf', stripe = '#a5512f') => { const b = hull(k(), 9, 2.7, 1.3, '#7a4d2c', '#a07a4c', 1); b.bar([0, 0.4, 1], [0, 0.4, 7.6], 0.2, '#46362a', 0, 0.12).bar([-2.7, 0.55, 6.8], [2.7, 0.55, 6.8], 0.13, '#46362a').box(0, 3.4, 1.2, 1.5, 1.3, 0.9, '#8a5c36');
  for (let i = 0; i < 6; i++) { const y = (t: number) => 0.6 - Math.sin((t / 6) * Math.PI) * 0.95, z = (t: number) => 6.7 - t * 0.83, w = (t: number) => 2.6 - t * 0.09, col = i % 2 ? stripe : sail; for (const d of [0, 1]) { const q: V[] = [[-w(i), y(i), z(i)], [w(i), y(i), z(i)], [w(i + 1), y(i + 1), z(i + 1)], [-w(i + 1), y(i + 1), z(i + 1)]]; if (d) q.reverse(); b.quad(q[0], q[1], q[2], q[3], col); } } return b; };
export const steamer = () => { const b = hull(k(), 16, 3.6, 2, '#2d3034', '#8a7a62', 0.5).box(0, 0.5, 2, 2.6, 7, 1.5, '#e4dfd2', M.house).box(0, 0, 3.5, 2.2, 4, 1.1, '#efeae0', M.house); for (const y of [-1, 1.6]) b.cyl(0, y, 4.5, 0.55, 0.5, 3, '#a5402c', 0, 12).cyl(0, y, 6.9, 0.56, 0.56, 0.6, '#1d1e20', 0, 12); return b.bar([0, 5, 2], [0, 5, 7], 0.12, '#46362a').bar([0, -5.5, 2], [0, -5.5, 7], 0.12, '#46362a'); };
export const cartModel = () => { const m = new Model().add(k().box(0, 0, 0.75, 1.3, 2.4, 0.16, '#7a5636').box(-0.62, 0, 0.9, 0.08, 2.4, 0.5, '#8a6640').box(0.62, 0, 0.9, 0.08, 2.4, 0.5, '#8a6640').bar([-0.35, 1.2, 0.8], [-0.35, 3.4, 0.95], 0.08, '#6b4a2e').bar([0.35, 1.2, 0.8], [0.35, 3.4, 0.95], 0.08, '#6b4a2e').ball(0, 0, 1.25, 0.62, '#c0a25c', 0, 0.6, 0.12, 1)); for (const s of [-0.78, 0.78]) { const w = k(); for (let i = 0; i < 12; i++) { const a = i * 0.5236, c = a + 0.5236; w.bar([s, Math.cos(a) * 0.62, 0.66 + Math.sin(a) * 0.62], [s, Math.cos(c) * 0.62, 0.66 + Math.sin(c) * 0.62], 0.11, '#54402c'); if (i % 2) w.bar([s, 0, 0.66], [s, Math.cos(a) * 0.6, 0.66 + Math.sin(a) * 0.6], 0.06, '#6b4a2e'); } m.add(w, LIMB.wheel, [s, 0, 0.66]); } return m; };
export const tram = () => k().box(0, 0, 0.45, 1.9, 7.4, 1.1, '#b23a2c').box(0, 0, 1.55, 1.85, 7.2, 1.05, '#e9dcb8', M.office).box(0, 0, 2.6, 2, 7.6, 0.22, '#5d2a22').box(0, -3.75, 0.9, 0.5, 0.08, 0.3, '#fff0cc', M.lamp).bar([0, 0, 2.8], [0, 0.9, 4.3], 0.07, '#2b2c30').box(0, 0, 0.2, 1.4, 5, 0.3, '#2b2c30');
/** a round puff: smoke, steam, dust, cloud */
export const puffball = () => { const b = k().ball(0, 0, 0, 1, '#ffffff', OWN.puff, 1, 0.07, 2); for (let i = 0; i < b.p.length; i += 3) { const r = Math.hypot(b.p[i], b.p[i + 1], b.p[i + 2]); for (let j = 0; j < 3; j++) b.n[i + j] = b.p[i + j] / r; } return b; };
/** blades of grass in a bunch */
export const tuft = (n = 7, h = 0.8, c = '#a89a48', c2 = '#c9b765') => { const b = k(); for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.16 * ((i % 3) + 0.4), x = Math.cos(a) * r, y = Math.sin(a) * r, l = h * (0.6 + ((i * 37) % 10) / 22), dx = Math.cos(a) * l * 0.42, dy = Math.sin(a) * l * 0.42, w = 0.035; b.tri([x - w, y, 0], [x + w, y, 0], [x + dx, y + dy, l], i % 2 ? c : c2, OWN.grass).tri([x + w, y, 0], [x - w, y, 0], [x + dx, y + dy, l], i % 2 ? c : c2, OWN.grass); } return b; };
export const reed = () => { const b = tuft(6, 1.9, '#6f7d3a', '#8a9448'); for (const [x, y, h] of [[0.05, 0, 1.7], [-0.16, 0.1, 1.45], [0.2, -0.1, 1.55]]) b.bar([x, y, 0], [x * 1.4, y, h], 0.03, '#77803e').bar([x * 1.4, y, h - 0.1], [x * 1.4, y, h + 0.24], 0.085, '#6b4428'); return b; };
export const flower = (c: string) => k().bar([0, 0, 0], [0.03, 0, 0.42], 0.02, '#5d7a34').ball(0.03, 0, 0.46, 0.075, c, OWN.grass, 0.7, 0.1);
export const flame = () => { const b = k(); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.cyl(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.12, 0.16, 0, 0.55 + (i % 3) * 0.16, i % 2 ? '#ff9a2a' : '#ff6a18', M.fire, 6); } return b.cyl(0, 0, 0.1, 0.2, 0, 1.05, '#ffd45a', M.fire, 7); };
export const hearth = () => { const b = k(); for (let i = 0; i < 9; i++) b.ball(Math.cos(i * 0.698) * 0.62, Math.sin(i * 0.698) * 0.62, 0.08, 0.17, i % 2 ? '#8c867a' : '#a9a294', 0, 0.8, 0.12, 1); for (let i = 0; i < 5; i++) b.bar([Math.cos(i * 1.257) * 0.46, Math.sin(i * 1.257) * 0.46, 0.05], [-Math.cos(i * 1.257) * 0.12, -Math.sin(i * 1.257) * 0.12, 0.36], 0.12, '#4a3220', 0, 0.08); return b; };
export { Kit, M };
