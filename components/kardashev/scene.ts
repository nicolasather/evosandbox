import * as THREE from 'three';
import type { LandmarkId, Levels } from '@/lib/kardashev/features';
import { AIR_FRAG, CLOUD_FRAG, EARTH_FRAG, PLANET_FRAG, PLANET_VERT, SPHERE_VERT, SUN_FRAG } from './shaders';

/* The 3D model, with no React in it: Earth at the origin (radius 1), the rest of the solar system around the Sun.
   Distances and planet sizes are COMPRESSED so that everything can be seen; the order and the look are right, the scale is not. */

export interface TextureUrls { day: string; water: string; elevation: string; lights: string; clouds: string }
export interface Label { id: string; text: string; x: number; y: number; show: boolean }
export interface FrameInfo { zoom: number; /** width of the view at the ground, km; null once the whole Earth fits */ viewKm: number | null; labels: Label[] }
export interface Origin { id: string; name: string; lat: number; lon: number }
/** The globe reveal's camera (lib/world/geo.ts): the disc's size on screen, and how far the picture is lifted. */
export interface RevealView { lat: number; lon: number; dist: number; fovDeg: number; shift: number; sunLon: number }

export const MAX_ZOOM = 500;
export const MIN_ZOOM = 0.0016;
const H1 = 2.3; // height above the ground at zoom x1, in Earth radii
const FOV = 40;
const SUN_DIST = 130;
const RAD = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dir = (lat: number, lon: number, out = new THREE.Vector3()) => out.set(Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.sin(lat * RAD), -Math.cos(lat * RAD) * Math.sin(lon * RAD));
function rng(seed: number) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/** lat, lon of big cities: where routes start and end, and where a discovery ripples from. */
const CITIES: [number, number][] = [[40.7, -74], [34, -118.2], [41.9, -87.6], [19.4, -99.1], [-23.5, -46.6], [-34.6, -58.4], [4.7, -74.1], [51.5, -0.1], [48.9, 2.3], [52.5, 13.4], [40.4, -3.7], [41.9, 12.5], [55.8, 37.6], [41, 29], [30, 31.2], [6.5, 3.4], [-1.3, 36.8], [-26.2, 28], [25.2, 55.3], [24.9, 67], [28.6, 77.2], [19, 72.9], [23.8, 90.4], [13.8, 100.5], [21, 105.8], [10.8, 106.7], [1.35, 103.8], [-6.2, 106.8], [22.3, 114.2], [31.2, 121.5], [39.9, 116.4], [37.6, 127], [35.7, 139.7], [14.6, 121], [-33.9, 151.2], [-36.8, 174.8], [49.3, -123.1], [64.1, -21.9], [21.3, -157.9], [-12, -77]];

const PLANETS = [
  { id: 'Mercury', r: 0.5, d: 40, a: 210, A: '#6f655b', B: '#a39788', C: '#4b443d', bands: 0, kind: 1 },
  { id: 'Venus', r: 0.95, d: 82, a: 300, A: '#b88a4e', B: '#e6cd9a', C: '#cda868', bands: 5, kind: 0 },
  { id: 'Mars', r: 0.7, d: 190, a: 58, A: '#7b371d', B: '#bb6a3c', C: '#dba679', bands: 0, kind: 2 },
  { id: 'Jupiter', r: 6, d: 290, a: 128, A: '#8e6345', B: '#d9c5a5', C: '#b9835b', bands: 19, kind: 0 },
  { id: 'Saturn', r: 5, d: 390, a: 330, A: '#b49a6c', B: '#e3d3a8', C: '#caa978', bands: 15, kind: 0 },
  { id: 'Uranus', r: 3, d: 480, a: 20, A: '#8fc0c6', B: '#b4dade', C: '#a1ced3', bands: 3, kind: 0 },
  { id: 'Neptune', r: 2.9, d: 565, a: 240, A: '#31559e', B: '#5b86cc', C: '#87a9de', bands: 6, kind: 0 },
] as const;

export interface EarthScene {
  setState(levels: Levels, landmarks: ReadonlyMap<LandmarkId, number>, instant?: boolean): void;
  setOrigins(list: readonly Origin[], latest: string | null): void;
  /** a ripple from a place (or from a city in view) */
  pulse(lat?: number, lon?: number): void;
  zoomTo(zoom: number): void;
  zoomBy(factor: number): void;
  lookAt(lat: number, lon: number, zoom?: number, instant?: boolean): void;
  resize(): void;
  /** draw one frame of the free view at a given time, in seconds */
  frame(t: number, dt?: number): void;
  /** draw one frame of the globe reveal */
  reveal(t: number, dt: number, v: RevealView): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

export async function createEarthScene(canvas: HTMLCanvasElement, urls: TextureUrls, opts: { onFrame?: (f: FrameInfo) => void; onLoad?: (done: number, total: number) => void; reducedMotion?: boolean; /** the graphics driver took the picture away */ onLost?: () => void; /** 0 = fast graphics … 3 = slow: where to start on the resolution ladder */ tier?: number } = {}): Promise<EarthScene> {
  if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) throw new Error('no WebGL 2');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor('#050506');
  const lost = (e: Event) => { e.preventDefault(); opts.onLost?.(); };
  canvas.addEventListener('webglcontextlost', lost);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  let loaded = 0;
  const names = Object.keys(urls) as (keyof TextureUrls)[];
  const loader = new THREE.TextureLoader();
  const T = Object.fromEntries(await Promise.all(names.map(async n => {
    const t = await loader.loadAsync(urls[n]);
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = aniso;
    if (n === 'day') t.colorSpace = THREE.SRGBColorSpace; else t.format = THREE.RedFormat;
    opts.onLoad?.(++loaded, names.length);
    return [n, t] as const;
  }))) as Record<keyof TextureUrls, THREE.Texture>;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 4000);
  const sunDir = new THREE.Vector3(1, 0, 0);
  const sunPos = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  const time = { value: 0 };
  const uSun = { value: sunDir };
  const uCam = { value: camPos };
  const uSunPos = { value: sunPos };
  const lv: Record<string, { value: number }> = Object.fromEntries(['Ice', 'Fire', 'Farm', 'City', 'Ind', 'Elec', 'Net', 'Fut'].map(k => [k, { value: k === 'Ice' ? 1 : 0 }]));
  const goal: Record<string, number> = { Ice: 1, Fire: 0, Farm: 0, City: 0, Ind: 0, Elec: 0, Net: 0, Fut: 0 };
  const uPulse = { value: new THREE.Vector4(0, 1, 0, 0) };
  const trash: { dispose(): void }[] = [];
  const keep = <X extends { dispose(): void }>(x: X): X => { trash.push(x); return x; };

  /* Earth, clouds, air */
  const ball = keep(new THREE.SphereGeometry(1, 512, 256));
  const ballLo = keep(new THREE.SphereGeometry(1, 96, 64));
  const earth = new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({
    vertexShader: SPHERE_VERT, fragmentShader: EARTH_FRAG,
    uniforms: { tDay: { value: T.day }, tWater: { value: T.water }, tElev: { value: T.elevation }, tLights: { value: T.lights }, uSun, uCam, uTime: time, uPulse, ...Object.fromEntries(Object.entries(lv).map(([k, v]) => [`u${k}`, v])) },
  })));
  scene.add(earth);
  const uFade = { value: 1 };
  const clouds = new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: CLOUD_FRAG, transparent: true, depthWrite: false, uniforms: { tClouds: { value: T.clouds }, uSun, uFade, uTime: time } })));
  clouds.scale.setScalar(1.0035);
  clouds.renderOrder = 2;
  scene.add(clouds);
  const air = new THREE.Mesh(ballLo, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: AIR_FRAG, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uSun, uCam } })));
  air.scale.setScalar(1.07);
  air.renderOrder = 3;
  scene.add(air);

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
  const uAmt = { value: 0 }; const uDpr = { value: 1 };
  const sats = new THREE.Points(satGeo, keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: time, uAmt, uDpr, uSun },
    vertexShader: `attribute vec4 orb; attribute vec2 orb2; uniform float uTime,uAmt,uDpr; uniform vec3 uSun; varying float vA;
      void main(){ float a=orb.w+uTime*orb2.y; vec3 q=vec3(cos(a),0.,sin(a))*orb.x; float ci=cos(orb.y),si=sin(orb.y); q=vec3(q.x,-q.z*si,q.z*ci); float c=cos(orb.z),s=sin(orb.z); q=vec3(q.x*c+q.z*s,q.y,-q.x*s+q.z*c);
      float sh=dot(q,uSun); float lit=sh>0.||length(q-uSun*sh)>1.?1.:.22; vA=step(orb2.x,uAmt)*lit; vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(uDpr*4.2/-v.z,uDpr*1.1,uDpr*3.2); }`,
    fragmentShader: `varying float vA; void main(){ if(vA<.01)discard; gl_FragColor=vec4(.93,.91,.86,vA*.85); }`,
  })));
  sats.frustumCulled = false;
  scene.add(sats);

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
  scene.add(arcs);

  /* where each major invention was made: small open squares on the ground */
  const ORIGINS = 256;
  const oGeo = keep(new THREE.BufferGeometry());
  oGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ORIGINS * 3), 3)); oGeo.setAttribute('big', new THREE.BufferAttribute(new Float32Array(ORIGINS), 1)); oGeo.setDrawRange(0, 0);
  const uShow = { value: 1 };
  const originPts = new THREE.Points(oGeo, keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uDpr, uShow },
    vertexShader: 'attribute float big; uniform float uDpr; varying float vB; void main(){ vB=big; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=uDpr*(big>.5?11.:7.); }',
    fragmentShader: 'uniform float uShow; varying float vB; void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; float m=max(q.x,q.y); float e=smoothstep(.62,.7,m); float c=vB>.5?1.-smoothstep(.22,.3,m):0.; float a=max(e,c); if(a<.05)discard; gl_FragColor=vec4(.96,.76,.5,a*uShow*(vB>.5?1.:.72)); }',
  })));
  originPts.frustumCulled = false; originPts.renderOrder = 5;
  scene.add(originPts);
  let origins: Origin[] = [], latestOrigin: string | null = null, hoverOrigin: string | null = null;

  /* structures; each grows in when its item is crafted */
  const steel = keep(new THREE.MeshStandardMaterial({ color: '#b9b4aa', roughness: 0.5, metalness: 0.55 }));
  const dark = keep(new THREE.MeshStandardMaterial({ color: '#1b2238', roughness: 0.35, metalness: 0.6 }));
  const lamp = keep(new THREE.MeshBasicMaterial({ color: '#efe7d6' }));
  const sunLight = new THREE.DirectionalLight('#fff4e4', 3.4);
  scene.add(sunLight, new THREE.AmbientLight('#8fa3c4', 0.32));
  const box = keep(new THREE.BoxGeometry(1, 1, 1));
  const marks = new Map<LandmarkId, { obj: THREE.Object3D; want: number }>();
  const mark = (id: LandmarkId, obj: THREE.Object3D, parent: THREE.Object3D = scene) => { obj.visible = false; parent.add(obj); marks.set(id, { obj, want: 0 }); };
  const grown = new Map<LandmarkId, number>();
  /** a ring made of segments that can be built up along its length */
  const hoop = (radius: number, tube: number, m: THREE.Material, seg = 720) => { const c = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2); const g = keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.getPoints(180).slice(0, 180).map(p => new THREE.Vector3(p.x, p.y, 0)), true), seg, tube, 6, true)); const o = new THREE.Mesh(g, m); o.userData.full = g.index!.count; o.userData.unit = 36; return o; };
  const place = (g: THREE.InstancedMesh, i: number, pos: THREE.Vector3, look: THREE.Vector3, s: [number, number, number]) => { const o = new THREE.Object3D(); o.position.copy(pos); o.lookAt(look); o.scale.set(...s); o.updateMatrix(); g.setMatrixAt(i, o.matrix); };
  const O = new THREE.Vector3();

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
    const cars = new THREE.Group(); cars.name = 'cars'; for (let i = 0; i < 7; i++) { const k = new THREE.Mesh(box, lamp); k.scale.setScalar(0.0052); cars.add(k); } g.add(cars); mark('elevator', g);
  }
  { // orbital ring: two rails, deck modules and tethers
    const g = new THREE.Group(); for (const z of [-0.011, 0.011]) { const m = hoop(1.16, 0.0014, steel); m.position.z = z; g.add(m); }
    const N = 540; const deck = new THREE.InstancedMesh(box, steel, N), pan = new THREE.InstancedMesh(box, dark, N), lit = new THREE.InstancedMesh(box, lamp, N);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; const v = new THREE.Vector3(Math.cos(a), Math.sin(a), 0).multiplyScalar(1.16); place(deck, i, v, O, [0.019, i % 9 ? 0.0085 : 0.012, i % 9 ? 0.003 : 0.012]); place(pan, i, v.clone().setZ(i % 2 ? 0.026 : -0.026), O, [0.024, 0.0085, 0.0006]); place(lit, i, v.clone().multiplyScalar(0.9984), O, [0.0022, 0.0022, 0.0012]); }
    for (const x of [deck, pan, lit]) x.userData.full = N;
    g.add(deck, pan, lit); g.rotation.x = Math.PI / 2 - 0.12; mark('ring', g);
  }
  { // solar power stations, high above the equator
    const N = 72; const pan = new THREE.InstancedMesh(box, dark, N * 2), hub = new THREE.InstancedMesh(box, steel, N);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; const v = new THREE.Vector3(Math.cos(a) * 2.5, 0.05 * Math.sin(a * 5), Math.sin(a) * 2.5); const up = new THREE.Vector3(0, 0.032, 0); place(hub, i, v, O, [0.004, 0.09, 0.004]); place(pan, i * 2, v.clone().add(up), O, [0.055, 0.03, 0.001]); place(pan, i * 2 + 1, v.clone().sub(up), O, [0.055, 0.03, 0.001]); }
    pan.userData.full = N * 2; hub.userData.full = N;
    const g = new THREE.Group(); g.add(pan, hub); g.rotation.z = 0.35; mark('solar', g);
  }

  /* solar system */
  const sky = new THREE.Group(); // turns so that the Sun is where the light says
  scene.add(sky);
  const uOrbit = { value: 0 };
  const planetMat = (a: string, b: string, c: string, bands: number, kind: number) => keep(new THREE.ShaderMaterial({ vertexShader: PLANET_VERT, fragmentShader: PLANET_FRAG, uniforms: { uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uC: { value: new THREE.Color(c) }, uSunPos, uBands: { value: bands }, uAmt: { value: 0 }, uKind: { value: kind } } }));
  const sun = new THREE.Group(); sun.position.set(SUN_DIST, 0, 0); sky.add(sun);
  const sunBall = new THREE.Mesh(ballLo, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: SUN_FRAG, uniforms: { uTime: time, uCam } }))); sunBall.scale.setScalar(9); sun.add(sunBall);
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!; const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,240,214,1)'); g.addColorStop(0.16, 'rgba(255,214,158,.55)'); g.addColorStop(0.4, 'rgba(255,170,100,.12)'); g.addColorStop(1, 'rgba(255,150,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return keep(new THREE.CanvasTexture(c)); })();
  const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }))); glow.scale.setScalar(52); sun.add(glow);
  const lineMat = keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uOrbit }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float uOrbit; void main(){gl_FragColor=vec4(.91,.9,.87,.34*uOrbit);}' }));
  const orbit = (r: number, parent: THREE.Object3D) => { const p: number[] = []; for (let i = 0; i <= 256; i++) { const a = (i / 256) * Math.PI * 2; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.Line(g, lineMat); l.frustumCulled = false; parent.add(l); };
  orbit(SUN_DIST, sun);
  const places: { id: string; obj: THREE.Object3D }[] = [{ id: 'Sun', obj: sun }, { id: 'Earth', obj: earth }];
  let marsMat: THREE.ShaderMaterial | null = null;
  const balls: { m: THREE.Object3D; r: number }[] = [];
  for (const q of PLANETS) {
    orbit(q.d, sun);
    const m = planetMat(q.A, q.B, q.C, q.bands, q.kind); if (q.id === 'Mars') marsMat = m;
    const b = new THREE.Mesh(ballLo, m); b.scale.setScalar(q.r); b.position.set(Math.cos(q.a * RAD) * q.d, 0, Math.sin(q.a * RAD) * q.d); b.rotation.z = 0.35; sun.add(b); balls.push({ m: b, r: q.r }); places.push({ id: q.id, obj: b });
    if (q.id === 'Saturn') {
      const rg = keep(new THREE.RingGeometry(1.25, 2.3, 160, 1));
      const rm = keep(new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: 'varying float r; void main(){r=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float r; void main(){float t=(r-1.25)/1.05;float a=(.55+.35*sin(t*60.)*sin(t*23.))*smoothstep(0.,.08,t)*smoothstep(1.,.94,t);a*=1.-.9*smoothstep(.03,.0,abs(t-.68));gl_FragColor=vec4(vec3(.82,.74,.58)*.85,a*.85);}' }));
      const ring = new THREE.Mesh(rg, rm); ring.rotation.x = 1.25; b.add(ring);
    }
  }
  const moonMat = planetMat('#5d5b58', '#a09d97', '#3b3a39', 0, 1);
  const moon = new THREE.Mesh(ballLo, moonMat); moon.scale.setScalar(0.273); scene.add(moon); places.push({ id: 'Moon', obj: moon });

  { // Dyson swarm and sphere, ringworld: around the Sun
    const N = 5200; const inst = new THREE.InstancedMesh(box, keep(new THREE.MeshBasicMaterial({ color: '#8a7a5c' })), N);
    for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.39996, s = Math.sqrt(1 - y * y), r = 15 + (i % 5) * 0.7; place(inst, i, new THREE.Vector3(Math.cos(a) * s * r, y * r, Math.sin(a) * s * r), O, [0.34, 0.34, 0.03]); }
    inst.userData.full = N; mark('swarm', inst, sun);
    const shell = new THREE.LineSegments(keep(new THREE.EdgesGeometry(keep(new THREE.IcosahedronGeometry(22, 6)), 0.1)), keep(new THREE.LineBasicMaterial({ color: '#cbbd9f', transparent: true, opacity: 0.5 }))); shell.userData.full = shell.geometry.getAttribute('position').count; shell.userData.unit = 2; mark('sphere', shell, sun);
    const rw = new THREE.Group(); const band = new THREE.Mesh(keep(new THREE.CylinderGeometry(29, 29, 2.2, 240, 1, true)), keep(new THREE.MeshBasicMaterial({ color: '#6f7a63', side: THREE.DoubleSide }))); band.userData.full = band.geometry.index!.count; band.userData.unit = 6; rw.add(band); for (const y of [-1.1, 1.1]) { const e = hoop(29, 0.1, lamp, 240); e.rotation.x = Math.PI / 2; e.position.y = y; rw.add(e); } rw.rotation.z = 0.2; mark('ringworld', rw, sun);
  }

  { // stars
    const N = 7000; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { let y = R() * 2 - 1; const a = R() * 6.2832; if (i % 3 === 0) y *= 0.16; const s = Math.sqrt(1 - y * y); const v = new THREE.Vector3(Math.cos(a) * s, y, Math.sin(a) * s).applyAxisAngle(new THREE.Vector3(1, 0, 0.3).normalize(), 1.05).multiplyScalar(2600); pos.set([v.x, v.y, v.z], i * 3); const b = 0.16 + Math.pow(R(), 7) * 0.84, t = R(); col.set([b * (0.86 + t * 0.14), b * 0.93, b * (1.02 - t * 0.2)], i * 3); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const st = new THREE.Points(g, keep(new THREE.PointsMaterial({ size: 1.15, sizeAttenuation: false, vertexColors: true, depthWrite: false }))); st.frustumCulled = false; sky.add(st);
  }

  /* camera */
  let lat = 22, lon = 20, h = H1, wLat = 22, wLon = 20, wH = H1;
  let sunLon = 78, dragging = false, idleAt = 0, raf = 0, last = 0, pulseT = 0, dirtyUntil = 0;
  const moonAmt = { on: 0, want: 0 }, marsAmt = { on: 0, want: 0 };
  const heightOf = (z: number) => H1 / clamp(z, MIN_ZOOM, MAX_ZOOM);
  const V = new THREE.Vector3(), W = new THREE.Vector3();

  /* Resolution. 4K is the rule. On a computer that cannot move 4K smoothly the picture drops while it moves and is drawn again
     in full 4K the moment it rests. */
  const LADDER = [3840, 2560, 1600, 1100];
  let level = clamp(Math.round(opts.tier ?? 0), 0, 3), long = 0, size = { w: 0, h: 0 }, avg = 16, rested = false;
  function fit(target: number) {
    const w = canvas.clientWidth || 1, hh = canvas.clientHeight || 1;
    if (target === long && w === size.w && hh === size.h) return;
    long = target; size = { w, h: hh };
    const ratio = target / Math.max(w, hh);
    renderer.setPixelRatio(ratio); renderer.setSize(w, hh, false);
    uDpr.value = ratio;
  }
  const resize = () => { rested = false; dirtyUntil = performance.now() + 400; fit(LADDER[level]); };
  /** Frames slower than about 28 a second step down the ladder, never back up while the page is open. */
  const measure = (ms: number) => { if (ms > 400) return; avg = avg * 0.92 + ms * 0.08; if (avg > 36 && level < LADDER.length - 1) { level++; avg = 20; } };

  function world(t: number, dt: number) {
    time.value = t;
    const ease = dt >= 1 ? 1 : 1 - Math.exp(-dt * 2.4);
    for (const k of Object.keys(goal)) lv[k].value += (goal[k] - lv[k].value) * ease;
    const ma = t * 0.012 + 2.4; moon.position.set(Math.cos(ma) * 7.4, 0.5 * Math.sin(ma), Math.sin(ma) * 7.4);
    for (const [id, m] of marks) {
      const g = (grown.get(id) ?? 0) + (m.want - (grown.get(id) ?? 0)) * ease; grown.set(id, g < 0.002 ? 0 : g);
      m.obj.visible = g >= 0.002; if (!m.obj.visible) continue;
      m.obj.traverse(o => {
        const full = o.userData.full as number | undefined; if (!full) return;
        if (o instanceof THREE.InstancedMesh) o.count = Math.max(1, Math.round(full * g));
        else (o as THREE.Mesh).geometry.setDrawRange(0, Math.max(1, Math.round((full * g) / (o.userData.unit as number))) * (o.userData.unit as number));
      });
      if (id === 'elevator' || id === 'station') m.obj.scale.setScalar(Math.min(1, 0.3 + g));
    }
    for (const [a, mat] of [[moonAmt, moonMat], [marsAmt, marsMat]] as const) { a.on += (a.want - a.on) * ease; if (mat) mat.uniforms.uAmt.value = a.on; }
    marks.get('station')!.obj.rotation.y = t * 0.068; marks.get('ring')!.obj.rotation.z = t * 0.01; marks.get('solar')!.obj.rotation.y = t * 0.008;
    marks.get('elevator')!.obj.getObjectByName('cars')!.children.forEach((c, i) => c.position.copy(dir(0, -60, P)).multiplyScalar(1.01 + ((t * 0.02 + i / 7) % 1) * 2.15));
    if (pulseT > 0) { pulseT += dt / 2.6; if (pulseT >= 1) pulseT = 0; uPulse.value.w = pulseT; }
  }

  /** Everything that depends on where the eye is. `height` is above the ground, in Earth radii. */
  function look(height: number, sun: number, sunLat: number, near: number) {
    dir(sunLat, sun, sunDir);
    if (height > 12) sunDir.lerp(V.copy(sunDir).setY(0).normalize(), sstep(12, 45, height)).normalize();
    sky.quaternion.setFromUnitVectors(V.set(1, 0, 0), sunDir); sunPos.copy(sunDir).multiplyScalar(SUN_DIST); sunLight.position.copy(sunDir).multiplyScalar(50);
    camera.near = near; camera.far = 5200;
    uFade.value = sstep(0.022, 0.11, height) * (1 - 0.12 * lv.Ind.value); clouds.visible = uFade.value > 0.01;
    uOrbit.value = sstep(9, 60, height);
    for (const b of balls) b.m.scale.setScalar(b.r * (1 + 1.6 * sstep(60, 400, height))); // enlarged in the wide view, or they would be dots
    uAmt.value = clamp(lv.Net.value * 0.75 + lv.Fut.value * 0.5, 0, 1); sats.visible = uAmt.value > 0.001 && height < 60;
    uArc.value.set(lv.Elec.value * 0.9, lv.Net.value * 0.7, sstep(0.05, 0.5, height) * (1 - sstep(6, 14, height))); arcs.visible = uArc.value.z > 0.01 && uArc.value.x + uArc.value.y > 0.01;
  }

  function frame(t: number, dt = 0.016) {
    const ease = dt >= 1 ? 1 : 1 - Math.exp(-dt * 7);
    if (!opts.reducedMotion && level === 0 && !dragging && t > idleAt) wLon += dt * 1.1 * Math.min(1, wH / 1.2);
    h = Math.exp(Math.log(h) + (Math.log(wH) - Math.log(h)) * ease); lat += (wLat - lat) * ease; lon += (wLon - lon) * ease;
    if (!opts.reducedMotion && dt < 1) sunLon -= dt * 0.5; // a day in twelve minutes: turn the globe to cross into the night
    world(t, dt);
    look(h, sunLon, 9, clamp(h * 0.2, 0.0004, 4));
    const centre = V.copy(sunPos).multiplyScalar(sstep(20, 260, h));
    dir(lat, lon, camPos).multiplyScalar(1 + h).add(centre);
    const { w, h: hh } = size;
    camera.setViewOffset(w, hh, 0, 0, w, hh); camera.aspect = w / hh;
    camera.fov = w < hh ? (2 * Math.atan(Math.tan((FOV * RAD) / 2) * Math.min(1.75, hh / w))) / RAD : FOV;
    camera.position.copy(camPos); camera.up.set(0, 1, 0); camera.lookAt(centre); camera.rotateX((1 - sstep(0.012, 0.32, h)) * 0.62);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    uShow.value = 1 - sstep(5, 9, h); originPts.visible = uShow.value > 0.01;
    renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame({ zoom: H1 / h, viewKm: h < 1.6 ? 2 * h * Math.tan((camera.fov * RAD) / 2) * camera.aspect * 6371 : null, labels: labels() });
  }

  function labels(): Label[] {
    const out: Label[] = [];
    const put = (id: string, text: string, at: THREE.Vector3, on: boolean, ground = false) => {
      // a point on the ground is hidden by the Earth's own edge
      if (on && ground && W.copy(camPos).sub(at).normalize().dot(P.copy(at).normalize()) < 0.05) on = false;
      const v = W.copy(at).project(camera); out.push({ id, text, x: (v.x * 0.5 + 0.5) * 100, y: (0.5 - v.y * 0.5) * 100, show: on && v.z < 1 && Math.abs(v.x) < 0.99 && Math.abs(v.y) < 0.99 });
    };
    const A1 = new THREE.Vector3();
    const wide = h > 14, near = h > 0.35 && h < 9;
    const pct = (id: LandmarkId, name: string) => { const g = marks.get(id)?.want ?? (id === 'moon' ? moonAmt.want : marsAmt.want); return g > 0 && g < 0.995 ? `${name} ${Math.max(1, Math.round(g * 100))}%` : name; };
    const starWork = (['swarm', 'sphere', 'ringworld'] as const).filter(id => marks.get(id)!.want > 0).map(id => pct(id, { swarm: 'Dyson swarm', sphere: 'Dyson sphere', ringworld: 'Ringworld' }[id]));
    for (const p of places) {
      p.obj.getWorldPosition(A1);
      const text = p.id === 'Sun' && starWork.length ? starWork.join(', ') : p.id === 'Mars' && marsAmt.want > 0 ? pct('mars', 'Living Mars') : p.id === 'Moon' && moonAmt.want > 0 ? pct('moon', 'Lunar industry') : p.id;
      put(p.id, text, A1, p.id === 'Moon' ? h > 2 && h < 60 : wide);
    }
    if (marks.get('elevator')!.want > 0) put('elevator', pct('elevator', 'Space elevator'), dir(0, -60, A1).multiplyScalar(1.5), near);
    if (marks.get('ring')!.want > 0) { marks.get('ring')!.obj.localToWorld(A1.set(1.16, 0, 0)); put('ring', pct('ring', 'Orbital ring'), A1, near && A1.dot(W.copy(camPos).normalize()) > 0); }
    if (marks.get('solar')!.want > 0) { marks.get('solar')!.obj.localToWorld(A1.set(2.5, 0, 0)); put('solar', pct('solar', 'Orbital solar power'), A1, near && A1.dot(W.copy(camPos).normalize()) > 0); }
    for (const o of origins) if (o.id === hoverOrigin || o.id === latestOrigin) put(`o:${o.id}`, o.name, dir(o.lat, o.lon, A1).multiplyScalar(1.003), h < 6, true);
    return out;
  }

  function reveal(t: number, dt: number, v: RevealView) {
    fit(LADDER[Math.max(1, level)]); measure(dt * 1000); rested = false;
    world(t, dt); look(v.dist - 1, v.sunLon, 12, 0.05); uFade.value *= 0.62; originPts.visible = false;
    dir(v.lat, v.lon, camPos).multiplyScalar(v.dist);
    const { w, h: hh } = size;
    camera.setViewOffset(w, hh, 0, v.shift * hh, w, hh); camera.aspect = w / hh; camera.fov = v.fovDeg;
    camera.position.copy(camPos); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    renderer.render(scene, camera);
  }

  const settled = () => Math.abs(Math.log(h / wH)) < 0.002 && Math.abs(lat - wLat) + Math.abs(lon - wLon) < 0.004 * Math.min(1, h * 4) && !dragging && pulseT === 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (document.hidden) { last = now; return; }
    const real = now - last; last = now;
    if (level > 0 && settled() && now > dirtyUntil) {
      if (rested) return;
      fit(LADDER[0]); frame(now / 1000, 0.0001); rested = true; return;
    }
    if (rested) { rested = false; avg = 20; } else measure(real);
    fit(LADDER[level]); frame(now / 1000, Math.min(0.5, real / 1000));
  };

  /* input */
  const pts = new Map<number, { x: number; y: number }>(); let pinch = 0;
  const touchIdle = () => { idleAt = time.value + 8; dirtyUntil = performance.now() + 250; };
  const zoomBy = (f: number) => { wH = heightOf((H1 / wH) * f); touchIdle(); };
  const hover = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect(); let best: string | null = null, bd = 16;
    if (h < 6) for (const o of origins) {
      dir(o.lat, o.lon, P); if (P.dot(W.copy(camPos).sub(P).normalize()) < 0.05) continue;
      const v = P.multiplyScalar(1.003).project(camera); const d = Math.hypot((v.x * 0.5 + 0.5) * r.width - (e.clientX - r.left), (0.5 - v.y * 0.5) * r.height - (e.clientY - r.top)); if (d < bd) { bd = d; best = o.id; }
    }
    if (best !== hoverOrigin) { hoverOrigin = best; dirtyUntil = performance.now() + 120; }
  };
  const home = () => { wH = H1; touchIdle(); };
  const down = (e: PointerEvent) => { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); dragging = true; canvas.setPointerCapture?.(e.pointerId); };
  const move = (e: PointerEvent) => {
    const p = pts.get(e.pointerId); if (!p) { hover(e); return; }
    if (pts.size === 2) { const o = [...pts.entries()].find(([k]) => k !== e.pointerId)![1]; const d = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (pinch) zoomBy(d / pinch); pinch = d; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
    const k = (Math.min(h, 1.6) * 62) / canvas.clientHeight; wLon -= ((e.clientX - p.x) * k) / Math.max(0.25, Math.cos(lat * RAD)); wLat = clamp(wLat + (e.clientY - p.y) * k, -86, 86);
    p.x = e.clientX; p.y = e.clientY; touchIdle();
  };
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0; dragging = pts.size > 0; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); zoomBy(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022)); };
  const key = (e: KeyboardEvent) => {
    const s = Math.min(h, 1.6) * 6;
    if (e.key === 'ArrowLeft') wLon -= s; else if (e.key === 'ArrowRight') wLon += s; else if (e.key === 'ArrowUp') wLat = clamp(wLat + s, -86, 86); else if (e.key === 'ArrowDown') wLat = clamp(wLat - s, -86, 86);
    else if (e.key === '+' || e.key === '=') zoomBy(1.35); else if (e.key === '-') zoomBy(1 / 1.35); else if (e.key === '0') home(); else return;
    e.preventDefault(); e.stopPropagation(); touchIdle();
  };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', key); canvas.addEventListener('dblclick', home);
  const ro = new ResizeObserver(() => resize()); ro.observe(canvas);
  resize();
  // build the shaders off the main thread where the browser can, so the page never freezes for them
  for (const m of marks.values()) m.obj.visible = true;
  await Promise.race([renderer.compileAsync(scene, camera).catch(() => undefined), new Promise(r => setTimeout(r, 12000))]);
  for (const m of marks.values()) m.obj.visible = false;

  const api: EarthScene = {
    setState(l, on, instant) {
      Object.assign(goal, { Ice: l.ice, Fire: l.fire, Farm: l.farm, City: l.city, Ind: l.industry, Elec: l.electric, Net: l.network, Fut: l.future });
      for (const [id, m] of marks) m.want = on.get(id) ?? 0;
      moonAmt.want = on.get('moon') ?? 0; marsAmt.want = on.get('mars') ?? 0;
      if (instant) { for (const k of Object.keys(goal)) lv[k].value = goal[k]; for (const [id, m] of marks) grown.set(id, m.want); moonAmt.on = moonAmt.want; marsAmt.on = marsAmt.want; }
      dirtyUntil = performance.now() + (instant ? 300 : 3000);
    },
    setOrigins(list, latest) {
      origins = list.slice(0, ORIGINS); latestOrigin = latest;
      const pos = oGeo.getAttribute('position') as THREE.BufferAttribute, big = oGeo.getAttribute('big') as THREE.BufferAttribute;
      origins.forEach((o, i) => { dir(o.lat, o.lon, P).multiplyScalar(1.003); pos.setXYZ(i, P.x, P.y, P.z); big.setX(i, o.id === latest ? 1 : 0); });
      pos.needsUpdate = true; big.needsUpdate = true; oGeo.setDrawRange(0, origins.length); dirtyUntil = performance.now() + 200;
    },
    pulse(a, o) {
      if (opts.reducedMotion) return;
      let at: [number, number] | null = a !== undefined && o !== undefined ? [a, o] : null;
      if (!at) { let bd = 9; for (let i = 0; i < 8; i++) { const c = CITIES[Math.floor(Math.random() * CITIES.length)]; const g = dir(...c, A).angleTo(dir(lat, lon, B)); if (g < bd) { bd = g; at = c; } } }
      dir(...at!, A); uPulse.value.set(A.x, A.y, A.z, 0.001); pulseT = 0.001;
    },
    zoomTo(z) { wH = heightOf(z); touchIdle(); },
    zoomBy,
    lookAt(a, o, z, instant) {
      wLat = clamp(a, -86, 86); wLon = lon + (((o - lon + 540) % 360 + 360) % 360 - 180); if (z) wH = heightOf(z);
      if (instant) { lat = wLat; lon = wLon; h = wH; sunLon = lon + 52; }
      idleAt = time.value + 8; dirtyUntil = performance.now() + 600;
    },
    resize, frame, reveal,
    start() { if (!raf) { rested = false; dirtyUntil = performance.now() + 400; last = performance.now(); raf = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() {
      api.stop(); ro.disconnect(); canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); canvas.removeEventListener('wheel', wheel); canvas.removeEventListener('keydown', key); canvas.removeEventListener('dblclick', home);
      for (const x of trash) x.dispose(); for (const t of Object.values(T)) t.dispose(); renderer.dispose();
    },
  };
  return api;
}
