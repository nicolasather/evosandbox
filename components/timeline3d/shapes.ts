import * as THREE from 'three';

/* A small kit for building things out of plain solids. x = across the road, y = along it, z = up, 1 unit is a bit more than a metre.
   `m` says what a surface is: see M. */
export const M = { plain: 0, house: 1, office: 2, glass: 3, lamp: 4, fire: 5, cool: 6, leaf: 7, blade: 8, solar: 9, sign: 10 } as const;
type V = readonly [number, number, number];
const cache = new Map<string, readonly number[]>();
const rgb = (hex: string) => { let c = cache.get(hex); if (!c) { const k = new THREE.Color(hex); cache.set(hex, c = [k.r, k.g, k.b]); } return c; };

export class Kit {
  p: number[] = []; n: number[] = []; c: number[] = []; m: number[] = [];
  /** height of the hub, for blades */ hub = 0;
  tri(a: V, b: V, c: V, col: string, mat = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) || 1, k = rgb(col);
    for (const q of [a, b, c]) { this.p.push(...q); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(...k); this.m.push(mat, this.hub); }
    return this;
  }
  quad(a: V, b: V, c: V, d: V, col: string, mat = 0) { return this.tri(a, b, c, col, mat).tri(a, c, d, col, mat); }
  /** a block; `top` narrows its upper face */
  box(x: number, y: number, z: number, w: number, d: number, h: number, col: string, mat = 0, top = 1, roof = col) {
    const a = w / 2, b = d / 2, A = a * top, B = b * top, q: V[] = [[x - a, y - b, z], [x + a, y - b, z], [x + a, y + b, z], [x - a, y + b, z], [x - A, y - B, z + h], [x + A, y - B, z + h], [x + A, y + B, z + h], [x - A, y + B, z + h]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) this.quad(q[i], q[j], q[j + 4], q[i + 4], col, mat);
    return top > 0.02 ? this.quad(q[4], q[5], q[6], q[7], roof, 0) : this;
  }
  /** a round drum or cone */
  cyl(x: number, y: number, z: number, r: number, R: number, h: number, col: string, mat = 0, k = 9, cap = true) {
    const P = (i: number, q: number, zz: number): V => [x + q * Math.cos((i / k) * 6.2832), y + q * Math.sin((i / k) * 6.2832), zz];
    for (let i = 0; i < k; i++) { if (R > 0.01) this.quad(P(i, r, z), P(i + 1, r, z), P(i + 1, R, z + h), P(i, R, z + h), col, mat); else this.tri(P(i, r, z), P(i + 1, r, z), [x, y, z + h], col, mat); if (cap && R > 0.01) this.tri(P(i, R, z + h), P(i + 1, R, z + h), [x, y, z + h], col, 0); }
    return this;
  }
  /** a ridge roof, ridge along y (or along x) */
  gable(x: number, y: number, z: number, w: number, d: number, h: number, col: string, wall = col, turn = false) {
    const a = w / 2, b = d / 2, f = (u: number, v: number, t: number): V => (turn ? [x + v, y - u, z + t] : [x + u, y + v, z + t]);
    this.quad(f(-a, -b, 0), f(-a, b, 0), f(0, b, h), f(0, -b, h), col); this.quad(f(a, b, 0), f(a, -b, 0), f(0, -b, h), f(0, b, h), col);
    return this.tri(f(-a, -b, 0), f(a, -b, 0), f(0, -b, h), wall).tri(f(a, b, 0), f(-a, b, 0), f(0, b, h), wall);
  }
  dome(x: number, y: number, z: number, r: number, h: number, col: string, mat = 0, k = 10, s = 4) {
    const P = (i: number, j: number): V => { const t = (j / s) * 1.5708, q = r * Math.cos(t); return [x + q * Math.cos((i / k) * 6.2832), y + q * Math.sin((i / k) * 6.2832), z + h * Math.sin(t)]; };
    for (let j = 0; j < s; j++) for (let i = 0; i < k; i++) if (j === s - 1) this.tri(P(i, j), P(i + 1, j), [x, y, z + h], col, mat); else this.quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), col, mat);
    return this;
  }
  /** a rough ball: leaves, stones */
  ball(x: number, y: number, z: number, r: number, col: string, mat = 0, flat = 1, rough = 0.16, lod = 0) {
    const g = new THREE.IcosahedronGeometry(r, lod), q = g.getAttribute('position'), v = (i: number): V => { const a = q.getX(i), b = q.getY(i), c = q.getZ(i), w = 1 + rough * Math.sin(a * 7.1 / r + b * 3.7 / r + c * 5.3 / r + x * 3 + y * 5); return [x + a * w, y + b * w, z + c * w * flat]; };
    for (let i = 0; i < q.count; i += 3) this.tri(v(i), v(i + 1), v(i + 2), col, mat); g.dispose(); return this;
  }
  /** a beam between two points */
  bar(a: V, b: V, t: number, col: string, mat = 0, T = t) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new THREE.Vector3(0, 0, 1); if (Math.abs(d.z) > 0.9) u.set(1, 0, 0); const s = new THREE.Vector3().crossVectors(d, u).normalize(), e = new THREE.Vector3().crossVectors(d, s);
    const P = (o: V, i: number, j: number, k: number): V => [o[0] + (s.x * i + e.x * j) * k, o[1] + (s.y * i + e.y * j) * k, o[2] + (s.z * i + e.z * j) * k], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [p, q] = c[i], [r, w] = c[(i + 1) % 4]; this.quad(P(a, p, q, t / 2), P(a, r, w, t / 2), P(b, r, w, T / 2), P(b, p, q, T / 2), col, mat); }
    return this;
  }
  /** turning blades about the axis y, hub at (x=0, y, z) */
  blades(y: number, z: number, r: number, k: number, wide: number, col: string) {
    const h = this.hub; this.hub = z; for (let i = 0; i < k; i++) { const a = (i / k) * 6.2832, c = Math.cos(a), s = Math.sin(a), P = (t: number, w: number): V => [c * t - s * w, y, z + s * t + c * w]; this.quad(P(r * 0.06, -wide / 2), P(r * 0.3, -wide * 0.7), P(r, -wide * 0.12), P(r * 0.06, wide / 2), col, M.blade); }
    this.hub = h; return this;
  }
  /** a wall pierced by round arches, along x or y */
  arcade(x: number, y: number, z: number, len: number, d: number, h: number, bays: number, col: string, along: 'x' | 'y' = 'y') {
    const w = len / bays, R = w * 0.36, put = (u: number, zz: number, a: number, hh: number) => (along === 'y' ? this.box(x, y + u, zz, d, a, hh, col) : this.box(x + u, y, zz, a, d, hh, col)), spring = h - R - w * 0.16;
    for (let i = 0; i <= bays; i++) put(-len / 2 + i * w, z, w * 0.28, spring);
    put(0, z + h - w * 0.16, len + w * 0.28, w * 0.16);
    for (let i = 0; i < bays; i++) for (let k = 0; k < 6; k++) { const a = ((k + 0.5) / 6) * Math.PI, cx = -len / 2 + (i + 0.5) * w + Math.cos(a) * R, t = Math.sin(a) * R; put(cx, z + spring + t, (R * 2.3) / 6, R - t + 0.02); }
    return this;
  }
  geometry(): THREE.InstancedBufferGeometry {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('mat', new THREE.Float32BufferAttribute(this.m, 2)); return g;
  }
}
