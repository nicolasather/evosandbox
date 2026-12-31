import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { bringPerson, free as freePerson, TALL } from '@/components/people/person';
import { MeshoptDecoder } from './meshoptDecoder';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { clamp, createStage, Glide, reducedMotion, type Stage } from '@/components/space/stage';
import { lowDetail } from '@/lib/perf';
import type { Beast3d, Point } from '@/lib/life/animals';

/* The hall of the animals: one model on a round floor, soft light from above, the air of the place it lives in. Everything is built round a model
   that is one unit large, so a butterfly and a whale are the same work for the eye; `metre` says how large a metre is then.
   Drag turns, the wheel or two fingers come nearer, a click on a numbered point flies there. */

export interface Mark { x: number; y: number; show: boolean }
export interface Hall { load(b: Beast3d): Promise<boolean>; look(i: number | null): void; person(on: boolean): void; play(clip: string | null): void; dispose(): void }

const AIR: Record<Beast3d['air'], { top: string; low: string; floor: string; key: string; sky: string; fog: number; dust: 'snow' | 'motes' | 'sea' }> = {
  dry: { top: '#1d1712', low: '#6b4a2b', floor: '#8a6238', key: '#ffe7c4', sky: '#b99468', fog: 0.05, dust: 'motes' }, ice: { top: '#0e1822', low: '#5c7f97', floor: '#b9cbd6', key: '#f2f8ff', sky: '#a9c6da', fog: 0.05, dust: 'snow' },
  sea: { top: '#02101d', low: '#0f5a78', floor: '#0b3348', key: '#bfe9ff', sky: '#3c9cc0', fog: 0.12, dust: 'sea' }, green: { top: '#10150f', low: '#4c5a33', floor: '#59633a', key: '#fff3d2', sky: '#9fb07c', fog: 0.05, dust: 'motes' },
  hall: { top: '#0b0b0d', low: '#3a3632', floor: '#57504a', key: '#fff2de', sky: '#8d8a86', fog: 0.03, dust: 'motes' },
};
const FOV = 28, MAN = 1.75;

export function createHall(box: HTMLElement, on: { marks: (m: readonly Mark[]) => void; touched: () => void; lost: () => void; /** one of its parts was pressed */ part?: (i: number) => void }): Hall | null {
  let hall: { frame(t: number, dt: number): void } | null = null;
  const stage: Stage | null = createStage(box, (t, dt) => hall?.frame(t, dt), { label: 'The animal in 3D. Drag to turn it, scroll to come nearer.', onLost: on.lost }); if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, calm = reducedMotion(), low = lowDetail();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92; renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 0.004, 60), pm = new THREE.PMREMGenerator(renderer); const env = pm.fromScene(new RoomEnvironment(), 0.04); scene.environment = env.texture; keep(env); keep(pm);
  // light: one lamp above in front, a cool one from behind that draws the outline
  const key = new THREE.DirectionalLight('#fff', 2.5); key.position.set(1.1, 2.3, 1.5); key.castShadow = !low; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.004; const sc = key.shadow.camera; sc.left = sc.bottom = -0.95; sc.right = sc.top = 0.95; sc.near = 0.5; sc.far = 6; sc.updateProjectionMatrix();
  const rim = new THREE.DirectionalLight('#cfe4ff', 1.5); rim.position.set(-1.6, 1.4, -2); scene.add(key, rim);
  // the air: a dome that is dark above and bright at the edge of the ground, and a round floor that melts into it
  const skyU = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, sea: { value: 0 }, t: { value: 0 } };
  const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(20, 32, 24)), keep(new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b; uniform float sea,t; varying vec3 d; void main(){ vec3 n = normalize(d); float h = n.y; float k = mix(exp(-abs(h) * 5.2), smoothstep(-.3,1.,h) * .9 + .1, sea); vec3 c = mix(a, b, k * mix(.62,1.,sea)); float ray = pow(max(0., sin(atan(n.x,n.z) * 9. + t * .12) * .5 + .5), 5.) * smoothstep(.05,.9,h); c += sea * ray * vec3(.05,.13,.16); c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233))) * 43758.5453) - .5) / 255.; gl_FragColor = vec4(c,1.);\n#include <colorspace_fragment>\n }' })));
  scene.add(dome);
  const floorU = { c: { value: new THREE.Color() }, o: { value: 1 } };
  const floor = new THREE.Mesh(keep(new THREE.CircleGeometry(1.9, 72)), keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: floorU, vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 c; uniform float o; varying vec2 p; void main(){ float r = length(p) / 1.9; gl_FragColor = vec4(c, o * pow(max(0.,1. - r), 1.4) * .62);\n#include <colorspace_fragment>\n }' })));
  floor.rotation.x = -Math.PI / 2; const shade = new THREE.Mesh(floor.geometry, keep(new THREE.ShadowMaterial({ opacity: 0.5 }))); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.0006; shade.receiveShadow = true; scene.add(floor, shade);
  // the dark right under it, which also stands in for the shadow on a slow computer
  const under = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 p; void main(){ p = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `varying vec2 p; void main(){ float r = length(p); gl_FragColor = vec4(0.,0.,0., ${low ? '.62' : '.4'} * pow(max(0., 1. - r), 1.5)); }` }))); under.rotation.x = -Math.PI / 2; under.position.y = 0.0003; scene.add(under);
  // dust in the light, snow, or what floats in the sea
  const N = low ? 90 : 260, pos = new Float32Array(N * 3), seed = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < N; i++) { pos[i * 3] = (seed(i) - 0.5) * 3.4; pos[i * 3 + 1] = seed(i + 0.3) * 1.7 - 0.2; pos[i * 3 + 2] = (seed(i + 0.7) - 0.5) * 3.4; }
  const dustG = keep(new THREE.BufferGeometry()); dustG.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const dustM = keep(new THREE.PointsMaterial({ size: 0.006, color: '#fff', transparent: true, opacity: 0.4, depthWrite: false })); const dust = new THREE.Points(dustG, dustM); scene.add(dust); let fall = 0;
  // the person
  const man = new THREE.Group(); man.visible = false; scene.add(man); const manOn = new Glide(0, 0.25); let asked = false, gone = false; const cloth: THREE.Material[] = [];
  const askMan = () => { if (asked) return; asked = true; void bringPerson('man').then(m => { if (gone) { freePerson(m); return; } m.scale.setScalar(1 / TALL.man); m.traverse(o => { const q = o as THREE.Mesh; if (!q.isMesh) return; q.receiveShadow = true; cloth.push(q.material as THREE.Material); }); man.add(m); }, () => { asked = false; }); };

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let run = 0, now: { b: Beast3d; root: THREE.Group; mix?: THREE.AnimationMixer; clips: Map<string, THREE.AnimationAction>; metre: number; h: number; box: THREE.Box3; at: { node: THREE.Object3D; p: THREE.Vector3; n: THREE.Vector3; near: number }[] } | null = null, acting: THREE.AnimationAction | null = null, held: THREE.AnimationAction | null = null;
  const yaw = new Glide(0.75, 0.22), tilt = new Glide(0.16, 0.22), dist = new Glide(2.6, 0.26), tx = new Glide(0, 0.24), ty = new Glide(0.35, 0.24), tz = new Glide(0, 0.24); let spin = !calm, picked: number | null = null, home = 2.6;
  const free = (o: THREE.Object3D) => o.traverse(q => { const m = q as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const x of Array.isArray(m.material) ? m.material : [m.material]) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose(); } });
  const boxOf = (o: THREE.Object3D) => { const b = new THREE.Box3(); o.updateMatrixWorld(true); o.traverse(q => { const m = q as THREE.SkinnedMesh; if (!m.isMesh) return; if (m.isSkinnedMesh) { m.computeBoundingBox(); b.union(m.boundingBox!.clone().applyMatrix4(m.matrixWorld)); } else b.expandByObject(m, true); }); return b; };

  /** the skin under a point of the side or front view, tied to the bone it moves with */
  const pin = (root: THREE.Object3D, b: THREE.Box3, p: Point) => {
    const z = b.getSize(new THREE.Vector3()), o = p.on === 's' ? new THREE.Vector3(b.max.x + 1, b.min.y + p.v * z.y, b.max.z - p.u * z.z) : new THREE.Vector3(b.min.x + p.u * z.x, b.min.y + p.v * z.y, b.max.z + 1), dir = p.on === 's' ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 0, -1);
    let hit: THREE.Intersection | undefined; const ray = new THREE.Raycaster(); for (let r = 0; r < 26 && !hit; r++) { const a = r * 2.4, q = r * 0.0028; ray.set(o.clone().add(p.on === 's' ? new THREE.Vector3(0, Math.sin(a) * q, Math.cos(a) * q) : new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0)), dir); hit = ray.intersectObject(root, true)[0]; }
    const spot = hit?.point ?? o.clone().addScaledVector(dir, 1 + (p.on === 's' ? z.x / 2 : z.z / 2)), n = dir.clone().negate(); let node: THREE.Object3D = root; const m = hit?.object as THREE.SkinnedMesh | undefined;
    if (m?.isSkinnedMesh && hit?.face) { const ix = m.geometry.attributes.skinIndex, w = m.geometry.attributes.skinWeight; let best = 0; for (let i = 1; i < 4; i++) if (w.getComponent(hit.face.a, i) > w.getComponent(hit.face.a, best)) best = i; node = m.skeleton.bones[ix.getComponent(hit.face.a, best)] ?? root; }
    node.updateWorldMatrix(true, false); return { node, p: node.worldToLocal(spot.clone()), n, near: p.near ?? 1 };
  };
  const goHome = () => { if (!now) return; const h = now.h, b = now.box, c = b.getCenter(new THREE.Vector3()), wide = manOn.to ? 1.25 : 1; tx.to = c.x; ty.to = manOn.to ? Math.max(h, MAN * now.metre) * 0.48 : c.y; tz.to = c.z + (manOn.to ? MAN * now.metre * 0.3 : 0); const need = Math.max(b.getSize(new THREE.Vector3()).length() * wide, manOn.to ? MAN * now.metre * 1.35 : 0), asp = size.w / size.h; home = (need / 2 / Math.tan((FOV * Math.PI) / 360)) * (asp < 1.15 ? 1.18 / Math.max(0.42, asp) * 0.86 : 1.04); dist.to = home; };
  const setClip = (name: string | null) => {
    if (!now?.mix) return; const next = name ? now.clips.get(name) ?? null : now.b.rest ? now.clips.get(now.b.rest) ?? null : null; if (next === acting) return;
    if (next) { if (held && held !== next && held !== acting) held.stop(); held = null; /* a stopped movement must not hold on to half of the body */ next.reset().setEffectiveWeight(1).fadeIn(0.35).play(); acting?.fadeOut(0.35); acting = next; } else if (acting) { acting.paused = true; held = acting; acting = null; }
  };

  const scratch = new THREE.Vector3();
  hall = { frame(t, dt) {
    skyU.t.value = t; if (now?.mix && (acting || now.b.clips)) now.mix.update(dt);
    if (spin && picked === null && now) yaw.to = yaw.x = yaw.x + dt * 0.16;
    const m = manOn.step(dt); man.visible = m > 0.01; for (const q of cloth) { const a = m < 0.99; if (q.transparent !== a) { q.transparent = a; q.needsUpdate = true; } q.opacity = m; }
    const p = dustG.attributes.position as THREE.BufferAttribute; for (let i = 0; i < N; i++) { let y = p.getY(i) - fall * dt * (0.6 + seed(i + 0.1)); if (y < -0.2) y += 1.7; if (y > 1.5) y -= 1.7; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * dt * 0.008); } p.needsUpdate = true;
    // a picked point is followed while the animal moves
    if (picked !== null && now?.at[picked]) { const a = now.at[picked]; a.node.localToWorld(scratch.copy(a.p)); tx.to = scratch.x; ty.to = scratch.y; tz.to = scratch.z; }
    const cy = tilt.step(dt), ya = yaw.step(dt), d = dist.step(dt), cx = tx.step(dt), ch = ty.step(dt), cz = tz.step(dt);
    cam.aspect = size.w / size.h; const wide = size.w > 860; cam.setViewOffset(size.w, size.h, wide ? size.w * 0.045 : 0, wide ? size.h * 0.045 : size.h * 0.13, size.w, size.h); cam.updateProjectionMatrix();
    cam.position.set(cx + Math.sin(ya) * Math.cos(cy) * d, ch + Math.sin(cy) * d, cz + Math.cos(ya) * Math.cos(cy) * d); if (!skyU.sea.value) cam.position.y = Math.max(0.012, cam.position.y); cam.lookAt(cx, ch, cz); man.rotation.y = Math.PI * 0.12; dome.position.copy(cam.position);
    renderer.render(scene, cam);
    if (now) { const eye = cam.position; on.marks(now.at.map(a => { a.node.localToWorld(scratch.copy(a.p)); const far = scratch.distanceTo(eye), dir = scratch.clone().sub(eye).normalize(), q = scratch.clone().project(cam); const away = scratch.clone().sub(now!.box.getCenter(new THREE.Vector3())); away.y *= 0.3; return { x: (q.x * 0.5 + 0.5) * size.w, y: (-q.y * 0.5 + 0.5) * size.h, show: far > 0.01 && q.z < 1 && a.n.dot(dir) < 0.35 + (now!.b.air === 'hall' ? 0.4 : 0) }; })); }
  } };

  // hands
  const ptr = new Map<number, { x: number; y: number }>(); let pinch = 0;
  const down = (e: PointerEvent) => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); spin = false; on.touched(); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
  const move = (e: PointerEvent) => { const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (ptr.size === 2) { const [a, b] = [...ptr.values()], q = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) dist.to = clamp(dist.to * (pinch / q), home * 0.12, home * 1.6); pinch = q; return; } yaw.to -= dx * 0.0062; tilt.to = clamp(tilt.to + dy * 0.0045, skyU.sea.value ? -0.9 : -0.04, 1.25); };
  /** pressed, not dragged: which of the points lies next to the part that was pressed */
  const press = new THREE.Raycaster(), partAt = (e: PointerEvent): number | null => { if (!now?.at.length) return null; const r = canvas.getBoundingClientRect(); press.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), cam); const h = press.intersectObject(now.root, true)[0]; if (!h) return null; let best = -1, near = Infinity; now.at.forEach((a, i) => { const d = a.node.localToWorld(scratch.copy(a.p)).distanceTo(h.point); if (d < near) { near = d; best = i; } }); return best < 0 ? null : best; };
  let pressed: { x: number; y: number } | null = null; const mark0 = (e: PointerEvent) => { pressed = { x: e.clientX, y: e.clientY }; }; canvas.addEventListener('pointerdown', mark0);
  const up = (e: PointerEvent) => { ptr.delete(e.pointerId); pinch = 0; if (e.type === 'pointerup' && pressed && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 6) { const i = partAt(e); if (i !== null) on.part?.(i); } pressed = null; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); spin = false; on.touched(); dist.to = clamp(dist.to * Math.exp(e.deltaY * 0.0011), home * 0.12, home * 1.6); };
  const keyd = (e: KeyboardEvent) => { const k: Record<string, () => void> = { a: () => { yaw.to -= 0.25; }, d: () => { yaw.to += 0.25; }, '+': () => { dist.to *= 0.85; }, '-': () => { dist.to *= 1.18; } }; if (k[e.key]) { spin = false; k[e.key](); } };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', keyd);
  canvas.style.cursor = 'grab'; stage.start();

  return {
    async load(b) {
      const mine = ++run; let g; try { g = await loader.loadAsync(`/animals/${b.id}.glb`); } catch { return false; } if (mine !== run) { free(g.scene); return true; }
      if (now) { scene.remove(now.root); free(now.root); now = null; } acting = held = null; picked = null;
      const root = new THREE.Group(), body = g.scene; root.add(body);
      const mix = g.animations.length ? new THREE.AnimationMixer(body) : undefined, clips = new Map(g.animations.map(c => [c.name, mix!.clipAction(c)] as const)); const first = b.rest ? clips.get(b.rest) : clips.get(b.clips?.[0]?.[0] ?? ''); if (first && mix) { first.play(); mix.setTime(b.rest ? 0.4 : 0.01); if (b.rest) acting = first; else { first.paused = true; held = first; } }
      const q = boxOf(body), z = q.getSize(new THREE.Vector3()), true_ = b.size[1] / z[b.size[0]], large = Math.max(z.x, z.y, z.z); /* one unit = its largest side */ const k = 1 / large, metre = 1 / (large * true_), c = q.getCenter(new THREE.Vector3());
      const sea = b.air === 'sea', deep = sea && !b.floor, lift = deep ? 0.32 : 0; body.scale.multiplyScalar(k); body.position.set(-c.x * k, -q.min.y * k + lift, -c.z * k);
      root.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.castShadow = m.receiveShadow = !low; m.frustumCulled = false; const mat = m.material as THREE.MeshStandardMaterial; if (mat.map) mat.map.anisotropy = 8; if (mat.normalMap) mat.normalMap.anisotropy = 8; mat.envMapIntensity = 0.75; if (b.id === 'mammoth') { mat.color.set('#c9b594'); mat.roughness = 0.85; mat.metalness = 0; } });
      scene.add(root); const bb = boxOf(root), a = AIR[b.air]; now = { b, root, mix, clips, metre, h: bb.max.y, box: bb, at: [] }; now.at = b.points.map(p => pin(root, bb, p));
      skyU.a.value.set(a.top); skyU.b.value.set(a.low); skyU.sea.value = sea ? 1 : 0; floorU.c.value.set(a.floor); floor.visible = shade.visible = under.visible = !deep; { const u = bb.getSize(new THREE.Vector3()), m = bb.getCenter(new THREE.Vector3()); under.scale.set(u.x * 1.75 + 0.12, u.z * 1.4 + 0.08, 1); under.position.x = m.x; under.position.z = m.z; } key.color.set(a.key); rim.color.set(a.sky); scene.fog = new THREE.FogExp2(a.low, a.fog); dustM.opacity = a.dust === 'snow' ? 0.8 : a.dust === 'sea' ? 0.35 : 0.22; dustM.size = a.dust === 'snow' ? 0.008 : 0.0045; fall = a.dust === 'snow' ? 0.09 : a.dust === 'sea' ? 0.012 : -0.008;
      const mh = MAN * metre; man.scale.setScalar(mh); man.position.set(bb.getCenter(new THREE.Vector3()).x, lift ? bb.getCenter(new THREE.Vector3()).y - mh / 2 : 0, bb.max.z + mh * 0.3 + 0.03); goHome(); yaw.x = yaw.to = 0.8; tilt.x = tilt.to = deep ? 0.1 : 0.13; dist.x = home * 1.35; tx.x = tx.to; ty.x = ty.to; tz.x = tz.to; spin = !calm; return true;
    },
    look(i) { picked = i; spin = false; if (i === null || !now?.at[i]) { goHome(); tilt.to = 0.13; return; } const a = now.at[i], s = now.b.points[i]; yaw.to += Math.atan2(Math.sin((s.on === 's' ? 1.12 : 0.32) - yaw.to), Math.cos((s.on === 's' ? 1.12 : 0.32) - yaw.to)); tilt.to = 0.1; dist.to = home * 0.4 / a.near; },
    person(onNow) { if (onNow) askMan(); manOn.to = onNow ? 1 : 0; picked = null; spin = false; if (onNow) { yaw.to += Math.atan2(Math.sin(0.95 - yaw.to), Math.cos(0.95 - yaw.to)); tilt.to = 0.06; } goHome(); },
    play(clip) { setClip(clip); },
    dispose() { run++; gone = true; freePerson(man); canvas.removeEventListener('wheel', wheel); if (now) { now.mix?.stopAllAction(); free(now.root); } stage.dispose(); },
  };
}
