import * as THREE from 'three';
import { FORM_FRAG, PAGE_FRAG, PAGE_VERT, SHADE_FRAG, VERT } from './glsl';
import { Kit, Model, OWN, model, puffball } from './kit';
import type { Look } from './looks';

/* A PLACE and everything in it. A place (places.ts) says where things stand; this file builds them, keeps them moving and draws them.
   x = right, y = away from the viewer, z = up. The viewer stands at 0,0 and looks along +y; what is nearer than y = 11 is below the picture. */

export type RGB = readonly [number, number, number];
export const hex = (h: string): RGB => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const fbm = (x: number, y: number, n = 4) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * noise(x, y); x = x * 2.03 + 11; y = y * 2.03 + 7; a *= 0.5; } return s; };

export interface Air { top: string; low: string; haze: string; sun: string; /** where the sun (or the moon) stands: degrees to the right, degrees up */ at: [number, number]; /** where the light on things comes from, if not from there (a sun low behind everything would leave only outlines) */ key?: [number, number]; /** how big it looks, radians */ disc?: number; power?: number; night?: number; fog?: number; cloud?: number; wind?: number; /** laid stones: how big, the middle of the way, half its width (negative: everywhere but there), how far it goes */ pave?: [size: number, x: number, half: number, far: number]; /** how wet the ground is, how far off the things stand that are mirrored, how clear the water shows them */ wet?: [number, number, number]; stars?: number; aurora?: number }
export interface Put { x: number; y: number; z?: number; s?: number; yaw?: number; tall?: number; gait?: number; tint?: RGB }

/** many of one thing, drawn in one go */
export class Many {
  place: Float32Array; turn: Float32Array; tint: Float32Array; mesh: THREE.Mesh; private a: THREE.InstancedBufferAttribute[];
  constructor(geo: THREE.InstancedBufferGeometry, readonly n: number, mat: THREE.Material) {
    this.place = new Float32Array(n * 4); this.turn = new Float32Array(n * 4); this.tint = new Float32Array(n * 3).fill(1);
    this.a = [new THREE.InstancedBufferAttribute(this.place, 4), new THREE.InstancedBufferAttribute(this.turn, 4), new THREE.InstancedBufferAttribute(this.tint, 3)];
    geo.setAttribute('iPlace', this.a[0]); geo.setAttribute('iTurn', this.a[1]); geo.setAttribute('iTint', this.a[2]); geo.instanceCount = n;
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.frustumCulled = false;
  }
  set(i: number, x: number, y: number, z: number, s = 1, yaw = 0, gait = 0, tall = 1, seed = hash(i, 3)) { this.place.set([x, y, z, s], i * 4); this.turn.set([yaw, seed, gait, tall], i * 4); }
  color(i: number, c: RGB) { this.tint.set(c, i * 3); }
  live() { for (const q of this.a) { q.setUsage(THREE.DynamicDrawUsage); } return this; }
  touch(tint = false) { this.a[0].needsUpdate = this.a[1].needsUpdate = true; if (tint) this.a[2].needsUpdate = true; }
}

type Step = (t: number, dt: number) => void;
/** something alive that can be startled; x and y are where it is now */
export interface Alive { x: number; y: number; z: number; tall: number; startle(from: number): void }

export class World {
  readonly scene = new THREE.Scene(); readonly steps: Step[] = []; readonly alive: Alive[] = []; readonly fires: { at: THREE.Vector4; col: THREE.Vector3; power: number }[] = [];
  private trash: { dispose(): void }[] = []; private seed = 7; private dust: { m: Many; next: number; born: Float32Array; v: Float32Array } | null = null; clock = 0;
  constructor(readonly mat: THREE.Material, readonly air: Air, readonly land: (x: number, y: number) => number, readonly lite: boolean) {}
  rnd = (): number => { this.seed = (this.seed * 16807) % 2147483647; return (this.seed - 1) / 2147483646; };
  between(a: number, b: number) { return a + (b - a) * this.rnd(); }
  many(geo: THREE.InstancedBufferGeometry, n: number): Many { const m = new Many(geo, n, this.mat); this.scene.add(m.mesh); this.trash.push(geo); return m; }

  /** the ground, as far as one can see: near by in small pieces, far off in large ones */
  ground(color: (x: number, y: number, h: number) => RGB) {
    const nx = this.lite ? 90 : 150, ny = this.lite ? 80 : 130, P: number[] = [], C: number[] = [], I: number[] = [];
    for (let j = 0; j <= ny; j++) { const v = j / ny, y = 7 + 13 * v + 480 * v ** 3.1, half = 14 + y * 1.35; for (let i = 0; i <= nx; i++) { const u = (i / nx) * 2 - 1, x = half * (0.55 * u + 0.45 * u ** 3), h = this.land(x, y); P.push(x, y, h); C.push(...color(x, y, h)); if (i < nx && j < ny) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); } } }
    const g = new THREE.InstancedBufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new Float32Array(n * 3); for (let i = 0; i < n; i++) m[i * 3] = 40; g.setAttribute('mat', new THREE.BufferAttribute(m, 3)); g.setAttribute('limb', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    this.many(g, 1).set(0, 0, 0, 0);
    return this;
  }
  /** still or flowing water at one height, wherever the ground lies lower */
  water(z: number, col: string, box: [number, number, number, number] = [-500, 7, 500, 480]) {
    const k = new Kit(), [x0, y0, x1, y1] = box; k.quad([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], col, OWN.water); this.many(model(k).geometry(), 1).set(0, 0, 0, z); return this;
  }
  put(what: Kit | Model, at: readonly Put[]) {
    if (!at.length) return this; const m = this.many((what instanceof Model ? what : model(what)).geometry(), at.length);
    at.forEach((p, i) => { m.set(i, p.x, p.y, p.z ?? this.land(p.x, p.y), p.s ?? 1, p.yaw ?? 0, p.gait ?? 0, p.tall ?? 1, hash(p.x * 3.1, p.y)); if (p.tint) m.color(i, p.tint); }); return this;
  }
  /** like `put`, but if it is `fresh` it is built before the player's eyes: it comes up out of the ground, a little too high, and settles */
  set(what: Kit | Model, at: readonly Put[], fresh: boolean) {
    if (!fresh || !at.length) return this.put(what, at); const m = this.many((what instanceof Model ? what : model(what)).geometry(), at.length).live(), t0 = this.clock; let done = false;
    at.forEach((p, i) => { if (p.tint) m.color(i, p.tint); const c: RGB = [0.72, 0.6, 0.44]; if (i < 2) this.kick(p.x, p.y, this.land(p.x, p.y), c); });
    this.steps.push(t => { if (done) return; let busy = false; at.forEach((p, i) => { const q = clamp((t - t0 - i * 0.14) / 1.15), u = 1 - q, e = q <= 0 ? 0 : 1 - Math.exp(-5.2 * q) * Math.cos(9.5 * q) * (1 - q * q); if (u > 0) busy = true; m.set(i, p.x, p.y, p.z ?? this.land(p.x, p.y), Math.max(0.001, (p.s ?? 1) * (u > 0 ? e : 1)), (p.yaw ?? 0) + u * u * 0.9, p.gait ?? 0, p.tall ?? 1, hash(p.x * 3.1, p.y)); }); m.touch(); done = !busy; });
    return this;
  }
  /** strew things about; `ok` says where */
  scatter(what: Kit | Model, n: number, area: [x0: number, x1: number, y0: number, y1: number], o: { ok?: (x: number, y: number) => boolean; s?: [number, number]; near?: number; tall?: [number, number]; sink?: number } = {}) {
    const at: Put[] = []; if (this.lite) n = Math.ceil(n * 0.55);
    for (let t = 0; at.length < n && t < n * 12; t++) { const y = area[2] + (area[3] - area[2]) * this.rnd() ** (o.near ?? 1), w = Math.min(1, (10 + y * 0.95) / Math.max(Math.abs(area[0]), Math.abs(area[1]))), x = this.between(area[0], area[1]) * (area[0] < 0 && area[1] > 0 ? w : 1), yaw = this.rnd() * 6.283, s = this.between(...(o.s ?? [0.8, 1.25])), tall = this.between(...(o.tall ?? [0.9, 1.15])); if (!o.ok || o.ok(x, y)) at.push({ x, y, z: this.land(x, y) - (o.sink ?? 0) * s, yaw, s, tall }); }
    return this.put(what, at);
  }
  /** a group that wanders across, stops to graze, and runs when it is startled */
  herd(what: Model, n: number, o: { x: number; y: number; spread?: [number, number]; speed?: number; way?: 1 | -1; span?: number; graze?: number; s?: [number, number]; tall?: number; tints?: readonly RGB[]; run?: number; path?: (x: number) => number }) {
    const m = this.many(what.geometry(), n).live(), sp = o.spread ?? [9, 5], span = o.span ?? 60, A = Array.from({ length: n }, (_, i) => ({ x: o.x + this.between(-sp[0], sp[0]), dy: this.between(-sp[1], sp[1]), s: this.between(...(o.s ?? [0.88, 1.12])), v: 0, rest: this.rnd() * 6, busy: 0, fright: 0, way: o.way ?? 1, yaw: 0, seed: hash(i, 9), i }));
    const speed = o.speed ?? 0.9, pos = (a: (typeof A)[number]) => (o.path ? o.path(a.x) : o.y) + a.dy;
    A.forEach((a, i) => { a.yaw = -a.way * 1.5708; if (o.tints) m.color(i, o.tints[i % o.tints.length]); this.alive.push({ get x() { return a.x; }, get y() { return pos(a); }, get z() { return m.place[i * 4 + 2]; }, tall: (o.tall ?? 1.4) * a.s, startle: from => { a.fright = 2.2 + a.seed * 1.4; a.rest = 0; if (o.run !== 0) a.way = a.x >= from ? 1 : -1; } }); });
    this.steps.push((t, dt) => {
      for (const a of A) {
        a.fright = Math.max(0, a.fright - dt); if (a.rest > 0) { a.rest -= dt; if (a.rest <= 0) a.busy = 5 + this.rnd() * 9; } else if (!a.fright && (a.busy -= dt) < 0) a.rest = (o.graze ?? 5) * (0.4 + this.rnd());
        if (!a.fright && o.way && a.way !== o.way && a.rest > 0) a.way = o.way;
        const want = a.fright ? speed * (o.run ?? 5) : a.rest > 0 ? 0 : speed; a.v += (want - a.v) * Math.min(1, dt * 3); a.x += a.way * a.v * dt; if (a.x > o.x + span) a.x = o.x - span; if (a.x < o.x - span) a.x = o.x + span;
        const y = pos(a), slope = (this.land(a.x + 0.5, y) - this.land(a.x - 0.5, y)), yaw = -a.way * (1.5708 - 0.18 * Math.sin(a.seed * 40)); a.yaw += Math.atan2(Math.sin(yaw - a.yaw), Math.cos(yaw - a.yaw)) * Math.min(1, dt * 4);
        const hop = a.fright && a.v > speed * 2 ? Math.abs(Math.sin(t * 9 + a.seed * 6)) * 0.22 * a.s : 0; m.set(a.i, a.x, y, this.land(a.x, y) + hop + Math.min(0, slope) * 0.05, a.s, a.yaw, a.v < 0.05 ? 0 : clamp(a.v / (a.s * 1.4), 0.22, 1.5), 1, a.seed);
      }
      m.touch();
    });
    return this;
  }
  /** things on a line of their own (boats, trains, carts, aircraft): all go the same way and come round again */
  line(what: Kit | Model, n: number, o: { from: number; to: number; y: number; z?: number; speed: number; s?: number; bob?: number; gap?: number; gait?: number; path?: (x: number) => number; jump?: number; faces?: number }) {
    const m = this.many((what instanceof Model ? what : model(what)).geometry(), n).live(), len = o.to - o.from, way = o.speed >= 0 ? 1 : -1, x0 = Array.from({ length: n }, (_, i) => (o.gap ? i * o.gap : (i + this.rnd() * 0.6) * (len / n)) * -way), extra = new Float32Array(n);
    const at = (i: number) => { const u = ((x0[i] + o.speed * this.clock + extra[i] * way) % len + len) % len; return o.from + u; };
    for (let i = 0; i < n; i++) this.alive.push({ get x() { return at(i); }, get y() { return o.path ? o.path(at(i)) : o.y; }, get z() { return m.place[i * 4 + 2]; }, tall: 2.5, startle: () => { push[i] = 1.6; } }); const push = new Float32Array(n);
    this.steps.push((t, dt) => { for (let i = 0; i < n; i++) { if (push[i] > 0) { push[i] -= dt; extra[i] += Math.abs(o.speed) * 2.2 * dt; } const x = at(i), y = o.path ? o.path(x) : o.y, dir = o.path ? Math.atan2(o.path(x + way) - y, way) : way > 0 ? 0 : Math.PI, z = (o.z ?? this.land(x, y)) + (o.bob ? Math.sin(t * 1.1 + i * 2) * o.bob : 0); m.set(i, x, y, z, o.s ?? 1, dir - 1.5708 + (o.faces ?? 0), o.gait ?? Math.abs(o.speed), 1, (i * 0.37) % 1); } m.touch(); });
    return this;
  }
  /** birds going round and round, never quite the same way */
  flock(what: Model, n: number, o: { x: number; y: number; z: number; r: number; speed?: number; s?: number; rise?: number }) {
    const m = this.many(what.geometry(), n).live(), sp = o.speed ?? 5, B = Array.from({ length: n }, (_, i) => ({ a: (i / n) * 1.4 + this.rnd() * 0.25, r: o.r * this.between(0.75, 1.2), z: this.between(-0.18, 0.18) * o.r, s: this.between(0.85, 1.15), k: this.rnd() })); let scare = 0;
    this.alive.push({ get x() { return m.place[0]; }, get y() { return m.place[1]; }, get z() { return m.place[2]; }, tall: 6, startle: () => { scare = 2.5; } });
    this.steps.push((t, dt) => { scare = Math.max(0, scare - dt); B.forEach((b, i) => { b.a += ((sp * (1 + scare * 0.7)) / o.r) * dt; const e = b.a + Math.sin(t * 0.2 + b.k * 6) * 0.2, r = b.r * (1 + scare * 0.16), x = o.x + Math.cos(e) * r * 1.5, y = o.y + Math.sin(e) * r; m.set(i, x, y, o.z + b.z + Math.sin(t * 0.5 + b.k * 9) * o.r * 0.08 + scare * 1.5 * b.k, (o.s ?? 1) * b.s, Math.atan2(Math.cos(e), -Math.sin(e) * 1.5) - 1.5708, 0.4 + b.k * 0.6 + scare * 0.5, 1, b.k); }); m.touch(); });
    return this;
  }
  /** smoke, steam, mist: round clouds that swell and are carried off */
  smoke(x: number, y: number, z: number, o: { n?: number; r?: number; rise?: number; col?: string; life?: number; drift?: number } = {}) {
    const n = Math.ceil((o.n ?? 9) * (this.lite ? 1.3 : 2.1)), m = this.many(model(puffball()).geometry(), n).live(), c = hex(o.col ?? '#cfc8bb'), life = o.life ?? 7; for (let i = 0; i < n; i++) m.color(i, mix(c, [1, 1, 1], this.rnd() * 0.12));
    this.steps.push(t => { for (let i = 0; i < n; i++) { const off = i / n + hash(i, 5) * 0.09, q = ((t / life + off) % 1 + 1) % 1, k = hash(i, Math.floor(t / life + off)), w = (Math.sin(q * 7 + k * 2) * 0.3 + (k - 0.5) * 1.5 * q) * (o.r ?? 0.6) * 2.2, r = (o.r ?? 0.6) * (0.55 + 0.75 * hash(i, 8)) * (0.3 + q * 1.9) * smooth(0, 0.08, q) * (1 - smooth(0.72, 1, q)); m.set(i, x + (o.drift ?? 2.2) * q * q * 1.6 * (this.air.wind ?? 1) + w, y + (k - 0.5) * (o.r ?? 0.6), z + (o.rise ?? 5) * q ** 0.85, Math.max(0.001, r), k * 6, 0, 0.86, k); } m.touch(); });
    return this;
  }
  /** fireflies: small lights that wander over the grass and go on and off */
  sparks(n: number, area: [x0: number, x1: number, y0: number, y1: number], col: string) {
    const m = this.many(model(new Kit().ball(0, 0, 0, 0.05, col, OWN.glow, 1, 0.02, 1)).geometry(), n).live(), B = Array.from({ length: n }, () => ({ x: this.between(area[0], area[1]), y: area[2] + (area[3] - area[2]) * this.rnd() ** 1.6, z: this.between(0.4, 2.1), k: this.rnd() * 60, w: this.between(0.25, 0.6) }));
    this.steps.push(t => { B.forEach((b, i) => { const q = t * b.w + b.k, x = b.x + Math.sin(q) * 1.5 + Math.sin(q * 2.3) * 0.5, y = b.y + Math.cos(q * 0.8) * 1.1, on = Math.max(0, Math.sin(t * (0.7 + b.w) + b.k * 3)); m.set(i, x, y, this.land(x, y) + b.z + Math.sin(q * 1.7) * 0.35, 0.05 + on * 1.1); }); m.touch(); });
    return this;
  }
  /** a fire gives light to what stands about it. At most three are felt by everything else. */
  fire(x: number, y: number, z: number, power = 3, col = '#ff8a3a') { const c = hex(col), f = { at: new THREE.Vector4(x, y, z, 9 * power), col: new THREE.Vector3(...c), power }; this.fires.push(f); return this; }
  /** a little dust, or spray, where the player touched the ground */
  kick(x: number, y: number, z: number, col: RGB) {
    if (!this.dust) { const n = 24, m = this.many(model(puffball()).geometry(), n).live(), born = new Float32Array(n).fill(-99), v = new Float32Array(n * 5); this.dust = { m, next: 0, born, v }; this.steps.push(t => { for (let i = 0; i < n; i++) { const a = t - born[i]; if (a > 1.2 || a < 0) { m.set(i, 0, -50, 0, 0.001); continue; } const q = a / 1.2, b = i * 5; m.set(i, v[b] + v[b + 3] * a, v[b + 1] + v[b + 4] * a * 0.6, v[b + 2] + 1.6 * a - 2.1 * a * a * 0.5 + 0.1, 0.34 * Math.sin(Math.min(1, q * 3) * 1.5708) * (1 - q), i, 0, 0.9); } m.touch(); }); }
    const D = this.dust; for (let i = 0; i < 8; i++) { const j = D.next++ % D.born.length, a = i * 0.785; D.born[j] = this.clock; D.v.set([x, y, z, Math.cos(a) * 1.5, Math.sin(a) * 1.5], j * 5); D.m.color(j, mix(col, [1, 1, 1], 0.25)); } D.m.touch(true);
  }
  step(t: number, dt: number) { this.clock = t; for (const f of this.steps) f(t, dt); }
  dispose() { for (const g of this.trash) g.dispose(); this.scene.clear(); }
}

/* ---------- the camera, the light and the pen ---------- */
export class Drawer {
  readonly cam = new THREE.PerspectiveCamera(36, 1, 1, 900); private sunCam = new THREE.OrthographicCamera(-46, 46, 34, -34, 1, 260);
  readonly form: THREE.ShaderMaterial; private shadeMat: THREE.ShaderMaterial; private page: THREE.ShaderMaterial; private rt: THREE.WebGLRenderTarget; private shade: THREE.WebGLRenderTarget; private quad: THREE.Mesh; private pageScene = new THREE.Scene(); private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private U: Record<string, THREE.IUniform>; private P: Record<string, THREE.IUniform>; private n = 0; eye = new THREE.Vector3(0, 0, 4.4); px = 0; py = 0;
  constructor(readonly gl: THREE.WebGLRenderer, readonly lite: boolean) {
    const v3 = () => ({ value: new THREE.Vector3() });
    const S = lite ? 1024 : 2048; this.shade = new THREE.WebGLRenderTarget(S, S, { depthTexture: new THREE.DepthTexture(S, S, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.rt = new THREE.WebGLRenderTarget(4, 4, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: lite ? 0 : 4 }); this.rt.textures[1].minFilter = this.rt.textures[1].magFilter = THREE.NearestFilter;
    this.U = { uTime: { value: 0 }, uWind: { value: 1 }, uSunM: { value: new THREE.Matrix4() }, uNight: { value: 0 }, uPave: { value: new THREE.Vector4() }, uWet: { value: new THREE.Vector2() }, uFog: { value: 120 }, uSun: v3(), uKey: v3(), uSunCol: v3(), uUp: v3(), uLow: v3(), uHaze: v3(), uEye: { value: this.eye }, uFire: { value: [0, 1, 2].map(() => new THREE.Vector4(0, -99, 0, 1)) }, uFireCol: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, tShade: { value: this.shade.depthTexture } };
    const make = (frag: string, side: THREE.Side) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: frag, uniforms: this.U, side });
    this.form = make(FORM_FRAG, THREE.DoubleSide); this.shadeMat = make(SHADE_FRAG, THREE.DoubleSide); this.shadeMat.uniforms = { uTime: this.U.uTime, uWind: this.U.uWind, uSunM: this.U.uSunM };
    this.P = { tCol: { value: this.rt.textures[0] }, tNor: { value: this.rt.textures[1] }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: this.U.uTime, uNight: this.U.uNight, uPx: { value: 1 }, uInv: { value: new THREE.Matrix4() }, uFwd: { value: new THREE.Matrix4() }, uFront: { value: 36 }, uEye: this.U.uEye, uSun: this.U.uSun, uSkyTop: v3(), uSkyLow: v3(), uSunTint: v3(), uPaper: v3(), uInk: v3(), uAcc: v3(), uCloud: { value: new THREE.Vector4() }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uC: { value: new THREE.Vector4() }, uSunSize: { value: 0.05 }, uDuo: { value: 0 }, uGrade: { value: 0 }, uTone: { value: [v3(), v3(), v3(), v3(), v3()].map(q => q.value) } };
    this.page = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: PAGE_VERT, fragmentShader: PAGE_FRAG, uniforms: this.P, depthTest: false, depthWrite: false }); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.page); this.quad.frustumCulled = false; this.pageScene.add(this.quad); this.cam.up.set(0, 0, 1);
  }
  size(w: number, h: number, ratio: number) { const W = Math.max(2, Math.round(w * ratio)), H = Math.max(2, Math.round(h * ratio)); this.rt.setSize(W, H); this.P.uRes.value.set(W, H); this.P.uPx.value = ratio; this.cam.aspect = w / h; this.cam.fov = w / h < 1 ? 50 : 36; this.n = 0; }
  air(a: Air) {
    const [az, el] = a.at, A = (az * Math.PI) / 180, E = (el * Math.PI) / 180, sun = new THREE.Vector3(Math.sin(A) * Math.cos(E), Math.cos(A) * Math.cos(E), Math.sin(E)), night = a.night ?? 0, set = (u: THREE.IUniform, c: RGB, k = 1) => u.value.set(c[0] * k, c[1] * k, c[2] * k);
    this.U.uSun.value.copy(sun); const s = hex(a.sun), pw = (a.power ?? 1.5); set(this.U.uSunCol, s, pw); set(this.U.uUp, mix(mix(hex(a.top), s, 0.3), [1, 1, 1], 0.35), night > 0.5 ? 0.5 : 0.72); set(this.U.uLow, mix(hex(a.haze), hex('#a98a64'), 0.5), night > 0.5 ? 0.3 : 0.5); set(this.U.uHaze, hex(a.haze)); set(this.P.uSkyTop, hex(a.top)); set(this.P.uSkyLow, hex(a.low)); set(this.P.uSunTint, s);
    this.U.uNight.value = night; this.U.uFog.value = a.fog ?? 150; this.U.uPave.value.set(...(a.pave ?? [0, 0, 0, 0])); this.U.uWind.value = a.wind ?? 1; const [ground, front, water] = a.wet ?? [0, 36, 0]; this.U.uWet.value.set(ground, water); this.P.uFront.value = front; this.P.uCloud.value.set(a.cloud ?? 0.6, 0.006 * (a.wind ?? 1), a.stars ?? night, a.aurora ?? 0); this.P.uSunSize.value = a.disc ?? 0.045;
    // things are lit from the side of the sun, a little from the front, so that every form shows a bright and a dark face; shadows fall the same way
    const [ka, ke] = (a.key ?? [az < 0 ? -112 : 112, Math.max(26, el * 0.6 + 22)]).map(v => (v * Math.PI) / 180), low = new THREE.Vector3(Math.sin(ka) * Math.cos(ke), Math.cos(ka) * Math.cos(ke), Math.sin(ke)); this.U.uKey.value.copy(low); const c = new THREE.Vector3(2, 44, 0); this.sunCam.position.copy(c).addScaledVector(low, 120); this.sunCam.up.set(0, 0, 1); this.sunCam.lookAt(c); this.sunCam.updateMatrixWorld(); this.sunCam.updateProjectionMatrix(); this.U.uSunM.value.multiplyMatrices(this.sunCam.projectionMatrix, this.sunCam.matrixWorldInverse); this.n = 0;
  }
  dress(l: Look, paper: RGB, ink: RGB, acc: RGB) { this.P.uPaper.value.set(...paper); this.P.uInk.value.set(...ink); this.P.uAcc.value.set(...acc); this.P.uA.value.set(l.hue, l.light, l.line, l.hatch); this.P.uB.value.set(l.grain, l.steps, l.pixel, l.wobble); this.P.uDuo.value = l.duo ?? 0; this.P.uGrade.value = l.tone ? l.grade ?? 0.5 : 0; l.tone?.forEach((c, i) => (this.P.uTone.value as THREE.Vector3[])[i].set(...(([1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16) / 255)) as [number, number, number]))); this.P.uC.value.set(l.pen, l.glow, l.veil, l.contrast); }
  aim(ground: number, t: number) { const sway = Math.sin(t * 0.13) * 0.22; this.eye.set(this.px * 1.5 + sway, 0, 4.4 + ground + this.py * -0.5 + Math.sin(t * 0.21) * 0.06); this.cam.position.copy(this.eye); this.cam.lookAt(this.px * -1.4 + sway * 0.4, 60, 4.4 + ground - 4.6 - this.py * 0.6); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); this.P.uFwd.value.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); this.P.uInv.value.copy(this.P.uFwd.value).invert(); }
  draw(w: World, t: number) {
    const g = this.gl; this.U.uTime.value = t; for (let i = 0; i < 3; i++) { const f = w.fires[i]; if (f) { const k = 0.82 + 0.13 * Math.sin(t * 11 + i * 3) + 0.08 * Math.sin(t * 23.7 + i); this.U.uFire.value[i].copy(f.at); this.U.uFireCol.value[i].copy(f.col).multiplyScalar(f.power * k); } else this.U.uFireCol.value[i].set(0, 0, 0); }
    if (this.n++ % (this.lite ? 4 : 2) === 0) { w.scene.overrideMaterial = this.shadeMat; g.setRenderTarget(this.shade); g.setClearColor('#ffffff', 1); g.clear(); g.render(w.scene, this.sunCam); w.scene.overrideMaterial = null; }
    g.setRenderTarget(this.rt); g.setClearColor('#000000', 0); g.clear(); g.render(w.scene, this.cam); g.setRenderTarget(null); g.render(this.pageScene, this.flat);
  }
  /** let the graphics card translate the programs beside the game; drawing at once would hold the page still while it does */
  async warm(w: World) {
    const g = this.gl, one = new THREE.Scene(), geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); one.add(new THREE.Mesh(geo, this.shadeMat));
    const jobs = ([[one, this.sunCam, this.shade], [w.scene, this.cam, this.rt], [this.pageScene, this.flat, null]] as const).map(([scene, cam, to]) => { g.setRenderTarget(to); return g.compileAsync(scene, cam); }); g.setRenderTarget(null);
    await Promise.all(jobs); geo.dispose();
  }
  /** a point of the screen (-1 … 1) as a place on the ground, or null for the sky */
  touch(x: number, y: number, land: (x: number, y: number) => number): THREE.Vector3 | null { const d = new THREE.Vector3(x, y, 0.5).unproject(this.cam).sub(this.eye).normalize(); let t = 6; for (let i = 0; i < 260; i++) { const p = this.eye.clone().addScaledVector(d, t); if (p.z <= land(p.x, p.y)) return p; t += 0.25 + t * 0.012; if (t > 260) return null; } return null; }
  see(p: { x: number; y: number; z: number }): THREE.Vector3 { return new THREE.Vector3(p.x, p.y, p.z).project(this.cam); }
  dispose() { this.rt.dispose(); this.shade.dispose(); this.shade.depthTexture?.dispose(); this.form.dispose(); this.shadeMat.dispose(); this.page.dispose(); this.quad.geometry.dispose(); }
}
