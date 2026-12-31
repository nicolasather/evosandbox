import * as THREE from 'three';
import { clamp, createStage, Glide, reducedMotion, smallCard } from '@/components/space/stage';
import { getQuality, lowDetail } from '@/lib/perf';
import { sstep } from '@/components/kardashev/rig';
import { hash3 } from '@/components/kardashev/ground';
import { FLAKE_FRAG, FLAKE_VERT, PUFF_FRAG, PUFF_VERT, SHADE_FRAG, GLASS_FRAG, LEAF_FRAG, SKY_FRAG, SKY_PARTS, THING, THING_FRAG, TUFT_FRAG, TUFT_VERT } from './materials';
import { GROUND_FRAG, GROUND_VERT, LINES, LITTER_VERT } from './ground';
import { createSkins } from './skins';
import { createFilm } from './film';
import { hillY, nextRest, restsOf, roadX, roadY, setClimb, slopes, STEP, Turns, verge, yearAtRoad, type River, type Road, type Stop } from './model';
import { HAND, shotAt, sway, type Shot } from './camera';
import { bringClose, bringFolk, type Wear } from '@/components/people/folk';
import { SUITED, somebody, WARDROBE, wornIn } from './folk';
import { covered, plinth, showOf } from './shows';
import { RIVER_FRAG, RIVER_VERT } from './water';
import { periodAt, PLACES, standsOn, type Period, type Place } from './periods';
import { SCENERY, type Thing, type Zone } from './scenery';
import { grainTexture, leafTexture } from './grain';
import { finely, Kit } from './shapes';

/* A road through time. The land, the road, the light and everything that stands beside it belong to the year reached: periods.ts says
   what the world looked like, scenery.ts what was built when. The land bends away ahead, so each age rises over the horizon.
   materials.ts says what surfaces look like, film.ts develops the picture. What stands close by is built finely, the rest plainly.
   A river runs along on the right (water.ts). A traveller walks ahead, dressed as the year dresses (folk.ts); on foot (`stroll`) the camera
   goes from one shot to the next by itself (camera.ts). Each find stands on a plinth as a solid thing (shows.ts).
   The names beside the road are ordinary page elements (TimelineView), placed by `project`. */

export interface Placed { x: number; y: number; scale: number; /** from the card down to the ground, px at scale 1 */ stem: number; alpha: number; near: number }
export interface TimeScene {
  setRoad(r: Road): void;
  travel(s: number, instant?: boolean): void;
  project(s: number, side: number, out: Placed): boolean;
  gate(s: number, out: Placed): boolean;
  /** what the foretelling signs stand at: height above the ground */
  sign(s: number, side: number, out: Placed): boolean;
  /** on foot, by itself, as in a film; tells whether it goes */
  stroll(on: boolean): void;
  readonly at: number;
  start(): void; stop(): void; dispose(): void;
}

/* ---------- the look of the land at a point of the road ---------- */
type Look = { [K in 'snow' | 'field' | 'yard' | 'road' | 'w' | 'town' | 'tall' | 'trees' | 'day' | 'smog' | 'lamps' | 'rail' | 'water' | 'glow' | 'air' | 'deck' | 'dust']: number } & { a: number[]; b: number[]; haze: number[]; sky: number[] };
const hues = new Map<string, number[]>(), hue = (x: string) => { let c = hues.get(x); if (!c) { const k = new THREE.Color(x); hues.set(x, c = [k.r, k.g, k.b]); } return c; };
const lookOf = (p: Period): Look => ({ snow: p.snow ?? 0, field: p.field ?? 0, yard: p.yard ?? 0, road: p.road, w: p.w, town: p.town, tall: p.tall ?? 0, trees: p.trees, day: p.day, smog: p.smog ?? 0, lamps: p.lamps ?? 0, rail: p.rail ?? 0, water: p.water ?? 1, glow: p.glow ?? 0, ...(({ air, deck, dust }) => ({ air, deck, dust }))(PLACES[p.place ?? 'earth']), a: hue(p.a), b: hue(p.b), haze: hue(p.haze), sky: hue(p.sky) });
const blend = (out: Look, to: Look, k: number) => { for (const n of Object.keys(out) as (keyof Look)[]) { const x = out[n], y = to[n]; if (typeof x === 'number') (out[n] as number) = x + ((y as number) - x) * k; else x.forEach((q, i) => { x[i] = q + ((y as number[])[i] - q) * k; }); } };
const copy = (l: Look): Look => ({ ...l, a: [...l.a], b: [...l.b], haze: [...l.haze], sky: [...l.sky] });
const RES = 4; // samples per unit of road

export function createTimeScene(box: HTMLElement, on: { frame(): void; lost(): void; idle?(): void; /** the walk began or ended */ walk?(on: boolean): void }): TimeScene | null {
  const stage = createStage(box, (t, dt) => frame(t, dt), { onLost: on.lost, name: 'road', gentle: true, label: 'A road through time. Scroll or drag to travel.', ease: sharp => { if (pinned || document.querySelector('.cg')) return true; /* the opening covers it: what is slow now is not the road */ if (level < 1 || (level < 3 && sharp > 0.56)) return false; level--; note(); return true; }, more: () => { if (pinned || level >= best) return false; level++; note(); return true; } });
  if (!stage) return null;
  /* 3 everything, 2 without focus and sun shafts and with simpler shadows, 1 without shadows, 0 the plain picture. It steps down by itself
     when the machine is slow: first to 2, then somewhat less sharp, only then further */
  const best = lowDetail() ? 1 : getQuality() === 'medium' ? 2 : 3; let level = smallCard(stage.renderer.getContext() as WebGL2RenderingContext) ? 0 : best, pinned = false;
  // what this machine managed last time it was here
  const note = () => { try { sessionStorage.setItem('evo.road.level', String(level)); } catch { /* storage blocked */ } };
  try { const had = sessionStorage.getItem('evo.road.level'); if (had !== null) level = clamp(Number(had) || 0, 0, best); } catch { /* storage blocked */ }
  const { renderer, canvas, size, keep } = stage, still = reducedMotion();
  renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the programs do both themselves (SHOW in materials.ts)
  /* A graphics part inside the processor (measured on an Intel UHD 730, 31/12/2026: 33 ms for a picture at the lowest quality, nearly all of it for corners,
     not for points): it gets coarser land, less grass, plain surfaces also close by, and noise with fewer layers. */
  const small = smallCard(renderer.getContext() as WebGL2RenderingContext), LITE = small ? { LITE: '' } : {};
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
  let road: Road = { stops: [], ahead: [], gates: [], marks: [], length: 10, end: 0, years: [], signs: [] }, looks: Look[] = [lookOf(periodAt(-3e6))], dates: number[] = [-3e6], wheres: Place[] = ['earth'];
  const TW = 4096, bedTex = keep(new THREE.DataTexture(new Uint16Array(TW * 4), TW, 1, THREE.RGBAFormat, THREE.HalfFloatType)); bedTex.magFilter = bedTex.minFilter = THREE.LinearFilter; const tex = keep(new THREE.DataTexture(new Uint8Array(TW * 4 * 4), TW, 4)); tex.magFilter = tex.minFilter = THREE.LinearFilter;
  const skins = keep(createSkins(renderer, lowDetail(), smallCard(renderer.getContext() as WebGL2RenderingContext) ? 4 : 8));
  const time = { value: 0 }, u = { uZ: { value: 0 }, tBed: { value: bedTex }, uClock: time, uAloft: { value: new THREE.Vector4() }, tSeen: { value: null as THREE.Texture | null }, uLook: { value: new THREE.Vector2(1, 1) }, uView: { value: new THREE.Matrix4() }, uProj: { value: new THREE.Matrix4() }, uSee: { value: 0 }, tPast: { value: null as THREE.Texture | null }, uPast: { value: new THREE.Matrix4() }, uPastOn: { value: 0 }, uWet: { value: 1 }, uCur: { value: new THREE.Vector4() }, uGlare: { value: new THREE.Vector3(0, 0.2, -1).normalize() }, uNear: { value: 5 }, uAir: { value: 1 }, uNearby: { value: new THREE.Vector4() }, uBelow: { value: new THREE.Vector4() }, uInside: { value: new THREE.Vector4() }, uOut: { value: new THREE.Vector4() }, uWarm: { value: 0 }, uAt: { value: new THREE.Vector2() }, tAge: { value: tex }, uLen: { value: 1 }, uTime: time, uSunW: { value: new THREE.Vector3(0.3, 0.3, -1).normalize() }, uHaze: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uDay: { value: 1 }, uSmog: { value: 0 }, uCold: { value: 0 }, uRing: { value: 0 }, uCity: { value: 0 }, uPx: { value: 500 }, uEye: { value: new THREE.Vector3() }, uWild: { value: 0 }, tShade: { value: null as THREE.Texture | null }, uLight: { value: new THREE.Matrix4() }, uShade: { value: 0 }, uTaps: { value: 12 }, uShow: { value: 0 }, tGrain: { value: keep(grainTexture()) }, tLeaf: { value: keep(leafTexture(renderer)).texture }, tSkin: skins.tSkin, tForm: skins.tForm };
  const film = keep(createFilm(renderer, u));
  // the sun's own view of the land round the traveller: what it cannot see lies in shadow
  const DARK = 2048, WIDE = 66, shadow = keep(new THREE.WebGLRenderTarget(DARK, DARK, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter })), sunCam = new THREE.OrthographicCamera(-WIDE, WIDE, WIDE, -WIDE, 1, 640); shadow.depthTexture = keep(new THREE.DepthTexture(DARK, DARK, THREE.UnsignedIntType)); /* the card itself says lit or not, and softens between four points */ shadow.depthTexture.compareFunction = THREE.LessEqualCompare; shadow.depthTexture.magFilter = shadow.depthTexture.minFilter = THREE.LinearFilter; renderer.initRenderTarget(shadow); u.tShade.value = shadow.depthTexture; /* there from the start: nothing can be drawn with it missing */ let shone = false; sunCam.layers.set(1);
  const never = <X extends THREE.Object3D>(x: X): X => { x.frustumCulled = false; scene.add(x); return x; };
  // one program for each set of things in the sky (materials.ts: SKY_PARTS). A new one is made ready beside the page, and shown once it is
  const skies = new Map<string, { m: THREE.ShaderMaterial; made: boolean }>(), skyOf = (key: string) => { let s = skies.get(key); if (!s) { s = { m: keep(new THREE.ShaderMaterial({ vertexShader: 'out vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG, defines: { ...LITE, ...Object.fromEntries(key.split(' ').filter(Boolean).map(k => [k, ''])) }, uniforms: u, side: THREE.BackSide, depthWrite: false })), made: false }; skies.set(key, s); } return s; };
  const sky = never(new THREE.Mesh(keep(new THREE.SphereGeometry(700, 32, 20)), skyOf('').m)); sky.renderOrder = 1; // after the solid things: only what is left of it is worked out
  let skyMaking = false; const skyKey = (ids: Iterable<string>) => [...new Set([...ids].map(id => SKY_PARTS[id]).filter(Boolean))].sort().join(' ');
  const makeSky = (key: string) => { const s = skyOf(key); if (s.made || skyMaking) return s.made; skyMaking = true; const m = new THREE.Mesh(sky.geometry, s.m); renderer.compileAsync(m, camera, scene).catch(() => undefined).then(() => { s.made = true; skyMaking = false; }); return false; };
  // water beside the road: drawn in the second half of the picture (layer 2), when what it mirrors is finished
  { const strip = (X: number, Z: number) => { const p: number[] = [], ix: number[] = []; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { p.push((i / X) * 2 - 1, j / Z, 0); if (i < X && j < Z) { const k = j * (X + 1) + i; ix.push(k, k + 1, k + X + 1, k + 1, k + X + 2, k + X + 1); } } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
    const river = never(new THREE.Mesh(strip(14, 150), keep(new THREE.ShaderMaterial({ vertexShader: RIVER_VERT, fragmentShader: RIVER_FRAG, defines: LITE, uniforms: u, side: THREE.DoubleSide, transparent: true })))); river.renderOrder = 1.4; river.layers.set(2); }
  // the land under the traveller: rows close together near by, wide apart at the horizon
  let nets: THREE.BufferAttribute[] = [], netOf = 1;
  const land = (() => {
    const across = [...LINES.slice(1).map(([a, b]) => [-a, -b]).reverse(), ...LINES], rows: number[] = []; for (let z = -6, d = 0.2; z < 330; z += d) { rows.push(z); if (z > 5) d *= 1.028; } const p: number[] = [], ix: number[] = [], X = across.length;
    rows.forEach((z, j) => across.forEach(([a, b], i) => { p.push(a, z, b); if (i < X - 1 && j < rows.length - 1) { const k = j * X + i; ix.push(k, k + 1, k + X + 1, k, k + X + 1, k + X); } }));
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix);
    // for a slow machine every other line of the net is enough
    const half = (n: number) => Array.from({ length: Math.ceil(n / 2) }, (_, i) => Math.min(n - 1, i * 2)).concat(n % 2 ? [] : [n - 1]), A = half(X), B = half(rows.length), cx: number[] = []; for (let j = 0; j < B.length - 1; j++) for (let i = 0; i < A.length - 1; i++) { const a = B[j] * X + A[i], b = B[j] * X + A[i + 1], c = B[j + 1] * X + A[i + 1], d = B[j + 1] * X + A[i]; cx.push(a, b, c, a, c, d); }
    nets = [new THREE.BufferAttribute(new Uint32Array(cx), 1), g.index!]; return never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, defines: LITE, uniforms: u, side: THREE.DoubleSide }))));
  })(); land.renderOrder = 0.5; // after what stands on it: ground nobody sees is not worked out
  // stones and fallen leaves that lie about
  const litter = (() => { const n = 2600, q = new THREE.IcosahedronGeometry(1, 0), g = keep(new THREE.InstancedBufferGeometry()), p = q.getAttribute('position'), a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.78 + 0.4 * hash3(Math.round(x * 90), Math.round(y * 90), Math.round(z * 90)); a.set([x * k, y * k, z * k], i * 3); } g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.computeVertexNormals(); g.setAttribute('id', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i * 0.0173 + 1), 1)); g.instanceCount = n; q.dispose(); return never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: LITTER_VERT, fragmentShader: TUFT_FRAG, uniforms: u })))); })();

  /* one drawing for each kind of thing; built the first time its years come into sight */
  const mat = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: THING_FRAG, uniforms: u, side: THREE.DoubleSide })), /* what stands further off does without what cannot be seen from there */ matFar = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: THING_FRAG, defines: { FAR: 1 }, uniforms: u, side: THREE.DoubleSide })), dark = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: SHADE_FRAG, uniforms: u, side: THREE.DoubleSide }));
  const leafy = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: LEAF_FRAG, uniforms: u, side: THREE.DoubleSide })), glass = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: GLASS_FRAG, defines: { GLASS: 1 }, uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor }));
  interface Lot { g: THREE.InstancedBufferGeometry; shown: THREE.Mesh[]; at: THREE.InstancedBufferAttribute; form: THREE.InstancedBufferAttribute; run: THREE.InstancedBufferAttribute; n: number; max: number }
  interface Kind { t: Thing; /** seen from afar, and from close by */ lots: [Lot, Lot]; wide: number; /** seen no further than this: beyond, it is smaller than a point or two */ far: number }
  const kinds = new Map<Thing, Kind>(), MANY: Record<Zone, number> = { house: 420, tall: 260, tree: 900, open: 120, verge: 90, drive: 120, sky: 12, mark: 1, bank: 260, boat: 14 };
  /** the glass and the leaves of a thing: the same corners, only the triangles that are glass, or leaves */
  const pane = (o: Lot) => { for (const [what, look] of [['clear', glass], ['spray', leafy]] as const) { const ix = o.g.userData[what] as number[] | undefined; if (!ix) continue; const g = new THREE.InstancedBufferGeometry(); for (const [k, a] of Object.entries(o.g.attributes)) g.setAttribute(k, a); g.setAttribute('at', o.at); g.setAttribute('form', o.form); g.setAttribute('run', o.run); g.setIndex(ix); Object.defineProperty(g, 'instanceCount', { get: () => o.g.instanceCount }); const c = never(new THREE.Mesh(g, look)); if (look === glass) { c.renderOrder = 2; c.layers.set(2); } else { c.layers.enable(1); c.renderOrder = 0.3; } o.shown.push(c); } };
  const lot = (kit: Kit, max: number, look = mat): Lot => {
    const a = (n: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; }, g = keep(kit.geometry()), o: Lot = { g, shown: [never(new THREE.Mesh(g, look))], at: a(3), form: a(4), run: a(4), n: 0, max }; o.shown[0].layers.enable(1);
    pane(o);
    g.setAttribute('at', o.at); g.setAttribute('form', o.form); g.setAttribute('run', o.run); g.instanceCount = 0; for (const m of o.shown) { if (m.geometry !== g) keep(m.geometry); m.visible = false; m.matrixAutoUpdate = false; } return o;
  };
  const kind = (t: Thing): Kind => {
    let k = kinds.get(t); if (k) return k; const max = t.zone === 'mark' ? 1 : t.max ?? MANY[t.zone];
    const make = () => { const kit = t.build(); if (t.zone === 'mark') { const b = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < kit.p.length; i += 3) if (kit.p[i + 2] < 1) { b[0] = Math.min(b[0], kit.p[i]); b[1] = Math.max(b[1], kit.p[i]); b[2] = Math.min(b[2], kit.p[i + 1]); b[3] = Math.max(b[3], kit.p[i + 1]); } kit.box((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, -4, b[1] - b[0] + 1.2, b[3] - b[2] + 1.2, 4.05, t.from > 2400 ? '#c9cdce' : '#756b50', 0, 0.97); } return kit; }; // ground of its own, so that it never hangs over a slope
    const plain = make(); let wide = 0, high = 0; for (let i = 2; i < plain.p.length; i += 3) high = Math.max(high, plain.p[i]); for (let i = 0; i < plain.p.length; i += 3) wide = Math.max(wide, Math.abs(plain.p[i]), Math.abs(plain.p[i + 1])); k = { t, lots: [lot(plain, max, matFar), lot(finely(make), max)], wide, far: t.zone === 'mark' || t.zone === 'sky' || t.zone === 'boat' ? 1e9 : 52 + 24 * Math.max(high, wide * 0.7) * (t.size ?? 1) }; k.lots[1].shown[0].renderOrder = -0.5; if (t.zone === 'tall') k.lots[0].shown[0].renderOrder = 0.2; /* what is near first: it hides much */ kinds.set(t, k); return k;
  };
  const PUFFS = 1400, pg = keep(new THREE.BufferGeometry()), pa = new Float32Array(PUFFS * 3), pr = new Float32Array(PUFFS * 4), pw = new Float32Array(PUFFS * 2); let pn = 0;
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); pg.setAttribute('at', new THREE.BufferAttribute(pa, 3)); pg.setAttribute('run', new THREE.BufferAttribute(pr, 4)); pg.setAttribute('what', new THREE.BufferAttribute(pw, 2)); pg.setDrawRange(0, 0);
  const smoke = never(new THREE.Points(pg, keep(new THREE.ShaderMaterial({ vertexShader: PUFF_VERT, fragmentShader: PUFF_FRAG, uniforms: u, transparent: true, depthWrite: false })))); smoke.renderOrder = 3; smoke.layers.set(2);
  { const n = 900, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = hash3(i, 5, 9); const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const f = never(new THREE.Points(g, keep(new THREE.ShaderMaterial({ vertexShader: FLAKE_VERT, fragmentShader: FLAKE_FRAG, uniforms: u, transparent: true, depthWrite: false })))); f.renderOrder = 4; f.layers.set(2); }
  // grass along the road
  const tufts = (() => { const n = 22000, g = keep(new THREE.InstancedBufferGeometry()), p: number[] = []; for (let i = 0; i < 6; i++) { const a = i * 2.4, x = Math.cos(a) * 0.09 * (i % 3), z = Math.sin(a) * 0.09 * (i % 3), c = Math.cos(a * 1.7) * 0.022, q = Math.sin(a * 1.7) * 0.022, h = 0.32 + 0.16 * ((i * 7) % 5) / 4, l = 0.1 + 0.04 * i; p.push(x - c, 0, z - q, x + c, 0, z + q, x + Math.cos(a) * l, h, z + Math.sin(a) * l); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('id', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => i * 0.0137 + 1), 1)); g.instanceCount = n; return never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: TUFT_VERT, fragmentShader: TUFT_FRAG, uniforms: u, side: THREE.DoubleSide })))); })();
  // gates where an age begins
  const gates = lot(finely(() => { const k = new Kit(), stone = '#b9ae97'; for (const x of [-6.4, 6.4]) k.box(x, 0, -1, 1.9, 1.9, 1.7, stone).box(x, 0, 0.7, 1.3, 1.3, 6.9, stone).box(x, 0, 7.6, 1.7, 1.7, 0.45, stone).box(x, 0, 8.05, 1.4, 1.5, 0.5, stone); return k.box(0, 0, 8.55, 15.4, 1.6, 1.1, stone).box(0, 0, 9.65, 16, 1.9, 0.3, stone); }), 40);

  /* the traveller: one suit of clothes for each age, made when it is first worn */
  const suits = new Map<number, Lot>(), closer = new Set<number>(); let worn = -1, phase = 0, about = 0, amp = 0;
  const suit = (i: number): Lot => { let k = suits.get(i); if (!k) { const o = WARDROBE[i]?.look ?? SUITED; k = lot(finely(() => somebody({ ...o, close: true })), 1); k.g.instanceCount = 1; suits.set(i, k);
    // first the light body, then the one for a close look, once its file is here
    if (!closer.has(i)) { closer.add(i); void bringClose(`${o.wears}${o.long ? 'F' : 'M'}` as Wear).then(ok => { const old = suits.get(i); if (!ok || over || !old) return; for (const m of old.shown) { scene.remove(m); m.geometry.dispose(); } suits.delete(i); if (worn === i) worn = -1; }); } } return k; };
  /* the finds, as things on plinths: made one at a time as they come into sight, thrown away when they are far behind */
  interface Show { p: Stop; lot: Lot | null; x: number; z: number; y: number; turn: number }
  const shows = new Map<string, Show>(), feet = (['stone', 'marble', 'white'] as const).map(a => lot(finely(() => plinth(a)), 24)), cloths = [0, 1, 2].map(i => lot(covered(i * 1.7 + 1), 12)); let gazing: Show | null = null;
  const drop = (o: Show) => { if (o.lot) for (const m of o.lot.shown) { scene.remove(m); m.geometry.dispose(); } o.lot = null; };
  /** like `lot`, but not kept to the end */
  const once = (kit: Kit): Lot => { const g = kit.geometry(), a = (n: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(n), n); x.setUsage(THREE.DynamicDrawUsage); return x; }, o: Lot = { g, shown: [never(new THREE.Mesh(g, mat))], at: a(3), form: a(4), run: a(4), n: 1, max: 1 }; o.shown[0].layers.enable(1); pane(o); g.setAttribute('at', o.at); g.setAttribute('form', o.form); g.setAttribute('run', o.run); g.instanceCount = 1; for (const m of o.shown) m.matrixAutoUpdate = false; return o; };
  let making = 0;
  function exhibit(dt: number) {
    const line = [...road.stops, ...road.ahead], near = line.filter(p => p.s > go.x - 1.2 && p.s < go.x + 13.5), want = new Set(near.map(p => p.id)); gazing = null;
    for (const [id, o] of shows) if (!want.has(id) && (o.p.s < go.x - 4 || o.p.s > go.x + 17)) { drop(o); shows.delete(id); }
    const n = [0, 0, 0], c = [0, 0, 0]; let made = false; making -= dt;
    for (const p of near.sort((a, b) => a.s - b.s)) {
      let o = shows.get(p.id); if (o && o.p.found !== p.found) { drop(o); shows.delete(p.id); o = undefined; }
      if (!o) { const z = p.s * STEP, x = roadX(z) + p.side * (lookAt(p.s).w + 3.6); shows.set(p.id, o = { p, lot: null, x, z, y: ground(x, z), turn: hash3(Math.round(z), 1, 2) * 6 }); if (p.found && (made || making > 0)) { shows.delete(p.id); } else if (p.found) { made = true; making = 0.05; const k = finely(() => showOf(p.node, p.year)); if (k) o.lot = once(k); } }
      if (o.p !== p) o.p = p; const age = p.year < -800 ? 0 : p.year < 2031 ? 1 : 2, f = feet[age]; if (n[age] < f.max) { f.at.setXYZ(n[age], o.x, o.y, o.z); f.form.setXYZW(n[age]++, 0, 1, 1, 0.5); }
      if (!p.found) { const i = Math.floor(hash3(Math.round(o.z), 4, 4) * 2.99), t = cloths[clamp(i, 0, 2)], q = clamp(i, 0, 2); if (c[q] < t.max) { t.at.setXYZ(c[q], o.x, o.y, o.z); t.form.setXYZW(c[q]++, o.turn, 1, 1, hash3(Math.round(o.z), 9, 4)); } continue; }
      if (!o.lot) continue; const d = o.z - cz, facing = Math.atan2(o.x - camera.position.x, o.z + camera.position.z) * -1; o.turn += still ? 0 : dt * 0.35; o.lot.at.setXYZ(0, o.x, o.y + 1.06 + 0.95 + (still ? 0 : Math.sin(time.value * 0.9 + o.turn) * 0.03), o.z); o.lot.form.setXYZW(0, facing + (still ? 0.3 : Math.sin(o.turn) * 0.75), 1, 1, 0.37); o.lot.at.needsUpdate = o.lot.form.needsUpdate = true; if (d > 1 && d < 40 && (!gazing || o.z < gazing.z)) gazing = o;
    }
    [[feet, n], [cloths, c]].forEach(([L, k]) => (L as Lot[]).forEach((l, i) => { const m = (k as number[])[i]; l.g.instanceCount = m; for (const q of l.shown) q.visible = m > 0; if (m) l.at.needsUpdate = l.form.needsUpdate = true; }));
  }
  /** where one stops to read (model.ts), and whether the hand has just let go */
  let rests: number[] = [0], settle = false;
  const go = new Glide(0, 0.34), tilt = new Glide(0, 0.5), mx = new Glide(0, 0.5), my = new Glide(0, 0.5), eye = new THREE.Vector3(), v = new THREE.Vector3(), now = copy(looks[0]); const later = [...SCENERY]; let built = 1e9, seen = 0, cz = 0, fling = 0, ring = 0;
  const lookAt = (s: number): Look => looks[clamp(Math.round(s * RES), 0, looks.length - 1)], placeHere = (s: number): Place => wheres[clamp(Math.round(s * RES), 0, wheres.length - 1)] ?? 'earth', yearHere = (s: number): number => dates[clamp(Math.round(s * RES), 0, dates.length - 1)];
  let climbOf: (z: number) => number = () => 0;
  let rises: number[] = [1], rivers: River[] = [{ off: 60, half: 0 }]; const riverAt = (z: number): River => { const q = clamp((z / STEP) * RES, 0, rivers.length - 1), i = Math.floor(q), a = rivers[i], b = rivers[i + 1] ?? a, f = q - i; return { off: a.off + (b.off - a.off) * f, half: a.half + (b.half - a.half) * f }; };
  const ground = (x: number, z: number) => { const q = clamp((z / STEP) * RES, 0, rises.length - 1), i = Math.floor(q); return hillY(x, z, rises[i] + ((rises[i + 1] ?? rises[i]) - rises[i]) * (q - i), riverAt(z)) + verge(Math.abs(x - roadX(z)), lookAt(z / STEP)); };
  /** how far from the edge of the water; below 0 = in it */ const dry = (x: number, z: number): number => { const r = riverAt(z); return Math.abs(x - roadX(z) - r.off) - r.half; };
  const belongs = (t: Thing, w: Place) => standsOn(t.on, w), inYears = (t: Thing, y: number, w: Place = 'earth') => y >= t.from && y < t.to && belongs(t, w), of = (z: Zone) => SCENERY.filter(t => t.zone === z), HOUSE = of('house'), TALL = of('tall'), TREE = of('tree'), OPEN = of('open'), VERGE = of('verge'), DRIVE = [...of('drive'), ...of('boat')], BANK = of('bank'), SKY = of('sky');
  const choose = (list: readonly Thing[], h: number): Thing | null => { let sum = 0; for (const t of list) sum += t.weight ?? 1; let x = h * sum; for (const t of list) { x -= t.weight ?? 1; if (x <= 0) return t; } return list[list.length - 1] ?? null; };
  // what each place has in its sky
  const IN_SKY: Partial<Record<Place, string>> = { orbit: 'below', moon: 'aloft', exo: 'giant', sun: 'close', clouds: 'clouds', climb: 'clouds', deep: 'stars', tube: 'tube', ring: 'band', mind: 'shells', birch: 'lamps', hole: 'hole', far: 'far', sea: 'sea', ember: 'ember' };
  const skyLook = (w: Place) => {
    const at = [...seenNow].filter(([id, k]) => k > 0.01 && SKY_PARTS[id]).map(x => x[0]), here = IN_SKY[w]; if (here && !at.includes(here)) at.push(here);
    const key = skyKey(at); if (makeSky(key)) { const m = skyOf(key).m; if (sky.material !== m) sky.material = m; }
    // the next place along the road, both beside this one and by itself
    for (const s of [4, 9, -4]) { const next = IN_SKY[placeHere(go.x + 1.6 + s)]; if (next && next !== here) { makeSky(skyKey([...at, next])); makeSky(skyKey([next])); } else if (!next && here) makeSky(''); }
  };
  const aloft = new Map<number, number>(), seenNow = new Map<string, number>(); let marks: { t: Thing; x: number; z: number; r: number }[] = [], lanes: { t: Thing; a: number; b: number }[] = [];

  /** put everything beside the stretch of road in sight */
  let afoot = 0, hereNow = 0, asked = 0;
  function build(z0: number) {
    built = z0; afoot = 0; asked = time.value; for (const k of kinds.values()) for (const l of k.lots) l.n = 0; pn = 0;
    const puff = (t: Thing, x: number, y: number, z: number, size: number, run?: readonly number[]) => {
      if (!t.puff) return; const [kd, px, py, pz] = t.puff, many = kd === 3 || kd < 1 ? 5 : 9;
      for (let i = 0; i < many && pn < PUFFS; i++) { pa.set([x + px * size, y + pz * size, z + py * size], pn * 3); pr.set(run ?? [0, 0, 0, 0], pn * 4); pw.set([kd, (i + hash3(Math.round(x), Math.round(z), i)) / many], pn * 2); pn++; }
    };
    const put = (t: Thing, x: number, y: number, z: number, rot: number, seed: number, tall = 1, run?: readonly number[]) => {
      const q = kind(t); if ((run ? hereNow : z) - z0 > q.far * (level < 1 && t.zone !== 'mark' ? 0.72 : 1)) return; const k = q.lots[t.zone === 'mark' || (run ? hereNow < z0 + (level > 0 ? 74 : 22) + Math.abs(run[0]) * 2.6 : Math.hypot(x - roadX(z0), z - z0) < (level < 1 ? 20 : t.zone === 'tall' ? 80 : 70)) ? 1 : 0]; if (k.n >= k.max) return; const size = (t.size ?? 1) * (1 + (t.vary ?? 0) * (hash3(Math.round(seed * 9999), 3, 5) - 0.5));
      k.at.setXYZ(k.n, x, y, z); k.form.setXYZW(k.n, rot, size, tall, seed); if (run) k.run.setXYZW(k.n, run[0], run[1], run[2], run[3]); else k.run.setXYZW(k.n, 0, 0, 0, 0); k.n++; puff(t, x, y, z, size, run);
    };
    /* where the road is a deck, things hang beside it at any height */
    const stand = (t: Thing, x: number, z: number, rot: number, seed: number, tall = 1) => put(t, x, lookAt(z / STEP).deck > 0.5 && t.zone !== 'verge' ? roadY(z) + (placeHere(z / STEP) === 'sea' ? -1.2 : (hash3(Math.round(x), Math.round(z), 19) - 0.62) * Math.min(34, Math.abs(x - roadX(z)) * 0.62)) : ground(x, z) - 0.15, z, t.face ? 0 : rot, seed, tall);
    const near = marks.filter(m => m.z > z0 - 90 && m.z < z0 + 420); for (const m of near) put(m.t, m.x, (lookAt(m.z / STEP).deck > 0.5 ? roadY(m.z) : ground(m.x, m.z)) - 0.3, m.z, m.t.face || m.t.at! > 0 ? 0 : Math.PI, 0.5);
    const taken = (x: number, z: number, r: number) => near.some(m => Math.abs(x - m.x) < m.r + r && Math.abs(z - m.z) < m.r + r);
    const see = Math.max(1.05, (size.w / size.h) * 0.62);
    const C = 6.5, j0 = Math.floor((z0 - 20) / C);
    for (let j = j0; j < j0 + 52; j++) {
      const z = (j + 0.5) * C, l = lookAt(z / STEP), y = yearHere(z / STEP), at = placeHere(z / STEP), hung = l.deck > 0.5, mid = roadX(z), here = (list: readonly Thing[]) => list.filter(t => inYears(t, y, at)), homes = here(HOUSE), high = here(TALL), woods = here(TREE), odd = here(OPEN);
      for (let q = 0; q < 35; q++) { // from the road outwards, so that what is near is never the part left out
        const i = q % 2 ? (q + 1) / 2 : -q / 2; if (Math.abs(i) < (hung ? 3 : 2) || (i === -2 && l.rail > 0.3) || (i === 2 && y >= 2055 && y < 3655)) continue;
        const h = hash3(i, j, 3), r = hash3(i, j, 7), t = hash3(i, j, 11), g = hash3(i, j, 17), x = mid + i * C + (r - 0.5) * 2.6 + Math.sign(i) * Math.max(0, l.w - 3), zz = z + (t - 0.5) * 2.6, d = Math.abs(i) * C, far = d > 62;
        if (d > 26 + (z - z0 + 26) * see) continue; // beside the picture, and too far away to throw a shadow into it
        if (hung && hash3(i, j, 43) < (i > 0 ? 0.74 : 0.38)) continue; /* a deck is open to all sides: one sees what lies below */
        if (taken(x, zz, 4)) continue; const wet = i > 0 ? dry(x, zz) : 99; if (wet < 3.2) continue;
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
    // along the water: reeds and willows, and what people keep there
    for (let n = Math.floor((z0 - 16) / 2.1); n * 2.1 < z0 + 210; n++) for (const side of [-1, 1]) {
      const h = hash3(n, side, 61), z = (n + h) * 2.1; if (z < 0) continue; const r = riverAt(z), l = lookAt(z / STEP), y = yearHere(z / STEP); if (r.half < 0.5) continue; let v = hash3(n, side, 67) * (1 + l.yard * 1.6 + l.snow * 1.2);
      for (const t of BANK) { if (!inYears(t, y, placeHere(z / STEP))) continue; v -= t.share ?? 0.1; if (v > 0) continue; const e = t.at ?? 0.6, x = roadX(z) + r.off + side * (r.half + e + hash3(n, side, 71) * (t.every ?? 1)); if (Math.abs(x - roadX(z)) > l.w + 5.5 && !taken(x, z, 2)) stand(t, x, z, t.face ? 0 : hash3(n, side, 73) * 6.28, hash3(n, side, 79)); break; }
    }
    const plinths = [...road.stops, ...road.ahead, ...road.signs].filter(p => p.s * STEP > z0 - 20 && p.s * STEP < z0 + 310);
    for (const t of VERGE) {
      const e = t.every ?? 20, rail = (t.at ?? 1) > 4;
      for (let n = Math.ceil((z0 - 16) / e); n * e < z0 + 300; n++) { const z = n * e; if (!inYears(t, yearHere(z / STEP), placeHere(z / STEP))) continue; const crowded = !rail && (t.at ?? 1) > 0.9 ? plinths.filter(p => Math.abs(p.s * STEP - z) < 2.6) : []; const w = lookAt(z / STEP).w + (t.at ?? 1), g = Math.atan((roadX(z + 1) - roadX(z - 1)) / 2); for (const side of t.both ? [1, -1] : [rail ? 1 : -1]) { if (crowded.some(p => p.side === side)) continue; const x = roadX(z) + (t.mid ? 0 : side * w); put(t, x, t.mid ? roadY(z) : ground(x, z) - (rail ? 0.05 : 0.1), z, (side > 0 ? 0 : Math.PI) - g, hash3(n, side, 5)); } }
    }
    for (const { t, a, b } of lanes) {
      if (b < z0 - 60 || a > z0 + 420) continue; const e = Math.max(t.every ?? 40, (b - a) / Math.max(1, (t.max ?? 60) / (t.both ? 2 : 1))), many = Math.max(1, Math.floor((b - a) / e)), w = t.zone === 'boat' ? 0 : lookAt((a + b) / 2 / STEP).w, at = t.zone === 'boat' ? 1000 : t.at ?? 0, off = at < -4 ? at - w : w + at, sp = t.speed ?? 0;
      for (const side of t.both ? [1, -1] : [1]) for (let n = 0; n < many; n++) {
        const seed = hash3(n, side, 41), z = a + (n + 0.2 + seed * 0.6) * e;
        if (sp) { const run = t.both && side > 0 ? sp : -Math.abs(sp), wide = Math.max(b - a, 1), at_ = a + ((((z - a + run * u.uTime.value) % wide) + wide) % wide), slack = 26 + Math.abs(sp) * 3; if (at_ < z0 - slack || at_ > z0 + 330 + slack) continue; /* it is somewhere else on its way */ afoot = Math.max(afoot, 1); hereNow = at_; }
        if (sp) put(t, 0, t.height ?? 0, z, t.both && side > 0 ? Math.PI : 0, seed, 1, [t.both && side > 0 ? sp : -Math.abs(sp), t.zone === 'boat' ? 1000 + side * 0.36 : t.both ? side * off : off, a, b]); // they drive on the right
        else if (z > z0 - 20 && z < z0 + 300) put(t, roadX(z) + (n % 2 ? off : -off), roadY(z), z, n % 2 ? 0.1 : 3.2, seed);
      }
    }
    for (const t of SKY) { const e = t.every ?? 200; for (let n = Math.ceil((z0 - 30) / e - 1); n * e < z0 + 420; n++) { const seed = hash3(n, 7, Math.round(e)), z = (n + seed * 0.7) * e; if (z < 0 || !inYears(t, yearHere(z / STEP), placeHere(z / STEP))) continue; const side = seed > 0.5 ? 1 : -1; put(t, roadX(z) + side * (16 + 42 * hash3(n, 9, 2)), roadY(z) + (t.height ?? 30) * (0.8 + 0.5 * hash3(n, 3, 8)), z, 0.5 * side, seed); } }
    for (const k of kinds.values()) for (const l of k.lots) { l.shown[0].material = l === k.lots[1] && level > 0 ? mat : matFar; for (const m of l.shown) m.visible = l.n > 0; if (!l.n) continue; l.g.instanceCount = l.n; for (const x of [l.at, l.form, l.run]) { x.clearUpdateRanges(); x.addUpdateRange(0, l.n * x.itemSize); x.needsUpdate = true; } }
    for (const x of ['at', 'run', 'what']) pg.getAttribute(x).needsUpdate = true; pg.setDrawRange(0, pn);
  }
  /* the walk */
  const WALK = 1.55, seenFrom = { eye: [...HAND.eye], look: [...HAND.look], lens: 0 } as Shot; let walking = false, walked = 0, near = { p: null as Stop | null, k: 0 }, hug = 0;
  const setWalk = (v: boolean) => { if (walking === v) return; walking = v; fling = 0; if (v) { walked = 0; go.to = go.x; go.time = 0.34; } on.walk?.(v); };
  const AHEAD = 8; // the traveller, before the place the year is read at
  function traveller(dt: number) {
    const z = cz + AHEAD, l = lookAt(z / STEP), v = go.v * STEP, k = sstep(5.2, 6.2, l.road), lat = Math.min(0.85, l.w * 0.42) * (1 - k) + (l.w + 0.55) * k, x = roadX(z) + lat, i = PLACES[placeHere(z / STEP)].suit ? WARDROBE.length : wornIn(yearHere(z / STEP));
    if (i !== worn) { if (worn >= 0) for (const m of suits.get(worn)?.shown ?? []) m.visible = false; worn = i; const o = suit(i); for (const m of o.shown) m.visible = true; }
    const o = suit(worn), fast = Math.abs(v), want = still ? 0 : sstep(0.08, 1.1, fast) + 0.62 * sstep(3, 8, fast); amp += (want - amp) * (1 - Math.exp(-dt * 7)); about += ((v < -0.25 ? Math.PI : v > 0.05 ? 0 : about > 1.57 ? Math.PI : 0) - about) * (1 - Math.exp(-dt * 6));
    phase = (phase + Math.min(fast * 4.194 / (1 + 0.55 * sstep(2, 7, fast)), 19) * dt) % (Math.PI * 200); const g = Math.atan((roadX(z + 1) - roadX(z - 1)) / 2);
    o.at.setXYZ(0, x, 0.01 + ground(x, z), z); o.form.setXYZW(0, Math.PI - g + about, 1.04, 1, 0.13); o.run.setXYZW(0, 0, phase, amp, 0); o.at.needsUpdate = o.form.needsUpdate = o.run.needsUpdate = true; return { x, y: ground(x, z), z };
  }
  function film_(dt: number, me: { x: number; y: number; z: number }) {
    let to: Shot = HAND, soft = 3.2;
    if (walking) {
      walked += dt; const f = [...road.stops, ...road.ahead].filter(p => { const d = p.s * STEP - me.z; return d > -1 && d < 16; })[0] ?? null; if (f !== near.p) near = { p: f, k: 0 }; near.k = Math.min(1, near.k + dt * 0.5);
      const o = f && shows.get(f.id); to = shotAt({ t: walked, find: o ? { r: o.x - roadX(o.z) - (me.x - roadX(me.z)), u: 1.75, f: o.z - me.z } : null }); soft = 1.5;
    }
    const e = dt >= 1 ? 1 : 1 - Math.exp(-dt * soft); for (const w of ['eye', 'look'] as const) for (let i = 0; i < 3; i++) seenFrom[w][i] += (to[w][i] - seenFrom[w][i]) * e; seenFrom.lens += (to.lens - seenFrom.lens) * e; hug += ((walking ? 1 : 0) - hug) * e;
    // measured from the traveller while walking, from the middle of the road by hand
    const q = still ? [0, 0, 0] : sway(time.value, walking ? 1.3 : 0.7), base = (z: number) => roadX(z) + (me.x - roadX(me.z)) * hug, E = seenFrom.eye, L = seenFrom.look, ez = me.z + E[2], lz = me.z + L[2], ex = base(ez) + E[0] + mx.x * 1.3 * (1 - hug * 0.6) + q[0], ly = roadY(lz) + (me.y - roadY(me.z)) * hug * 0.5 + L[1];
    u.uNear.value = Math.min(5, Math.max(1.2, Math.hypot(ex - me.x, E[1] - 1.2, E[2]) * 0.8)); eye.set(ex, Math.max(roadY(ez) + E[1] - my.x * 0.7 + q[1], ground(ex, ez) + 0.55), -ez); v.set(base(lz) + L[0], ly, -lz);
  }
  let looks_ = 0, dusk = false, shoneAt = 1e9, turns_ = 0;
  function frame(t: number, dt: number) {
    if (walking && !held) { const f = near.p ? sstep(9, 3, Math.abs(near.p.s * STEP - cz - AHEAD - 4)) * 0.45 : 0; go.time = 0.5; go.to = Math.min(road.length, Math.max(go.to, go.x) + (dt * WALK * (1 - f)) / STEP); if (go.to >= road.length) setWalk(false); }
    if (fling && !held) { go.to = clamp(go.to + fling * dt, 0, road.length); fling *= Math.exp(-dt * 2.6); if (Math.abs(fling) < 0.25) fling = 0; }
    if (settle && !fling && !held) { settle = false; const to = rests.reduce((a, b) => (Math.abs(b - go.to) < Math.abs(a - go.to) ? b : a), rests[0]); if (Math.abs(to - go.to) < 1.6) { go.time = 0.5; go.to = to; } }
    go.step(dt); cz = go.x * STEP; u.uZ.value = cz; u.uTime.value = still ? 0 : t; u.uAt.value.set(roadX(cz), cz);
    // the light changes with the year, a little ahead of the traveller, and never all at once
    const e = dt >= 1 ? 1 : 1 - Math.exp(-dt * 1.7); blend(now, lookAt(go.x + 1.5), e); ring += ((yearHere(go.x + 2) >= 2220 ? 1 : 0) - ring) * e; const up = (y: number) => { const a = aloft.get(y) ?? 0, b = a + ((yearHere(go.x + 2) >= y ? 1 : 0) - a) * e; aloft.set(y, b); return b; }; const day = now.day, low = sstep(0.62, 0.3, day), /* by day the sun stands beside the road, so that everything has a light and a dark side; low in the evening it stands ahead */ dim = 0.16 + 0.84 * sstep(0, 0.5, day), top = 0.35 + 0.5 * day;
    u.uDay.value = day; u.uSmog.value = now.smog; u.uCold.value = now.snow; u.uCity.value = now.lamps * now.town; u.uWild.value = clamp(now.trees * 3, 0, 1) * (1 - 0.7 * now.yard) * (1 - now.smog); u.uShow.value = level < 1 ? 1 : 0; u.uTaps.value = level > 2 ? 12 : level > 1 ? 8 : 4;
    u.uSunW.value.set(0.86 - 0.4 * low, 0.05 + 0.47 * day ** 1.3, -0.2 - 0.6 * low).normalize(); u.uHaze.value.setRGB(now.haze[0] * dim, now.haze[1] * dim, now.haze[2] * dim); u.uTop.value.setRGB(now.sky[0] * top, now.sky[1] * top, now.sky[2] * top);
    if (Math.abs(cz - built) > 12 || (afoot && Math.abs(time.value - asked) > 2.5)) build(cz); // who walks and drives comes into sight and leaves it
    const w = placeHere(go.x + 1.6), near_ = (id: string, on: boolean) => { const a = seenNow.get(id) ?? 0, b = a + ((on ? 1 : 0) - a) * e; seenNow.set(id, b); return b; }, home = near_('home', w === 'earth' || w === 'clouds' || w === 'sea' || w === 'climb' || w === 'orbit' || w === 'moon');
    u.uAir.value = now.air; u.uAloft.value.set(up(3379) * (near_('ours', w === 'sun' || w === 'mars' || yearHere(go.x + 1.6) < 5118) * 0.25 * (1 - home) + home), up(2412), up(3265) * home, up(2095)); u.uRing.value = ring * near_('ring', w === 'earth');
    u.uNearby.value.set(near_('below', w === 'orbit'), near_('aloft', w === 'moon'), near_('giant', w === 'exo'), near_('close', w === 'sun')); u.uBelow.value.set(near_('clouds', w === 'clouds' || w === 'climb'), 0, near_('stars', w === 'deep'), near_('nomoon', w !== 'earth' && w !== 'sea'));
    u.uInside.value.set(near_('tube', w === 'tube'), near_('band', w === 'ring'), near_('shells', w === 'mind'), near_('lamps', w === 'birch')); u.uOut.value.set(near_('hole', w === 'hole'), near_('far', w === 'far'), near_('sea', w === 'sea'), near_('ember', w === 'ember')); skyLook(w); u.uWarm.value += ((yearHere(go.x + 1.6) >= 600000 ? 1 : 0.22) - u.uWarm.value) * e; const turn = (roadX(cz + 14) - roadX(cz)) / 14; tilt.to = still ? 0 : clamp(-turn * 0.22 - go.v * 0.002, -0.12, 0.12); tilt.step(dt); mx.step(dt); my.step(dt);
    const me = traveller(dt); film_(dt, me); camera.position.copy(eye); u.uEye.value.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(v); camera.rotateZ(tilt.x);
    camera.fov = (size.w < size.h ? 74 : 56) + seenFrom.lens + (still ? 0 : clamp(Math.abs(go.v) * 0.8, 0, 16)); camera.aspect = size.w / size.h; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(eye); u.uView.value.copy(camera.matrixWorldInverse); u.uProj.value.copy(camera.projectionMatrix); u.uSee.value = level > 2 ? 40 : level > 1 ? 20 : 0; exhibit(dt); u.uPx.value = (size.h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    if (seen > 8 && later.length) kind(later.pop()!); // one thing in each frame, so that none is built in a hurry when its years come
    if (++seen > 4 && seen % 12 && document.querySelector('.cg:not([data-phase=leave])')) return; // behind the opening a picture now and then is enough
    // the sun is asked first; the frame it looks at moves in whole points, so that shadows do not crawl
    const sunlit = sstep(0.12, 0.34, day); u.uShade.value = sunlit * (1 - 0.45 * now.smog) * 0.96;
    // the sun stands still and people walk slowly: its look is taken again every second, third or fourth picture
    if (sunlit > 0 && (!shone || dt >= 1 || dusk !== sunlit > 0 || (level < 1 ? ++looks_ > 45 || Math.abs(cz - shoneAt) > 7 : ++looks_ % (level > 2 ? 2 : level > 1 ? 3 : 4) === 0))) {
      shoneAt = cz; if (level < 1) looks_ = 0;
      const mid = v.set(roadX(cz + 42), roadY(cz + 42), -(cz + 42)), s = u.uSunW.value; sunCam.position.copy(mid).addScaledVector(s, 330); sunCam.up.set(0, 1, 0); sunCam.lookAt(mid); sunCam.updateMatrixWorld(); const grain = (2 * WIDE) / DARK, o = sunCam.position, a = sunCam.matrixWorld.elements, x = o.x * a[0] + o.y * a[1] + o.z * a[2], y = o.x * a[4] + o.y * a[5] + o.z * a[6], dx = Math.round(x / grain) * grain - x, dy = Math.round(y / grain) * grain - y;
      o.set(o.x + a[0] * dx + a[4] * dy, o.y + a[1] * dx + a[5] * dy, o.z + a[2] * dx + a[6] * dy); sunCam.updateMatrixWorld(); u.uLight.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse);
      shone = true; u.tShade.value = null; scene.overrideMaterial = dark; renderer.setRenderTarget(shadow); renderer.render(scene, sunCam); scene.overrideMaterial = null; u.tShade.value = shadow.depthTexture;
    }
    dusk = sunlit > 0;
    // where the road runs, for what is mirrored in it; the brightest sky lies at its far end
    { const a = roadX(cz), b = roadX(cz + 20), c = roadX(cz + 40), q = (c - 2 * b + a) / 800, p = (b - a) / 20 - 20 * q; u.uCur.value.set(a, p, q, cz); u.uGlare.value.set(p + 40 * q + 0.05, 0.19, -1).normalize(); }
    u.uWet.value = clamp(1 - now.snow * 1.6, 0, 1) * now.air * (1 - now.dust);
    tufts.geometry.instanceCount = level > 2 ? 22000 : level > 1 ? 14000 : level > 0 ? 9000 : 3400; litter.geometry.instanceCount = level > 1 ? 2600 : level > 0 ? 1500 : 450;
    { const fine = level > 0 ? 1 : 0; if (fine !== netOf) { netOf = fine; land.geometry.setIndex(nets[fine]); } } film.render(scene, camera, level); if (level > 0 || ++turns_ % 3 === 0) keepPast(); if (canvas.dataset.quality !== String(level)) canvas.dataset.quality = String(level); on.frame();
  }
  // the last picture is kept, with smaller copies of itself: the next one is mirrored from it
  let kept: THREE.FramebufferTexture | null = null; const plain_ = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), whole = new THREE.Vector2(); plain_.needsUpdate = true; u.tPast.value = keep(plain_); let keptAt = -1e9;
  const keepPast = () => {
    renderer.getDrawingBufferSize(whole); if (!kept || kept.image.width !== whole.x || kept.image.height !== whole.y) { kept?.dispose(); kept = new THREE.FramebufferTexture(whole.x, whole.y); kept.minFilter = THREE.LinearMipmapLinearFilter; kept.magFilter = THREE.LinearFilter; kept.generateMipmaps = false; }
    renderer.setRenderTarget(null); renderer.copyFramebufferToTexture(kept); const gl = renderer.getContext(), t = (renderer.properties.get(kept) as { __webglTexture?: WebGLTexture }).__webglTexture; if (t) { renderer.state.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); renderer.state.unbindTexture(); }
    u.uPast.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); u.uPastOn.value = Math.abs(cz - keptAt) < 12 ? Math.min(1, u.uPastOn.value + 0.25) : 0.25; keptAt = cz; u.tPast.value = kept;
  };
  // `grow`: a sign further away shrinks more slowly than the land, so it can be read in good time
  const project = (x: number, y: number, z: number, out: Placed, grow = false): boolean => { const d = z - cz; if (d < 2.4 || d > 175) return false; const g = ground(x, z), b = Math.max(d, 0) ** 2 * 0.00052, px = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); v.set(x, g + y - b, -z).applyMatrix4(camera.matrixWorldInverse); const depth = -v.z; if (depth < 1.5) return false; out.x = size.w / 2 + (v.x * px) / depth; out.y = size.h / 2 - (v.y * px) / depth; const big = grow ? Math.max(1, depth / 9) ** 0.42 : 1; out.scale = Math.min(1.45, (px / depth / 62) * big); /* close by it stays a board to read, not a wall */ out.stem = (y * 62) / big; out.near = depth; out.alpha = sstep(2.4, 6, d) * (1 - sstep(95, 170, d)); return true; };

  /* the hand */
  let held = false, ly = 0, lx = 0, lt = 0;
  const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  /* THE WHEEL GOES FROM BOARD TO BOARD (owner, 31/12/2026: a short scroll went too far, a board was too distant and then already past). One turn of the
     wheel brings the next board to the place where it is read, never past it; pushing on goes on, one board after the other, and only after a while by
     several at a time. What a touchpad sends after the fingers have left it counts for little. */
  const turns = new Turns();
  const step = (way: number, many = 1) => { let to = go.to; for (let k = 0; k < many; k++) to = nextRest(rests, to, way) ?? (way > 0 ? Math.max(to, rests[rests.length - 1] ?? road.length) : 0); go.time = clamp(0.42 + Math.abs(to - go.x) * 0.045, 0.42, 0.95); go.to = clamp(to, 0, road.length); };
  const wheel = (e: WheelEvent) => {
    e.preventDefault(); setWalk(false); fling = 0; on.idle?.();
    const n = turns.turn((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), e.timeStamp); if (n) step(Math.sign(n), Math.abs(n));
  };
  const down = (e: PointerEvent) => { settle = false; if ((e.target as HTMLElement).closest('button,[role=slider]')) return; held = true; setWalk(false); fling = 0; const p = local(e); lx = p.x; ly = p.y; lt = performance.now(); canvas.setPointerCapture?.(e.pointerId); on.idle?.(); };
  const move = (e: PointerEvent) => { const p = local(e); mx.to = (p.x / size.w) * 2 - 1; my.to = (p.y / size.h) * 2 - 1; if (!held) return; const d = ((p.y - ly) + (lx - p.x) * 0.6) * 0.011; go.to = clamp(go.to + d, 0, road.length); const n = performance.now(); fling = fling * 0.6 + (d / Math.max(0.008, (n - lt) / 1000)) * 0.4; lx = p.x; ly = p.y; lt = n; };
  const up = () => { if (held && performance.now() - lt > 90) fling = 0; fling = clamp(fling, -7, 7); if (held) settle = true; held = false; };
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key]; if (d) step(Math.sign(d), Math.abs(d)); else if (e.key === 'Home') go.to = 0; else if (e.key === 'End') go.to = road.end; else return; setWalk(false); fling = 0; e.preventDefault(); e.stopPropagation(); on.idle?.(); };
  box.addEventListener('wheel', wheel, { passive: false }); box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);

  let ready = false, over = false, warming: Promise<void> | null = null; for (const m of [glass, dark]) never(new THREE.Mesh(tufts.geometry, m)).visible = false; // so that `warm` finds them
  const api: TimeScene = {
    setRoad(r) {
      road = r; rests = restsOf(r); u.uLen.value = r.length * STEP; const n = Math.ceil(r.length * RES) + 1, raw: Look[] = []; dates = []; wheres = []; for (let i = 0; i < n; i++) { const y = yearAtRoad(r, i / RES); dates.push(y); wheres.push(periodAt(y).place ?? 'earth'); raw.push(lookOf(periodAt(y))); }
      // open country between the towns, and before each famous building, so that it can be seen: 0 = open, 1 = town
      const country = (x: number): number => { let k = sstep(-0.5, -0.05, Math.sin(x * 0.29 + 0.6) + 0.35 * Math.sin(x * 0.113)); for (const m of r.marks) k = Math.min(k, Math.max(sstep(9, 13, m.s - x), sstep(1.5, 4, x - m.s))); return k; };
      // one land runs into the next over a few steps; only the kind of road changes at once
      looks = raw.map((l, i) => { const o = copy(l); let k = 1; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) if (j !== i) blend(o, raw[j], 1 / ++k); o.road = l.road; const k2 = country(i / RES); o.town *= 0.16 + 0.84 * k2; o.yard *= 0.3 + 0.7 * k2; o.field = Math.min(1, o.field * (1.5 - 0.5 * k2)); return o; });
      marks = r.marks.map(({ thing: t, s: at }) => { const z = at * STEP, w = Math.min(60, kind(t).wide * (t.size ?? 1)); const side = Math.sign(t.at!), bend = [-1, -0.5, 0, 0.5, 1].map(q => side * roadX(z + q * w)); return { t, z, x: side * (Math.max(...bend) + Math.max(Math.abs(t.at!), w * 0.8 + 8)), r: w }; }); // clear of the road where it bends
      rises = dates.map((_, i) => { const z = (i / RES) * STEP; let k = 1; for (const m of marks) k = Math.min(k, 0.05 + 0.95 * sstep(m.r + 6, m.r + 70, Math.abs(z - m.z))); return k; });
      // where people live above the ground the road climbs up to them, and comes down again before the ground begins
      { const h = slopes(wheres.map(w => PLACES[w].lift ?? 0), STEP / RES); setClimb(climbOf = z => { const q = clamp((z / STEP) * RES, 0, h.length - 1), i = Math.floor(q); return h[i] + ((h[i + 1] ?? h[i]) - h[i]) * (q - i); }); }
      // the river: close by in open country, behind the houses in a town, round the far side of whatever famous stands on the right
      { const near = looks.map((l, i) => { const x = i / RES, town = Math.min(1, l.town * 1.5), wide = l.water; return { half: (wide <= 0 ? 0 : 1) * (3.4 + 2.6 * wide * (1 - town * 0.7) + 2.4 * wide * Math.max(0, Math.sin(x * 0.31 + 1) * Math.sin(x * 0.117)) * (1 - town)), edge: (wide <= 0 ? 34 : 0) + l.w + 6 + town * 27 + 1.6 * (1 + Math.sin(x * 0.47)) }; });
        for (const m of marks) if (m.x > roadX(m.z)) for (let i = 0; i < n; i++) if (Math.abs((i / RES) * STEP - m.z) < m.r + 34) near[i].edge = Math.max(near[i].edge, m.x - roadX(m.z) + m.r + 7);
        const even = (a: number[], w: number) => { const sum = [0]; for (const x of a) sum.push(sum[sum.length - 1] + x); return a.map((_, i) => { const lo = Math.max(0, i - w), hi = Math.min(a.length, i + w + 1); return (sum[hi] - sum[lo]) / (hi - lo); }); };
        let half = near.map(q => q.half), off = near.map(q => q.edge + q.half); for (let k = 0; k < 3; k++) { half = even(half, 14); off = even(off, 14); } rivers = off.map((o, i) => ({ off: o, half: half[i] }));
        const b = bedTex.image.data as unknown as Uint16Array, H = THREE.DataUtils.toHalfFloat; for (let i = 0; i < TW; i++) { const v = riverAt(((i + 0.5) / TW) * r.length * STEP); b.set([H(v.off), H(v.half), H(climbOf(((i + 0.5) / TW) * r.length * STEP)), H(looks[Math.min(n - 1, Math.floor(((i + 0.5) / TW) * r.length * RES))].glow)], i * 4); } bedTex.needsUpdate = true; }
      const d = tex.image.data as Uint8Array, B = (x: number) => Math.round(clamp(x, 0, 1) * 255);
      for (let i = 0; i < TW; i++) {
        const x = ((i + 0.5) / TW) * r.length * RES, l = looks[Math.min(n - 1, Math.floor(x))], m = looks[Math.min(n - 1, Math.floor(x) + 1)], f = x % 1, q = (a: number, b: number) => a + (b - a) * f, c = (a: number[], b: number[], k: number) => B(Math.sqrt(q(a[k], b[k])));
        d.set([c(l.a, m.a, 0), c(l.a, m.a, 1), c(l.a, m.a, 2), B(q(l.snow, m.snow))], i * 4); d.set([c(l.b, m.b, 0), c(l.b, m.b, 1), c(l.b, m.b, 2), B(q(l.field, m.field))], (TW + i) * 4);
        d.set([B(q(l.yard, m.yard)), B(l.road / 8), B(q(l.w, m.w) / 6), B(q(l.lamps, m.lamps))], (TW * 2 + i) * 4); d.set([B(q(l.rail, m.rail)), B(rises[Math.min(n - 1, Math.floor(x))]), B(q(l.deck, m.deck)), B(q(l.dust, m.dust))], (TW * 3 + i) * 4);
      }
      tex.needsUpdate = true;
      // one lane for each unbroken stretch in which a thing belongs
      lanes = DRIVE.flatMap(t => { const out: typeof lanes = []; let a = -1; for (let i = 0; i <= dates.length; i++) { const on = i < dates.length && inYears(t, dates[i], wheres[i]); if (on && a < 0) a = i; if (!on && a >= 0) { if (i - 1 - a > 8) out.push({ t, a: (a / RES) * STEP, b: ((i - 1) / RES) * STEP }); a = -1; } } return out; });
      r.gates.slice(0, 40).forEach((g, i) => { const z = g.s * STEP; gates.at.setXYZ(i, roadX(z), roadY(z), z); gates.form.setXYZW(i, 0, 1, 1, 0.4); }); gates.at.needsUpdate = gates.form.needsUpdate = true; gates.g.instanceCount = Math.min(40, r.gates.length); for (const m of gates.shown) m.visible = r.gates.length > 0; built = 1e9; for (const o of shows.values()) { const p = [...r.stops, ...r.ahead].find(q => q.id === o.p.id); if (!p || p.s !== o.p.s || p.found !== o.p.found) { drop(o); shows.delete(o.p.id); } } go.to = clamp(go.to, 0, r.length);
    },
    travel(s, instant) { setWalk(false); fling = 0; const far = Math.abs(s - go.x); go.time = clamp(0.3 + far * 0.008, 0.3, 1.1); go.to = clamp(s, 0, road.length); if (instant || still) go.set(go.to); },
    project: (s, side, out) => { const z = s * STEP; return project(roadX(z) + side * (lookAt(s).w + 3.6), 3.55, z, out, true); },
    sign: (s, side, out) => { const z = s * STEP; return project(roadX(z) + side * (lookAt(s).w + 4.4), 2.1, z, out); },
    stroll: setWalk,
    gate: (s, out) => { const z = s * STEP; const ok = project(roadX(z), 10.6, z, out); return ok; },
    get at() { return go.x; },
    // the programs are made ready first, beside the page where the browser can do that, so that nothing freezes on the first look
    start() { if (ready) stage.start(); else warming ??= (() => { const at = IN_SKY[placeHere(go.x + 1.6)], first = skyOf(at ? SKY_PARTS[at] : ''); sky.material = first.m; first.made = true; })() ?? bringFolk().then(() => Promise.all([film.warm(scene, camera), skins.ready])).then(() => { ready = true; if (over) stage.dispose(); else stage.start(); }); }, stop: stage.stop,
    dispose() { over = true; kept?.dispose(); for (const o of shows.values()) o.lot?.g.dispose(); box.removeEventListener('wheel', wheel); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); if (warming && !ready) canvas.remove(); /* programs under way cannot be thrown away; it ends when they are done */ else stage.dispose(); },
  };
  if (process.env.NODE_ENV !== 'production') (window as unknown as { __time?: unknown }).__time = Object.assign(api, { toYear: (y: number) => api.travel(Math.max(0, dates.findIndex(x => x >= y) / RES - 2), true), info: () => renderer.info.render, /** draw one picture at a time of our choosing */ shot: (t: number, dt = 1) => { stage.stop(); renderer.info.autoReset = false; frame(t, dt); frame(t, dt); for (let i = 0; i < 16; i++) { making = 0; exhibit(0.02); } renderer.info.reset(); frame(t, 0.016); }, /** hold one quality, for looking at it */ level: (n: number) => { level = n; pinned = true; }, quality: () => level, skins: () => skins.ready, /** every mesh that is drawn: thousand triangles, how many */ parts: () => { const o: [string, number, number, number][] = []; scene.traverseVisible(x => { const m = x as THREE.Mesh, g = m.geometry as THREE.InstancedBufferGeometry | undefined; if (!g?.getAttribute?.('position')) return; const n = (g.index ? g.index.count : g.getAttribute('position').count) / 3, k = g.isInstancedBufferGeometry ? g.instanceCount : 1; const own = [...kinds.values()].flatMap(q => q.lots.map((l, i) => [q.t.id + (i ? '+' : ''), l] as const)).find(([, l]) => l.shown.includes(m)); o.push([own ? own[0] + (own[1].shown.indexOf(m) ? '*' : '') : m.name || m.type, Math.round((n * k) / 1000), k, m.layers.mask]); }); return o.sort((a, b) => b[1] - a[1]).slice(0, 14); }, /** what costs most: id, how many, thousand triangles */ heavy: () => [...kinds.values()].flatMap(k => k.lots.map((l, i) => [k.t.id + (i ? '+' : ''), l.n, Math.round((l.n * l.g.getAttribute('position').count) / 3000)] as const)).filter(x => x[2]).sort((a, b) => b[2] - a[2]).slice(0, 14), stops: () => road.stops.map(p => [p.id, +p.s.toFixed(2), Math.round(p.year)]), /** some seconds into a walk */ film: (sec: number) => { setWalk(true); walked = sec; near = { p: null, k: 0 }; } });
  return api;
}
