import * as THREE from 'three';
import { BAND, G, PLAN_FRAG } from './land';
import { earthFrag, PATCH_VERT, THING_FRAG, THING_VERT } from './earthShader';
import { FULL_VERT } from './solarShaders';
import { clamp, sstep } from './rig';
import { smallCopy, type Rest } from './quiet';

/* Close to the ground: a patch of real relief under the eye, and on it the trees, houses and towers of the player's time.
   The graphics card works out a plan of the 256 x 256 cells around the eye (land.ts); the plan is read back without waiting and
   turned into instances here. Everything is placed relative to the point below the eye, so nothing trembles. */

const N = 256, HALF = N / 2;
const MAX = { tree: 4000, wood: 20000, house: 14000, tower: 6000 } as const;

/** The same hash as h13 in the shaders. */
export function hash3(x: number, y: number, z: number): number {
  let n = Math.imul(Math.imul(x, 1597334673) ^ Math.imul(y, 3812015801) ^ Math.imul(z, 2798796415), 1597334673);
  n ^= n >>> 15; n = Math.imul(n, 2246822519); n ^= n >>> 13;
  return (n >>> 0) / 4294967295;
}
/** Where a point stands on the grid of cells: its row, and in each of four bands its column (whole and part). */
export function gridAt(lat: number, lon: number) {
  const v = lat / G, row = Math.floor(v), band0 = (row >> 7) - 1;
  const cos = [0, 1, 2, 3].map(k => Math.cos((band0 + k + 0.5) * BAND * G)), u = cos.map(c => (lon * c) / G), col = u.map(Math.floor);
  return { row, rowF: v - row, band0, cos, col, colF: u.map((x, i) => x - col[i]) };
}
/** A small image of a map, for questions the processor asks. */
function sampler(tex: THREE.Texture, w: number, h: number) {
  const d = smallCopy(tex, w, h)!;
  return (lat: number, lon: number): [number, number, number] => {
    const fx = (((lon / (2 * Math.PI) + 0.5) % 1) + 1) % 1 * w - 0.5, fy = clamp((0.5 - lat / Math.PI) * h - 0.5, 0, h - 1.001), x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const at = (i: number, j: number, k: number) => d[(Math.min(h - 1, j) * w + ((i % w) + w) % w) * 4 + k] / 255;
    return [0, 1, 2].map(k => (at(x0, y0, k) * (1 - tx) + at(x0 + 1, y0, k) * tx) * (1 - ty) + (at(x0, y0 + 1, k) * (1 - tx) + at(x0 + 1, y0 + 1, k) * tx) * ty) as [number, number, number];
  };
}

/** A shape as triangles; `tag` goes to the shader as a colour (what part it is). Up is +z, the footprint is -0.5 … 0.5. */
function shape(parts: { g: THREE.BufferGeometry; tag: [number, number, number] }[]): THREE.InstancedBufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  for (const { g, tag } of parts) { const f = g.index ? g.toNonIndexed() : g; f.computeVertexNormals(); const p = f.getAttribute('position'), n = f.getAttribute('normal'); for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(...tag); } f.dispose(); g.dispose(); }
  const out = new THREE.InstancedBufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
const box = (x: number, y: number, z: number, w: number, d: number, h: number) => new THREE.BoxGeometry(w, d, h).translate(x, y, z + h / 2);
/** a roof with a ridge along x */
const gable = (x: number, y: number, z: number, w: number, d: number, h: number) => { const a = [x - w / 2, y - d / 2, z], b = [x + w / 2, y - d / 2, z], c = [x + w / 2, y + d / 2, z], e = [x - w / 2, y + d / 2, z], r = [x - w / 2, y, z + h], s = [x + w / 2, y, z + h]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, s, a, s, r, c, e, r, c, r, s, b, c, s, e, a, r].flat(), 3)); return g; };
export const treeShape = (round = 0) => shape(([[-0.27, -0.25, 0.3, 0.95], [0.25, -0.3, 0.26, 0.8], [0.02, 0.05, 0.34, 1], [-0.3, 0.28, 0.27, 0.78], [0.3, 0.24, 0.31, 0.9]] as const).flatMap(([x, y, r, h], i) => {
  const crown = new THREE.IcosahedronGeometry(1, round).scale(r * 0.62, r * 0.62, h * 0.42).rotateZ(i).translate(x, y, h * 0.56); return [{ g: crown, tag: [i / 5, 0, 0] as [number, number, number] }];
}));
/** the same clump far away: a fifth of the triangles, and none underneath */
const woodShape = () => shape(([[-0.27, -0.25, 0.3, 0.95], [0.25, -0.3, 0.26, 0.8], [0.02, 0.05, 0.34, 1], [-0.3, 0.28, 0.27, 0.78], [0.3, 0.24, 0.31, 0.9]] as const).map(([x, y, r, h], i) => {
  const a = r * 0.7, q = [0, 1, 2, 3].map(k => [x + a * Math.cos(k * 1.5708 + i), y + a * Math.sin(k * 1.5708 + i), h * 0.36]), top = [x, y, h * 0.99];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flatMap((c, k) => [...c, ...q[(k + 1) % 4], ...top]), 3)); return { g, tag: [i / 5, 0, 0] as [number, number, number] };
}));
export const houseShape = () => shape(([[-0.22, -0.2, 0.34, 0.26, 0.55], [0.22, -0.16, 0.26, 0.36, 0.48], [0.02, 0.24, 0.46, 0.24, 0.6]] as const).flatMap(([x, y, w, d, h], i) => [
  { g: box(x, y, -0.4, w, d, h + 0.4), tag: [0, i / 3, 0] as [number, number, number] }, { g: gable(x, y, h, w * 1.12, d * 1.16, 0.38), tag: [1, i / 3, 0] as [number, number, number] }]));
export const towerShape = () => shape([
  { g: box(0, 0, -0.2, 0.66, 0.6, 0.55), tag: [0, 0, 0] }, { g: box(0.04, 0.02, 0.35, 0.5, 0.44, 0.45), tag: [0, 0.5, 0] }, { g: box(0.06, 0.04, 0.8, 0.3, 0.28, 0.17), tag: [0, 1, 0] }, { g: box(0.06, 0.04, 0.97, 0.035, 0.035, 0.16), tag: [1, 1, 0] }]);

export interface GroundLevels { Fire: number; Farm: number; City: number; Ind: number; Elec: number; Net: number; Fut: number; Ice: number }
export interface Ground {
  /** the ground's height under a point, in Earth radii */
  heightAt(lat: number, lon: number): number;
  /** lat, lon of the eye in radians; h = its height; ahead = how far in front of it the middle of the picture lies, radians north */
  update(lat: number, lon: number, h: number, ahead: number, sun: THREE.Vector3, lv: GroundLevels): void;
  /** 0 = the whole globe is drawn, 1 = the patch is */
  near: boolean;
  /** true while a new plan is on its way: the picture is not at rest yet */
  busy: boolean;
  counts: { tree: number; house: number; tower: number };
  root: THREE.Group;
  /** build the plan's program before it is needed, off the main thread where the browser can */
  warm(): Promise<unknown>;
  /** run `draw` with one of everything standing: a graphics driver finishes a program only when it is first used */
  once(draw: () => Promise<void>): Promise<void>;
}

export async function createGround(renderer: THREE.WebGLRenderer, T: { day: THREE.Texture; water: THREE.Texture; elevation: THREE.Texture; lights: THREE.Texture }, shared: Record<string, THREE.IUniform>, keep: <X extends { dispose(): void }>(x: X) => X, rest: Rest): Promise<Ground> {
  const root = new THREE.Group(); root.matrixAutoUpdate = false;
  await rest(); const elev = sampler(T.elevation, 2048, 1024); await rest(); const day = sampler(T.day, 512, 256); await rest();
  const maps = { tDay: { value: T.day }, tWater: { value: T.water }, tElev: { value: T.elevation }, tLights: { value: T.lights } };
  const v4 = () => new THREE.Vector4();

  /* the patch */
  const RINGS = 190, SPOKES = 288, pos = new Float32Array((RINGS + 1) * (SPOKES + 1) * 3), idx = new Uint32Array(RINGS * SPOKES * 6);
  for (let i = 0, k = 0; i <= RINGS; i++) for (let j = 0; j <= SPOKES; j++, k += 3) { pos[k] = i / RINGS; pos[k + 1] = (j / SPOKES) * Math.PI * 2; }
  for (let i = 0, k = 0; i < RINGS; i++) for (let j = 0; j < SPOKES; j++) { const a = i * (SPOKES + 1) + j, b = a + SPOKES + 1; idx.set([a, b, a + 1, b, b + 1, a + 1], k); k += 6; }
  const pg = keep(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setIndex(new THREE.BufferAttribute(idx, 1));
  await rest();
  const planTex = keep(new THREE.DataTexture(new Uint8Array(N * N * 4), N, N)); planTex.needsUpdate = true;
  const pu = {
    ...shared, ...maps, uA: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector3() }, uN: { value: new THREE.Vector3() }, uLL: { value: v4() }, uIn: { value: 0 }, uOutR: { value: 0 }, uRise: { value: 0 },
    uCol: { value: [0, 0, 0, 0] }, uColF: { value: v4() }, uCos: { value: v4() }, uBand0: { value: 0 }, uRow: { value: 0 }, uRowF: { value: 0 }, tPlan: { value: planTex }, uPlanCol: { value: [0, 0, 0, 0] }, uPlanRow: { value: 0 }, uPlanBand: { value: 0 }, uPlan: { value: 0 },
  };
  const patch = new THREE.Mesh(pg, keep(new THREE.ShaderMaterial({ vertexShader: PATCH_VERT, fragmentShader: earthFrag(true), uniforms: pu, side: THREE.DoubleSide }))); patch.frustumCulled = false; patch.matrixAutoUpdate = false; root.add(patch);

  await rest();
  /* what stands on it */
  const tu = { uRise: { value: 0 }, uSunL: { value: new THREE.Vector3(0, 0, 1) }, uTint: { value: new THREE.Vector3() }, uDry: { value: 0 }, uCold: { value: 0 }, uFine: { value: 1 }, ...Object.fromEntries(['uElec', 'uInd', 'uCity', 'uFut', 'uNet'].map(k => [k, shared[k]])) };
  const things = new THREE.Group(); things.matrixAutoUpdate = false; root.add(things);
  const make = (kind: number, g: THREE.InstancedBufferGeometry, max: number) => {
    keep(g); const at = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), form = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), look = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    for (const a of [at, form, look]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('at', at); g.setAttribute('form', form); g.setAttribute('look', look); g.instanceCount = 0;
    const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: THING_VERT, fragmentShader: THING_FRAG, vertexColors: true, uniforms: { ...tu, uKind: { value: kind } } }))); m.frustumCulled = false; m.renderOrder = -1; things.add(m); // first: the ground behind them need not be worked out
    return { g, at, form, look, n: 0, max, put(p: readonly [number, number, number], rot: number, wide: number, tall: number, seed: number, far: number): boolean { if (this.n >= max) return false; at.setXYZ(this.n, ...p); form.setXYZW(this.n, rot, wide, tall, 0); look.setXYZW(this.n, seed, 0, 0, far); this.n++; return true; }, done() { g.instanceCount = this.n; at.needsUpdate = form.needsUpdate = look.needsUpdate = true; } };
  };
  const tree = make(0, treeShape(), MAX.tree); await rest(); const wood = make(0, woodShape(), MAX.wood); await rest(); const house = make(1, houseShape(), MAX.house), tower = make(2, towerShape(), MAX.tower); await rest();

  /* the plan */
  const canPlan = !!renderer.extensions.get('EXT_color_buffer_float');
  const rt = keep(new THREE.WebGLRenderTarget(N, N, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }));
  const qu = { ...maps, uFarm: shared.uFarm, uCity: shared.uCity, uInd: shared.uInd, uIce: shared.uIce, uO: { value: new THREE.Vector2() }, uCol: { value: [0, 0, 0, 0] }, uCos: { value: v4() }, uBand0: { value: 0 }, uPx: { value: 2e-5 } };
  const flat = new THREE.Scene(), cam = new THREE.Camera();
  const quad = new THREE.Mesh(keep(new THREE.PlaneGeometry(2, 2)), keep(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULL_VERT, fragmentShader: PLAN_FRAG, uniforms: qu, depthTest: false, depthWrite: false }))); quad.frustumCulled = false; flat.add(quad);
  const buf = new Float32Array(N * N * 4);
  // cells from the middle outwards: when a class is full, only the far ones go without
  // (one number for each cell, its distance and then its place: numbers alone sort much faster than cells asked in pairs)
  const byDistance = new Float64Array(N * N); for (let i = 0; i < N * N; i++) byDistance[i] = (((i % N) - HALF) ** 2 + (Math.floor(i / N) - HALF) ** 2) * N * N + i;
  byDistance.sort(); const order = Uint32Array.from(byDistance, k => k % (N * N)); await rest();
  let made: { lat: number; lon: number; key: string } | null = null, dead = false;
  const key = (lv: GroundLevels) => [lv.Farm, lv.City, lv.Ind, lv.Elec, lv.Ice].map(x => Math.round(x * 25)).join();

  /** the frame of axes at a point: east, north, up */
  const frameAt = (lat: number, lon: number, m: THREE.Matrix4) => {
    const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
    return m.set(-so, -sl * co, cl * co, cl * co, 0, cl, sl, sl, -co, sl * so, -cl * so, -cl * so, 0, 0, 0, 1);
  };
  function ask(lat: number, lon: number, lv: GroundLevels) {
    api.busy = true; const k = key(lv), g = gridAt(lat, lon), row0 = g.row - HALF, col = g.col.map(c => c - HALF);
    qu.uO.value.set(0, row0); qu.uCol.value = col; qu.uCos.value.set(...(g.cos as [number, number, number, number])); qu.uBand0.value = g.band0;
    const was = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(flat, cam); renderer.setRenderTarget(was);
    renderer.readRenderTargetPixelsAsync(rt, 0, 0, N, N, buf).then(() => { if (!dead) build(lat, lon, g, row0, col, lv, k); }).catch(() => undefined).finally(() => { api.busy = false; });
  }
  function build(lat: number, lon: number, g: ReturnType<typeof gridAt>, row0: number, col: number[], lv: GroundLevels, k: string) {
    const plan = planTex.image.data as Uint8Array; plan.fill(0); tree.n = wood.n = house.n = tower.n = 0;
    const s0 = Math.sin(lat), c0 = Math.cos(lat), modern = clamp(lv.Ind * 0.5 + lv.Elec * 0.5, 0, 1);
    for (const at0 of order) {
      const i = at0 % N, j = (at0 - i) / N, cv = row0 + j, b = clamp((cv >> 7) - g.band0, 0, 3), la = (cv + 0.5) * G;
      const o = at0 * 4, free = buf[o + 2] >= 0; if (!free) continue;
      const cu = col[b] + i, town = buf[o], woods = buf[o + 1], farm = buf[o + 2], r = hash3(cu, cv, 51), bl = hash3(cu, cv, 3);
      let kind = 0;
      if (town > 0.03) { if (bl > 0.3) kind = town > 0.62 && r < (town - 0.55) * 0.55 * modern ? 3 : 2; else if (r < 0.55) kind = 1; }
      else if (farm > 0.3) kind = r < 0.006 + 0.01 * lv.Farm ? 2 : r < 0.035 + woods * 0.9 ? 1 : 0;
      else if (r < woods * 0.97 + 0.012) kind = 1;
      if (!kind) continue;
      const jx = kind === 1 ? hash3(cu, cv, 61) - 0.5 : 0, jy = kind === 1 ? hash3(cu, cv, 63) - 0.5 : 0;
      const dn = ((cu + 0.5 + jx * 0.5) * G) / g.cos[b] - lon, dl = la + jy * 0.5 * G - lat, cl = Math.cos(lat + dl), h = buf[o + 3];
      const cd = 2 * Math.sin(dn / 2) ** 2, east = cl * Math.sin(dn), north = Math.sin(dl) + cl * s0 * cd, up = -2 * Math.sin(dl / 2) ** 2 - cl * c0 * cd, far = Math.min(1, Math.hypot(i - HALF, j - HALF) / HALF);
      const at = [east * (1 + h), north * (1 + h), up * (1 + h) + h] as const, seed = hash3(cu, cv, 71), rot = kind === 1 ? seed * 6.28 : Math.floor(seed * 4) * (Math.PI / 2);
      let tall = 0, wide = 0.9, ok = false;
      if (kind === 1) { tall = 0.24 + 0.16 * hash3(cu, cv, 73); wide = 0.95 + 0.35 * woods; ok = (tree.n < tree.max ? tree : wood).put(at, rot, wide * G, tall * G, seed, far); }
      else if (kind === 2) { tall = (lv.City < 0.16 ? 0.15 : 0.2) + 0.12 * Math.min(1, town) * modern; wide = lv.City < 0.16 ? 0.55 : 0.84; ok = house.put(at, rot, wide * G, tall * G, seed, far); }
      else { tall = 0.5 + (0.6 + 3 * clamp(lv.Elec + lv.Fut, 0, 1.6)) * hash3(cu, cv, 75) ** 2 * clamp(town - 0.45, 0.2, 1.2); ok = tower.put(at, rot, 0.86 * G, tall * G, seed, far); }
      if (!ok) continue;
      plan[o] = kind * 80; plan[o + 1] = clamp((tall / 16) * 255, 1, 255); plan[o + 2] = wide * (kind === 1 ? 180 : 175); plan[o + 3] = kind === 1 ? 190 : 235;
    }
    tree.done(); wood.done(); house.done(); tower.done(); planTex.needsUpdate = true; api.counts = { tree: tree.n + wood.n, house: house.n, tower: tower.n };
    pu.uPlanCol.value = col; pu.uPlanRow.value = row0; pu.uPlanBand.value = g.band0; frameAt(lat, lon, things.matrix); things.matrixWorldNeedsUpdate = true; made = { lat, lon, key: k };
  }

  const api: Ground = {
    root, warm: () => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(rt); const p = renderer.compileAsync(flat, cam); renderer.setRenderTarget(was); return p; },
    async once(draw) { const all = [tree, wood, house, tower]; for (const k of all) k.g.instanceCount = 1; try { await draw(); } finally { for (const k of all) k.g.instanceCount = k.n; } },
    near: false, busy: false, counts: { tree: 0, house: 0, tower: 0 },
    heightAt: (lat, lon) => { const e = elev(lat, lon)[0]; return e * 0.0022 + sstep(0.12, 0.55, e) * 0.0003 + 0.000015; },
    update(lat, lon, h, ahead, sun, lv) {
      api.near = h < 0.045; root.visible = api.near; if (!api.near) return;
      const rise = sstep(0.045, 0.02, h); pu.uRise.value = rise;
      frameAt(lat, lon, patch.matrix); patch.matrixWorldNeedsUpdate = true;
      const e = patch.matrix.elements; pu.uE.value.set(e[0], e[1], e[2]); pu.uN.value.set(e[4], e[5], e[6]); pu.uA.value.set(e[8], e[9], e[10]);
      pu.uLL.value.set(lon, lat, Math.cos(lat), Math.sin(lat)); pu.uIn.value = Math.max(2e-6, h * 0.05); pu.uOutR.value = Math.min(0.42, Math.acos(1 / (1 + h + 0.003)) + 0.06);
      const g = gridAt(lat, lon); pu.uCol.value = g.col; pu.uColF.value.set(...(g.colF as [number, number, number, number])); pu.uCos.value.set(...(g.cos as [number, number, number, number])); pu.uBand0.value = g.band0; pu.uRow.value = g.row; pu.uRowF.value = g.rowF;
      const grow = canPlan ? sstep(0.0048, 0.0018, h) : 0; tu.uRise.value = grow; things.visible = grow > 0.01 && !!made; pu.uPlan.value = things.visible ? grow : 0;
      if (!canPlan || h > 0.0075) return;
      const la = clamp(lat + Math.min(ahead, HALF * 0.55 * G), -1.4, 1.4), off = made ? Math.hypot(made.lat - la, (made.lon - lon) * Math.cos(la)) / G : Infinity;
      if (!api.busy && (off > 14 || made!.key !== key(lv))) ask(la, lon, lv);
      const dv = day(lat, lon), dry = sstep(0.4, 0.62, dv[0]), cold = sstep(0.75, 1, Math.abs(lat)); tu.uDry.value = dry; tu.uCold.value = cold;
      if (made) { const m = things.matrix.elements; tu.uSunL.value.set(sun.x * m[0] + sun.y * m[1] + sun.z * m[2], sun.x * m[4] + sun.y * m[5] + sun.z * m[6], sun.x * m[8] + sun.y * m[9] + sun.z * m[10]); }
    },
  };
  keep({ dispose: () => { dead = true; } });
  return api;
}
