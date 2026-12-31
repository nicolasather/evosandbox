import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { Kit, type Model, type Stock, type Tick } from '@/components/scale/kit';
import { lowDetail } from '@/lib/perf';
import { MODELS } from './models';

/* One home at a time, in front of the stars. Drag turns it, the wheel or two fingers come nearer. The models are made when they are asked for, and go again. */
export interface HomesHall { show(id: string): void; dispose(): void }
export function createHomesHall(box: HTMLElement, onLost: () => void): HomesHall | null {
  let frame: (t: number, dt: number) => void = () => undefined; const stage = createStage(box, (t, dt) => frame(t, dt), { label: 'A home in space in 3D. Drag to turn it, scroll to come nearer.', onLost, name: 'homes', gentle: true, clear: '#050609' }); if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, low = lowDetail(), calm = reducedMotion(); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, 0.01, 60), pm = keep(new THREE.PMREMGenerator(renderer)), env = keep(pm.fromScene(new RoomEnvironment(), 0.04)); scene.environment = env.texture; scene.environmentIntensity = 0.5; const SUN = new THREE.Vector3(-0.7, 0.55, 0.7).normalize(), key = new THREE.DirectionalLight('#fff3df', 2.8), rim = new THREE.DirectionalLight('#86b4ff', 1.3); key.position.copy(SUN).multiplyScalar(6); rim.position.set(4, 1, -5); scene.add(key, rim);
  const pics = new Map<string, THREE.Texture>(), stock: Stock = { pic: n => { const have = pics.get(n); if (have) return have; const t = keep(new THREE.TextureLoader().load(`/kardashev/${n}.jpg`)); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; pics.set(n, t); return t; }, animal: () => null };
  const sky = keep(new Kit(low, stock)), stars = sky.dust(sky.n(2600), (i, p, c) => { const y = 1 - ((i * 0.61803) % 1) * 2, a = i * 2.39996 + Math.sin(i * 91.7) * 3, q = Math.sqrt(1 - y * y); p.set(Math.cos(a) * q, y, Math.sin(a) * q).multiplyScalar(30); c.set(i % 7 === 0 ? '#ffd9b0' : i % 5 === 0 ? '#b8d0ff' : '#ffffff'); return 0.02 + Math.pow(Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, 8) * 0.09; }, { min: 1.1, dim: 0.85 }); scene.add(stars);
  let now: { kit: Kit; m: Model; hold: THREE.Group } | null = null, spin = !calm; const yaw = new Glide(0.3, 0.22), tilt = new Glide(0.12, 0.22), dist = new Glide(3, 0.3), grow = new Glide(1, 0.3), tick: Tick = { t: 0, dt: 0, eye: new THREE.Vector3(), sun: new THREE.Vector3() }, q = new THREE.Quaternion(), home = () => { const asp = size.w / size.h; return size.w > 860 ? Math.max(2.75, 4.5 / asp) : Math.max(2.9, 2.35 / asp); };
  const drop = () => { if (!now) return; now.hold.removeFromParent(); now.kit.dispose(); now = null; };
  frame = (t, dt) => {
    if (spin) yaw.x = yaw.to = yaw.x + dt * 0.03; const a = yaw.step(dt), b = tilt.step(dt), d = dist.step(dt) * home(), wide = size.w > 860; cam.aspect = size.w / size.h; cam.setViewOffset(size.w, size.h, wide ? size.w * 0.11 : 0, wide ? size.h * 0.045 : size.h * 0.17, size.w, size.h); cam.updateProjectionMatrix(); cam.position.set(Math.sin(a) * Math.cos(b) * d, Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); const px = renderer.domElement.height / 2 / Math.tan((28 * Math.PI) / 360); sky.px.value = px; sky.time.value = t;
    if (now) { now.kit.px.value = px; now.kit.time.value = t; now.hold.scale.setScalar(grow.step(dt)); const r = now.m.root; r.updateWorldMatrix(true, false); tick.t = t; tick.dt = dt; r.worldToLocal(tick.eye.copy(cam.position)); tick.sun.copy(SUN).applyQuaternion(r.getWorldQuaternion(q).invert()); now.m.tick?.(tick); } renderer.render(scene, cam);
  };
  const ptr = new Map<number, { x: number; y: number }>(); let pinch = 0;
  const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); spin = false; canvas.style.cursor = 'grabbing'; pinch = 0; }, near = (f: number) => { dist.to = clamp(dist.to * f, 0.28, 1.6); };
  const move = (e: PointerEvent) => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) near(pinch / d); pinch = d; return; } yaw.to -= dx * 0.006; tilt.to = clamp(tilt.to + dy * 0.0045, -1.35, 1.35); };
  const up = (e: PointerEvent) => { ptr.delete(e.pointerId); pinch = 0; canvas.style.cursor = 'grab'; }, wheel = (e: WheelEvent) => { e.preventDefault(); near(Math.exp(e.deltaY * (e.deltaMode ? 33 : 1) * 0.001)); };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.style.cursor = 'grab'; stage.start();
  return {
    show(id) { const make = MODELS[id]; if (!make) return; drop(); const kit = new Kit(low, stock), hold = new THREE.Group(); try { const m = make(kit); hold.add(m.root); scene.add(hold); now = { kit, m, hold }; } catch (e) { console.error(`homes: ${id}`, e); kit.dispose(); } dist.x = calm ? 1 : 1.25; dist.to = 1; yaw.set(0); tilt.set(0.1); grow.x = calm ? 1 : 0.86; grow.to = 1; spin = !calm; },
    dispose() { canvas.removeEventListener('wheel', wheel); drop(); stage.dispose(); },
  };
}
