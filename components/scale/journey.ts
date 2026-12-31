import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { Turns } from '@/components/space/turns';
import { breadth, lookAt, PLACES, STOPS, THINGS, type Zone } from '@/lib/scale/things';
import { Kit, type Model, type Stock, type Tick } from './kit';
import { LARGE } from './large';
import { SMALL } from './small';

/* THE JOURNEY: all things stand on one line, side by side, each as large as it really is. The picture is 10^z metres large; one step of the wheel goes to the
   next thing. Everything is worked out in the size of the picture, so 10^-35 and 10^30 metres are the same work. Drag turns what stands in the middle. */
export interface Journey { build(on: (n: number) => void, stop: AbortSignal): Promise<void>; begin(at: number): void; to(i: number): void; slide(z: number): void; dispose(): void }
const FOV = 26, AIR: Record<Zone, readonly [string, string]> = { under: ['#05030f', '#1d1450'], atoms: ['#030a14', '#0c3a5c'], cells: ['#04100f', '#0e4a45'], human: ['#120d08', '#5a4228'], worlds: ['#04060c', '#1b2438'], stars: ['#050304', '#2a130a'], galaxies: ['#020207', '#0f0f2c'], beyond: ['#07020c', '#34104a'] };

export function createJourney(box: HTMLElement, stock: Stock, low: boolean, on: { at: (i: number, z: number) => void; lost: () => void }): Journey | null {
  let frame: (t: number, dt: number) => void = () => undefined; const stage = createStage(box, (t, dt) => frame(t, dt), { label: 'Things from the smallest to the largest. Scroll or use the arrow keys to go to the next, drag to turn it.', onLost: on.lost, name: 'scale', gentle: true }); if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, calm = reducedMotion(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.02, 400), kit = keep(new Kit(low, stock)), pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment(), env = pm.fromScene(room, 0.04); scene.environment = env.texture; scene.environmentIntensity = 0.55; keep(env); keep(pm); keep(room);
  const SUN = new THREE.Vector3(-0.75, 0.5, 0.75).normalize(), key = new THREE.DirectionalLight('#fff3df', 2.7), rim = new THREE.DirectionalLight('#9fc4ff', 1.5); key.position.copy(SUN).multiplyScalar(10); rim.position.set(6, 3, -8); scene.add(key, key.target, rim, rim.target);
  // the air behind everything takes the colour of the part of the world that one is in
  const sky = { a: { value: new THREE.Color(AIR.under[0]) }, b: { value: new THREE.Color(AIR.under[1]) }, r: { value: 1.6 }, c: { value: new THREE.Vector2(-0.12, 0) } }, back = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: sky, vertexShader: 'varying vec2 u; void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 u; uniform vec3 a,b; uniform float r; uniform vec2 c; void main(){vec2 q=(u-c)*vec2(r,1.);float d=length(q);vec3 k=mix(b,a,smoothstep(0.,1.75,d));k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/900.;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}' }))); back.frustumCulled = false; back.renderOrder = -100; scene.add(back);
  // specks that stream past while the picture grows or shrinks
  const speck = { z: { value: 0 }, px: kit.px, v: { value: 0 } }, N = low ? 260 : 800, seed = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) seed[i] = Math.abs(Math.sin(i * 127.1 + 3) * 43758.5453) % 1; const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(seed, 3));
  const specks = new THREE.Points(sg, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: speck, vertexShader: 'uniform float z,px,v; varying float a; void main(){float f=fract(position.x*7.3-z*.28);float r=.35*pow(60.,f);float t=position.y*2.-1.,p=position.z*6.2832,s=sqrt(1.-t*t);vec4 q=viewMatrix*vec4(vec3(cos(p)*s,t,sin(p)*s)*r,1.);a=sin(f*3.1416)*(.22+min(v,1.)*.6)*smoothstep(.4,1.6,-q.z);gl_PointSize=clamp(.006*r*px/max(.1,-q.z),1.,5.);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying float a; void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(.85,.92,1.,a*(1.-r));}' }))); specks.frustumCulled = false; scene.add(specks);

  interface Stand { m: Model; hold: THREE.Group; yaw: Glide; tilt: Glide }
  const stands: (Stand | null)[] = THINGS.map(() => null), z = new Glide(STOPS[0], 0.42), last = STOPS.length - 1; let goal = 0, spin = 0, said = -1, ready = false; const col = new THREE.Color(), q = new THREE.Quaternion(), tick: Tick = { t: 0, dt: 0, eye: new THREE.Vector3(), sun: new THREE.Vector3() };
  const lens = () => { const asp = size.w / size.h, wide = size.w > 900; cam.aspect = asp; cam.fov = FOV; const high = wide ? 1.62 : 1.9, need = Math.max(high, (wide ? 1.75 : 1.25) / asp); cam.position.set(0, 0.12 * need, (need / 2) / Math.tan((FOV * Math.PI) / 360)); cam.lookAt(0, 0, 0); cam.setViewOffset(size.w, size.h, wide ? size.w * 0.125 : 0, wide ? size.h * 0.035 : size.h * 0.16, size.w, size.h); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); kit.px.value = (renderer.domElement.height / 2) / Math.tan((FOV * Math.PI) / 360); sky.r.value = asp; sky.c.value.set(wide ? -0.25 : 0, wide ? 0.05 : 0.3); };
  const run = (s: Stand, t: number, dt: number) => { const r = s.m.root; r.updateWorldMatrix(true, false); tick.t = t; tick.dt = dt; r.worldToLocal(tick.eye.copy(cam.position)); tick.sun.copy(SUN).applyQuaternion(r.getWorldQuaternion(q).invert()); s.m.tick?.(tick); };
  frame = (t, dt) => {
    lens(); if (!ready) { renderer.render(scene, cam); return; } const was = z.x, now = z.step(dt), look = lookAt(now), u = 10 ** -now; kit.time.value = t; speck.z.value = now; speck.v.value += (Math.abs(now - was) / Math.max(dt, 0.001) - speck.v.value) * 0.2;
    const air = AIR[THINGS[look.at].zone]; sky.a.value.lerp(col.set(air[0]), 1 - Math.exp(-dt * 2.4)); sky.b.value.lerp(col.set(air[1]), 1 - Math.exp(-dt * 2.4));
    stands.forEach((s, i) => { if (!s) return; const th = THINGS[i], big = breadth(th) * u, x = (PLACES[i] - look.x) * u, yaw = s.yaw.step(dt), tilt = s.tilt.step(dt); const seen = big > 0.0035 && big < 90 && Math.abs(x) - big * 0.62 < 2.4 + big * 0.1; s.hold.visible = seen; if (!seen) return; s.hold.position.set(x, 0, big > 1.7 ? -(big - 1.7) * 0.42 : 0); s.hold.scale.setScalar(big); s.hold.rotation.set(tilt, yaw, 0); run(s, t, i === look.at || Math.abs(i - look.at) === 1 ? dt : 0); });
    renderer.render(scene, cam); if (look.at !== said || Math.abs(now - spin) > 0.004) { said = look.at; spin = now; on.at(look.at, now); }
  };
  const send = (i: number) => { const n = clamp(i, 0, last); if (goal !== n) { const s = stands[goal]; if (s) { s.yaw.to = 0; s.tilt.to = 0; } } goal = n; const far = Math.abs(STOPS[n] - z.x); z.time = calm ? 0.01 : clamp(0.26 + far * 0.03, 0.3, 1.1); z.to = STOPS[n]; };
  const turns = new Turns(90, 420), wheel = (e: WheelEvent) => { e.preventDefault(); if (!ready) return; const n = turns.turn(e.deltaY * (e.deltaMode ? 33 : 1), e.timeStamp); if (n) send(goal + n); };
  const ptr = new Map<number, { x: number; y: number }>(); let pinch = 0;
  const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.style.cursor = 'grabbing'; if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = (e: PointerEvent) => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch && Math.abs(Math.log(d / pinch)) > 0.32) { send(goal + (d < pinch ? 1 : -1)); pinch = d; } return; } const s = stands[goal]; if (s) { s.yaw.to += dx * 0.0075; s.tilt.to = clamp(s.tilt.to + dy * 0.006, -1.3, 1.3); } };
  const up = (e: PointerEvent) => { ptr.delete(e.pointerId); pinch = 0; canvas.style.cursor = 'grab'; };
  canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.style.cursor = 'grab';

  return {
    async build(onStep, stop) {
      const tiny = keep(new THREE.WebGLRenderTarget(16, 16)); lens(); const wait = () => new Promise<void>(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 60); });
      for (let i = 0; i < THINGS.length; i++) {
        if (stop.aborted) return; const make = SMALL[THINGS[i].id] ?? LARGE[THINGS[i].id]; try { const m = make(kit), hold = new THREE.Group(); hold.add(m.root); const s: Stand = { m, hold, yaw: new Glide(0, 0.2), tilt: new Glide(0, 0.2) }; scene.add(hold); stands[i] = s; run(s, 1, 0.016); /* drawn once, very small: the card has then seen it, and nothing stumbles later */ renderer.setRenderTarget(tiny); renderer.render(scene, cam); renderer.setRenderTarget(null); hold.visible = false; } catch (e) { console.error(`scale: ${THINGS[i].id}`, e); renderer.setRenderTarget(null); }
        onStep(i + 1); await wait();
      }
    },
    begin(at) { goal = at; z.set(STOPS[at]); if (!calm) z.x = STOPS[at] + 1.4; ready = true; stage.start(); }, to: send,
    slide(v) { let n = 0; for (let i = 1; i <= last; i++) if (Math.abs(STOPS[i] - v) < Math.abs(STOPS[n] - v)) n = i; goal = n; z.time = 0.16; z.to = clamp(v, STOPS[0], STOPS[last]); },
    dispose() { canvas.removeEventListener('wheel', wheel); for (const s of stands) s?.hold.removeFromParent(); stage.dispose(); },
  };
}
