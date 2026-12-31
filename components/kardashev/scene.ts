import { lowDetail } from '@/lib/perf';
import * as THREE from 'three';
import type { LandmarkId, Levels } from '@/lib/kardashev/features';
import { AIR_FRAG, CLOUD_FRAG, SPHERE_VERT } from './shaders';
import { earthFrag } from './earthShader';
import { createGround } from './ground';
import { clamp, ease, Rig, sstep, wrap, type Focus } from './rig';
import { buildSolar, ECLIPTIC, rng } from './solar';
import { createNature, type NatureKind } from './nature';
import { createOldEarth } from './oldEarth';
import type { PastLook } from '@/lib/planets';
import type { Look } from '@/lib/kardashev/deep';
import { BY_ID, EDGE, viewKm, WORLDS } from './worlds';
import { letGo, loadMap, rests, type Calm } from './quiet';
import { sphere } from './sphere';

/* The 3D model, with no React in it: the Earth, and around it the whole solar system (solar.ts). The eye always orbits one world
   (rig.ts) and everything is placed relative to it, so the picture stays steady from the ground to the edge of the system.
   Axes: the Earth's equator. The Earth turns; near it the eye turns with the ground. */

export interface TextureUrls { day: string; water: string; elevation: string; lights: string; clouds: string }
export interface Label { id: string; text: string; /** pixels */ x: number; y: number; show: boolean }
export interface FrameInfo { /** what the eye is looking at */ focus: string; /** height above it, in its own radii */ height: number; /** real width of the view, km */ km: number; /** 0 = one world … 1 = the solar system */ wide: number; /** how far out: 1 = the edge of the solar system */ out: number; labels: Label[] }
export interface Origin { id: string; name: string; lat: number; lon: number }
/** The globe reveal's camera (lib/world/geo.ts): the disc's size on screen, and how far the picture is lifted. */
export interface RevealView { lat: number; lon: number; dist: number; fovDeg: number; shift: number; sunLon: number }

const FOV = 40;
const RAD = Math.PI / 180;
/** height above the ground at rest, in Earth radii; and the closest: 1.4 km, x10,000 */
export const HOME = 2.3, GROUND = HOME / 10000;
const dir = (lat: number, lon: number, out = new THREE.Vector3()) => out.set(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.sin(lat * RAD), -Math.cos(lat * RAD) * Math.sin(lon * RAD));
const focusOf = (id: string): Focus => { const w = BY_ID.get(id)!; return { id, r: w.r, min: id === 'earth' ? GROUND : w.kind === 'star' ? 0.5 : 0.03, max: EDGE / w.r }; };
/** Where to stop when flying to a world: rings and moons in view where it has them. */
const STOP: Record<string, number> = { earth: HOME, sun: 5.5, saturn: 4.6, jupiter: 3.4, uranus: 3.8, pluto: 6, mars: 2.6 };

/** how near one may come to the Earth before people, in Earth radii */
export const DEEP_MIN = 0.42;

/** lat, lon of big cities: where routes start and end, and where a discovery ripples from. */
const CITIES: [number, number][] = [[40.7, -74], [34, -118.2], [41.9, -87.6], [19.4, -99.1], [-23.5, -46.6], [-34.6, -58.4], [4.7, -74.1], [51.5, -0.1], [48.9, 2.3], [52.5, 13.4], [40.4, -3.7], [41.9, 12.5], [55.8, 37.6], [41, 29], [30, 31.2], [6.5, 3.4], [-1.3, 36.8], [-26.2, 28], [25.2, 55.3], [24.9, 67], [28.6, 77.2], [19, 72.9], [23.8, 90.4], [13.8, 100.5], [21, 105.8], [10.8, 106.7], [1.35, 103.8], [-6.2, 106.8], [22.3, 114.2], [31.2, 121.5], [39.9, 116.4], [37.6, 127], [35.7, 139.7], [14.6, 121], [-33.9, 151.2], [-36.8, 174.8], [49.3, -123.1], [64.1, -21.9], [21.3, -157.9], [-12, -77]];


export interface EarthScene {
  setState(levels: Levels, landmarks: ReadonlyMap<LandmarkId, number>, instant?: boolean): void;
  setOrigins(list: readonly Origin[], latest: string | null): void;
  /** a ripple from a place */
  pulse(lat: number, lon: number): void;
  /** turn the Earth so that this place faces the eye; height in Earth radii */
  lookAt(lat: number, lon: number, height?: number, instant?: boolean, /** with the Sun on the other side */ night?: boolean): void;
  /** come to a place and turn the Earth until the Sun shines on it */
  visit(lat: number, lon: number, height: number): void;
  /** the Earth before people, at an age in millions of years; null = the Earth of people */
  setOld(view: { age: number; look: Look } | null, instant?: boolean): void;
  /** a planet in another age; null = all of them as they are */
  setPast(id: string | null, look: PastLook | null): void;
  /** something the Earth does by itself, seen from above; null puts it away */
  event(e: { k: NatureKind; name: string; lat: number; lon: number; z: number } | null): void;
  /** fly to a world; the Earth when nothing is named */
  goTo(id?: string, height?: number): void;
  zoomBy(factor: number): void;
  /** fly out to the edge of the solar system and tell onEdge */
  leave(): void;
  /** back from the galaxy: stand at the edge of the solar system, seen from this side, and come in, to a world if one is named */
  comeIn(az: number, el: number, id?: string): void;
  /** where people live, as heat over the globe (lib/earth/crowd: two bytes for each half degree); null puts the map away */
  setCrowd(map: { data: Uint8Array<ArrayBuffer>; w: number; h: number; towns: number; /** 1 = people live everywhere: no grey on the land */ spread: number } | null): void;
  /** what lies at a spot of today's Earth; null while the maps are on their way */
  landAt(lat: number, lon: number): 'land' | 'sea' | null;
  /** the share of the stars in the sky that are taken, 0 to 1 */
  setTaken(x: number): void;
  resize(): void;
  /** draw one frame of the free view at a given time, in seconds */
  frame(t: number, dt?: number): void;
  /** draw one frame of the globe reveal */
  reveal(t: number, dt: number, v: RevealView): void;
  start(): void;
  stop(): void;
  dispose(): void;
}
export interface SceneOptions {
  onFrame?: (f: FrameInfo) => void;
  onLoad?: (done: number, total: number) => void;
  /** the hand points at a place on the Earth while the map of people is on; null = at nothing */
  onPoint?: (at: { lat: number; lon: number; x: number; y: number } | null) => void;
  /** a mark on the ground was clicked */
  onPick?: (origin: string) => void;
  /** the hand goes on outwards at the edge of the solar system; the angles are those of the eye, in the plane of the planets */
  onEdge?: (az: number, el: number) => void;
  /** the graphics driver took the picture away */
  onLost?: () => void;
  reducedMotion?: boolean;
  /** where the planets' photographs are */
  solarMaps: string;
  /** on: nobody is waiting for the Earth, so it is built in small pieces that leave the page room (quiet.ts) */
  calm?: Calm;
}

export async function createEarthScene(canvas: HTMLCanvasElement, urls: TextureUrls, opts: SceneOptions): Promise<EarthScene> {
  if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) throw new Error('no WebGL 2');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor('#050506');
  const lost = (e: Event) => { e.preventDefault(); opts.onLost?.(); };
  canvas.addEventListener('webglcontextlost', lost);
  const calm = opts.calm ?? { on: false }, rest = rests(calm, renderer.getContext() as WebGL2RenderingContext); await rest();
  const aniso = renderer.capabilities.getMaxAnisotropy();
  let loaded = 0;
  const names = Object.keys(urls) as (keyof TextureUrls)[];
  /** the maps, unpacked before anything needs them */
  const T = Object.fromEntries(await Promise.all(names.map(async n => {
    const t = await loadMap(urls[n]);
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso;
    if (n === 'day') t.colorSpace = THREE.SRGBColorSpace; else t.format = THREE.RedFormat;
    opts.onLoad?.(++loaded, names.length);
    return [n, t] as const;
  }))) as Record<keyof TextureUrls, THREE.Texture>;

  const trash: { dispose(): void }[] = [];
  const keep = <X extends { dispose(): void }>(x: X): X => { trash.push(x); return x; };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 9000);
  await rest();
  const solar = await buildSolar(keep, rest); scene.add(solar.root);
  const home = solar.bodies.get('earth')!;
  /* `turning` goes round with the ground, `still` does not: orbits, air */
  const turning = new THREE.Group(), still = new THREE.Group(); home.group.add(turning, still);
  const time = { value: 0 };
  const uSun = { value: new THREE.Vector3(1, 0, 0) }, uCam = { value: new THREE.Vector3(0, 0, 3) }; // in the turning frame
  const uSunStill = { value: new THREE.Vector3(1, 0, 0) }, uCamStill = { value: new THREE.Vector3(0, 0, 3) };
  const lv: Record<string, { value: number }> = Object.fromEntries(['Ice', 'Fire', 'Farm', 'City', 'Ind', 'Elec', 'Net', 'Fut', 'Sys'].map(k => [k, { value: k === 'Ice' ? 1 : 0 }]));
  const goal: Record<string, number> = { Ice: 1, Fire: 0, Farm: 0, City: 0, Ind: 0, Elec: 0, Net: 0, Fut: 0, Sys: 0 };
  const uPulse = { value: new THREE.Vector4(0, 1, 0, 0) };
  /* the map of people: its picture is made when it is asked for the first time */
  const uHeat = { value: 0 }, uTowns = { value: 0 }, uSpread = { value: 0 }, uPoint = { value: new THREE.Vector4(0, 1, 0, 0) }, tCrowd = { value: keep(new THREE.DataTexture(new Uint8Array(2), 1, 1, THREE.RGFormat)) as THREE.DataTexture }; tCrowd.value.needsUpdate = true; let heatTo = 0, heat = 0;

  /* Earth, clouds, air */
  const ball = keep(sphere(512, 256)); await rest();
  const ballLo = keep(sphere(96, 64));
  const surface = { uSun, uCam, uTime: time, uPulse, uHeat, uTowns, uSpread, uPoint, tCrowd, ...Object.fromEntries(Object.entries(lv).map(([k, v]) => [`u${k}`, v])) };
  const earth = new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({
    vertexShader: SPHERE_VERT, fragmentShader: earthFrag(false),
    uniforms: { tDay: { value: T.day }, tWater: { value: T.water }, tElev: { value: T.elevation }, tLights: { value: T.lights }, ...surface },
  })));
  turning.add(earth);
  await rest();
  const ground = await createGround(renderer, T, surface, keep, rest); turning.add(ground.root);
  /** the hills under the eye, smoothed: it rides over them */
  let lift = 0;
  const uFade = { value: 1 };
  const clouds = new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthWrite: false, uniforms: { tClouds: { value: T.clouds }, uSun, uFade, uTime: time } })));
  clouds.scale.setScalar(1.0035);
  clouds.renderOrder = 2;
  turning.add(clouds);
  await rest();
  const old = createOldEarth(ball, T.water, { uSun, uCam, uTime: time }, keep); turning.add(old.mesh);
  await rest();
  const nature = createNature(ball, { uSun, uTime: time }, keep); turning.add(nature.group);
  let happening: { name: string; lat: number; lon: number } | null = null;
  const SKY = new THREE.Color().setRGB(0.27, 0.52, 1), uSky = { value: SKY.clone() };
  const SHELL = 1.07;
  const air = new THREE.Mesh(ballLo, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: AIR_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSun: uSunStill, uCam: uCamStill, uSky, uDusk: { value: new THREE.Color().setRGB(1, 0.42, 0.16) }, uShell: { value: SHELL }, uH: { value: 0.0075 }, uGain: { value: 0.95 } } })));
  air.scale.setScalar(SHELL);
  air.renderOrder = 3;
  still.add(air);

  await rest();
  /* satellites: a real mix of shells; how many show follows the network era */
  const R = rng(7);
  const SATS = 2600;
  const orb = new Float32Array(SATS * 4); const orb2 = new Float32Array(SATS * 2);
  for (let i = 0; i < SATS; i++) {
    const geo = R() < 0.12;
    const r = geo ? 3.2 : R() < 0.8 ? 1.07 + R() * 0.035 : 1.12 + R() * 0.5;
    orb.set([r, geo ? R() * 0.02 : [0.92, 1.22, 1.71, 0.5, 1.1][Math.floor(R() * 5)] + R() * 0.03, Math.floor(R() * 36) / 36 * 6.2832 + R() * 0.02, R() * 6.2832], i * 4);
    orb2.set([i / SATS, 0.06 * Math.pow(1.07 / r, 1.5)], i * 2);
  }
  const satGeo = keep(new THREE.BufferGeometry());
  satGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SATS * 3), 3));
  satGeo.setAttribute('orb', new THREE.BufferAttribute(orb, 4)); satGeo.setAttribute('orb2', new THREE.BufferAttribute(orb2, 2));
  const uAmt = { value: 0 }; const uDpr = solar.dpr;
  const sats = new THREE.Points(satGeo, keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: time, uAmt, uDpr, uSun: uSunStill, uCam: uCamStill },
    vertexShader: `attribute vec4 orb; attribute vec2 orb2; uniform float uTime,uAmt,uDpr; uniform vec3 uSun,uCam; varying float vA;
      void main(){ float a=orb.w+uTime*orb2.y; vec3 q=vec3(cos(a),0.,sin(a))*orb.x; float ci=cos(orb.y),si=sin(orb.y); q=vec3(q.x,-q.z*si,q.z*ci); float c=cos(orb.z),s=sin(orb.z); q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);
      float sh=dot(q,uSun); float lit=sh>0.||length(q-uSun*sh)>1.?1.:.22; vec3 look=normalize(q-uCam); float past=length(uCam-look*dot(uCam,look)); /* in front of the Earth or behind it they are only specks on the picture: they belong to the rim */ vA=step(orb2.x,uAmt)*lit*smoothstep(1.,1.012,past)*smoothstep(.35,.9,length(q-uCam)); vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(uDpr*5.2/-v.z,uDpr*1.3,uDpr*2.6); }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vA*.85*smoothstep(1.,.25,d); if(a<.01)discard; gl_FragColor=vec4(.93,.91,.86,a); }`,
  })));
  sats.frustumCulled = false;
  still.add(sats);

  await rest();
  /* routes between cities: air traffic (electric era) and data links (network era) */
  const seg: number[] = []; const at: number[] = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3();
  for (let n = 0; n < 150; n++) {
    const a = CITIES[Math.floor(R() * CITIES.length)], b = CITIES[Math.floor(R() * CITIES.length)];
    if (a === b) continue;
    dir(...a, A); dir(...b, B);
    const w = A.angleTo(B); if (w < 0.08 || w > 2.7) continue;
    const kind = n % 3 === 0 ? 1 : 0; const lift = kind ? 0.02 + w * 0.09 : 0.004 + w * 0.012; const off = R(); const S = 56;
    for (let i = 0; i < S; i++) for (const j of [i, i + 1]) {
      const t = j / S; P.copy(A).multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(B, Math.sin(t * w)).divideScalar(Math.sin(w)).normalize().multiplyScalar(1.0015 + lift * 4 * t * (1 - t));
      seg.push(P.x, P.y, P.z); at.push(t * w * 3 + off, kind, R());
    }
  }
  const arcGeo = keep(new THREE.BufferGeometry());
  arcGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3)); arcGeo.setAttribute('info', new THREE.Float32BufferAttribute(at, 3));
  const uArc = { value: new THREE.Vector3() };
  const arcs = new THREE.LineSegments(arcGeo, keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: time, uArc },
    vertexShader: 'attribute vec3 info; varying vec3 vI; void main(){vI=info;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vI; uniform float uTime; uniform vec3 uArc; void main(){ float net=step(.5,vI.y); float f=fract(vI.x*(net>.5?1.:2.)-uTime*(net>.5?.35:.05)); float d=net>.5?.10+smoothstep(.75,1.,f)*.9:smoothstep(.9,1.,f)*.55+.035; float a=d*mix(uArc.x,uArc.y,net)*uArc.z; if(a<.004)discard; gl_FragColor=vec4(.93,.9,.84,a); }`,
  })));
  arcs.renderOrder = 4;
  turning.add(arcs);

  await rest();
  /* where each major invention was made: small warm lights, as cities have at night. They are for the whole Earth; near the ground they are gone */
  const ORIGINS = 256, /** lower than this over the ground nothing of them is left (Earth radii) */ NO_LIGHTS = 0.45;
  const oGeo = keep(new THREE.BufferGeometry());
  oGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ORIGINS * 3), 3)); oGeo.setAttribute('big', new THREE.BufferAttribute(new Float32Array(ORIGINS), 1)); oGeo.setDrawRange(0, 0);
  const uShow = { value: 1 };
  const originPts = new THREE.Points(oGeo, keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uDpr, uShow, uSun },
    vertexShader: 'attribute float big; uniform float uDpr; uniform vec3 uSun; varying float vB; varying float vN; void main(){ vB=big; vN=big>.5?1.:smoothstep(.12,-.12,dot(normalize(position),uSun)); /* by day a lamp is not seen; only the newest place is */ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=uDpr*(big>.5?15.:9.); }',
    fragmentShader: 'uniform float uShow; varying float vB; varying float vN; void main(){ if(vN<.01)discard; float r=length(gl_PointCoord-.5)*2.; float a=exp(-r*r*(vB>.5?5.:6.))*.7+exp(-r*r*40.)*.6; a*=smoothstep(1.,.7,r); if(a<.02)discard; gl_FragColor=vec4(mix(vec3(1.,.72,.4),vec3(1.,.95,.85),exp(-r*r*26.)),a*vN*uShow*(vB>.5?1.:.8)); }',
  })));
  originPts.frustumCulled = false; originPts.renderOrder = 5;
  turning.add(originPts);
  let origins: Origin[] = [], latestOrigin: string | null = null, hoverOrigin: string | null = null;

  /* structures; each grows in when its item is crafted */
  const steel = keep(new THREE.MeshStandardMaterial({ color: '#b9b4aa', roughness: 0.5, metalness: 0.55 }));
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#1b2238', roughness: 0.35, metalness: 0.6 }));
  const lamp = keep(new THREE.MeshBasicMaterial({ color: '#efe7d6' }));
  const sunLight = new THREE.DirectionalLight('#fff4e4', 3.4);
  still.add(sunLight, sunLight.target); scene.add(new THREE.AmbientLight('#8fa3c4', 0.32));
  const box = keep(new THREE.BoxGeometry(1, 1, 1));
  const marks = new Map<LandmarkId, { obj: THREE.Object3D; want: number }>();
  const mark = (id: LandmarkId, obj: THREE.Object3D, parent: THREE.Object3D = still) => { obj.visible = false; parent.add(obj); marks.set(id, { obj, want: 0 }); };
  const grown = new Map<LandmarkId, number>();
  /** a ring made of segments that can be built up along its length */
  const hoop = (radius: number, tube: number, m: THREE.Material, seg = 720) => { const c = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2); const g = keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.getPoints(180).slice(0, 180).map(p => new THREE.Vector3(p.x, p.y, 0)), true), seg, tube, 6, true)); const o = new THREE.Mesh(g, m); o.userData.full = g.index!.count; o.userData.unit = 36; return o; };
  const place = (g: THREE.InstancedMesh, i: number, pos: THREE.Vector3, look: THREE.Vector3, s: [number, number, number]) => { const o = new THREE.Object3D(); o.position.copy(pos); o.lookAt(look); o.scale.set(...s); o.updateMatrix(); g.setMatrixAt(i, o.matrix); };
  const O = new THREE.Vector3();

  await rest();
  { // station
    const g = new THREE.Group(); const u = 0.0011;
    const add = (m: THREE.Material, x: number, y: number, z: number, a: number, b: number, c: number) => { const k = new THREE.Mesh(box, m); k.position.set(x * u, y * u, z * u); k.scale.set(a * u, b * u, c * u); g.add(k); };
    add(steel, 0, 0, 0, 22, 0.6, 0.6); add(steel, 0, 0, 0, 1.7, 1.7, 9); add(steel, 0, 0, 3, 6, 1.4, 1.4); add(steel, 0, 1.2, -2, 1.3, 1.3, 4);
    for (const x of [-10, -7, 7, 10]) for (const z of [-4.4, 4.4]) add(dark, x, 0, z, 2, 0.1, 7.6);
    const spin = new THREE.Group(); g.position.set(1.065, 0, 0); g.rotation.z = Math.PI / 2; spin.add(g); spin.rotation.x = 0.9; mark('station', spin);
  }
  { // elevator, from the equator
    const g = new THREE.Group(); const d = dir(0, -60); const c = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.0011, 0.0011, 2.25, 6)), steel);
    c.position.copy(d).multiplyScalar(2.125); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); g.add(c);
    const base = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.006, 0.011, 0.006, 6)), steel); base.position.copy(d).multiplyScalar(1.002); base.quaternion.copy(c.quaternion); g.add(base);
    const top = new THREE.Mesh(keep(new THREE.TorusGeometry(0.045, 0.006, 8, 40)), steel); top.position.copy(d).multiplyScalar(3.2); top.lookAt(O); g.add(top);
    const cars = new THREE.Group(); cars.name = 'cars'; for (let i = 0; i < 7; i++) { const k = new THREE.Mesh(box, lamp); k.scale.setScalar(0.0052); cars.add(k); } g.add(cars); mark('elevator', g, turning);
  }
  await rest();
  { // orbital ring: two rails, deck modules and tethers
    const g = new THREE.Group(); for (const z of [-0.011, 0.011]) { const m = hoop(1.16, 0.0014, steel); m.position.z = z; g.add(m); }
    const N = 540; const deck = new THREE.InstancedMesh(box, steel, N), pan = new THREE.InstancedMesh(box, dark, N), lit = new THREE.InstancedMesh(box, lamp, N);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; const v = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(1.16); place(deck, i, v, O, [0.019, i % 9 ? 0.0085 : 0.012, i % 9 ? 0.003 : 0.012]); place(pan, i, v.clone().setZ(i % 2 ? 0.026 : -0.026), O, [0.024, 0.0085, 0.0006]); place(lit, i, v.clone().multiplyScalar(0.9984), O, [0.0022, 0.0022, 0.0012]); }
    for (const x of [deck, pan, lit]) x.userData.full = N;
    g.add(deck, pan, lit); g.rotation.x = Math.PI / 2 - 0.12; mark('ring', g);
  }
  await rest();
  { // solar power stations, high above the equator
    const N = 72; const pan = new THREE.InstancedMesh(box, dark, N * 2), hub = new THREE.InstancedMesh(box, steel, N);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; const v = new THREE.Vector3(Math.cos(a) * 2.5, 0.05 * Math.sin(a * 5), Math.sin(a) * 2.5); const up = new THREE.Vector3(0, 0.032, 0); place(hub, i, v, O, [0.004, 0.09, 0.004]); place(pan, i * 2, v.clone().add(up), O, [0.055, 0.03, 0.001]); place(pan, i * 2 + 1, v.clone().sub(up), O, [0.055, 0.03, 0.001]); }
    pan.userData.full = N * 2; hub.userData.full = N;
    const g = new THREE.Group(); g.add(pan, hub); g.rotation.z = 0.35; mark('solar', g);
  }

  await rest();
  // these stand around the Sun or on other worlds: solar.ts draws them
  const AWAY = ['moon', 'mars', 'swarm', 'sphere', 'ringworld'] as const;
  const want = new Map<LandmarkId, number>();

  /* ── time and place ── */
  const rig = new Rig(focusOf('earth'));
  let spinTo: number | null = null;
  let spin = 0, orbitT = 0, pulseT = 0, raf = 0, last = 0, dirtyUntil = 0, idleAt = 0;
  const centre = new THREE.Vector3(), eye = new THREE.Vector3(), jump = new THREE.Vector3(), Q = new THREE.Quaternion(), Qi = new THREE.Quaternion(), W = new THREE.Vector3();
  const YUP = new THREE.Vector3(0, 1, 0), ID = new THREE.Quaternion();
  let wide = 0, jumping = false, upright = 0;

  /* Resolution. 4K is the rule; a computer that cannot move 4K smoothly gets the most it can move smoothly, measured on its own
     graphics card, and close to the ground the picture is drawn again in full 4K the moment it rests. */
  const LADDER = [3840, 3072, 2560, 2048, 1600, 1280, 960];
  const BUDGET = 7.5; // ms of graphics time a frame may take: enough for a 120 Hz screen
  let level = 2, long = 0, size = { w: 1, h: 1 }, rested = false, stillAt = 0, changed = 0, interval = 16, cost = 0;
  const times: number[] = [];
  function fit(wish: number) {
    const target = lowDetail() ? Math.min(wish, 1600) : wish;
    const w = canvas.clientWidth, hh = canvas.clientHeight;
    if (!w || !hh) return; // nobody sees it (built ahead of time, or its tab was left): the picture keeps the size it has
    if (target === long && w === size.w && hh === size.h) return;
    long = target; size = { w, h: hh };
    const ratio = target / Math.max(w, hh);
    renderer.setDrawingBufferSize(w, hh, ratio); // both at once: each new size costs the page a fifth of a second
    solar.dpr.value = ratio;
  }
  const resize = () => { rested = false; dirtyUntil = performance.now() + 400; fit(LADDER[level]); };
  // the card's own clock where the browser offers it, else the time between frames
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
  let query: { q: WebGLQuery; px: number } | null = null, asking = false;
  function draw() {
    const ask = timer && !query; if (ask) { const q = gl.createQuery(); if (q) { gl.beginQuery(timer.TIME_ELAPSED_EXT, q); query = { q, px: long }; asking = true; } }
    renderer.render(scene, camera);
    if (asking && timer) { gl.endQuery(timer.TIME_ELAPSED_EXT); asking = false; }
  }
  function pace(ms: number, now: number) {
    if (ms < 400) interval = interval * 0.9 + ms * 0.1;
    if (query && timer && gl.getQueryParameter(query.q, gl.QUERY_RESULT_AVAILABLE)) {
      const bad = gl.getParameter(timer.GPU_DISJOINT_EXT) as boolean, ns = gl.getQueryParameter(query.q, gl.QUERY_RESULT) as number;
      // the middle of the last few: another program can make a single frame look ten times too heavy
      if (!bad && ns > 0) { times.push((ns / 1e6) * (LADDER[0] / query.px) ** 2); if (times.length > 7) times.shift(); if (times.length > 2) cost = [...times].sort((a, b) => a - b)[times.length >> 1]; }
      gl.deleteQuery(query.q); query = null;
    }
    if (now - changed < 180) return;
    let next = level;
    if (cost) {
      const msAt = (l: number) => cost * (l / LADDER[0]) ** 2, best = LADDER.findIndex(l => msAt(l) <= BUDGET);
      // never coarser than the window itself while the card manages that at 60 frames a second
      const sharp = LADDER.filter(l => l >= Math.max(size.w, size.h)).length - 1, last = LADDER.length - 1;
      const b = sharp >= 0 && msAt(LADDER[sharp]) < 14 ? Math.min(best < 0 ? last : best, sharp) : best < 0 ? last : best;
      if (b > level) next = b; else if (b < level && now - changed > 900 && (b <= level - 1 && msAt(LADDER[level - 1]) <= BUDGET * 0.8 || level > sharp)) next = level - 1;
    } else if (interval > 30 && now - changed > 600) next = Math.min(LADDER.length - 1, level + 1);
    if (next !== level) { level = next; changed = now; interval = 16; }
  }

  /** Everything that changes with time but not with the eye. */
  function world(t: number, dt: number) {
    time.value = t;
    const go = dt >= 1 ? 1 : 1 - Math.exp(-dt * 2.4);
    for (const k of Object.keys(goal)) lv[k].value += (goal[k] - lv[k].value) * go;
    for (const id of new Set<LandmarkId>([...marks.keys(), ...AWAY])) { const g0 = grown.get(id) ?? 0, g = g0 + ((want.get(id) ?? 0) - g0) * go; grown.set(id, g < 0.002 ? 0 : g); }
    for (const [id, m] of marks) {
      const g = grown.get(id)!; m.obj.visible = g > 0; if (!g) continue;
      m.obj.traverse(o => {
        const full = o.userData.full as number | undefined; if (!full) return;
        if (o instanceof THREE.InstancedMesh) o.count = Math.max(1, Math.round(full * g));
        else (o as THREE.Mesh).geometry.setDrawRange(0, Math.max(1, Math.round((full * g) / (o.userData.unit as number))) * (o.userData.unit as number));
      });
      if (id === 'elevator' || id === 'station') m.obj.scale.setScalar(Math.min(1, 0.3 + g));
    }
    solar.setAmounts(lv.Sys.value, grown);
    marks.get('station')!.obj.rotation.y = t * 0.068; marks.get('ring')!.obj.rotation.z = t * 0.01; marks.get('solar')!.obj.rotation.y = t * 0.008; if (rig.focus.id === 'earth' && rig.height < 2.1 && wide < 0.02) marks.get('solar')!.obj.visible = false; /* from inside their circle they only fly past the eye as squares */
    marks.get('elevator')!.obj.getObjectByName('cars')!.children.forEach((c, i) => c.position.copy(dir(0, -60, P)).multiplyScalar(1.01 + ((t * 0.02 + i / 7) % 1) * 2.15));
    heat += (heatTo - heat) * (dt >= 1 ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(heatTo - heat) < 0.004) heat = heatTo;
    old.step(dt); solar.easePast(dt); nature.step(dt, solar.dpr.value); uSky.value.copy(SKY).lerp(old.haze, old.amount * 0.85);
    if (pulseT > 0) { pulseT += dt / 2.6; if (pulseT >= 1) pulseT = 0; uPulse.value.w = pulseT; }
  }

  /** The Earth's own frames, once the eye is placed. `h` = height above the ground, in Earth radii. */
  function dress(h: number, turn: number) {
    turning.rotation.y = turn;
    uSunStill.value.copy(home.pos).negate().normalize(); uSun.value.copy(uSunStill.value).applyAxisAngle(YUP, -turn);
    uCamStill.value.copy(eye).sub(home.group.position).divideScalar(solar.grow); uCam.value.copy(uCamStill.value).applyAxisAngle(YUP, -turn);
    sunLight.position.copy(uSunStill.value).multiplyScalar(50);
    earth.geometry = h > 14 ? ballLo : ball; clouds.geometry = earth.geometry;
    uHeat.value = heat * (1 - old.amount) * sstep(0.012, 0.045, h); // down on the ground there are houses to look at
    uFade.value = sstep(0.022, 0.11, h) * (1 - 0.12 * lv.Ind.value) * (1 - uHeat.value); clouds.visible = uFade.value > 0.01;
    const then = 1 - old.amount; earth.renderOrder = 0; old.mesh.geometry = earth.geometry;
    if (old.amount > 0) { uFade.value *= 1 - old.amount * (old.thick > 0.7 ? 0.25 : old.thick > 0.5 ? 0.9 : 0.2); clouds.visible = uFade.value > 0.01; }
    uAmt.value = then * (1 - uHeat.value) * clamp(lv.Net.value * 0.75 + lv.Fut.value * 0.5, 0, 1) * (1 - sstep(9, 24, h)); sats.visible = uAmt.value > 0.001;
    uArc.value.set(lv.Elec.value * 0.9 * then * (1 - uHeat.value), lv.Net.value * 0.7 * then * (1 - uHeat.value), sstep(0.05, 0.5, h) * (1 - sstep(6, 14, h))); arcs.visible = uArc.value.z > 0.01 && uArc.value.x + uArc.value.y > 0.01;
    home.group.visible = h < 900;
  }

  const sunAt = () => Math.atan2(home.pos.z, -home.pos.x); // the angle round the Earth's axis at which the Sun stands
  function frame(t: number, dt = 0.016) {
    const here = rig.focus, onEarth = here.id === 'earth', d0 = rig.seen;
    const near = onEarth ? rig.height : 9;
    // time runs calmly beside the Earth and faster from far away, where a year should be seen to pass
    const calm = opts.reducedMotion ? 0 : 1;
    const turnBy = calm * Math.min(dt, 0.5) * RAD * (0.12 + 1.5 * sstep(0.1, 2.4, near));
    spin += turnBy; if (spinTo !== null) { spinTo += turnBy; const d = wrap(spinTo - spin); spin += d * (1 - Math.exp(-dt * 3)); if (Math.abs(d) < 0.002) spinTo = null; }
    if (old.amount > 0.4 && rig.targetHeight < DEEP_MIN && onEarth) rig.zoomTo(DEEP_MIN); // nobody knows what the streets of the old Earth looked like
    orbitT += calm * Math.min(dt, 0.5) * (0.015 + 0.985 * sstep(8, 90, d0));
    if (onEarth && rig.flight >= 1) rig.carry(turnBy * (1 - 0.55 * sstep(0.6, 2.2, near)) * (1 - sstep(6, 30, near)));
    if (calm && !onEarth && !rig.dragging && t > idleAt) rig.turn(dt * 0.012, 0); // a slow drift, so moons and rings show their depth
    rig.step(Math.min(dt, 9)); world(t, dt);
    const dist = rig.seen, body = solar.bodies.get(here.id)!;
    solar.move(orbitT, t, dist);
    const low = onEarth && rig.flight >= 1 && dist < 1.06, lon = wrap(rig.az - spin), hills = low ? ground.heightAt(rig.el, lon) * sstep(0.045, 0.02, dist - 1) : 0;
    lift += (hills - lift) * (dt >= 1 ? 1 : 1 - Math.exp(-dt * 5));
    fly(dist + lift, dt); settle(body.pos, dist, here.id);
    solar.update(orbitT, t, centre, eye, (size.h * solar.dpr.value) / (2 * Math.tan((FOV * RAD) / 2)));
    const h = eye.clone().sub(home.group.position).length() / solar.grow - 1;
    dress(h, spin);
    const { w, h: hh } = size, up = dist / here.r - 1, tilt = onEarth ? 0.62 * (1 - sstep(0.012, 0.32, up)) + 0.4 * (1 - sstep(0.0004, 0.008, up)) : 0.62 * (1 - sstep(0.012, 0.32, up));
    if (low) ground.update(rig.el, lon, up, up * Math.tan(tilt), uSun.value, { Fire: lv.Fire.value, Farm: lv.Farm.value, City: lv.City.value, Ind: lv.Ind.value, Elec: lv.Elec.value, Net: lv.Net.value, Fut: lv.Fut.value, Ice: lv.Ice.value });
    else { ground.near = false; ground.root.visible = false; }
    earth.visible = !ground.near; // the patch reaches past the horizon
    camera.setViewOffset(w, hh, 0, 0, w, hh); camera.aspect = w / hh;
    camera.fov = w < hh ? (2 * Math.atan(Math.tan((FOV * RAD) / 2) * Math.min(1.75, hh / w))) / RAD : FOV;
    camera.near = clamp(up * 0.2 * here.r, 0.00002, 4); camera.far = 9000;
    camera.position.copy(eye); camera.up.copy(YUP).applyQuaternion(Q); camera.lookAt(0, 0, 0); camera.rotateX(tilt);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    uShow.value = (1 - uHeat.value) * (1 - sstep(5, 9, h)) * sstep(NO_LIGHTS, NO_LIGHTS * 2.2, h); originPts.visible = uShow.value > 0.01;
    draw();
    if (opts.onFrame) opts.onFrame({ focus: here.id, height: up, wide, out: dist / EDGE, km: viewKm(BY_ID.get(here.id)!, Math.tan((camera.fov * RAD) / 2) * camera.aspect * here.r * (Math.max(up, 1e-5) / Math.cos(tilt) + sstep(0.5, 6, up))), labels: labels(h) });
  }
  /** Beside the Earth its axis is up; everywhere else the plane of the planets lies flat. */
  function fly(dist: number, dt: number) {
    const to = rig.focus.id === 'earth' ? sstep(12, 60, dist) : 1; upright += (to - upright) * (dt >= 1 ? 1 : 1 - Math.exp(-dt * (rig.flight < 1 ? 2.2 : 7)));
    Q.slerpQuaternions(ID, ECLIPTIC, upright); eye.set(Math.cos(rig.el) * Math.cos(rig.az), Math.sin(rig.el), -Math.cos(rig.el) * Math.sin(rig.az)).multiplyScalar(dist).applyQuaternion(Q);
  }
  /** Where the eye is centred: on its world; from far away on the Sun; on the way, in between. */
  function settle(at: THREE.Vector3, dist: number, id: string) {
    const r = BY_ID.get(id)!.r; wide = sstep(Math.max(20, r * 7), Math.max(260, r * 30), dist);
    A.copy(at).multiplyScalar(1 - wide);
    if (rig.flight < 1) { if (jumping) { jump.copy(centre).sub(A); jumping = false; } A.addScaledVector(jump, 1 - ease(rig.flight)); }
    centre.copy(A);
  }

  /* ── names on the picture ── */
  const boxes: { id: string; x: number; y: number; w: number; r: number }[] = [];
  function labels(h: number): Label[] {
    const out: Label[] = [], taken: [number, number, number, number][] = []; boxes.length = 0;
    const { w, h: hh } = size, px = hh / (2 * Math.tan((camera.fov * RAD) / 2));
    const on = rig.focus, onR = on.r * (on.id === 'sun' ? 1 : solar.grow);
    const focusAt = solar.bodies.get(on.id)!.group.position;
    /** hidden behind the world in front? */
    const behind = (at: THREE.Vector3, id: string) => { if (id === on.id) return false; W.copy(at).sub(eye); const L = W.length(); W.divideScalar(L); P.copy(focusAt).sub(eye); const s = P.dot(W); return s > 0 && s < L && P.addScaledVector(W, -s).length() < onR; };
    const put = (id: string, text: string, at: THREE.Vector3, ok: boolean, r = 0) => {
      const v = B.copy(at).project(camera), x = (v.x * 0.5 + 0.5) * w, y = (0.5 - v.y * 0.5) * hh, tw = text.length * 7.3 + 22;
      ok = ok && v.z < 1 && Math.abs(v.x) < 0.98 && Math.abs(v.y) < 0.96;
      if (ok) for (const b of taken) if (x < b[2] && x + tw > b[0] && y - 9 < b[3] && y + 9 > b[1]) { ok = false; break; }
      if (ok) taken.push([x - 6, y - 9, x + tw, y + 9]);
      out.push({ id, text, x, y, show: ok }); if (ok || r > 2) boxes.push({ id, x, y, w: ok ? tw : 0, r });
    };
    const near = on.id === 'earth' && h > 0.35 && h < 9;
    const pct = (id: LandmarkId, name: string) => { const g = want.get(id) ?? 0; return g > 0 && g < 0.995 ? `${name} ${Math.max(1, Math.round(g * 100))}%` : name; };
    for (const o of origins) if (o.id === hoverOrigin || o.id === latestOrigin) { turning.localToWorld(dir(o.lat, o.lon, A).multiplyScalar(1.003)); const up = B.copy(A).sub(home.group.position).normalize(); put(`o:${o.id}`, o.name, A, on.id === 'earth' && h < 6 && h > NO_LIGHTS * 1.6 && W.copy(eye).sub(A).normalize().dot(up) > 0.05); }
    if (happening) { turning.localToWorld(dir(happening.lat, happening.lon, A).multiplyScalar(1.02)); const up = B.copy(A).sub(home.group.position).normalize(); put('o:now', happening.name, A, on.id === 'earth' && h > 0.02 && h < 6 && W.copy(eye).sub(A).normalize().dot(up) > 0.05); }
    if (want.get('elevator')) put('elevator', pct('elevator', 'Space elevator'), turning.localToWorld(dir(0, -60, A).multiplyScalar(1.5)), near && !behindEarth(A));
    for (const [id, name, r] of [['ring', 'Orbital ring', 1.16], ['solar', 'Orbital solar power', 2.5]] as const) if (want.get(id)) { marks.get(id)!.obj.localToWorld(A.set(r, 0, 0)); put(id, pct(id, name), A, near && !behindEarth(A)); }
    const works = (['sphere', 'swarm', 'ringworld'] as const).filter(id => want.get(id)).map(id => pct(id, { swarm: 'Dyson swarm', sphere: 'Dyson sphere', ringworld: 'Ringworld' }[id]));
    const spread = Math.max(1, w / 1000);
    for (const q of ORDER) {
      const b = solar.bodies.get(q.id)!, at = A.copy(b.group.position), far = B.copy(at).sub(eye).length(), r = ((q.r * (q.kind === 'star' ? 1 : solar.grow)) / far) * px;
      let ok = r < 46 * spread && !behind(at, q.id);
      if (q.parent && q.parent !== 'sun') { const par = q.parent === on.id || (BY_ID.get(on.id)!.parent === q.parent); ok = ok && par && ((q.d * solar.grow) / far) * px > 34 && wide < 0.2; }
      else ok = ok && (wide > 0.02 || on.id !== 'earth' || h > 9) && (rig.focus.id !== q.id || wide > 0.02);
      const text = q.id === 'sun' && works.length ? works.join(', ') : q.id === 'mars' && want.get('mars') ? pct('mars', 'Living Mars') : q.id === 'moon' && want.get('moon') ? pct('moon', 'Lunar industry') : q.name;
      put(q.id, text, b.group.position, ok, r);
    }
    return out;
  }
  const ORDER = [...WORLDS].sort((a, b) => Number(a.parent !== 'sun' && a.parent !== null) - Number(b.parent !== 'sun' && b.parent !== null) || b.r - a.r);
  const behindEarth = (at: THREE.Vector3) => { W.copy(at).sub(eye); const L = W.length(); W.divideScalar(L); P.copy(home.group.position).sub(eye); const s = P.dot(W); return s < L && P.addScaledVector(W, -s).length() < 1; };

  function reveal(t: number, dt: number, v: RevealView) {
    fit(LADDER[level]); pace(dt * 1000, performance.now()); rested = false;
    world(t, dt);
    solar.move(orbitT, t, v.dist);
    const turn = sunAt() - v.sunLon * RAD;
    centre.copy(home.pos); dir(v.lat, v.lon, eye).multiplyScalar(v.dist).applyAxisAngle(YUP, turn);
    solar.update(orbitT, t, centre, eye, (size.h * solar.dpr.value) / (2 * Math.tan((v.fovDeg * RAD) / 2)));
    ground.near = false; ground.root.visible = false; earth.visible = true;
    dress(v.dist - 1, turn); uFade.value *= 0.62; originPts.visible = false;
    const { w, h: hh } = size;
    camera.setViewOffset(w, hh, 0, v.shift * hh, w, hh); camera.aspect = w / hh; camera.fov = v.fovDeg; camera.near = 0.05; camera.far = 9000;
    camera.position.copy(eye); camera.up.copy(YUP); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    draw();
  }

  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const real = now - last; last = now;
    // close to the ground nothing but the hand moves the picture: once it rests, one frame in full 4K, and the card may rest too
    if (rig.still && rig.focus.id === 'earth' && rig.height < 0.6 && !ground.busy && pulseT === 0 && !old.busy && !solar.changing && !nature.active && spinTo === null && heat === heatTo && now > dirtyUntil) {
      if (rested) return;
      // a heavy one waits until the hand has really stopped, and stays below what would hold up the whole screen
      if (cost > 40) { stillAt ||= now; if (now - stillAt < 500) return; }
      fit(LADDER.find(l => cost * (l / LADDER[0]) ** 2 < 120) ?? LADDER[level]); frame(now / 1000, 0); rested = true; return;
    }
    stillAt = 0; if (rested) rested = false; else pace(real, now);
    fit(LADDER[level]); frame(now / 1000, Math.min(0.1, real / 1000));
    if (outward && rig.flight >= 1 && rig.dist > EDGE * 0.95) { outward = false; opts.onEdge?.(wrap(rig.az), rig.el); }
  };

  /* ── the hand ── */
  const pts = new Map<number, { x: number; y: number }>(); let pinch = 0, downAt = { x: 0, y: 0, t: 0 }, moved = false;
  let trail: { t: number; az: number; el: number }[] = [];
  const touch = () => { idleAt = time.value + 8; dirtyUntil = performance.now() + 300; };
  const local = (e: { clientX: number; clientY: number }) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const ray = new THREE.Raycaster(), globe = new THREE.Sphere(new THREE.Vector3(), 1), ndc = new THREE.Vector2();
  /** the angles, around the focus, of the ground at a point of the screen */
  const groundAt = (x: number, y: number): [number, number] | null => { ndc.set((x / size.w) * 2 - 1, 1 - (y / size.h) * 2); ray.setFromCamera(ndc, camera); globe.radius = rig.focus.r * (rig.focus.id === 'sun' ? 1 : solar.grow) + lift; const p = ray.ray.intersectSphere(globe, P); if (!p) return null; p.applyQuaternion(Qi.copy(Q).invert()).normalize(); return [Math.atan2(-p.z, p.x), Math.asin(clamp(p.y, -1, 1))]; };
  /** on the way out to the galaxy without the hand */
  let outward = false;
  /** already at the edge, and still going out */
  const leaving = (f: number) => { if (f >= 1 || wide < 0.95 || rig.flight < 1 || rig.dist < EDGE * 0.93) return false; opts.onEdge?.(wrap(rig.az), rig.el); return !!opts.onEdge; };
  function zoomAt(f: number, x: number, y: number) {
    touch(); outward = false; if (leaving(f)) return;
    if (f > 1 && wide > 0.12 && rig.flight >= 1) { // far out: come in on whatever is under the hand
      let best: string | null = null, bd = 150;
      for (const b of boxes) { const q = BY_ID.get(b.id); if (!q || (q.parent !== 'sun' && q.parent !== null)) continue; const dd = Math.hypot(b.x - x, b.y - y); if (dd < bd) { bd = dd; best = b.id; } }
      if (best && best !== rig.focus.id) { rig.swap(focusOf(best)); jumping = true; }
    }
    const h0 = rig.targetHeight; rig.zoom(f); const h1 = rig.targetHeight;
    if (wide < 0.02 && rig.flight >= 1 && (f > 1 || h0 < 0.5)) { const g = groundAt(x, y), c = groundAt(size.w / 2, size.h / 2); if (g && c) { const k = clamp(1 - h1 / h0, -0.5, 0.5) * sstep(3.2, 1.2, h0); rig.turn(wrap(g[0] - c[0]) * k, (g[1] - c[1]) * k); } }
  }
  const pick = (x: number, y: number): { origin?: string; body?: string } | null => {
    if (rig.focus.id === 'earth' && rig.height < 6 && rig.height > NO_LIGHTS * 1.6) { let best: string | null = null, bd = 16; for (const o of origins) { turning.localToWorld(dir(o.lat, o.lon, A).multiplyScalar(1.003)); if (behindEarth(A)) continue; const v = B.copy(A).project(camera), dd = Math.hypot((v.x * 0.5 + 0.5) * size.w - x, (0.5 - v.y * 0.5) * size.h - y); if (dd < bd) { bd = dd; best = o.id; } } if (best) return { origin: best }; }
    let best: string | null = null, bd = Infinity;
    for (const b of boxes) { if (!BY_ID.has(b.id)) continue; const inText = b.w > 0 && x > b.x - 8 && x < b.x + b.w && Math.abs(y - b.y) < 13; const dd = Math.hypot(b.x - x, b.y - y) - b.r; if (inText || dd < 14) { const s = inText ? 0 : Math.max(0, dd); if (s < bd) { bd = s; best = b.id; } } }
    return best && (best !== rig.focus.id || wide > 0.02) ? { body: best } : null;
  };
  /** the map of people is on: say what is under the hand */
  const point = (e: PointerEvent | null) => { if (!opts.onPoint) return; const p = e && heatTo && rig.focus.id === 'earth' && rig.flight >= 1 ? local(e) : null, g = p && groundAt(p.x, p.y); if (!g || !p) { if (uPoint.value.w) { uPoint.value.w = 0; opts.onPoint(null); dirtyUntil = performance.now() + 150; } return; } const lat = g[1] / RAD, lon = wrap(g[0] - spin) / RAD; dir(lat, lon, B); uPoint.value.set(B.x, B.y, B.z, 1); dirtyUntil = performance.now() + 150; opts.onPoint({ lat, lon, x: p.x, y: p.y }); };
  const away = () => point(null);
  const hover = (e: PointerEvent) => { point(e); const p = local(e), hit = pick(p.x, p.y); canvas.style.cursor = hit ? 'pointer' : ''; const o = hit?.origin ?? null; if (o !== hoverOrigin) { hoverOrigin = o; dirtyUntil = performance.now() + 150; } };
  const goTo = (id = 'earth', height = STOP[id] ?? 2.6) => {
    spinTo = null; outward = false;
    if (!BY_ID.has(id)) return; touch();
    if (id === rig.focus.id) { rig.zoomTo(height); return; }
    rig.go(focusOf(id), height, solar.bodies.get(id)!.pos.distanceTo(centre)); jumping = true;
    // arrive on the sunny side
    const s = W.copy(solar.bodies.get(id)!.pos).negate(); if (id !== 'earth') s.applyQuaternion(Qi.copy(ECLIPTIC).invert());
    if (id !== 'sun') rig.aim(Math.atan2(-s.z, s.x) - 0.75, 0.28);
    else rig.aim(rig.az, 0.42);
    if (opts.reducedMotion) { rig.snap(); jumping = false; jump.set(0, 0, 0); }
  };
  const down = (e: PointerEvent) => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture?.(e.pointerId); rig.grab(); trail = [];
    if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = false; } else moved = true;
  };
  const move = (e: PointerEvent) => {
    const p = pts.get(e.pointerId); if (!p) { hover(e); return; }
    if (pts.size === 2) { const o = [...pts.entries()].find(([k]) => k !== e.pointerId)![1]; const d = Math.hypot(e.clientX - o.x, e.clientY - o.y), m = local({ clientX: (e.clientX + o.x) / 2, clientY: (e.clientY + o.y) / 2 }); if (pinch) zoomAt(d / pinch, m.x, m.y); pinch = d; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
    if (!moved && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) < 4) return;
    moved = true;
    // the ground stays under the hand
    const k = Math.min(rig.height * 2 * Math.tan((camera.fov * RAD) / 2), 2.4) / size.h, dAz = (-(e.clientX - p.x) * k) / Math.max(0.25, Math.cos(rig.el)), dEl = (e.clientY - p.y) * k;
    rig.turn(dAz, dEl); trail.push({ t: performance.now(), az: dAz, el: dEl }); if (trail.length > 24) trail.shift();
    p.x = e.clientX; p.y = e.clientY; touch();
  };
  const up = (e: PointerEvent) => {
    const was = pts.delete(e.pointerId); pinch = 0; if (pts.size || !was) return;
    const now = performance.now(), recent = trail.filter(q => now - q.t < 90), span = Math.max(16, now - (recent[0]?.t ?? now));
    if (!opts.reducedMotion && recent.length > 1) rig.release((recent.reduce((s, q) => s + q.az, 0) / span) * 1000, (recent.reduce((s, q) => s + q.el, 0) / span) * 1000); else rig.release(0, 0);
    if (!moved && e.type === 'pointerup' && now - downAt.t < 500) { const p = local(e), hit = pick(p.x, p.y); if (hit?.origin) opts.onPick?.(hit.origin); else if (hit?.body) goTo(hit.body); }
  };
  const wheel = (e: WheelEvent) => { e.preventDefault(); const p = local(e), unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1; zoomAt(Math.exp(-clamp(e.deltaY * unit, -160, 160) * (e.ctrlKey ? 0.009 : 0.0026)), p.x, p.y); };
  const twice = (e: MouseEvent) => { const p = local(e); if (!pick(p.x, p.y)) goTo(); };
  const key = (e: KeyboardEvent) => {
    const s = Math.min(rig.height, 1.6) * 0.16;
    if (e.key === 'ArrowLeft') rig.turn(-s, 0); else if (e.key === 'ArrowRight') rig.turn(s, 0); else if (e.key === 'ArrowUp') rig.turn(0, s); else if (e.key === 'ArrowDown') rig.turn(0, -s);
    else if (e.key === '+' || e.key === '=') rig.zoom(1.5); else if (e.key === '-') { if (!leaving(1 / 1.5)) rig.zoom(1 / 1.5); } else if (e.key === '0') goTo(); else return;
    e.preventDefault(); e.stopPropagation(); touch();
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('pointerleave', away); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', key); canvas.addEventListener('dblclick', twice);
  const ro = new ResizeObserver(() => resize()); ro.observe(canvas);
  resize();
  // build the shaders off the main thread where the browser can, so the page never freezes for them
  await solar.bake(renderer);
  const shown: [THREE.Object3D, boolean][] = [], drawn: THREE.Object3D[] = [];
  scene.traverse(o => { shown.push([o, o.visible]); o.visible = true; if ((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine) drawn.push(o); });
  const programs: Promise<unknown>[] = [ground.warm()]; for (const o of drawn) { await rest(); programs.push(renderer.compileAsync(o, camera, scene)); }
  const built = await Promise.race([Promise.all(programs).then(() => true, () => false), new Promise<boolean>(r => setTimeout(() => r(false), 15000))]);
  for (const t of Object.values(T)) { await rest(true); renderer.initTexture(t); letGo(t); }
  // a driver finishes a program, and takes in a shape, only when it is first drawn: one pixel of each thing, one thing at a time
  if (built) await ground.once(async () => {
    for (const o of drawn) o.layers.set(1);
    for (const o of drawn) { await rest(true); o.layers.set(0); renderer.setScissor(0, 0, 1, 1); renderer.setScissorTest(true); renderer.render(scene, camera); renderer.setScissorTest(false); o.layers.set(1); }
    for (const o of drawn) o.layers.set(0);
  });
  for (const [o, v] of shown) o.visible = v;
  await rest(true);
  let maps = false;

  const api: EarthScene = {
    setState(l, on, instant) {
      Object.assign(goal, { Ice: l.ice, Fire: l.fire, Farm: l.farm, City: l.city, Ind: l.industry, Elec: l.electric, Net: l.network, Fut: l.future, Sys: l.system });
      want.clear(); for (const [id, g] of on) want.set(id, g);
      if (instant) { for (const k of Object.keys(goal)) lv[k].value = goal[k]; for (const id of [...marks.keys(), ...AWAY]) grown.set(id, want.get(id) ?? 0); }
      dirtyUntil = performance.now() + (instant ? 300 : 3000);
    },
    setOrigins(list, latest) {
      origins = list.slice(0, ORIGINS); latestOrigin = latest;
      const pos = oGeo.getAttribute('position') as THREE.BufferAttribute, big = oGeo.getAttribute('big') as THREE.BufferAttribute;
      origins.forEach((o, i) => { dir(o.lat, o.lon, P).multiplyScalar(1.003); pos.setXYZ(i, P.x, P.y, P.z); big.setX(i, o.id === latest ? 1 : 0); });
      pos.needsUpdate = true; big.needsUpdate = true; oGeo.setDrawRange(0, origins.length); dirtyUntil = performance.now() + 200;
    },
    pulse(a, o) { if (opts.reducedMotion) return; dir(a, o, A); uPulse.value.set(A.x, A.y, A.z, 0.001); pulseT = 0.001; },
    lookAt(a, o, height, instant, night) {
      if (instant) {
        if (rig.focus.id !== 'earth') { rig.go(focusOf('earth'), HOME, 1); rig.snap(); jumping = false; }
        solar.move(orbitT, time.value, 3); upright = 0;
        const az = sunAt() - (night ? 165 : 52) * RAD; spin = az - o * RAD; rig.aim(az, a * RAD, height ?? HOME); rig.snap();
      } else { if (rig.focus.id !== 'earth') goTo(); rig.aim(spin + o * RAD, a * RAD, height); }
      touch();
    },
    visit(a, o, height) {
      if (rig.focus.id !== 'earth') goTo();
      const az = sunAt() - 48 * RAD; spinTo = spin + wrap(az - o * RAD - spin); rig.aim(az, clamp(a, -78, 78) * RAD * 0.96, height);
      if (opts.reducedMotion) { spin = spinTo; spinTo = null; rig.snap(); }
      touch(); idleAt = time.value + 20;
    },
    setOld(view, instant) { old.set(view, instant || opts.reducedMotion); dirtyUntil = performance.now() + 2500; },
    setPast(id, look) { solar.setPast(id, look, opts.reducedMotion); dirtyUntil = performance.now() + 2500; },
    event(e) { happening = e; nature.play(e ? { k: e.k, at: dir(e.lat, e.lon, new THREE.Vector3()), z: e.z } : null); dirtyUntil = performance.now() + 400; },
    leave() { spinTo = null; touch(); outward = true; if (rig.focus.id === 'sun') rig.zoomTo(EDGE / rig.focus.r); else { rig.go(focusOf('sun'), EDGE / BY_ID.get('sun')!.r, centre.length() + 1); jumping = true; rig.aim(rig.az, 0.42); } if (opts.reducedMotion) { rig.snap(); jumping = false; jump.set(0, 0, 0); } },
    comeIn(az, el, id) {
      spinTo = null; outward = false; if (rig.focus.id !== 'sun') rig.go(focusOf('sun'), EDGE, 1); rig.aim(az, el); rig.zoomTo(EDGE); rig.snap(); jumping = false; jump.set(0, 0, 0); upright = 1; wide = 1; touch();
      if (id) goTo(id); else rig.zoomTo((EDGE * 0.7) / rig.focus.r);
    },
    landAt: (lat, lon) => old.landAt(lat, lon),
    setCrowd(map) {
      heatTo = map ? 1 : 0; dirtyUntil = performance.now() + 400; if (!map) { uPoint.value.w = 0; return; }
      const t0 = tCrowd.value; uTowns.value = map.towns; uSpread.value = map.spread;
      if (t0.image.width === map.w && t0.image.data === map.data) { t0.needsUpdate = true; return; }
      const t = new THREE.DataTexture(map.data, map.w, map.h, THREE.RGFormat); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; tCrowd.value = t; t0.dispose();
    },
    setTaken(x) { solar.setTaken(x); dirtyUntil = performance.now() + 300; },
    goTo, zoomBy(f) { rig.zoom(f); touch(); },
    resize, frame, reveal,
    start() {
      if (!maps) { maps = true; const go = () => solar.loadMaps(opts.solarMaps); const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback; if (ric) ric(go, { timeout: 2500 }); else setTimeout(go, 800); }
      if (!raf) { rested = false; dirtyUntil = performance.now() + 400; last = performance.now(); raf = requestAnimationFrame(loop); }
    },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      api.stop(); ro.disconnect(); canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); canvas.removeEventListener('pointerleave', away); tCrowd.value.dispose(); canvas.removeEventListener('wheel', wheel); canvas.removeEventListener('keydown', key); canvas.removeEventListener('dblclick', twice);
      solar.dispose(); for (const x of trash) x.dispose(); for (const t of Object.values(T)) t.dispose(); renderer.dispose();
    },
  };
  return api;
}
