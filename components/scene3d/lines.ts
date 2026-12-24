import * as THREE from 'three';

/* FROM SOLIDS TO STROKES. A form is drawn with few lines: where two faces meet at an angle, where a sheet ends, and, on anything round,
   where the side one sees turns into the side one does not. The first two are known beforehand; the third depends on where the viewer
   stands, so both neighbouring faces go along with every edge and the graphics card decides (glsl.ts, STROKE_VERT).
   Four corners for every stroke: a stroke is a thin strip that is as wide on the screen as the pen, however far away it is. */

/** surfaces that are drawn in a way of their own */
const GRASS = 22, TWIG = 27, LEAF = 7, FIRE = 5, WATER = 30, GLOW = 25;
const FLAT = 0.9995, CREASE = Math.cos((46 * Math.PI) / 180);

/** the strokes of a solid, or null if it has none */
export function strokesOf(g: THREE.BufferGeometry, ground = false): THREE.InstancedBufferGeometry | null {
  const P = g.getAttribute('position').array, N = g.getAttribute('normal').array, M = g.getAttribute('mat').array, L = g.getAttribute('limb').array, I = g.index?.array, count = (I ? I.length : P.length / 3) / 3;
  const weld = new Map<string, number>(), id = new Int32Array(P.length / 3); for (let i = 0; i < id.length; i++) { const k = `${Math.round(P[i * 3] * 400)},${Math.round(P[i * 3 + 1] * 400)},${Math.round(P[i * 3 + 2] * 400)}`; let w = weld.get(k); if (w === undefined) weld.set(k, w = i); id[i] = w; }
  interface Edge { a: number; b: number; n: number[]; /** the light at the two ends, to tell round from hard */ v: number[] }
  const all = new Map<number, Edge>(), blades: [number, number, number][] = [];
  for (let t = 0; t < count; t++) {
    const c = [0, 1, 2].map(i => (I ? I[t * 3 + i] : t * 3 + i)); if (M[c[0] * 3] === WATER || M[c[0] * 3] === GLOW) continue;
    if (M[c[0] * 3] === GRASS || M[c[0] * 3] === TWIG) { if (t % 2 === 0) blades.push([c[0], c[1], c[2]]); continue; }
    const [x, y, z] = c.map(i => i * 3), ux = P[y] - P[x], uy = P[y + 1] - P[x + 1], uz = P[y + 2] - P[x + 2], vx = P[z] - P[x], vy = P[z + 1] - P[x + 1], vz = P[z + 2] - P[x + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-7) continue; nx /= l; ny /= l; nz /= l;
    for (let e = 0; e < 3; e++) { let a = c[e], b = c[(e + 1) % 3]; if (id[a] === id[b]) continue; if (id[a] > id[b]) [a, b] = [b, a]; const k = id[a] * id.length + id[b]; let q = all.get(k); if (!q) all.set(k, q = { a, b, n: [], v: [] }); q.n.push(nx, ny, nz); q.v.push(N[a * 3], N[a * 3 + 1], N[a * 3 + 2]); }
  }
  const A: number[] = [], B: number[] = [], NA: number[] = [], NB: number[] = [], K: number[] = [], J: number[] = []; let n = 0;
  const say = (p: ArrayLike<number>, q: ArrayLike<number>, na: number[], nb: number[], hard: number, v: number) => { A.push(p[0], p[1], p[2]); B.push(q[0], q[1], q[2]); NA.push(...na); NB.push(...nb); K.push(M[v * 3], M[v * 3 + 1], hard); J.push(L[v * 4], L[v * 4 + 1], L[v * 4 + 2], L[v * 4 + 3]); n++; };
  const at = (i: number) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
  for (const { a, b, n: f, v } of all.values()) {
    const kinds: { n: number[]; v: number[]; c: number }[] = []; for (let i = 0; i < f.length; i += 3) { const s = kinds.find(k => k.n[0] * f[i] + k.n[1] * f[i + 1] + k.n[2] * f[i + 2] > FLAT); if (s) s.c++; else kinds.push({ n: f.slice(i, i + 3), v: v.slice(i, i + 3), c: 1 }); }
    const [p, q] = kinds; if (kinds.every(k => k.c > 1)) continue; // it only cuts a flat face in two
    if (!q) { if (!ground) say(at(a), at(b), p.n, p.n, 1, a); continue; }
    const dot = p.n[0] * q.n[0] + p.n[1] * q.n[1] + p.n[2] * q.n[2], round = p.v[0] * q.v[0] + p.v[1] * q.v[1] + p.v[2] * q.v[2] > 0.98, mat = M[a * 3];
    const hard = ground ? 0 : mat === LEAF ? (dot < -0.3 ? 1 : 0) : mat === FIRE ? 0 : !round && dot < CREASE ? 1 : 0;
    if (!hard && dot > 0.99995) continue; say(at(a), at(b), p.n, q.n, hard, a);
  }
  for (const [a, b, c] of blades) { const p = at(a), q = at(b); say([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], at(c), [0, -1, 0], [0, -1, 0], 1, a); }
  return n ? strips(n, A, B, NA, NB, K, J) : null;
}

/** a line of its own, through these points; what it does is up to its kind (glsl.ts) */
export function threadOf(points: readonly (readonly [number, number, number])[], kind: number, seed = 0): THREE.InstancedBufferGeometry {
  const A: number[] = [], B: number[] = [], K: number[] = [], J: number[] = [], up: number[] = [], n = points.length - 1; for (let i = 0; i < n; i++) { A.push(...points[i]); B.push(...points[i + 1]); K.push(kind, seed, 1); J.push(0, 0, 0, 0); up.push(0, -1, 0); } return strips(n, A, B, up, up, K, J);
}

function strips(n: number, A: number[], B: number[], NA: number[], NB: number[], K: number[], J: number[]): THREE.InstancedBufferGeometry {
  const g = new THREE.InstancedBufferGeometry(), four = (src: number[], k: number) => { const out = new Float32Array(n * 4 * k); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) for (let j = 0; j < k; j++) out[(i * 4 + c) * k + j] = src[i * k + j]; return out; }, set = (name: string, a: number[], k: number) => g.setAttribute(name, new THREE.BufferAttribute(four(a, k), k));
  const small = (name: string, a: number[]) => { const f = four(a, 3), b = new Int8Array(n * 16); for (let i = 0; i < n * 4; i++) for (let j = 0; j < 3; j++) b[i * 4 + j] = Math.round(f[i * 3 + j] * 127); g.setAttribute(name, new THREE.BufferAttribute(b, 4, true)); };
  set('aA', A, 3); set('aB', B, 3); small('nA', NA); small('nB', NB); set('kind', K, 3); set('limb', J, 4);
  const c = new Int8Array(n * 16), I = new Uint32Array(n * 6); for (let i = 0; i < n; i++) { const r = Math.floor(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 127); for (let j = 0; j < 4; j++) c.set([j & 1 ? 127 : 0, j & 2 ? 127 : -127, r, 0], (i * 4 + j) * 4); I.set([0, 1, 3, 0, 3, 2].map(k => i * 4 + k), i * 6); }
  g.setAttribute('corner', new THREE.BufferAttribute(c, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
