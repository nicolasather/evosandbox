import * as THREE from 'three';
import { Kit, M } from '@/components/timeline3d/shapes';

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
interface Four { body: string; belly?: string; len: number; wide: number; tall: number; leg: number; /** thickness of a leg */ foot?: number; neck: [y: number, z: number, thick: number]; head: number; horn?: 'fork' | 'ring' | 'cow' | 'tusk'; ear?: number; tail?: [len: number, thick: number]; hump?: number; coat?: string; mark?: string }
/** anything on four legs */
export function beast(o: Four): Model {
  const M4 = new Model(), L = o.len / 2, w = o.wide / 2, f = o.foot ?? 0.09, belly = o.belly ?? o.body, z = o.leg + o.tall / 2;
  const b = k().ball(0, -L * 0.42, z, o.tall * 0.56, o.body, 0, 1, 0.03, 1).ball(0, L * 0.42, z + o.tall * 0.05, o.tall * 0.58, o.body, 0, 1, 0.03, 1).bar([0, -L * 0.6, z], [0, L * 0.6, z + 0.04], o.tall * 0.98, o.body, 0, o.tall * 1.04);
  if (o.hump) b.ball(0, L * 0.1, z + o.tall * 0.55, o.hump, o.body, 0, 1, 0.05, 1);
  if (o.coat) for (let i = 0; i < 6; i++) b.cyl(-w * 0.9 + (i % 2) * w * 1.8, -L * 0.6 + Math.floor(i / 2) * L * 0.6, o.leg * 0.42, 0.05, o.tall * 0.36, o.tall * 0.72 + o.leg * 0.4, o.coat, 0, 6);
  if (o.mark) for (let i = 0; i < 5; i++) for (const s of [-1, 1]) b.box(s * o.tall * 0.52, -L * 0.62 + i * L * 0.31, z - o.tall * 0.28, 0.03, L * 0.12, o.tall * 0.56, o.mark);
  M4.add(b);
  const ny = o.neck[0], nz = o.neck[1], base: V = [0, L * 0.62, z + o.tall * 0.18], top: V = [0, L * 0.62 + ny, z + nz];
  const h = k().bar(base, top, o.neck[2] * 1.5, o.body, 0, o.neck[2]).bar([top[0], top[1] - o.head * 0.2, top[2] + o.head * 0.1], [0, top[1] + o.head * 1.15, top[2] - o.head * 0.34], o.head * 0.62, o.body, 0, o.head * 0.34);
  h.box(0, top[1] + o.head * 1.12, top[2] - o.head * 0.5, o.head * 0.32, o.head * 0.16, o.head * 0.3, '#2b221b'); // the muzzle
  for (const s of [-1, 1]) { const e = o.ear ?? o.head * 0.4; h.bar([s * o.head * 0.2, top[1], top[2] + o.head * 0.3], [s * (o.head * 0.25 + e * 0.7), top[1] - e * 0.3, top[2] + o.head * 0.3 + e * 0.5], e * 0.34, belly, 0, e * 0.1).box(s * o.head * 0.29, top[1] + o.head * 0.36, top[2] + o.head * 0.06, 0.05, 0.07, 0.07, '#120e0b');
    if (o.horn === 'fork') h.bar([s * o.head * 0.12, top[1], top[2] + o.head * 0.35], [s * o.head * 0.4, top[1] - o.head * 0.5, top[2] + o.head * 1.7], 0.05, '#3a2d20', 0, 0.02).bar([s * o.head * 0.27, top[1] - o.head * 0.25, top[2] + o.head], [s * o.head * 0.45, top[1] + o.head * 0.3, top[2] + o.head * 1.5], 0.035, '#3a2d20');
    if (o.horn === 'ring') h.bar([s * o.head * 0.14, top[1], top[2] + o.head * 0.35], [s * o.head * 0.3, top[1] - o.head * 0.55, top[2] + o.head * 1.3], 0.055, '#2f251b', 0, 0.02);
    if (o.horn === 'cow') h.bar([s * o.head * 0.25, top[1], top[2] + o.head * 0.35], [s * o.head * 0.85, top[1] + 0.05, top[2] + o.head * 0.75], 0.09, '#d9cfb4', 0, 0.02);
    if (o.horn === 'tusk') h.bar([s * o.head * 0.3, top[1] + o.head * 0.7, top[2] - o.head * 0.4], [s * o.head * 0.42, top[1] + o.head * 1.7, top[2] - o.head * 0.9], 0.14, '#e8dfc8', 0, 0.09).bar([s * o.head * 0.42, top[1] + o.head * 1.7, top[2] - o.head * 0.9], [s * o.head * 0.2, top[1] + o.head * 2.2, top[2] - o.head * 0.3], 0.09, '#e8dfc8', 0, 0.02);
  }
  if (o.horn === 'tusk') h.bar([0, top[1] + o.head * 0.95, top[2] - o.head * 0.2], [0, top[1] + o.head * 1.35, top[2] - o.head * 1.3], o.head * 0.4, o.body, 0, o.head * 0.24).bar([0, top[1] + o.head * 1.35, top[2] - o.head * 1.3], [0, top[1] + o.head * 1.15, top[2] - o.head * 2.3], o.head * 0.24, o.body, 0, o.head * 0.12);
  M4.add(h, LIMB.head, base);
  for (const [sx, sy, ph] of [[-1, 1, 0], [1, 1, 0.5], [-1, -1, 0.5], [1, -1, 0]]) { const x = sx * (w - f * 0.6), y = sy * L * 0.62; M4.add(k().bar([x, y, o.leg + o.tall * 0.3], [x, y, o.leg * 0.5], f * 2.1, o.body, 0, f * 1.3).bar([x, y, o.leg * 0.5], [x, y - sy * 0.02, 0.06], f * 1.25, belly, 0, f).box(x, y + f * 0.2, 0, f * 1.4, f * 1.7, 0.09, '#241c16'), LIMB.leg, [x, y, o.leg + o.tall * 0.2], ph * 0.9); }
  if (o.tail) { const at: V = [0, -L * 0.95, z + o.tall * 0.3]; M4.add(k().bar(at, [0, -L * 0.95 - o.tail[0] * 0.3, z + o.tall * 0.3 - o.tail[0]], o.tail[1], o.body, 0, o.tail[1] * 0.6).ball(0, -L * 0.95 - o.tail[0] * 0.3, z + o.tall * 0.3 - o.tail[0], o.tail[1] * 1.2, '#2f251b', 0, 1, 0.1), LIMB.tail, at); }
  return M4;
}
export const antelope = () => beast({ body: '#b9824a', belly: '#e6d3ad', len: 1.5, wide: 0.42, tall: 0.6, leg: 0.8, foot: 0.05, neck: [0.42, 0.72, 0.17], head: 0.3, horn: 'ring', tail: [0.25, 0.06] });
export const deer = () => beast({ body: '#8f6238', belly: '#cdb48a', len: 1.7, wide: 0.46, tall: 0.66, leg: 0.95, foot: 0.055, neck: [0.42, 0.95, 0.2], head: 0.34, horn: 'fork', tail: [0.2, 0.08] });
export const zebra = () => beast({ body: '#e4ddcd', belly: '#e4ddcd', len: 1.8, wide: 0.52, tall: 0.72, leg: 0.78, foot: 0.07, neck: [0.5, 0.72, 0.28], head: 0.36, mark: '#26211d', tail: [0.6, 0.06] });
export const horse = (c = '#6b4226') => beast({ body: c, len: 2, wide: 0.56, tall: 0.78, leg: 0.95, foot: 0.08, neck: [0.62, 0.92, 0.32], head: 0.42, tail: [0.85, 0.13] });
export const giraffe = () => { const g = beast({ body: '#d9a45a', belly: '#ead9b4', len: 2, wide: 0.6, tall: 0.9, leg: 2, foot: 0.085, neck: [1.15, 2.75, 0.26], head: 0.42, horn: 'ring', tail: [0.9, 0.06] }), s = k(); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = -0.95 + (i % 9) * 0.24, z = 2.1 + (i % 5) * 0.17, t = a % 2 > 1 ? 1 : -1; s.box(t * 0.49, y, z, 0.03, 0.16, 0.13, '#8a5426'); } return g.add(s); };
export const elephant = () => beast({ body: '#8b8379', belly: '#7a7269', len: 3, wide: 1.4, tall: 1.75, leg: 1.1, foot: 0.24, neck: [0.55, 0.55, 0.8], head: 0.9, horn: 'tusk', ear: 1.15, tail: [0.9, 0.08] });
export const mammoth = () => beast({ body: '#6d4a30', belly: '#54371f', len: 3, wide: 1.4, tall: 1.8, leg: 1, foot: 0.24, neck: [0.6, 0.85, 0.9], head: 0.95, horn: 'tusk', ear: 0.45, tail: [0.7, 0.1], hump: 0.75, coat: '#5b3b24' });
export const ox = () => beast({ body: '#7b4b2c', belly: '#a1754c', len: 2.1, wide: 0.74, tall: 0.95, leg: 0.72, foot: 0.1, neck: [0.42, 0.3, 0.45], head: 0.44, horn: 'cow', tail: [0.75, 0.06] });
export const sheep = () => beast({ body: '#ddd4c0', belly: '#3a322b', len: 1.05, wide: 0.5, tall: 0.62, leg: 0.34, foot: 0.045, neck: [0.2, 0.22, 0.22], head: 0.24, coat: undefined, tail: [0.12, 0.08] });
export const camel = () => beast({ body: '#c39a62', len: 2, wide: 0.6, tall: 0.85, leg: 1.25, foot: 0.085, neck: [0.85, 0.95, 0.24], head: 0.36, hump: 0.42, tail: [0.6, 0.06] });

/** somebody. `cloth` takes the colour the place gives it; `tool` is what is in the hand. */
export function person(skin = '#8a5a3c', tool?: 'spear' | 'hoe' | 'staff' | 'pole' | 'case', hat?: 'straw' | 'top' | 'cap' | 'helmet'): Model {
  const c = '#ffffff', P = new Model(), b = k().cyl(0, 0, 0.72, 0.2, 0.17, 0.62, c, OWN.cloth, 8).ball(0, 0, 1.56, 0.15, skin, 0, 1, 0.02, 1).ball(0, -0.03, 1.62, 0.155, '#2a1d14', 0, 1, 0.05, 1).cyl(0, 0, 1.32, 0.065, 0.065, 0.12, skin, 0, 6);
  if (hat === 'straw') b.cyl(0, 0, 1.64, 0.34, 0.03, 0.17, '#c9a860', 0, 10); if (hat === 'top') b.cyl(0, 0, 1.66, 0.22, 0.22, 0.03, '#1d1b1b', 0, 10).cyl(0, 0, 1.69, 0.14, 0.15, 0.24, '#1d1b1b', 0, 10);
  if (hat === 'cap') b.cyl(0, 0, 1.66, 0.17, 0.12, 0.09, '#3d3a38', 0, 9).box(0, 0.16, 1.66, 0.2, 0.12, 0.03, '#3d3a38'); if (hat === 'helmet') b.dome(0, 0, 1.6, 0.18, 0.18, '#e8b23a', 0, 10, 3);
  P.add(b);
  for (const s of [-1, 1]) P.add(k().bar([s * 0.09, 0, 0.8], [s * 0.1, 0, 0.06], 0.13, hat ? '#4a3f38' : skin, 0, 0.09).box(s * 0.1, 0.05, 0, 0.1, 0.22, 0.07, '#33261c'), LIMB.leg, [s * 0.09, 0, 0.78], s > 0 ? 0.45 : 0);
  P.add(k().bar([-0.2, 0, 1.28], [-0.25, 0.02, 0.8], 0.09, skin, 0, 0.07), LIMB.leg, [-0.2, 0, 1.28], 0.45);
  const arm = k().bar([0.2, 0, 1.28], [0.27, 0.14, 0.92], 0.09, skin, 0, 0.07);
  if (tool === 'spear') arm.bar([0.29, 0.16, 0.05], [0.29, 0.2, 2.15], 0.035, '#6b4a2c').bar([0.29, 0.2, 2.15], [0.29, 0.205, 2.4], 0.09, '#c9c3b4', 0, 0.01); if (tool === 'staff') arm.bar([0.29, 0.18, 0.02], [0.29, 0.2, 1.75], 0.045, '#6b4a2c');
  if (tool === 'hoe') arm.bar([0.27, 0.12, 0.95], [0.27, 0.8, 0.12], 0.04, '#6b4a2c').box(0.27, 0.8, 0.02, 0.2, 0.06, 0.16, '#4c4a48'); if (tool === 'pole') arm.bar([0.27, 0.12, 0.9], [0.27, 1.9, 1.95], 0.03, '#6b4a2c', 0, 0.012); if (tool === 'case') arm.box(0.28, 0.12, 0.5, 0.09, 0.36, 0.26, '#5a3a22');
  return P.add(arm, tool === 'hoe' || tool === 'pole' ? LIMB.arm : LIMB.leg, [0.2, 0, 1.28], 0);
}
/** a bird on the wing, wings half open */
export const bird = (c = '#2a2622', s = 1) => { const B = new Model(), w = '#ffffff' === c ? '#d8d2c4' : c; B.add(k().bar([0, -0.2 * s, 0], [0, 0.22 * s, 0.02], 0.13 * s, c, 0, 0.08 * s).ball(0, 0.27 * s, 0.05 * s, 0.075 * s, c, 0, 1, 0.02).bar([0, 0.3 * s, 0.05 * s], [0, 0.42 * s, 0.03 * s], 0.035 * s, '#d18a2c', 0, 0.01).bar([0, -0.2 * s, 0], [0, -0.42 * s, 0.01], 0.14 * s, w, 0, 0.18 * s));
  for (const t of [-1, 1]) B.add(k().quad([t * 0.04 * s, 0.14 * s, 0.03], [t * 0.5 * s, 0.1 * s, 0.05], [t * 0.5 * s, -0.12 * s, 0.05], [t * 0.04 * s, -0.12 * s, 0.03], w).quad([t * 0.04 * s, -0.12 * s, 0.03], [t * 0.5 * s, -0.12 * s, 0.05], [t * 0.5 * s, 0.1 * s, 0.05], [t * 0.04 * s, 0.14 * s, 0.03], w).tri([t * 0.5 * s, 0.1 * s, 0.05], [t * 1.02 * s, -0.12 * s, 0.05], [t * 0.5 * s, -0.12 * s, 0.05], w).tri([t * 0.5 * s, 0.1 * s, 0.05], [t * 0.5 * s, -0.12 * s, 0.05], [t * 1.02 * s, -0.12 * s, 0.05], w), LIMB.wing, [0, 0, 0.03], t > 0 ? 0.5 : 0); return B; };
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
