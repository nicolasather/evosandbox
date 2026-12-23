import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { LandmarkId } from '@/lib/kardashev/features';
import { AIR_FRAG, SPHERE_VERT } from './shaders';
import { BODY_FRAG, BODY_VERT, COMET_FRAG, COMET_VERT, CORONA_FRAG, CORONA_VERT, DUST_FRAG, DUST_VERT, FULL_VERT, GALAXY_FRAG, MIST_BAKE, MIST_FRAG, MIST_VERT, RING_FRAG, RING_VERT, RINGWORLD_FRAG, RINGWORLD_VERT, ROCK_FRAG, ROCK_VERT, SHELL_FRAG, SHIP_FRAG, SHIP_VERT, SKY_FRAG, SUN_FRAG, SWARM_FRAG, SWARM_VERT } from './solarShaders';
import { sstep } from './rig';
import { orbitAt, WORLDS, type World } from './worlds';

/* Everything beyond the Earth: Sun, planets, moons, belts, mist, comet, sky, and what a Type II civilization builds there.
   Positions are kept in double precision and handed to the GPU relative to wherever the eye is centred, so nothing trembles. */

const RAD = Math.PI / 180;
export const ECLIPTIC = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 23.44 * RAD);
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export function rng(seed: number) { let s = seed; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export interface Body {
  w: World;
  /** where it is, model units, from the Sun */
  pos: THREE.Vector3;
  /** how it is turned */
  quat: THREE.Quaternion;
  /** its equator, without the spin: moons go round in this plane */
  plane: THREE.Quaternion;
  group: THREE.Group;
  mesh: THREE.Mesh | null;
  u: Record<string, THREE.IUniform> | null;
  air: Record<string, THREE.IUniform> | null;
  ring: Record<string, THREE.IUniform> | null;
}

export interface Solar {
  root: THREE.Group;
  bodies: Map<string, Body>;
  /** move everything: orbit time, plain time, the eye's centre (model units from the Sun), the eye relative to it */
  update(orbitT: number, t: number, centre: THREE.Vector3, eye: THREE.Vector3, pxPerRad: number): void;
  move(orbitT: number, t: number, dist: number): void;
  setAmounts(system: number, marks: ReadonlyMap<LandmarkId, number>): void;
  loadMaps(base: string): void;
  /** paint what never changes, once */
  bake(renderer: THREE.WebGLRenderer): void;
  dpr: { value: number };
  /** how much larger the worlds are drawn just now */
  grow: number;
  dispose(): void;
}

export function buildSolar(keep: <X extends { dispose(): void }>(x: X) => X): Solar {
  const root = new THREE.Group();
  const bodies = new Map<string, Body>();
  const R = rng(11);
  const hi = keep(new THREE.SphereGeometry(1, 220, 140)), lo = keep(new THREE.SphereGeometry(1, 56, 36));
  const time = { value: 0 }, orbitT = { value: 0 }, dpr = { value: 1 }, wide = { value: 0 };
  const blank = keep(new THREE.DataTexture(new Uint8Array([120, 112, 104, 255]), 1, 1)); blank.needsUpdate = true;
  const mat = (vertexShader: string, fragmentShader: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) => keep(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, ...extra }));
  const glass: THREE.ShaderMaterialParameters = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const never = <T extends THREE.Object3D>(o: T): T => { o.frustumCulled = false; return o; };

  /* ── sky ── */
  const tSky: THREE.IUniform = { value: null }, tMist: THREE.IUniform = { value: null };
  const sky = new THREE.Group(); root.add(sky);
  const galaxy = never(new THREE.Mesh(lo, mat(BODY_VERT, SKY_FRAG, { tSky }, { side: THREE.BackSide, depthWrite: false, depthTest: false }))); galaxy.scale.setScalar(4000); galaxy.renderOrder = -10; sky.add(galaxy);
  {
    const N = 9000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3); const pole = new THREE.Vector3(0.48, 0.86, 0.17).normalize(); const v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      v.set(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1); if (v.lengthSq() > 1 || v.lengthSq() < 1e-3) { i--; continue; } v.normalize();
      if (i % 2 === 0) v.addScaledVector(pole, -v.dot(pole) * (0.72 + 0.25 * R())).normalize();
      v.multiplyScalar(3900); pos.set([v.x, v.y, v.z], i * 3); const b = 0.13 + Math.pow(R(), 8) * 0.95, t = R(); col.set([b * (0.84 + t * 0.2), b * 0.93, b * (1.06 - t * 0.26)], i * 3);
    }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const st = never(new THREE.Points(g, keep(new THREE.PointsMaterial({ size: 1.2, sizeAttenuation: false, vertexColors: true, depthWrite: false })))); st.renderOrder = -9; sky.add(st);
  }

  /* ── the bodies ── */
  for (const w of WORLDS) {
    const group = new THREE.Group(); root.add(group);
    const b: Body = { w, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), plane: new THREE.Quaternion(), group, mesh: null, u: null, air: null, ring: null };
    bodies.set(w.id, b);
    if (w.kind === 'earth') continue; // the scene itself builds the Earth
    if (w.kind === 'star') { b.u = { uTime: time, uCam: { value: new THREE.Vector3() }, uDim: { value: 0 } }; b.mesh = new THREE.Mesh(lo, mat(BODY_VERT, SUN_FRAG, b.u)); }
    else {
      const [a, bb, c] = w.colors ?? ['#ffffff', '#ffffff', '#ffffff'];
      b.u = {
        tMap: { value: blank }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uCam: { value: new THREE.Vector3(0, 0, 3) }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(bb) }, uC: { value: new THREE.Color(c) },
        uCast: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uRing: { value: new THREE.Vector4(w.id === 'saturn' ? 1.24 : 0, 2.27, 0, 0) }, uTime: time, uAmt: { value: 0 }, uLights: { value: 0 }, uAmb: { value: 0.012 }, uRough: { value: w.rough ?? 0 },
        uKind: { value: w.kind === 'gas' ? 1 : w.kind === 'mars' ? 2 : w.kind === 'moon' ? 3 : w.kind === 'luna' ? 4 : 0 },
      };
      b.mesh = new THREE.Mesh(lo, mat(BODY_VERT, BODY_FRAG, b.u));
    }
    group.add(b.mesh);
    if (w.air) {
      const shell = 1 + w.air.h * 9;
      b.air = { uSun: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uSky: { value: new THREE.Color(w.air.sky) }, uDusk: { value: new THREE.Color(w.air.dusk) }, uShell: { value: shell }, uH: { value: w.air.h }, uGain: { value: w.air.gain } };
      const a = new THREE.Mesh(hi, mat(SPHERE_VERT, AIR_FRAG, b.air, { ...glass, side: THREE.BackSide })); a.scale.setScalar(shell); a.renderOrder = 3; b.mesh.add(a);
    }
    if (w.id === 'saturn' || w.id === 'uranus') {
      const span: [number, number] = w.id === 'saturn' ? [1.235, 2.275] : [1.6, 2.02];
      b.ring = { uSun: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uSpan: { value: new THREE.Vector2(...span) }, uFaint: { value: w.id === 'uranus' ? 0.8 : 0 }, uTime: time };
      const ring = new THREE.Mesh(keep(new THREE.RingGeometry(span[0] - 0.01, span[1] + 0.02, 256, 1)), mat(RING_VERT, RING_FRAG, b.ring, { transparent: true, depthWrite: false, side: THREE.DoubleSide })); ring.renderOrder = 4; b.mesh.add(ring);
    }
  }
  const sunB = bodies.get('sun')!, sunU = sunB.u!;
  const coronaU = { uTime: time, uSize: { value: 62 }, uDim: { value: 0 } };
  const corona = never(new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), mat(CORONA_VERT, CORONA_FRAG, coronaU, glass))); corona.renderOrder = 6; sunB.group.add(corona);
  const plane = new THREE.Group(); plane.quaternion.copy(ECLIPTIC); sunB.group.add(plane); // the plane the planets move in

  /* ── orbits ── */
  const orbitMat = mat('in float a; out float vA; uniform float uHead; void main(){vA=fract((uHead-a)/6.2831853);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', 'precision highp float; in float vA; uniform float uWide,uHead; void main(){float t=pow(1.-vA,2.2);gl_FragColor=vec4(.91,.89,.84,(.1+.42*t)*uWide);}', { uWide: wide, uHead: { value: 0 } }, { transparent: true, depthWrite: false });
  const orbits: { b: Body; head: THREE.IUniform }[] = [];
  for (const b of bodies.values()) {
    if (b.w.parent !== 'sun') continue;
    const N = 512, pos: number[] = [], a: number[] = []; const q = { ...b.w, at: 0, period: 1 };
    for (let i = 0; i <= N; i++) { pos.push(...orbitAt(q, i / N)); a.push((i / N) * Math.PI * 2); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 1));
    const m = keep(orbitMat.clone()); m.uniforms.uWide = wide; m.uniforms.uHead = { value: 0 }; plane.add(never(new THREE.Line(g, m))); orbits.push({ b, head: m.uniforms.uHead });
  }

  /* ── rocks and dust ── */
  let rocks: THREE.Mesh;
  const rate = (d: number) => (Math.PI * 2) / (260 * Math.pow(d / 130, 1.4));
  {
    const N = 4800, orb = new Float32Array(N * 4), rock = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const d = 212 + (R() + R() + R()) * 14; orb.set([d, R() * 6.2832, (R() - 0.5) * 26 * R(), rate(d)], i * 4); rock.set([0.03 + Math.pow(R(), 5) * 0.34, R(), R(), 0.4 + R()], i * 4); }
    const raw = new THREE.IcosahedronGeometry(1, 2); raw.deleteAttribute('uv'); raw.deleteAttribute('normal'); const src = mergeVertices(raw, 1e-3); const q = src.getAttribute('position') as THREE.BufferAttribute; const v = new THREE.Vector3();
    for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i); const n = 1 + 0.22 * Math.sin(v.x * 3.1 + 1) * Math.cos(v.y * 2.7) + 0.14 * Math.sin(v.z * 5.3 + v.x * 4) + 0.07 * Math.cos(v.y * 9 + v.z * 7); q.setXYZ(i, v.x * n, v.y * n, v.z * n); }
    src.computeVertexNormals();
    const g = keep(new THREE.InstancedBufferGeometry()); g.setAttribute('position', q); g.setAttribute('normal', src.getAttribute('normal')); if (src.index) g.setIndex(src.index); g.instanceCount = N;
    g.setAttribute('orb', new THREE.InstancedBufferAttribute(orb, 4)); g.setAttribute('rock', new THREE.InstancedBufferAttribute(rock, 4));
    rocks = never(new THREE.Mesh(g, mat(ROCK_VERT, ROCK_FRAG, { uT: orbitT }))); plane.add(rocks);
  }
  const dust = (N: number, mid: number, wideness: number, high: number, tint: string) => {
    const orb = new Float32Array(N * 4), tone = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const d = mid + (R() + R() + R() - 1.5) * wideness; orb.set([d, R() * 6.2832, (R() - 0.5) * high * (0.3 + R()), rate(d)], i * 4); tone.set([Math.pow(R(), 2), 0.4 + R() * 1.6], i * 2); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('orb', new THREE.BufferAttribute(orb, 4)); g.setAttribute('tone', new THREE.BufferAttribute(tone, 2));
    plane.add(never(new THREE.Points(g, mat(DUST_VERT, DUST_FRAG, { uT: orbitT, uDpr: dpr, uShow: wide, uTint: { value: new THREE.Color(tint) } }, { transparent: true, depthWrite: false }))));
  };
  dust(15000, 233, 34, 22, '#8d7d6b');
  dust(11000, 690, 90, 70, '#76818f');
  { // Jupiter's two companies of rocks, before and behind it
    const N = 1800, orb = new Float32Array(N * 4), tone = new Float32Array(N * 2); const j = WORLDS.find(w => w.id === 'jupiter')!;
    for (let i = 0; i < N; i++) { const s = i % 2 ? 1 : -1; orb.set([300 + (R() + R() - 1) * 12, -(j.at * RAD) + s * (Math.PI / 3) + (R() + R() + R() - 1.5) * 0.22, (R() - 0.5) * 26, -(Math.PI * 2) / j.period], i * 4); tone.set([Math.pow(R(), 2), 0.4 + R()], i * 2); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('orb', new THREE.BufferAttribute(orb, 4)); g.setAttribute('tone', new THREE.BufferAttribute(tone, 2));
    plane.add(never(new THREE.Points(g, mat(DUST_VERT, DUST_FRAG, { uT: orbitT, uDpr: dpr, uShow: wide, uTint: { value: new THREE.Color('#8b8073') } }, { transparent: true, depthWrite: false }))));
  }

  /* ── mist ── */
  const mistEye = { value: new THREE.Vector3() }; const mist = new THREE.Group(); plane.add(mist);
  [-5, 0, 5].forEach((y, i) => { const m = never(new THREE.Mesh(keep(new THREE.RingGeometry(9, 770, 160, 12)), mat(MIST_VERT, MIST_FRAG, { tMist, uTime: time, uShow: wide, uLayer: { value: i }, uEye: mistEye }, { ...glass, side: THREE.DoubleSide }))); m.position.y = y; m.renderOrder = 5; mist.add(m); });

  /* ── a comet ── */
  const comet = new THREE.Group(); plane.add(comet); const cometU = { uAway: { value: new THREE.Vector3(1, 0, 0) }, uDrift: { value: new THREE.Vector3() }, uT: time, uDpr: dpr, uLen: { value: 0 } };
  {
    const N = 2600, seed = new Float32Array(N * 3); for (let i = 0; i < N; i++) seed.set([R(), R(), R()], i * 3);
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 3));
    comet.add(never(new THREE.Points(g, mat(COMET_VERT, COMET_FRAG, cometU, glass))));
  }

  /* ── what a Type II civilization builds ── */
  const amount: Record<LandmarkId, number> = { station: 0, elevator: 0, ring: 0, solar: 0, moon: 0, mars: 0, swarm: 0, sphere: 0, ringworld: 0 };
  let system = 0;
  const swarmU = { uT: time, uAmt: { value: 0 }, uEye: { value: new THREE.Vector3() } };
  let swarm: THREE.Mesh;
  {
    const N = 16000, orb = new Float32Array(N * 4), way = new Float32Array(N * 3); const rings = 46;
    for (let i = 0; i < N; i++) { const k = Math.floor(R() * rings), r = 14.6 + (k % 9) * 0.62 + (R() - 0.5) * 0.16; orb.set([r, R() * 6.2832, 0.1 + R() * 0.1, 0.05 * Math.pow(15 / r, 1.5)], i * 4); way.set([((k * 0.618) % 1) * Math.PI, ((k * 0.381) % 1) * Math.PI * 2, (k + R()) / rings], i * 3); }
    const src = new THREE.BoxGeometry(1.7, 1, 1); const g = keep(new THREE.InstancedBufferGeometry()); g.index = src.index; g.setAttribute('position', src.getAttribute('position')); g.instanceCount = N;
    g.setAttribute('orb', new THREE.InstancedBufferAttribute(orb, 4)); g.setAttribute('way', new THREE.InstancedBufferAttribute(way, 3));
    swarm = never(new THREE.Mesh(g, mat(SWARM_VERT, SWARM_FRAG, swarmU))); swarm.visible = false; plane.add(swarm);
  }
  const shellU = { uCover: { value: 0 }, uTime: time, uCam: { value: new THREE.Vector3() } };
  const shell = new THREE.Mesh(hi, mat(BODY_VERT, SHELL_FRAG, shellU, { side: THREE.DoubleSide })); shell.scale.setScalar(12.4); shell.visible = false; plane.add(shell);
  const rwU = { uTime: time, uAmt: { value: 0 } };
  const ringworld = new THREE.Mesh(keep(new THREE.CylinderGeometry(27, 27, 2.6, 512, 1, true)), mat(RINGWORLD_VERT, RINGWORLD_FRAG, rwU, { side: THREE.DoubleSide })); ringworld.visible = false; plane.add(ringworld);
  const LANES: [string, string][] = [['earth', 'moon'], ['earth', 'mars'], ['earth', 'venus'], ['mars', 'ceres'], ['ceres', 'ganymede'], ['jupiter', 'titan'], ['mercury', 'sun'], ['venus', 'mercury'], ['titan', 'titania'], ['titania', 'triton']];
  const shipU = { uFrom: { value: LANES.map(() => new THREE.Vector3()) }, uTo: { value: LANES.map(() => new THREE.Vector3()) }, uT: time, uAmt: { value: 0 }, uDpr: dpr };
  let ships: THREE.Points;
  {
    const N = 2400, run = new Float32Array(N * 3); for (let i = 0; i < N; i++) run.set([i % LANES.length, R(), R()], i * 3);
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('run', new THREE.BufferAttribute(run, 3));
    ships = never(new THREE.Points(g, mat(SHIP_VERT, SHIP_FRAG, shipU, { transparent: true, depthWrite: false }))); ships.visible = false; root.add(ships);
  }

  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), q = new THREE.Quaternion(), iq = new THREE.Quaternion();
  const kids = new Map<string, Body[]>(); for (const b of bodies.values()) if (b.w.parent) kids.set(b.w.parent, [...(kids.get(b.w.parent) ?? []), b]);

  /** first: where everything is at this moment, `dist` = how far away the eye is */
  function move(ot: number, t: number, dist: number) {
    time.value = t; orbitT.value = ot;
    api.grow = 1 + 1.6 * sstep(70, 420, dist); // worlds are drawn larger in the wide view, or they would be dots
    wide.value = sstep(10, 70, dist);
    for (const b of bodies.values()) {
      const w = b.w;
      if (w.parent) {
        const p = bodies.get(w.parent)!; v.set(...orbitAt(w, w.parent === 'sun' ? ot : t));
        if (w.parent === 'sun') b.pos.copy(v.applyQuaternion(ECLIPTIC));
        else b.pos.copy(v.applyQuaternion(w.id === 'moon' ? ECLIPTIC : p.plane).multiplyScalar(api.grow)).add(p.pos);
      }
      if (w.kind === 'earth') continue;
      b.plane.copy(ECLIPTIC).multiply(q.setFromAxisAngle(Z, w.tilt * RAD));
      const turn = w.spin ? (t / w.spin) * Math.PI * 2 : w.at * RAD + (t / w.period) * Math.PI * 2 + Math.PI;
      b.quat.copy(b.plane).multiply(q.setFromAxisAngle(Y, turn));
    }
  }
  /** then: everything the eye sees of it */
  function update(ot: number, t: number, centre: THREE.Vector3, eye: THREE.Vector3, pxPerRad: number) {
    const grow = api.grow;
    for (const b of bodies.values()) {
      const w = b.w;
      b.group.position.copy(b.pos).sub(centre);
      if (w.kind === 'earth') b.group.scale.setScalar(grow);
      if (!b.mesh || !b.u) continue;
      const s = w.r * (w.kind === 'star' ? 1 : grow); b.mesh.quaternion.copy(b.quat); b.mesh.scale.setScalar(s);
      v.copy(eye).sub(b.group.position); const far = v.length(); const px = (s / far) * pxPerRad;
      b.mesh.visible = px > 0.35; const g = px > 130 ? hi : lo; if (b.mesh.geometry !== g) b.mesh.geometry = g;
      if (!b.mesh.visible) continue;
      iq.copy(b.quat).invert();
      (b.u.uCam.value as THREE.Vector3).copy(v).applyQuaternion(iq).divideScalar(s);
      if (w.kind === 'star') continue;
      b.u.uAmb.value = 0.012 + 0.2 * wide.value * sstep(70, 300, eye.length()); // from far away a night side would be a hole in the sky
      const sun = (b.u.uSun.value as THREE.Vector3).copy(b.pos).negate().normalize().applyQuaternion(iq);
      if (b.air) { // the air is drawn in the body's own frame, which turns with it
        (b.air.uSun.value as THREE.Vector3).copy(sun); (b.air.uCam.value as THREE.Vector3).copy(b.u.uCam.value as THREE.Vector3);
      }
      if (b.ring) { (b.ring.uSun.value as THREE.Vector3).copy(sun); (b.ring.uCam.value as THREE.Vector3).copy(b.u.uCam.value as THREE.Vector3); }
      const cast = b.u.uCast.value as THREE.Vector4[]; const ks = kids.get(w.id);
      if (ks) for (let i = 0; i < 4; i++) { const k = ks[ks.length > 4 ? (i + 3) % ks.length : i]; if (!k) { cast[i].w = 0; continue; } v2.copy(k.pos).sub(b.pos).applyQuaternion(iq).divideScalar(s); cast[i].set(v2.x, v2.y, v2.z, (k.w.r * grow) / s); }
    }
    sky.position.copy(eye);
    iq.copy(ECLIPTIC).invert();
    const eyeSun = v2.copy(eye).sub(sunB.group.position).applyQuaternion(iq);
    rocks.visible = Math.hypot(Math.hypot(eyeSun.x, eyeSun.z) - 233, eyeSun.y) < 90; // further off they are smaller than a dot, and the dust stands for them
    mistEye.value.copy(eyeSun); mist.visible = wide.value > 0.01; swarmU.uEye.value.copy(eyeSun); shellU.uCam.value.copy(eyeSun).divideScalar(12.4);
    for (const o of orbits) o.head.value = o.b.w.at * RAD + (ot / o.b.w.period) * Math.PI * 2;
    // a long ellipse, fast near the Sun, tail pointing away from it
    { const e = 0.93, a = 330, M = ((ot / 420) * Math.PI * 2 + 5.4) % (Math.PI * 2); let E = M; for (let i = 0; i < 9; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); const x = a * (Math.cos(E) - e), z = a * Math.sqrt(1 - e * e) * Math.sin(E); comet.position.set(x * 0.94, x * 0.34, z); const d = comet.position.length(); cometU.uAway.value.copy(comet.position).normalize(); cometU.uDrift.value.set(Math.sin(E), 0, -Math.cos(E) * 0.4).normalize(); cometU.uLen.value = Math.min(120, 2600 / (d + 12)) * wide.value; comet.visible = wide.value > 0.02; }
    // the works
    const cover = amount.sphere; shell.visible = cover > 0.001; shellU.uCover.value = cover; shell.rotation.y = t * 0.012; sunU.uDim.value = cover; coronaU.uDim.value = Math.pow(cover, 1.5);
    swarm.visible = amount.swarm > 0.001; swarmU.uAmt.value = amount.swarm; ringworld.visible = amount.ringworld > 0.001; rwU.uAmt.value = amount.ringworld; ringworld.rotation.y = t * 0.03;
    ships.visible = system > 0.001; shipU.uAmt.value = system;
    if (ships.visible) LANES.forEach(([a, b], i) => { shipU.uFrom.value[i].copy(bodies.get(a)!.pos).sub(centre); shipU.uTo.value[i].copy(bodies.get(b)!.pos).sub(centre); });
    const set = (id: string, x: number) => { const u = bodies.get(id)?.u; if (u) u.uLights.value = x; };
    set('moon', Math.max(amount.moon, system)); set('mars', Math.max(amount.mars * 0.8, system)); bodies.get('mars')!.u!.uAmt.value = amount.mars;
    for (const id of ['mercury', 'ceres', 'ganymede', 'callisto', 'titan', 'europa', 'rhea', 'titania', 'triton', 'pluto', 'iapetus', 'io']) set(id, system * 0.9);
  }

  const api: Solar = {
    root, bodies, dpr, update, move, grow: 1,
    setAmounts(sys, marks) { for (const id of Object.keys(amount) as LandmarkId[]) amount[id] = marks.get(id) ?? 0; system = sys; },
    bake(renderer) {
      const cube = keep(new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, depthBuffer: false }));
      const flat = keep(new THREE.WebGLRenderTarget(2048, 2048, { type: THREE.HalfFloatType, depthBuffer: false }));
      const one = new THREE.Scene(), was = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
      one.add(new THREE.Mesh(lo, mat(BODY_VERT, GALAXY_FRAG, { uShow: { value: 1 } }, { side: THREE.BackSide })));
      new THREE.CubeCamera(0.1, 10, cube).update(renderer, one); one.clear();
      one.add(never(new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), mat(FULL_VERT, MIST_BAKE, {}, { depthTest: false }))));
      renderer.setRenderTarget(flat); renderer.render(one, new THREE.Camera()); renderer.setRenderTarget(null); renderer.toneMapping = was;
      tSky.value = cube.texture; tMist.value = flat.texture;
    },
    loadMaps(base) {
      const loader = new THREE.TextureLoader();
      for (const b of bodies.values()) if (b.w.map && b.u) loader.load(`${base}${b.w.map}.jpg`, tx => { keep(tx); tx.wrapS = THREE.RepeatWrapping; tx.anisotropy = 8; b.u!.tMap.value = tx; }); // read as it is; the shader brings it to light itself
    },
    dispose() { root.clear(); },
  };
  return api;
}
