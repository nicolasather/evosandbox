import * as THREE from 'three';
import { NOISE } from '@/components/kardashev/shaders';
import { blend, cap, noise, rng, vec, type Kit, type Model, type V3 } from './kit';

/* CLAY: the quick way to build one of the many things of the scale. Every part (box, rod, turned body, grown skin) goes into ONE net of triangles with a colour,
   a gloss and a glow at each corner, so a whole ship is one drawing call, and all things share one program on the graphics card.
   A colour is written '#rrggbb', and after it, if wished: 'm' metal, 's' shiny, 'w' wet (between), 'e' gives light. */
export type Paint = string | ((x: number, y: number, z: number) => string);
interface Dye { r: number; g: number; b: number; ro: number; me: number; em: number }
const dyes = new Map<string, Dye>(), tmp = new THREE.Color();
export function dye(c: string): Dye { let d = dyes.get(c); if (!d) { tmp.set(c.slice(0, 7)); const f = c.slice(7), m = f.includes('m'), s = f.includes('s'), w = f.includes('w'); d = { r: tmp.r, g: tmp.g, b: tmp.b, ro: m ? (s ? 0.18 : 0.38) : s ? 0.16 : w ? 0.38 : 0.74, me: m ? 0.88 : 0, em: f.includes('e') ? 1 : 0 }; dyes.set(c, d); } return d; }
/** between two colours; what the first is made of stays */
export const mix = (a: string, b: string, q: number): string => { const t = q < 0 ? 0 : q > 1 ? 1 : q, f = (i: number) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0'); return `#${f(1)}${f(3)}${f(5)}${a.slice(7)}`; };
const steps = new Map<string, string[]>();
/** the same in sixteen steps, for painting many corners */
export const shade = (a: string, b: string, q: number): string => { const key = a + b; let l = steps.get(key); if (!l) { l = Array.from({ length: 17 }, (_, i) => mix(a, b, i / 16)); steps.set(key, l); } return l[Math.max(0, Math.min(16, Math.round(q * 16)))]; };
export type Field = (x: number, y: number, z: number) => number;

/** The skin of a body that is given by its distance from each point (surface nets). Far from the skin whole blocks are passed over, so fine nets stay quick.
    `f` may be off by a little; it must not claim to be farther than about 1.6 times the truth. */
export function grow(f: Field, lo: V3, hi: V3, n: number): { pos: number[]; ix: number[] } {
  const L = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), h = L / n, B = 4, N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h / B) * B + 1), [X, Y, Z] = N, o = [0, 1, 2].map(i => (lo[i] + hi[i]) / 2 - ((N[i] - 1) * h) / 2);
  const val = new Float32Array(X * Y * Z).fill(9), id = new Int32Array(X * Y * Z).fill(-1), pos: number[] = [], ix: number[] = [], at = (i: number, j: number, k: number) => i + X * (j + Y * k), reach = h * B * 0.87 * 1.25;
  for (let k = 0; k < Z - 1; k += B) for (let j = 0; j < Y - 1; j += B) for (let i = 0; i < X - 1; i += B) { const d = f(o[0] + (i + B / 2) * h, o[1] + (j + B / 2) * h, o[2] + (k + B / 2) * h); if (Math.abs(d) > reach) { if (d < 0) for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = at(i + a, j + b, k + c); if (val[q] === 9) val[q] = -1; } continue; } for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = at(i + a, j + b, k + c); if (val[q] === 9 || val[q] === -1) val[q] = f(o[0] + (i + a) * h, o[1] + (j + b) * h, o[2] + (k + c) * h); } }
  const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7], O = [0, 1, X, X + 1, X * Y, X * Y + 1, X * Y + X, X * Y + X + 1], c = new Float32Array(8);
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { const a = at(i, j, k); let m = 0; for (let q = 0; q < 8; q++) { c[q] = val[a + O[q]]; if (c[q] < 0) m++; } if (!m || m === 8) continue; let x = 0, y = 0, z = 0, e = 0; for (let q = 0; q < 24; q += 2) { const s = E[q], t = E[q + 1]; if (c[s] < 0 === c[t] < 0) continue; const w = c[s] / (c[s] - c[t]); x += (s & 1) + ((t & 1) - (s & 1)) * w; y += ((s >> 1) & 1) + (((t >> 1) & 1) - ((s >> 1) & 1)) * w; z += (s >> 2) + ((t >> 2) - (s >> 2)) * w; e++; } id[a] = pos.length / 3; pos.push(o[0] + (i + x / e) * h, o[1] + (j + y / e) * h, o[2] + (k + z / e) * h); }
  const quad = (a: number, b: number, d: number, e: number, flip: boolean) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (flip) ix.push(a, d, b, b, d, e); else ix.push(a, b, d, b, e, d); };
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const a = at(i, j, k), v = val[a] < 0; if (v !== val[a + 1] < 0) quad(id[a - X - X * Y], id[a - X * Y], id[a - X], id[a], !v); if (v !== val[a + X] < 0) quad(id[a - 1 - X * Y], id[a - X * Y], id[a - 1], id[a], v); if (v !== val[a + X * Y] < 0) quad(id[a - 1 - X], id[a - X], id[a - 1], id[a], !v); }
  return { pos, ix };
}

const SHAPES = new Map<string, THREE.BufferGeometry>(), shape = (key: string, make: () => THREE.BufferGeometry) => { let g = SHAPES.get(key); if (!g) { g = make(); SHAPES.set(key, g); } return g; };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = vec(0, 0, 0), S3 = vec(1, 1, 1), UP = vec(0, 1, 0), A = vec(0, 0, 0), B = vec(0, 0, 0), D = vec(0, 0, 0);
type Turn = readonly [number, number, number];

/** the lie of a body: the middle line of the trunk from the rear to the front, half its depth there, half its width, the head, the limbs */
export interface Frame { mid: V3[]; r: number[]; w: number; head: V3; hr: number; nose: V3; neck?: V3[]; legs?: V3[][]; tail?: V3[]; wings?: V3[][] }
export class Clay {
  private p: number[] = []; private nn: number[] = []; private c: number[] = []; private rm: number[] = []; private ix: number[] = [];
  private readonly nest: THREE.Matrix4[] = []; private base: THREE.Matrix4 | null = null;
  /** how fine the round things are */ readonly q: number;
  constructor(readonly k: Kit) { this.q = k.low ? 0.6 : 1; }
  /** everything built in `f` stands moved, turned and scaled */
  in(at: V3, turn: Turn, scale: number | V3, f: () => void): this { const s = typeof scale === 'number' ? vec(scale, scale, scale) : vec(...scale), m = new THREE.Matrix4().compose(vec(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), s); if (this.base) this.nest.push(this.base); const old = this.base; this.base = old ? old.clone().multiply(m) : m; f(); this.base = old; if (old) this.nest.pop(); return this; }
  /** the same thing on both sides of the plane z = 0 */
  both(f: (s: 1 | -1) => void): this { f(1); f(-1); return this; }
  add(g: THREE.BufferGeometry, m: THREE.Matrix4 | null, paint: Paint): this {
    const pos = g.attributes.position, nor = g.attributes.normal, full = this.base ? (m ? this.base.clone().multiply(m) : this.base) : m, nm = full ? new THREE.Matrix3().getNormalMatrix(full) : null, from = this.p.length / 3, flat = typeof paint === 'string' ? dye(paint) : null, mirror = full ? full.determinant() < 0 : false;
    for (let i = 0; i < pos.count; i++) { A.fromBufferAttribute(pos, i); const d = flat ?? (m ? dye((paint as (x: number, y: number, z: number) => string)(B.copy(A).applyMatrix4(m).x, B.y, B.z)) : dye((paint as (x: number, y: number, z: number) => string)(A.x, A.y, A.z))); if (full) A.applyMatrix4(full); B.fromBufferAttribute(nor, i); if (nm) B.applyMatrix3(nm).normalize(); this.p.push(A.x, A.y, A.z); this.nn.push(B.x, B.y, B.z); this.c.push(d.r, d.g, d.b); this.rm.push(d.ro, d.me, d.em); }
    const ix = g.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i) + from, b = ix.getX(i + 1) + from, c = ix.getX(i + 2) + from; if (mirror) this.ix.push(a, c, b); else this.ix.push(a, b, c); } else for (let i = 0; i < pos.count; i += 3) this.ix.push(from + i, from + i + (mirror ? 2 : 1), from + i + (mirror ? 1 : 2)); return this;
  }
  private put(at: V3, s: V3, r?: Turn) { return M.compose(P3.set(...at), r ? Q.setFromEuler(EU.set(...r)) : Q.identity(), S3.set(...s)).clone(); }
  box(at: V3, s: V3, c: Paint, r?: Turn): this { return this.add(shape('box', () => new THREE.BoxGeometry(1, 1, 1)), this.put(at, s, r), c); }
  /** a box with soft edges */
  brick(at: V3, s: V3, c: Paint, soft = 0.12, r?: Turn): this { const m = Math.min(...s) * soft; const g = shape(`b${s.map(v => v.toFixed(3))}${soft}`, () => { const b = new THREE.BoxGeometry(s[0], s[1], s[2], 3, 3, 3), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], e = v.map((q, j) => Math.sign(q) * Math.min(Math.abs(q), s[j] / 2 - m) || 0), out = v.map((q, j) => (Math.abs(q) > s[j] / 2 - 1e-6 ? Math.sign(q) : 0)); const l = Math.hypot(...out) || 1; v.forEach((q, j) => { v[j] = Math.abs(q) < s[j] / 2 - 1e-6 ? Math.sign(q) * (s[j] / 2 - m) : e[j]; }); const w = v.map((q, j) => q + (out[j] / l) * m); p.setXYZ(i, w[0], w[1], w[2]); } b.computeVertexNormals(); return b; }); return this.add(g, this.put(at, [1, 1, 1], r), c); }
  ball(at: V3, s: number | V3, c: Paint, r?: Turn, seg = 18): this { const n = Math.max(6, Math.round(seg * this.q)); return this.add(shape(`s${n}`, () => new THREE.SphereGeometry(1, n, Math.max(5, Math.round(n * 0.65)))), this.put(at, typeof s === 'number' ? [s, s, s] : s, r), c); }
  /** half a ball, open below */
  dome(at: V3, s: V3, c: Paint, r?: Turn, seg = 24): this { const n = Math.max(8, Math.round(seg * this.q)); return this.add(shape(`d${n}`, () => new THREE.SphereGeometry(1, n, Math.round(n / 3), 0, Math.PI * 2, 0, Math.PI / 2)), this.put(at, s, r), c); }
  /** a rod from a to b */
  rod(a: V3, b: V3, r0: number, c: Paint, r1 = r0, seg = 10): this { const t = Math.round((r1 / Math.max(r0, 1e-9)) * 20) / 20, n = Math.max(3, Math.round(seg * (seg > 6 ? this.q : 1))), g = shape(`c${n}|${t}`, () => new THREE.CylinderGeometry(t, 1, 1, n, 1).translate(0, 0.5, 0)); D.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = D.length() || 1e-9; return this.add(g, M.compose(P3.set(...a), Q.setFromUnitVectors(UP, D.multiplyScalar(1 / l)), S3.set(r0, l, r0)).clone(), c); }
  /** a disc or post standing on `at` */
  post(at: V3, r: number, h: number, c: Paint, top = r, seg = 24): this { return this.rod(at, [at[0], at[1] + h, at[2]], r, c, top, seg); }
  cone(at: V3, r: number, h: number, c: Paint, seg = 20): this { return this.rod(at, [at[0], at[1] + h, at[2]], r, c, 0, seg); }
  /** turned on a wheel: pairs of radius and height */
  lathe(pts: readonly (readonly [number, number])[], c: Paint, at: V3 = [0, 0, 0], r?: Turn, seg = 40, s: V3 = [1, 1, 1]): this { const g = new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(Math.max(1e-5, q[0]), q[1])), Math.max(6, Math.round(seg * (seg > 8 ? this.q : 1)))); this.add(g, this.put(at, s, r), c); g.dispose(); return this; }
  ring(at: V3, R: number, r: number, c: Paint, turn?: Turn, seg = 32, arc = Math.PI * 2): this { const g = new THREE.TorusGeometry(R, r, seg > 16 ? 8 : 5, Math.max(6, Math.round(seg * this.q)), arc); this.add(g, this.put(at, [1, 1, 1], turn), c); g.dispose(); return this; }
  /** a hose through points; `r` may change along it */
  hose(pts: readonly V3[], r: number | ((u: number) => number), c: Paint | ((x: number, y: number, z: number) => string), o: { seg?: number; round?: number; flat?: number; closed?: boolean } = {}): this {
    const cv = new THREE.CatmullRomCurve3(pts.map(p => vec(...p)), o.closed ?? false, 'centripetal'), n = Math.max(3, Math.round((o.seg ?? pts.length * 5) * this.q)), m = Math.max(4, Math.round((o.round ?? 9) * (this.q < 1 ? 0.8 : 1))), fr = cv.computeFrenetFrames(n, o.closed ?? false), pos: number[] = [], ix: number[] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, p = cv.getPointAt(u), w = typeof r === 'number' ? r : r(u); for (let j = 0; j < m; j++) { const a = (j / m) * Math.PI * 2, x = Math.cos(a) * w, y = Math.sin(a) * w * (o.flat ?? 1); pos.push(p.x + fr.normals[i].x * x + fr.binormals[i].x * y, p.y + fr.normals[i].y * x + fr.binormals[i].y * y, p.z + fr.normals[i].z * x + fr.binormals[i].z * y); if (i < n) { const a0 = i * m + j, b0 = i * m + ((j + 1) % m); ix.push(a0, b0, a0 + m, b0, b0 + m, a0 + m); } } }
    if (!o.closed) for (const [i, f] of [[0, 1], [n, 0]] as const) { const e = pos.length / 3, p = cv.getPointAt(i / n); pos.push(p.x, p.y, p.z); for (let j = 0; j < m; j++) { const a = i * m + j, b = i * m + ((j + 1) % m); if (f) ix.push(e, b, a); else ix.push(e, a, b); } } return this.net(pos, ix, c);
  }
  /** a flat outline (x, y) with some thickness along z */
  plate(out: readonly (readonly [number, number])[], thick: number, c: Paint, at: V3 = [0, 0, 0], r?: Turn, bevel = 0, holes: readonly (readonly (readonly [number, number])[])[] = [], s: V3 = [1, 1, 1]): this { const sh = new THREE.Shape(out.map(q => new THREE.Vector2(q[0], q[1]))); for (const h of holes) sh.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(q[0], q[1])))); const g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -thick / 2); this.add(g, this.put(at, s, r), c); g.dispose(); return this; }
  /** a cloth: a point for each u and v from 0 to 1 */
  sheet(f: (u: number, v: number) => V3, nu: number, nv: number, c: Paint | ((x: number, y: number, z: number) => string)): this { const a = Math.max(1, Math.round(nu * (nu > 12 ? this.q : 1))), b = Math.max(1, Math.round(nv * (nv > 12 ? this.q : 1))), pos: number[] = [], ix: number[] = []; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { pos.push(...f(i / a, j / b)); if (i < a && j < b) { const q = j * (a + 1) + i; ix.push(q, q + 1, q + a + 1, q + 1, q + a + 2, q + a + 1); } } return this.net(pos, ix, c); }
  /** what grows round a field of distances */
  skin(f: Field, lo: V3, hi: V3, n: number, c: Paint): this { const g = grow(f, lo, hi, Math.round(n * (this.k.low ? 0.62 : 1))); return this.net(g.pos, g.ix, c); }
  /** a lumpy ball */
  lump(at: V3, s: number | V3, h: (p: THREE.Vector3) => number, c: Paint, detail = 10): this { const g = new THREE.IcosahedronGeometry(1, Math.max(1, Math.round(Math.min(46, detail) * this.q))), p = g.attributes.position, seen = new Map<string, number>(), pos: number[] = [], ix: number[] = [], z = typeof s === 'number' ? [s, s, s] : s, v = vec(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`; let q = seen.get(key); if (q === undefined) { q = pos.length / 3; seen.set(key, q); const r = h(v); pos.push(at[0] + v.x * r * z[0], at[1] + v.y * r * z[1], at[2] + v.z * r * z[2]); } ix.push(q); } g.dispose(); return this.net(pos, ix, c); }
  net(pos: number[], ix: number[], c: Paint): this { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); this.add(g, null, c); g.dispose(); return this; }
  /** one small blade, lit as if it pointed along (nx, ny, nz) */
  blade(a: V3, b: V3, e: V3, n: V3, c: string): this { const i = this.mark, d = dye(c); this.p.push(...a, ...b, ...e); for (let j = 0; j < 3; j++) { this.nn.push(n[0], n[1], n[2]); this.c.push(d.r, d.g, d.b); this.rm.push(d.ro, d.me, d.em); } this.ix.push(i, i + 1, i + 2); return this; }
  /** where the body has its parts, for those who want to look inside (components/life/body3d); told in the same measures as the clay */
  frame?: Frame;
  /** how many corners there are so far: marks where a pelt begins */
  get mark(): number { return this.p.length / 3; }
  /** Fur or feathers on everything built since `from`: thin blades that lie back along `flow`, with the colour of the skin under them. `wide` = how broad a
      blade is for its length. */
  pelt(from: number, n: number, len: number | ((x: number, y: number, z: number) => number), o: { flow?: V3; wide?: number; stand?: number; tone?: number } = {}): this {
    const to = this.mark, r = rng(from + n), many = Math.round(n * (this.k.low ? 0.35 : 1)), [fx, fy, fz] = o.flow ?? [-1, -0.45, 0], wd = o.wide ?? 0.11, st = o.stand ?? 0.42, tn = o.tone ?? 0.5; if (to <= from) return this;
    for (let i = 0; i < many; i++) { const q = from + Math.floor(r() * (to - from)), a = q * 3; if (this.rm[a + 2] > 0) continue; const x = this.p[a], y = this.p[a + 1], z = this.p[a + 2], nx = this.nn[a], ny = this.nn[a + 1], nz = this.nn[a + 2], l = (typeof len === 'number' ? len : len(x, y, z)) * (0.6 + r() * 0.8); if (l <= 0) continue;
      const fd = fx * nx + fy * ny + fz * nz; let dx = fx - nx * fd + (r() - 0.5) * 0.5, dy = fy - ny * fd + (r() - 0.5) * 0.5, dz = fz - nz * fd + (r() - 0.5) * 0.5; const dl = Math.hypot(dx, dy, dz) || 1; dx = dx / dl + nx * st; dy = dy / dl + ny * st; dz = dz / dl + nz * st; const el = Math.hypot(dx, dy, dz); dx *= l / el; dy *= l / el; dz *= l / el;
      let sx = dy * nz - dz * ny, sy = dz * nx - dx * nz, sz = dx * ny - dy * nx; const sl = (Math.hypot(sx, sy, sz) || 1) / (l * wd); sx /= sl; sy /= sl; sz /= sl; const b = this.mark, k = 1 + (r() - 0.5) * tn, ox = (r() - 0.5) * l * 0.6, oz = (r() - 0.5) * l * 0.6;
      this.p.push(x + ox - sx, y - sy, z + oz - sz, x + ox + sx, y + sy, z + oz + sz, x + ox + dx, y + dy, z + oz + dz); for (let j = 0; j < 3; j++) { const m = j === 2 ? k * 1.12 : k * 0.86; this.nn.push(nx, ny, nz); this.c.push(Math.min(1, this.c[a] * m), Math.min(1, this.c[a + 1] * m), Math.min(1, this.c[a + 2] * m)); this.rm.push(this.rm[a], this.rm[a + 1], 0); } this.ix.push(b, b + 1, b + 2); }
    return this;
  }
  get size(): number { return this.ix.length / 3; }

  /** The finished piece: middle at 0, the longest side 1. `keep` = as it was built. `grain` = how fine the surface is worked, `bump` how deep. */
  mesh(o: { grain?: number; bump?: number; tint?: number; keep?: boolean } = {}): THREE.Mesh {
    const g = this.k.keep(new THREE.BufferGeometry()), n = this.p.length / 3, pos = new Float32Array(this.p), box = new THREE.Box3().setFromArray(pos), z = box.getSize(vec(0, 0, 0)), s = o.keep ? 1 : 1 / Math.max(z.x, z.y, z.z, 1e-9), c = o.keep ? vec(0, 0, 0) : box.getCenter(vec(0, 0, 0)); for (let i = 0; i < n; i++) { pos[i * 3] = (pos[i * 3] - c.x) * s; pos[i * 3 + 1] = (pos[i * 3 + 1] - c.y) * s; pos[i * 3 + 2] = (pos[i * 3 + 2] - c.z) * s; }
    const nor = new Int8Array(n * 3), col = new Uint16Array(n * 3), rm = new Uint8Array(n * 3); for (let i = 0; i < n * 3; i++) { nor[i] = Math.round(this.nn[i] * 127); col[i] = Math.round(this.c[i] * 65535); rm[i] = Math.round(this.rm[i] * 255); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('rm', new THREE.BufferAttribute(rm, 3, true)); g.setIndex(n > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.ix), 1) : new THREE.BufferAttribute(new Uint16Array(this.ix), 1)); this.p = []; this.nn = []; this.c = []; this.rm = []; this.ix = [];
    const m = new THREE.Mesh(g, clayStuff(this.k, o.grain ?? 22, o.bump ?? 0.18, o.tint ?? 0.22)); if (this.frame) { const q = (v: V3): V3 => [(v[0] - c.x) * s, (v[1] - c.y) * s, (v[2] - c.z) * s], F = this.frame; m.userData.frame = { ...F, mid: F.mid.map(q), head: q(F.head), nose: q(F.nose), neck: F.neck?.map(q), legs: F.legs?.map(l => l.map(q)), tail: F.tail?.map(q), wings: F.wings?.map(l => l.map(q)), r: F.r.map(v => v * s), w: F.w * s, hr: F.hr * s } satisfies Frame; } return m;
  }
  /** the piece on its own, turning a little to and fro so that all sides are seen */
  model(o: { grain?: number; bump?: number; tint?: number; turn?: number; swing?: number; tilt?: number; spin?: number; more?: readonly THREE.Object3D[]; tick?: Model['tick'] } = {}): Model { const root = new THREE.Group(), hold = new THREE.Group(); hold.add(this.mesh(o)); if (o.more?.length) hold.add(...o.more); hold.rotation.x = o.tilt ?? 0; root.add(hold); return { root, tick: q => { hold.rotation.y = o.spin ? (o.turn ?? 0) + q.t * o.spin : (o.turn ?? 0.6) + (o.swing ?? 0.4) * Math.sin(q.t * 0.22); o.tick?.(q); } }; }
}
/** One surface for all: colour, gloss, metal and light come from the corners; a fine grain keeps it from looking like plastic. */
export function clayStuff(k: Kit, grain = 22, bump = 0.18, tint = 0.22): THREE.MeshStandardMaterial {
  const m = k.keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide })), g = { value: new THREE.Vector3(grain, bump, tint) }; m.customProgramCacheKey = () => 'clay';
  m.onBeforeCompile = s => { s.uniforms.uGr = g;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rm; varying vec3 vRm,vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOb=position; vRm=rm;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vRm,vOb; uniform mat3 normalMatrix; uniform vec3 uGr;\n${NOISE}\nvec4 gGr;`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n float gpx=max(length(dFdx(vOb)),length(dFdy(vOb))); gGr=fbm(vOb,uGr.x,4,gpx); diffuseColor.rgb*=max(.1,1.+gGr.x*uGr.z*2.);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vRm.x+gGr.x*.12,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vRm.y;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal-normalMatrix*gGr.yzw*uGr.y/uGr.x);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vRm.z*1.5;'); };
  return m;
}
/** Grown bodies: put rods, eggs and lumps together softly, then ask for the skin. */
export class Flesh {
  private readonly parts: { f: Field; k: number; cut: boolean }[] = []; lo: [number, number, number] = [9, 9, 9]; hi: [number, number, number] = [-9, -9, -9]; dent: Field | null = null;
  private room(p: V3, r: number) { for (let i = 0; i < 3; i++) { this.lo[i] = Math.min(this.lo[i], p[i] - r); this.hi[i] = Math.max(this.hi[i], p[i] + r); } }
  /** from a to b, thick ra and rb; joined to the rest over `k` */
  limb(a: V3, b: V3, ra: number, rb = ra, k = 0.04): this { this.room(a, ra); this.room(b, rb); this.parts.push({ f: (x, y, z) => cap(x, y, z, a, b, ra, rb), k, cut: false }); return this; }
  /** through several points: x, y, z, thickness */
  path(l: readonly (readonly [number, number, number, number])[], k = 0.04): this { for (let i = 1; i < l.length; i++) this.limb([l[i - 1][0], l[i - 1][1], l[i - 1][2]], [l[i][0], l[i][1], l[i][2]], l[i - 1][3], l[i][3], k); return this; }
  egg(p: V3, r: V3, k = 0.04, tilt = 0): this { const m = Math.min(...r), c = Math.cos(tilt), s = Math.sin(tilt); this.room(p, Math.max(...r)); this.parts.push({ f: (x, y, z) => { const dx = x - p[0], dy = y - p[1], u = dx * c + dy * s, v = -dx * s + dy * c; return (Math.hypot(u / r[0], v / r[1], (z - p[2]) / r[2]) - 1) * m; }, k, cut: false }); return this; }
  /** both sides */
  pair(f: (s: 1 | -1) => void): this { f(1); f(-1); return this; }
  carve(p: V3, r: V3, k = 0.02): this { const m = Math.min(...r); this.parts.push({ f: (x, y, z) => (Math.hypot((x - p[0]) / r[0], (y - p[1]) / r[1], (z - p[2]) / r[2]) - 1) * m, k, cut: true }); return this; }
  field(): Field { const l = this.parts, w = this.dent; return (x, y, z) => { let d = 9; for (let i = 0; i < l.length; i++) { const p = l[i]; d = p.cut ? -blend(-d, p.f(x, y, z), p.k) : d === 9 ? p.f(x, y, z) : blend(d, p.f(x, y, z), p.k); } return w && Math.abs(d) < 0.12 ? d + w(x, y, z) : d; }; }
  into(c: Clay, n: number, paint: Paint): this { const e = 0.02 * Math.max(this.hi[0] - this.lo[0], this.hi[1] - this.lo[1], this.hi[2] - this.lo[2]) + 0.012; c.skin(this.field(), this.lo.map(v => v - e) as unknown as V3, this.hi.map(v => v + e) as unknown as V3, n, paint); return this; }
}
export const flesh = () => new Flesh();
export const wob = (s: number, f: number): Field => (x, y, z) => s * noise(x * f, y * f, z * f);
export const TAU = Math.PI * 2;
/** n points round a circle in the plane x, y */
export const round = (n: number, r: number, f?: (a: number, i: number) => number): [number, number][] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = r * (f ? f(a, i) : 1); return [Math.cos(a) * q, Math.sin(a) * q]; });
