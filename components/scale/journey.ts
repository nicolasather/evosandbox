import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { Turns } from '@/components/space/turns';
import { THINGS, type Zone } from '@/lib/scale/things';
import { layOut, look, type Lie } from '@/lib/scale/beside';
import { along, link, nearest, type Way } from '@/lib/scale/way';
import { Clay, clayStuff } from './clay';
import { make } from './fam';
import { passerby } from './fam/real';
import { Kit, type Model, type Tick } from './kit';
import type { Store } from './stock';

/* THE JOURNEY: things stand on one line, side by side, each as large as it really is. The picture is 10^z metres large; one step goes to the next thing.
   There are far more things than a graphics card should hold: only those near the eye are built, each when it is wanted, the oldest are given back. A far
   jump passes a few that are built already. Everything is worked out in the size of the picture, so 10^-35 and 10^30 metres are the same work. */
export interface Journey { begin(at: number): void; to(i: number): void; /** walk only past these; null = all */ only(l: readonly number[] | null): void; next(by: number): number;
  /** a few of them side by side, at one scale, to be moved about; null = back to the journey */ beside(l: readonly number[] | null): void; /** come near one of those; null = see them all */ near(i: number | null): void; dispose(): void }
/** where the foot of a thing is on the screen, for its name */
export interface Tag { i: number; x: number; y: number; big: number }
const FOV = 26, KEEP = 34, AIR: Record<Zone, readonly [string, string]> = { under: ['#05030f', '#1d1450'], atoms: ['#030a14', '#0c3a5c'], cells: ['#04100f', '#0e4a45'], small: ['#0a100a', '#2c4a2c'], life: ['#120d08', '#5a4228'], great: ['#100c0c', '#4c3a3a'], lands: ['#060c12', '#24465a'], worlds: ['#04060c', '#1b2438'], suns: ['#050304', '#2a130a'], clouds: ['#050208', '#28103a'], galaxies: ['#020207', '#0f0f2c'], beyond: ['#07020c', '#34104a'] };
interface Stand { m: Model; hold: THREE.Group; kit: Kit; yaw: Glide; tilt: Glide; show: number; used: number; floor: number }

export function createJourney(box: HTMLElement, stock: Store, low: boolean, on: { /** where one is going, or is */ at: (i: number) => void; lost: () => void; ready: () => void; tags?: (l: readonly Tag[]) => void }): Journey | null {
  let frame: (t: number, dt: number) => void = () => undefined; const stage = createStage(box, (t, dt) => frame(t, dt), { label: 'Things from the smallest to the largest. Scroll or use the arrow keys to go to the next, drag to turn it.', onLost: on.lost, name: 'scale', gentle: true }); if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, calm = reducedMotion(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.02, 400), kit = keep(new Kit(low, stock)), pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(), env = pm.fromScene(room, 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.55; keep(env); keep(pm); keep(room);
  const SUN = new THREE.Vector3(-0.75, 0.5, 0.75).normalize(), key = new THREE.DirectionalLight('#fff3df', 2.7), rim = new THREE.DirectionalLight('#9fc4ff', 1.5); key.position.copy(SUN).multiplyScalar(10); rim.position.set(6, 3, -8); scene.add(key, key.target, rim, rim.target);
  // the air behind everything takes the colour of the part of the world that one is in
  const sky = { a: { value: new THREE.Color(AIR.under[0]) }, b: { value: new THREE.Color(AIR.under[1]) }, r: { value: 1.6 }, c: { value: new THREE.Vector2(-0.12, 0) } }, back = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: sky, vertexShader: 'varying vec2 u; void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 u; uniform vec3 a,b; uniform float r; uniform vec2 c; void main(){vec2 q=(u-c)*vec2(r,1.);float d=length(q);vec3 k=mix(b,a,smoothstep(0.,1.75,d));k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/900.;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }))); back.frustumCulled = false; back.renderOrder = -100; scene.add(back);
  // specks that stream past while the picture grows or shrinks
  const speck = { z: { value: 0 }, px: kit.px, v: { value: 0 } }, N = low ? 200 : 600, seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = Math.abs(Math.sin(i * 127.1 + 3) * 43758.5453) % 1; const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const specks = new THREE.Points(sg, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: speck, vertexShader: 'uniform float z,px,v; varying float a; void main(){float f=fract(position.x*7.3-z*.28);float r=.35*pow(60.,f);float t=position.y*2.-1.,p=position.z*6.2832,s=sqrt(1.-t*t);vec4 q=viewMatrix*vec4(vec3(cos(p)*s,t,sin(p)*s)*r,1.);a=sin(f*3.1416)*(.22+min(v,1.)*.6)*smoothstep(.4,1.6,-q.z);gl_PointSize=clamp(.006*r*px/max(.1,-q.z),1.,5.);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float a; void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(.85,.92,1.,a*(1.-r));}' }))); specks.frustumCulled = false; scene.add(specks);
  // the clay's program is asked for at once and never given back; soft balls stand where something is still being made
  { const c = new Clay(kit); c.ball([0, 0, 0], 0.001, '#000000', undefined, 6); const m = c.mesh({ keep: true }); m.material = clayStuff(kit); m.position.set(0, 0, -300); scene.add(m); }
  const ghosts = Array.from({ length: 9 }, () => { const g = new THREE.Mesh(kit.ball(32), kit.skin('#f3cf9d', '#fff0d8', { body: 0.05, rim: 0.4, pow: 2.6 })); g.visible = false; scene.add(g); return g; });

  const stands = new Map<number, Stand>(), bad = new Set<number>(), last = THINGS.length - 1, all = THINGS.map((_, i) => i), col = new THREE.Color(), q = new THREE.Quaternion(), tick: Tick = { t: 0, dt: 0, eye: new THREE.Vector3(), sun: new THREE.Vector3() };
  let seq: readonly number[] = all, line: number[] = [0, 1], goal = 0, ahead = 1, pending = -1, ready = false, dead = false, clock = 0, zoom = 0, sent = 0, human: THREE.Group | null = null, tall = 0, lie: Lie[] | null = null, to = -1, after = -1, lying: { i: number; x: number; y: number; big: number }[] = []; const close = new Glide(0, 0.45); const p = new Glide(0, 0.3);
  const lens = () => { const asp = size.w / size.h, wide = size.w > 900; cam.aspect = asp; cam.fov = FOV; const high = wide ? 1.62 : 1.9, need = Math.max(high, (wide ? 1.75 : 1.25) / asp); cam.position.set(0, 0.12 * need, (need / 2) / Math.tan((FOV * Math.PI) / 360)); cam.lookAt(0, 0, 0); cam.setViewOffset(size.w, size.h, wide ? size.w * 0.125 : 0, wide ? size.h * 0.035 : size.h * 0.16, size.w, size.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); kit.px.value = (renderer.domElement.height / 2) / Math.tan((FOV * Math.PI) / 360); sky.r.value = asp; sky.c.value.set(wide ? -0.25 : 0, wide ? 0.05 : 0.3); };
  // the floor on which things lie side by side
  const FLOOR = -0.5, line_ = new THREE.Line(keep(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-4, 0, 0), new THREE.Vector3(4, 0, 0)])), keep(new THREE.LineBasicMaterial({ color: '#f3cf9d', transparent: true, opacity: 0.32 }))); line_.position.set(0, FLOOR, -0.02); line_.visible = false; line_.frustumCulled = false; scene.add(line_); const at_ = new THREE.Vector3();
  const field = (t: number, dt: number, l: Lie[]) => {
    if (after >= 0 && close.x < 0.06) { to = after; after = -1; close.to = 1; } // from one to the other: first back, so that one sees where it lies
    const v = look(l, to, close.step(dt), size.w > 900 ? 2.05 : 1.05), big = l.reduce((a, q) => (THINGS[q.i].m > THINGS[a].m ? q.i : a), l[0].i), air = AIR[THINGS[to >= 0 && close.x > 0.5 ? to : big].zone]; sky.a.value.lerp(col.set(air[0]), 1 - Math.exp(-dt * 2.4)); sky.b.value.lerp(col.set(air[1]), 1 - Math.exp(-dt * 2.4)); speck.v.value *= 0.9; speck.z.value = v.z; zoom = v.z;
    for (const s of stands.values()) s.hold.visible = false; if (human) human.visible = false; let g = 0; const tags: Tag[] = []; lying = [];
    v.seen.forEach((q, n) => {
      if (q.big > 60 || q.big < 1e-5) { if (q.big < 1e-5) tag(tags, q.i, q.x, FLOOR + q.y, q.big); return; } const s = stands.get(q.i), foot = (s?.floor ?? -0.5) * q.big, x = q.x, y = FLOOR + q.y - foot; lying.push({ i: q.i, x, y: FLOOR + q.y + q.big / 2, big: q.big }); tag(tags, q.i, x, FLOOR + q.y, q.big);
      if (!s) { const h = ghosts[g++]; if (h) { h.visible = true; h.position.set(x, y, 0); h.scale.setScalar(q.big * 0.3 * (1 + 0.04 * Math.sin(t * 3 + n))); } return; }
      s.used = t; s.show = Math.min(1, s.show + dt * 3.4); s.hold.visible = true; s.hold.position.set(x, y, q.i === held ? 0.12 : 0); s.hold.scale.setScalar(q.big); s.yaw.to = calm ? 0 : 0.3 * Math.sin(t * 0.35 + n); s.hold.rotation.set(s.tilt.step(dt), s.yaw.step(dt), 0); run(s, t, dt);
    });
    for (; g < ghosts.length; g++) ghosts[g].visible = false; on.tags?.(tags);
  };
  const tag = (l: Tag[], i: number, x: number, y: number, big: number) => { at_.set(x, y, 0).project(cam); l.push({ i, x: (at_.x * 0.5 + 0.5) * size.w, y: (0.5 - at_.y * 0.5) * size.h, big }); };
  const run = (s: Stand, t: number, dt: number) => { const r = s.m.root; r.updateWorldMatrix(true, false); tick.t = t; tick.dt = dt; r.worldToLocal(tick.eye.copy(cam.position)); tick.sun.copy(SUN).applyQuaternion(r.getWorldQuaternion(q).invert()); s.m.tick?.(tick); };
  frame = (t, dt) => {
    lens(); kit.time.value = t; clock = t; if (!ready) { renderer.render(scene, cam); return; }
    line_.visible = !!lie; if (lie) { field(t, dt, lie); renderer.render(scene, cam); return; }
    p.step(dt); if (pending >= 0 && Math.abs(p.x - p.to) < 0.03) { const n = pending; pending = -1; send(n); }
    const w: Way = along(line, p.x), near = THINGS[w.at]; speck.z.value = w.z; speck.v.value += (Math.abs(w.z - zoom) / Math.max(dt, 0.001) - speck.v.value) * 0.2; zoom = w.z;
    const air = AIR[near.zone]; sky.a.value.lerp(col.set(air[0]), 1 - Math.exp(-dt * 2.4)); sky.b.value.lerp(col.set(air[1]), 1 - Math.exp(-dt * 2.4));
    for (const s of stands.values()) s.hold.visible = false; let g = 0;
    for (const { i, x, big } of w.seen) {
      const deep = big > 1.7 ? -(big - 1.7) * 0.42 : 0, s = stands.get(i); if (!s || s.show < 0.6) { const h = ghosts[g]; if (h && big < 2.4) { g++; h.visible = true; h.position.set(x, 0, deep); h.scale.setScalar(big * 0.3 * (1 + 0.04 * Math.sin(t * 3 + i))); } } if (!s) continue;
      s.used = t; s.show = Math.min(1, s.show + dt * 3.4); const e = 1 - (1 - s.show) ** 3; s.hold.visible = true; s.hold.position.set(x, 0, deep); s.hold.scale.setScalar(big * (0.72 + 0.28 * e)); s.hold.rotation.set(s.tilt.step(dt), s.yaw.step(dt), 0); run(s, t, Math.abs(i - w.at) <= 1 || i === goal ? dt : 0);
    }
    for (; g < ghosts.length; g++) ghosts[g].visible = false;
    if (human) { const m = near.m * near.fits, fit = m >= 2 && m < 130 && near.kind !== 'space' && near.id !== 'person' && Math.abs(p.x - Math.round(p.x)) < 0.3, me = w.seen.find(v => v.i === w.at), s = stands.get(w.at); tall += ((fit && me && s ? 1 : 0) - tall) * (1 - Math.exp(-dt * 6)); human.visible = tall > 0.02 && !!me; if (human.visible && me) { const u = 10 ** -w.z; human.scale.setScalar(u * tall); human.position.set(me.x - me.big / 2 - 0.45 * u - 0.02, (s?.floor ?? -0.5) * me.big, 0.12); } }
    renderer.render(scene, cam);
  };

  /* ---- building: what is wanted first, one at a time, never while the eye is flying by ---- */
  const nap = (ms: number) => new Promise<void>(r => { window.setTimeout(r, ms); }), beat = () => new Promise<void>(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => window.setTimeout(f, 0)); window.setTimeout(f, 80); });
  const wanted = (): number => { if (lie) return lie.map(q => q.i).find(i => !stands.has(i) && !bad.has(i)) ?? -1; const at = nearest(seq, goal), l = [goal, ...[ahead, -ahead, 2 * ahead, -2 * ahead, 3 * ahead].map(d => seq[at + d])]; return l.find(i => i !== undefined && !stands.has(i) && !bad.has(i)) ?? -1; };
  const floorOf = (o: THREE.Object3D): number => { const b = new THREE.Box3(), c = new THREE.Box3(); o.updateWorldMatrix(false, true); o.traverse(m => { const e = m as THREE.Mesh; if (e.isMesh && (e.material as THREE.MeshStandardMaterial).isMeshStandardMaterial && e.geometry.attributes.position) { if (!e.geometry.boundingBox) e.geometry.computeBoundingBox(); b.union(c.copy(e.geometry.boundingBox!).applyMatrix4(e.matrixWorld)); } }); return b.isEmpty() ? -0.5 : Math.max(-0.6, b.min.y); };
  const give = (i: number, s: Stand) => { s.hold.removeFromParent(); s.kit.dispose(); stands.delete(i); };
  const work = async () => {
    while (!dead) {
      const i = wanted(); if (i < 0) { await nap(60); continue; } if (performance.now() - sent < 90 || (!lie && i !== goal && Math.abs(p.x - p.to) > 0.25)) { await nap(30); continue; }
      const th = THINGS[i]; if (!stock.has(th.model)) { await Promise.race([stock.ready(th.model), nap(12000)]); if (dead) return; if (i !== wanted()) continue; }
      const k = new Kit(low, stock, kit);
      try { const m = make(k, th.model), hold = new THREE.Group(); hold.add(m.root); const s: Stand = { m, hold, kit: k, yaw: new Glide(0, 0.2), tilt: new Glide(0, 0.2), show: calm ? 1 : 0, used: clock, floor: -0.5 }; run(s, clock, 0.016); s.floor = floorOf(m.root); await Promise.race([renderer.compileAsync(hold, cam, scene), nap(6000)]); if (dead) { k.dispose(); return; } hold.visible = false; scene.add(hold); stands.set(i, s); }
      catch (e) { console.error(`scale: ${th.id}`, e); k.dispose(); bad.add(i); }
      if (i === goal) on.ready(); if (stands.size > KEEP) { const near = new Set([...line, ...(lie ?? []).map(q => q.i)]); const old = [...stands].filter(([n]) => !near.has(n)).sort((a, b) => a[1].used - b[1].used)[0]; if (old) give(...old); } await beat();
    }
  };

  const send = (n: number) => { const s = stands.get(goal); if (s && goal !== n) { s.yaw.to = 0; s.tilt.to = 0; } if (n !== goal) ahead = n > goal ? 1 : -1; goal = n; on.at(n); sent = performance.now(); const l = link(line, p.x, n, seq, [...stands.keys()]); if (!l) { pending = n; p.to = Math.abs(p.x - Math.floor(p.x)) < 0.5 ? Math.floor(p.x) : Math.ceil(p.x); return; } pending = -1; line = l.line; const v = p.v; p.x = l.at; p.v = v; p.to = l.to; p.time = calm ? 0.01 : clamp(0.24 + Math.abs(l.to - l.at) * 0.075, 0.3, 1.15); };
  const next = (by: number): number => seq[clamp(nearest(seq, goal) + by, 0, seq.length - 1)] ?? goal;
  const turns = new Turns(90, 230); let run0 = 0, run1 = 0; const wheel = (e: WheelEvent) => { e.preventDefault(); if (!ready) return; if (lie) { if (to < 0) to = lie.reduce((a, q) => (THINGS[q.i].m < THINGS[a].m ? q.i : a), lie[0].i); close.to = clamp(close.to - (e.deltaY * (e.deltaMode ? 33 : 1)) / 1400, 0, 1); return; } const n = turns.turn(e.deltaY * (e.deltaMode ? 33 : 1), e.timeStamp); if (!n) return; if (e.timeStamp - run1 > 500) run0 = e.timeStamp; run1 = e.timeStamp; const long = run1 - run0; send(next(n * (long > 9000 ? 6 : long > 6000 ? 3 : 1))); };
  const ptr = new Map<number, { x: number; y: number }>(); let pinch = 0;
  // side by side: one takes a thing and puts it anywhere, over another too
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), spot = new THREE.Vector3(), mouse = new THREE.Vector2(); let held = -1; const place = (e: PointerEvent): { x: number; y: number } => { const b = canvas.getBoundingClientRect(); mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(mouse, cam); return ray.ray.intersectPlane(ground, spot) ?? spot; };
  const down = (e: PointerEvent) => { if (lie) { const q = place(e), hit = lying.filter(l => Math.abs(l.x - q.x) < Math.max(0.03, l.big / 2) && Math.abs(l.y - q.y) < Math.max(0.03, l.big / 2)).sort((a, b) => a.big - b.big)[0]; held = hit ? hit.i : -1; } canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.style.cursor = 'grabbing'; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = (e: PointerEvent) => { const o = ptr.get(e.pointerId); if (!o) return; const dx = e.clientX - o.x, dy = e.clientY - o.y; o.x = e.clientX; o.y = e.clientY; if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && Math.abs(Math.log(d / pinch)) > 0.2) { send(next(d < pinch ? 1 : -1)); pinch = d; } return; } if (lie) { const l = lie.find(q => q.i === held); if (!l) return; const { x, y } = place(e), was = place({ clientX: e.clientX - dx, clientY: e.clientY - dy } as PointerEvent), u = 10 ** zoom; l.x += (x - was.x) * u; l.y = Math.max(0, l.y + (y - was.y) * u); return; } const s = stands.get(goal); if (s) { s.yaw.to += dx * 0.0075; s.tilt.to = clamp(s.tilt.to + dy * 0.006, -1.3, 1.3); } };
  const up = (e: PointerEvent) => { held = -1; ptr.delete(e.pointerId); pinch = 0; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.style.cursor = 'grab';

  return {
    begin(at) { goal = at; line = link([at], 0, at, seq, [])!.line; p.set(line.indexOf(at)); ready = true; stage.start(); void work(); void stock.ready('person:you').then(() => { if (dead) return; human = passerby(kit); if (human) { human.visible = false; scene.add(human); } }); },
    to: i => send(clamp(i, 0, last)), only(l) { seq = l && l.length ? l : all; if (ready) send(goal); }, next,
    beside(l) { if (!l || !l.length) { if (lie) for (const q of lie) { const s = stands.get(q.i); if (s) { s.yaw.to = 0; s.tilt.to = 0; } } lie = null; to = -1; close.set(0); on.tags?.([]); return; } if (!lie) close.set(0); lie = layOut(lie ?? [], l); if (!l.includes(to)) { to = -1; close.to = 0; } },
    near(i) { after = -1; if (i === null) { close.to = 0; return; } if (to >= 0 && to !== i && close.x > 0.06) { after = i; close.to = 0; return; } to = i; close.to = 1; },
    dispose() { dead = true; canvas.removeEventListener('wheel', wheel); for (const [i, s] of [...stands]) give(i, s); stage.dispose(); },
  };
}
