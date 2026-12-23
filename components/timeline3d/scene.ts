import * as THREE from 'three';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { sstep } from '@/components/kardashev/rig';
import { hash3 } from '@/components/kardashev/ground';
import { FLAKE_FRAG, FLAKE_VERT, GROUND_FRAG, GROUND_VERT, PUFF_FRAG, PUFF_VERT, SHADE_FRAG, GLASS_FRAG, SKY_FRAG, THING, THING_FRAG, TUFT_FRAG, TUFT_VERT } from './materials';
import { createFilm } from './film';
import { hillY, roadX, roadY, STEP, yearAtRoad, type Road } from './model';
import { periodAt, type Period } from './periods';
import { SCENERY, type Thing, type Zone } from './scenery';
import { finely, Kit, M } from './shapes';

/* A road through time. The land, the road, the light and everything that stands beside it belong to the year reached: periods.ts says
   what the world looked like, scenery.ts what was built when. The land bends away ahead, so each age rises over the horizon.
   materials.ts says what surfaces look like, film.ts develops the picture. What stands close by is built finely, the rest plainly.
   The cards beside the road are ordinary page elements (TimelineView), placed by `project`. */

export interface Placed { x: number; y: number; scale: number; /** from the card down to the ground, px at scale 1 */ stem: number; alpha: number; near: number }
export interface TimeScene {
  setRoad(r: Road): void;
  travel(s: number, instant?: boolean): void;
  project(s: number, side: number, out: Placed): boolean;
  gate(s: number, out: Placed): boolean;
  readonly at: number;
  start(): void; stop(): void; dispose(): void;
}

/* ---------- the look of the land at a point of the road ---------- */
type Look = { [K in 'snow' | 'field' | 'yard' | 'road' | 'w' | 'town' | 'tall' | 'trees' | 'day' | 'smog' | 'lamps' | 'rail']: number } & { a: number[]; b: number[]; haze: number[]; sky: number[] };
const hues = new Map<string, number[]>(), hue = (x: string) => { let c = hues.get(x); if (!c) { const k = new THREE.Color(x); hues.set(x, c = [k.r, k.g, k.b]); } return c; };
const lookOf = (p: Period): Look => ({ snow: p.snow ?? 0, field: p.field ?? 0, yard: p.yard ?? 0, road: p.road, w: p.w, town: p.town, tall: p.tall ?? 0, trees: p.trees, day: p.day, smog: p.smog ?? 0, lamps: p.lamps ?? 0, rail: p.rail ?? 0, a: hue(p.a), b: hue(p.b), haze: hue(p.haze), sky: hue(p.sky) });
const blend = (out: Look, to: Look, k: number) => { for (const n of Object.keys(out) as (keyof Look)[]) { const x = out[n], y = to[n]; if (typeof x === 'number') (out[n] as number) = x + ((y as number) - x) * k; else x.forEach((q, i) => { x[i] = q + ((y as number[])[i] - q) * k; }); } };
const copy = (l: Look): Look => ({ ...l, a: [...l.a], b: [...l.b], haze: [...l.haze], sky: [...l.sky] });
const RES = 4; // samples per unit of road

export function createTimeScene(box: HTMLElement, on: { frame(): void; lost(): void; idle(): void }): TimeScene | null {
  const stage = createStage(box, (t, dt) => frame(t, dt), { onLost: on.lost, label: 'A road through time. Scroll or drag to travel.', ease: sharp => { if (pinned || document.querySelector('.cg')) return true; /* the opening covers it: what is slow now is not the road */ if (level < 1 || (level < 3 && sharp > 0.7)) return false; level--; return true; }, more: () => { if (pinned || level >= best) return false; level++; return true; } });
  if (!stage) return null;
  /* 3 everything, 2 without focus and sun shafts and with simpler shadows, 1 without shadows, 0 the plain picture. It steps down by itself
     when the machine is slow: first to 2, then somewhat less sharp, only then further */
  const best = window.matchMedia?.('(pointer: coarse)').matches ? 2 : 3; let level = best, pinned = false;
  const { renderer, canvas, size, keep } = stage, still = reducedMotion();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
  let road: Road = { stops: [], ahead: [], gates: [], marks: [], length: 10, end: 0, years: [] }, looks: Look[] = [lookOf(periodAt(-3e6))], dates: number[] = [-3e6];
  const TW = 2048, tex = keep(new THREE.DataTexture(new Uint8Array(TW * 4 * 4), TW, 4)); tex.magFilter = tex.minFilter = THREE.LinearFilter;
  const u = { uZ: { value: 0 }, uAt: { value: new THREE.Vector2() }, tAge: { value: tex }, uLen: { value: 1 }, uTime: { value: 0 }, uSunW: { value: new THREE.Vector3(0.3, 0.3, -1).normalize() }, uHaze: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uDay: { value: 1 }, uSmog: { value: 0 }, uCold: { value: 0 }, uRing: { value: 0 }, uCity: { value: 0 }, uPx: { value: 500 }, uEye: { value: new THREE.Vector3() }, uWild: { value: 0 }, tShade: { value: null as THREE.Texture | null }, uLight: { value: new THREE.Matrix4() }, uShade: { value: 0 }, uTaps: { value: 12 } };
  const film = keep(createFilm(renderer, u));
  // the sun's own view of the land round the traveller: what it cannot see lies in shadow
  const DARK = 2048, WIDE = 66, shadow = keep(new THREE.WebGLRenderTarget(DARK, DARK, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })), sunCam = new THREE.OrthographicCamera(-WIDE, WIDE, WIDE, -WIDE, 1, 640); shadow.depthTexture = keep(new THREE.DepthTexture(DARK, DARK, THREE.UnsignedIntType)); u.tShade.value = shadow.depthTexture; sunCam.layers.set(1);
  const never = <X extends THREE.Object3D>(x: X): X => { x.frustumCulled = false; scene.add(x); return x; };
  const sky = never(new THREE.Mesh(keep(new THREE.SphereGeometry(700, 32, 20)), keep(new THREE.ShaderMaterial({ vertexShader: 'out vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG, uniforms: u, side: THREE.BackSide, depthWrite: false })))); sky.renderOrder = 1; // after the solid things: only what is left of it is worked out
  // the land under the traveller: rows close together near by, wide apart at the horizon
  { const X = 110, Z = 200, p: number[] = [], ix: number[] = []; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { const a = (i / X) * 2 - 1, b = j / Z; p.push(Math.sign(a) * (Math.abs(a) * 26 + Math.abs(a) ** 3 * 190), b * 60 + b ** 3 * 260 - 14, 0); if (i < X && j < Z) { const k = j * (X + 1) + i; ix.push(k, k + 1, k + X + 1, k + 1, k + X + 2, k + X + 1); } } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, uniforms: u, side: THREE.DoubleSide })))); }

  /* one drawing for each kind of thing; built the first time its years come into sight */
  const mat = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: THING_FRAG, uniforms: u, side: THREE.DoubleSide })), dark = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: SHADE_FRAG, uniforms: u, side: THREE.DoubleSide }));
  const glass = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: GLASS_FRAG, defines: { GLASS: 1 }, uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor }));
  interface Lot { g: THREE.InstancedBufferGeometry; shown: THREE.Mesh[]; at: THREE.InstancedBufferAttribute; form: THREE.InstancedBufferAttribute; run: THREE.InstancedBufferAttribute; n: number; max: number }
  interface Kind { t: Thing; /** seen from afar, and from close by */ lots: [Lot, Lot]; wide: number }
  const kinds = new Map<Thing, Kind>(), MANY: Record<Zone, number> = { house: 420, tall: 260, tree: 900, open: 120, verge: 90, drive: 120, sky: 12, mark: 1 };
  const lot = (kit: Kit, max: number): Lot => {
    const a = (n: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; }, g = keep(kit.geometry()), o: Lot = { g, shown: [never(new THREE.Mesh(g, mat))], at: a(3), form: a(4), run: a(4), n: 0, max }; o.shown[0].layers.enable(1);
    if (kit.has(M.clear)) { const c = never(new THREE.Mesh(g, glass)); c.renderOrder = 2; o.shown.push(c); }
    g.setAttribute('at', o.at); g.setAttribute('form', o.form); g.setAttribute('run', o.run); g.instanceCount = 0; for (const m of o.shown) { m.visible = false; m.matrixAutoUpdate = false; } return o;
  };
  const kind = (t: Thing): Kind => {
    let k = kinds.get(t); if (k) return k; const max = t.zone === 'mark' ? 1 : t.max ?? MANY[t.zone];
    const make = () => { const kit = t.build(); if (t.zone === 'mark') { const b = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < kit.p.length; i += 3) if (kit.p[i + 2] < 1) { b[0] = Math.min(b[0], kit.p[i]); b[1] = Math.max(b[1], kit.p[i]); b[2] = Math.min(b[2], kit.p[i + 1]); b[3] = Math.max(b[3], kit.p[i + 1]); } kit.box((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, -4, b[1] - b[0] + 1.2, b[3] - b[2] + 1.2, 4.05, '#756b50', 0, 0.97); } return kit; }; // ground of its own, so that it never hangs over a slope
    const plain = make(); let wide = 0; for (let i = 0; i < plain.p.length; i += 3) wide = Math.max(wide, Math.abs(plain.p[i]), Math.abs(plain.p[i + 1])); k = { t, lots: [lot(plain, max), lot(finely(make), max)], wide }; kinds.set(t, k); return k;
  };
  const PUFFS = 1400, pg = keep(new THREE.BufferGeometry()), pa = new Float32Array(PUFFS * 3), pr = new Float32Array(PUFFS * 4), pw = new Float32Array(PUFFS * 2); let pn = 0;
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); pg.setAttribute('at', new THREE.BufferAttribute(pa, 3)); pg.setAttribute('run', new THREE.BufferAttribute(pr, 4)); pg.setAttribute('what', new THREE.BufferAttribute(pw, 2)); pg.setDrawRange(0, 0);
  const smoke = never(new THREE.Points(pg, keep(new THREE.ShaderMaterial({ vertexShader: PUFF_VERT, fragmentShader: PUFF_FRAG, uniforms: u, transparent: true, depthWrite: false })))); smoke.renderOrder = 3;
  { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = hash3(i, 5, 9); const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const f = never(new THREE.Points(g, keep(new THREE.ShaderMaterial({ vertexShader: FLAKE_VERT, fragmentShader: FLAKE_FRAG, uniforms: u, transparent: true, depthWrite: false })))); f.renderOrder = 4; }
  // grass along the road
  const tufts = (() => { const n = 5200, g = keep(new THREE.InstancedBufferGeometry()), p: number[] = []; for (let i = 0; i < 6; i++) { const a = i * 2.4, x = Math.cos(a) * 0.09 * (i % 3), z = Math.sin(a) * 0.09 * (i % 3), c = Math.cos(a * 1.7) * 0.022, q = Math.sin(a * 1.7) * 0.022, h = 0.32 + 0.16 * ((i * 7) % 5) / 4, l = 0.1 + 0.04 * i; p.push(x - c, 0, z - q, x + c, 0, z + q, x + Math.cos(a) * l, h, z + Math.sin(a) * l); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('id', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i * 0.0137 + 1), 1)); g.instanceCount = n; return never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: TUFT_VERT, fragmentShader: TUFT_FRAG, uniforms: u, side: THREE.DoubleSide })))); })();
  // gates where an age begins
  const gates = lot(finely(() => { const k = new Kit(), stone = '#b9ae97'; for (const x of [-6.4, 6.4]) k.box(x, 0, -1, 1.9, 1.9, 1.7, stone).box(x, 0, 0.7, 1.3, 1.3, 6.9, stone).box(x, 0, 7.6, 1.7, 1.7, 0.45, stone).box(x, 0, 8.05, 1.4, 1.5, 0.5, stone); return k.box(0, 0, 8.55, 15.4, 1.6, 1.1, stone).box(0, 0, 9.65, 16, 1.9, 0.3, stone); }), 40);

  const go = new Glide(0, 0.34), tilt = new Glide(0, 0.5), mx = new Glide(0, 0.5), my = new Glide(0, 0.5), eye = new THREE.Vector3(), v = new THREE.Vector3(), now = copy(looks[0]); const later = [...SCENERY]; let built = 1e9, seen = 0, cz = 0, fling = 0, ring = 0;
  const lookAt = (s: number): Look => looks[clamp(Math.round(s * RES), 0, looks.length - 1)], yearHere = (s: number): number => dates[clamp(Math.round(s * RES), 0, dates.length - 1)];
  let rises: number[] = [1]; const ground = (x: number, z: number) => { const q = clamp((z / STEP) * RES, 0, rises.length - 1), i = Math.floor(q); return hillY(x, z, rises[i] + ((rises[i + 1] ?? rises[i]) - rises[i]) * (q - i)); };
  const inYears = (t: Thing, y: number) => y >= t.from && y < t.to, of = (z: Zone) => SCENERY.filter(t => t.zone === z), HOUSE = of('house'), TALL = of('tall'), TREE = of('tree'), OPEN = of('open'), VERGE = of('verge'), DRIVE = of('drive'), SKY = of('sky');
  const choose = (list: readonly Thing[], h: number): Thing | null => { let sum = 0; for (const t of list) sum += t.weight ?? 1; let x = h * sum; for (const t of list) { x -= t.weight ?? 1; if (x <= 0) return t; } return list[list.length - 1] ?? null; };
  let marks: { t: Thing; x: number; z: number; r: number }[] = [], lanes: { t: Thing; a: number; b: number }[] = [];

  /** put everything beside the stretch of road in sight */
  function build(z0: number) {
    built = z0; for (const k of kinds.values()) for (const l of k.lots) l.n = 0; pn = 0;
    const puff = (t: Thing, x: number, y: number, z: number, size: number, run?: readonly number[]) => {
      if (!t.puff) return; const [kd, px, py, pz] = t.puff, many = kd === 3 || kd < 1 ? 5 : 9;
      for (let i = 0; i < many && pn < PUFFS; i++) { pa.set([x + px * size, y + pz * size, z + py * size], pn * 3); pr.set(run ?? [0, 0, 0, 0], pn * 4); pw.set([kd, (i + hash3(Math.round(x), Math.round(z), i)) / many], pn * 2); pn++; }
    };
    const put = (t: Thing, x: number, y: number, z: number, rot: number, seed: number, tall = 1, run?: readonly number[]) => {
      const k = kind(t).lots[t.zone === 'mark' || (level > 0 && (t.zone === 'drive' ? !!run && z < z0 + 400 : Math.hypot(x - roadX(z0), z - z0) < (t.zone === 'tall' ? 120 : 70))) ? 1 : 0]; if (k.n >= k.max) return; const size = (t.size ?? 1) * (1 + (t.vary ?? 0) * (hash3(Math.round(seed * 9999), 3, 5) - 0.5));
      k.at.setXYZ(k.n, x, y, z); k.form.setXYZW(k.n, rot, size, tall, seed); if (run) k.run.setXYZW(k.n, run[0], run[1], run[2], run[3]); else k.run.setXYZW(k.n, 0, 0, 0, 0); k.n++; puff(t, x, y, z, size, run);
    };
    const stand = (t: Thing, x: number, z: number, rot: number, seed: number, tall = 1) => put(t, x, ground(x, z) - 0.15, z, t.face ? 0 : rot, seed, tall);
    const near = marks.filter(m => m.z > z0 - 90 && m.z < z0 + 420); for (const m of near) put(m.t, m.x, ground(m.x, m.z) - 0.3, m.z, m.t.face || m.t.at! > 0 ? 0 : Math.PI, 0.5);
    const taken = (x: number, z: number, r: number) => near.some(m => Math.abs(x - m.x) < m.r + r && Math.abs(z - m.z) < m.r + r);
    const C = 6.5, j0 = Math.floor((z0 - 20) / C);
    for (let j = j0; j < j0 + 52; j++) {
      const z = (j + 0.5) * C, l = lookAt(z / STEP), y = yearHere(z / STEP), mid = roadX(z), here = (list: readonly Thing[]) => list.filter(t => inYears(t, y)), homes = here(HOUSE), high = here(TALL), woods = here(TREE), odd = here(OPEN);
      for (let q = 0; q < 35; q++) { // from the road outwards, so that what is near is never the part left out
        const i = q % 2 ? (q + 1) / 2 : -q / 2; if (Math.abs(i) < 2 || (i === -2 && l.rail > 0.3) || (i === 2 && y >= 2055)) continue;
        const h = hash3(i, j, 3), r = hash3(i, j, 7), t = hash3(i, j, 11), g = hash3(i, j, 17), x = mid + i * C + (r - 0.5) * 2.6 + Math.sign(i) * Math.max(0, l.w - 3), zz = z + (t - 0.5) * 2.6, d = Math.abs(i) * C, far = d > 62;
        if (taken(x, zz, 4)) continue;
        let sum = 0, thing: Thing | null = null; for (const o of odd) { if (d < (o.at ?? 15)) continue; sum += (o.share ?? 0.02) * (l.town > 0.7 && d < 30 ? 0.3 : 1); if (h < sum) { thing = o; break; } }
        if (thing) { stand(thing, x, zz, r * 6.28, t); continue; }
        const town = l.town * (1.35 - d / (30 + l.town * 95)), quarter = Math.floor(r * 4) * 1.5708;
        if (town > 0.02 && g < Math.min(0.94, town * 0.95) && homes.length) {
          const up = high.length && d > 17 && hash3(i, j, 23) < l.tall * (0.35 + d / 55) ? choose(high, t) : null;
          if (up) stand(up, x, zz, up.puff ? 0 : quarter, t, up.grow ? 0.5 + up.grow * (0.25 + r * r * 1.15) : 1);
          else { const k = choose(homes, hash3(i, j, 29)); if (k) stand(k, x, zz, l.town > 0.45 ? (i > 0 ? 0 : Math.PI) + (r < 0.3 ? 1.5708 : 0) : r * 6.28, t); }
        } else if (hash3(i, j, 31) < (far ? l.trees * 1.5 : l.trees * (1 - l.yard * 0.45) + 0.008)) { const k = choose(woods, hash3(i, j, 37)); if (k) stand(k, x, zz, r * 6.28, t); }
      }
    }
    for (const t of VERGE) {
      const e = t.every ?? 20, rail = (t.at ?? 1) > 4;
      for (let n = Math.ceil((z0 - 16) / e); n * e < z0 + 300; n++) { const z = n * e; if (!inYears(t, yearHere(z / STEP))) continue; const w = lookAt(z / STEP).w + (t.at ?? 1), g = Math.atan((roadX(z + 1) - roadX(z - 1)) / 2); for (const side of t.both ? [1, -1] : [rail ? 1 : -1]) { const x = roadX(z) + side * w; put(t, x, rail ? roadY(z) - 0.2 : ground(x, z) - 0.1, z, (side > 0 ? 0 : Math.PI) - g, hash3(n, side, 5)); } }
    }
    for (const { t, a, b } of lanes) {
      if (b < z0 - 60 || a > z0 + 420) continue; const e = Math.max(t.every ?? 40, (b - a) / Math.max(1, (t.max ?? 60) / (t.both ? 2 : 1))), many = Math.max(1, Math.floor((b - a) / e)), w = lookAt((a + b) / 2 / STEP).w, at = t.at ?? 0, off = at < -4 ? at - w : w + at, sp = t.speed ?? 0;
      for (const side of t.both ? [1, -1] : [1]) for (let n = 0; n < many; n++) {
        const seed = hash3(n, side, 41), z = a + (n + 0.2 + seed * 0.6) * e;
        if (sp) put(t, 0, t.height ?? 0, z, t.both && side > 0 ? Math.PI : 0, seed, 1, [t.both && side > 0 ? sp : -Math.abs(sp), t.both ? side * off : off, a, b]); // they drive on the right
        else if (z > z0 - 20 && z < z0 + 300) put(t, roadX(z) + (n % 2 ? off : -off), roadY(z), z, n % 2 ? 0.1 : 3.2, seed);
      }
    }
    for (const t of SKY) { const e = t.every ?? 200; for (let n = Math.ceil((z0 - 30) / e - 1); n * e < z0 + 420; n++) { const seed = hash3(n, 7, Math.round(e)), z = (n + seed * 0.7) * e; if (z < 0 || !inYears(t, yearHere(z / STEP))) continue; const side = seed > 0.5 ? 1 : -1; put(t, roadX(z) + side * (16 + 42 * hash3(n, 9, 2)), roadY(z) + (t.height ?? 30) * (0.8 + 0.5 * hash3(n, 3, 8)), z, 0.5 * side, seed); } }
    for (const k of kinds.values()) for (const l of k.lots) { for (const m of l.shown) m.visible = l.n > 0; if (!l.n) continue; l.g.instanceCount = l.n; for (const x of [l.at, l.form, l.run]) { x.clearUpdateRanges(); x.addUpdateRange(0, l.n * x.itemSize); x.needsUpdate = true; } }
    for (const x of ['at', 'run', 'what']) pg.getAttribute(x).needsUpdate = true; pg.setDrawRange(0, pn);
  }
  function frame(t: number, dt: number) {
    if (fling && !held) { go.to = clamp(go.to + fling * dt, 0, road.length); fling *= Math.exp(-dt * 2.6); if (Math.abs(fling) < 0.01) fling = 0; }
    go.step(dt); cz = go.x * STEP; u.uZ.value = cz; u.uTime.value = still ? 0 : t; u.uAt.value.set(roadX(cz), cz);
    // the light changes with the year, a little ahead of the traveller, and never all at once
    const e = dt >= 1 ? 1 : 1 - Math.exp(-dt * 1.7); blend(now, lookAt(go.x + 1.5), e); ring += ((yearHere(go.x + 2) >= 2220 ? 1 : 0) - ring) * e; const day = now.day, dim = 0.16 + 0.84 * sstep(0, 0.5, day), top = 0.35 + 0.5 * day;
    u.uDay.value = day; u.uSmog.value = now.smog; u.uCold.value = now.snow; u.uRing.value = ring; u.uCity.value = now.lamps * now.town; u.uWild.value = clamp(now.trees * 3, 0, 1) * (1 - 0.7 * now.yard) * (1 - now.smog); u.uTaps.value = level > 2 ? 14 : 7;
    u.uSunW.value.set(0.44, 0.02 + 0.66 * day * day, -0.8).normalize(); u.uHaze.value.setRGB(now.haze[0] * dim, now.haze[1] * dim, now.haze[2] * dim); u.uTop.value.setRGB(now.sky[0] * top, now.sky[1] * top, now.sky[2] * top);
    if (Math.abs(cz - built) > 12) build(cz);
    const turn = (roadX(cz + 14) - roadX(cz)) / 14; tilt.to = still ? 0 : clamp(-turn * 0.22 - go.v * 0.002, -0.12, 0.12); tilt.step(dt); mx.step(dt); my.step(dt);
    eye.set(roadX(cz) + mx.x * 1.3, roadY(cz) + 3.6 - my.x * 0.7, -cz); camera.position.copy(eye); u.uEye.value.copy(eye); v.set(roadX(cz + 24), roadY(cz + 24) + 3.1, -(cz + 24)); camera.up.set(0, 1, 0); camera.lookAt(v); camera.rotateZ(tilt.x);
    camera.fov = (size.w < size.h ? 74 : 56) + (still ? 0 : clamp(Math.abs(go.v) * 0.8, 0, 16)); camera.aspect = size.w / size.h; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(eye); u.uPx.value = (size.h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    if (seen > 8 && later.length) kind(later.pop()!); // one thing in each frame, so that none is built in a hurry when its years come
    if (++seen > 4 && seen % 12 && document.querySelector('.cg:not([data-phase=leave])')) return; // behind the opening a picture now and then is enough
    // the sun is asked first; the frame it looks at moves in whole points, so that shadows do not crawl
    const sunlit = level > 1 ? sstep(0.12, 0.34, day) : 0; u.uShade.value = sunlit * (1 - 0.45 * now.smog) * 0.96;
    if (sunlit > 0) {
      const mid = v.set(roadX(cz + 42), roadY(cz + 42), -(cz + 42)), s = u.uSunW.value; sunCam.position.copy(mid).addScaledVector(s, 330); sunCam.up.set(0, 1, 0); sunCam.lookAt(mid); sunCam.updateMatrixWorld(); const grain = (2 * WIDE) / DARK, o = sunCam.position, a = sunCam.matrixWorld.elements, x = o.x * a[0] + o.y * a[1] + o.z * a[2], y = o.x * a[4] + o.y * a[5] + o.z * a[6], dx = Math.round(x / grain) * grain - x, dy = Math.round(y / grain) * grain - y;
      o.set(o.x + a[0] * dx + a[4] * dy, o.y + a[1] * dx + a[5] * dy, o.z + a[2] * dx + a[6] * dy); sunCam.updateMatrixWorld(); u.uLight.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
      u.tShade.value = null; scene.overrideMaterial = dark; renderer.setRenderTarget(shadow); renderer.render(scene, sunCam); scene.overrideMaterial = null; u.tShade.value = shadow.depthTexture;
    }
    tufts.visible = level > 0; film.render(scene, camera, level); if (canvas.dataset.quality !== String(level)) canvas.dataset.quality = String(level); on.frame();
  }
  // `grow`: a sign further away shrinks more slowly than the land, so it can be read in good time
  const project = (x: number, y: number, z: number, out: Placed, grow = false): boolean => { const d = z - cz; if (d < 2.4 || d > 175) return false; const g = ground(x, z), b = Math.max(d, 0) ** 2 * 0.00052, px = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); v.set(x, g + y - b, -z).applyMatrix4(camera.matrixWorldInverse); const depth = -v.z; if (depth < 1.5) return false; out.x = size.w / 2 + (v.x * px) / depth; out.y = size.h / 2 - (v.y * px) / depth; const big = grow ? Math.max(1, depth / 9) ** 0.42 : 1; out.scale = (px / depth / 62) * big; out.stem = (y * 62) / big; out.near = depth; out.alpha = sstep(2.4, 6, d) * (1 - sstep(95, 170, d)); return true; };

  /* the hand */
  let held = false, ly = 0, lx = 0, lt = 0;
  const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); fling = 0; go.time = 0.34; const dd = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY; go.to = clamp(go.to + clamp(dd * (e.deltaMode === 1 ? 33 : 1), -240, 240) * 0.02, 0, road.length); on.idle(); };
  const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button,[role=slider]')) return; held = true; fling = 0; const p = local(e); lx = p.x; ly = p.y; lt = performance.now(); canvas.setPointerCapture?.(e.pointerId); on.idle(); };
  const move = (e: PointerEvent) => { const p = local(e); mx.to = (p.x / size.w) * 2 - 1; my.to = (p.y / size.h) * 2 - 1; if (!held) return; const d = ((p.y - ly) + (lx - p.x) * 0.6) * 0.018; go.to = clamp(go.to + d, 0, road.length); const n = performance.now(); fling = fling * 0.6 + (d / Math.max(0.008, (n - lt) / 1000)) * 0.4; lx = p.x; ly = p.y; lt = n; };
  const up = () => { if (held && performance.now() - lt > 90) fling = 0; fling = clamp(fling, -30, 30); held = false; };
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 8, PageDown: -8 }[e.key]; if (d) go.to = clamp(go.to + d, 0, road.length); else if (e.key === 'Home') go.to = 0; else if (e.key === 'End') go.to = road.end; else return; fling = 0; e.preventDefault(); e.stopPropagation(); on.idle(); };
  box.addEventListener('wheel', wheel, { passive: false }); box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);

  let ready = false, over = false, warming: Promise<void> | null = null; for (const m of [glass, dark]) never(new THREE.Mesh(tufts.geometry, m)).visible = false; // so that `warm` finds them
  const api: TimeScene = {
    setRoad(r) {
      road = r; u.uLen.value = r.length * STEP; const n = Math.ceil(r.length * RES) + 1, raw: Look[] = []; dates = []; for (let i = 0; i < n; i++) { const y = yearAtRoad(r, i / RES); dates.push(y); raw.push(lookOf(periodAt(y))); }
      // open country between the towns, and before each famous building, so that it can be seen: 0 = open, 1 = town
      const country = (x: number): number => { let k = sstep(-0.5, -0.05, Math.sin(x * 0.29 + 0.6) + 0.35 * Math.sin(x * 0.113)); for (const m of r.marks) k = Math.min(k, Math.max(sstep(9, 13, m.s - x), sstep(1.5, 4, x - m.s))); return k; };
      // one land runs into the next over a few steps; only the kind of road changes at once
      looks = raw.map((l, i) => { const o = copy(l); let k = 1; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) if (j !== i) blend(o, raw[j], 1 / ++k); o.road = l.road; const k2 = country(i / RES); o.town *= 0.16 + 0.84 * k2; o.yard *= 0.3 + 0.7 * k2; o.field = Math.min(1, o.field * (1.5 - 0.5 * k2)); return o; });
      marks = r.marks.map(({ thing: t, s: at }) => { const z = at * STEP, w = Math.min(60, kind(t).wide * (t.size ?? 1)); const side = Math.sign(t.at!), bend = [-1, -0.5, 0, 0.5, 1].map(q => side * roadX(z + q * w)); return { t, z, x: side * (Math.max(...bend) + Math.max(Math.abs(t.at!), w * 0.8 + 8)), r: w }; }); // clear of the road where it bends
      rises = dates.map((_, i) => { const z = (i / RES) * STEP; let k = 1; for (const m of marks) k = Math.min(k, 0.05 + 0.95 * sstep(m.r + 6, m.r + 70, Math.abs(z - m.z))); return k; });
      const d = tex.image.data as Uint8Array, B = (x: number) => Math.round(clamp(x, 0, 1) * 255);
      for (let i = 0; i < TW; i++) {
        const x = ((i + 0.5) / TW) * r.length * RES, l = looks[Math.min(n - 1, Math.floor(x))], m = looks[Math.min(n - 1, Math.floor(x) + 1)], f = x % 1, q = (a: number, b: number) => a + (b - a) * f, c = (a: number[], b: number[], k: number) => B(Math.sqrt(q(a[k], b[k])));
        d.set([c(l.a, m.a, 0), c(l.a, m.a, 1), c(l.a, m.a, 2), B(q(l.snow, m.snow))], i * 4); d.set([c(l.b, m.b, 0), c(l.b, m.b, 1), c(l.b, m.b, 2), B(q(l.field, m.field))], (TW + i) * 4);
        d.set([B(q(l.yard, m.yard)), B(l.road / 8), B(q(l.w, m.w) / 6), B(q(l.lamps, m.lamps))], (TW * 2 + i) * 4); d.set([B(q(l.rail, m.rail)), B(rises[Math.min(n - 1, Math.floor(x))]), 0, 255], (TW * 3 + i) * 4);
      }
      tex.needsUpdate = true;
      lanes = DRIVE.flatMap(t => { let a = -1, b = -1; dates.forEach((y, i) => { if (inYears(t, y)) { if (a < 0) a = i; b = i; } }); return a >= 0 && b - a > 8 ? [{ t, a: (a / RES) * STEP, b: (b / RES) * STEP }] : []; });
      r.gates.slice(0, 40).forEach((g, i) => { const z = g.s * STEP; gates.at.setXYZ(i, roadX(z), roadY(z), z); gates.form.setXYZW(i, 0, 1, 1, 0.4); }); gates.at.needsUpdate = gates.form.needsUpdate = true; gates.g.instanceCount = Math.min(40, r.gates.length); for (const m of gates.shown) m.visible = r.gates.length > 0; built = 1e9; go.to = clamp(go.to, 0, r.length);
    },
    travel(s, instant) { fling = 0; const far = Math.abs(s - go.x); go.time = clamp(0.3 + far * 0.008, 0.3, 1.1); go.to = clamp(s, 0, road.length); if (instant || still) go.set(go.to); },
    project: (s, side, out) => { const z = s * STEP; return project(roadX(z) + side * (lookAt(s).w + 3.6), 4.4, z, out, true); },
    gate: (s, out) => { const z = s * STEP; const ok = project(roadX(z), 10.6, z, out); return ok; },
    get at() { return go.x; },
    // the programs are made ready first, beside the page where the browser can do that, so that nothing freezes on the first look
    start() { if (ready) stage.start(); else warming ??= film.warm(scene, camera).then(() => { ready = true; if (over) stage.dispose(); else stage.start(); }); }, stop: stage.stop,
    dispose() { over = true; box.removeEventListener('wheel', wheel); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); if (warming && !ready) canvas.remove(); /* programs under way cannot be thrown away; it ends when they are done */ else stage.dispose(); },
  };
  if (process.env.NODE_ENV !== 'production') (window as unknown as { __time?: unknown }).__time = Object.assign(api, { toYear: (y: number) => api.travel(Math.max(0, dates.findIndex(x => x >= y) / RES - 2), true), info: () => renderer.info.render, /** hold one quality, for looking at it */ level: (n: number) => { level = n; pinned = true; }, quality: () => level });
  return api;
}
