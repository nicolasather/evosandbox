import * as THREE from 'three';
import { Acc } from './acc';
import { C, CANOPY_BY_SEASON, hash01, hashStr, type SeasonName } from './palette';

/* Procedural low-poly models, in tile units (one tile = 1). Each static model is one merged, flat-shaded, vertex-coloured mesh. */

export const MAT_V = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0 });
export const MAT_GLASS = new THREE.MeshLambertMaterial({ color: '#2a2218', emissive: new THREE.Color('#f2c36b'), emissiveIntensity: 0, flatShading: true });
export const MAT_EMBER = new THREE.MeshBasicMaterial({ color: C.ember });

const matCache = new Map<string, THREE.MeshLambertMaterial>();
export const lam = (hex: string) => { let m = matCache.get(hex); if (!m) { m = new THREE.MeshLambertMaterial({ color: hex, flatShading: true }); matCache.set(hex, m); } return m; };

function mesh(g: THREE.BufferGeometry | null, mat: THREE.Material, shadow = true): THREE.Mesh | null {
  if (!g) return null;
  const m = new THREE.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = true; return m;
}

/* ---------------- trees, rocks, bushes ---------------- */

export function treeTrunk(kind: 'con' | 'br'): THREE.BufferGeometry {
  const a = new Acc(3);
  if (kind === 'con') a.add('cyl6', C.timberDark, { sx: 0.1, sz: 0.1, sy: 0.7, y: 0.35 });
  else { a.add('cyl6', C.timberDark, { sx: 0.12, sz: 0.12, sy: 1.1, y: 0.55 }); a.add('cyl6', C.timber, { sx: 0.06, sz: 0.06, sy: 0.6, x: 0.18, y: 1.1, rz: -0.7 }); a.add('cyl6', C.timber, { sx: 0.06, sz: 0.06, sy: 0.55, x: -0.16, y: 1.0, rz: 0.7 }); }
  return a.build()!;
}

/** Canopy baked for a season: top-facing triangles carry the snow, so winter needs no extra meshes. */
export function treeCanopy(kind: 'con' | 'br', season: SeasonName): THREE.BufferGeometry {
  const cfg = CANOPY_BY_SEASON[season]; const col = kind === 'con' ? cfg.con : cfg.br;
  const a = new Acc(kind === 'con' ? 11 : 17);
  if (kind === 'con') {
    const tiers: [number, number, number][] = [[0.86, 0.8, 0.55], [0.68, 0.75, 1.0], [0.5, 0.7, 1.42], [0.3, 0.62, 1.8]];
    for (const [r, h, y] of tiers) a.add('cone', col, { sx: r, sz: r, sy: h, y: y + h / 2 }, 0.09);
  } else {
    a.add('ico1', col, { sx: 0.78, sy: 0.66, sz: 0.74, y: 1.55 }, 0.1);
    a.add('ico1', col, { sx: 0.55, sy: 0.5, sz: 0.55, x: 0.42, y: 1.35, z: 0.1 }, 0.1);
    a.add('ico1', col, { sx: 0.5, sy: 0.48, sz: 0.5, x: -0.4, y: 1.3, z: -0.15 }, 0.1);
    a.add('ico1', col, { sx: 0.45, sy: 0.4, sz: 0.45, x: 0.05, y: 1.95, z: 0.05 }, 0.1);
  }
  const g = a.build()!;
  if (cfg.snow) {
    const pos = g.attributes.position; const colA = g.attributes.color as THREE.BufferAttribute; const n = pos.count / 3;
    for (let i = 0; i < n; i++) {
      const ny = (() => { const ax = pos.getX(i * 3 + 1) - pos.getX(i * 3), ay = pos.getY(i * 3 + 1) - pos.getY(i * 3), az = pos.getZ(i * 3 + 1) - pos.getZ(i * 3); const bx = pos.getX(i * 3 + 2) - pos.getX(i * 3), by = pos.getY(i * 3 + 2) - pos.getY(i * 3), bz = pos.getZ(i * 3 + 2) - pos.getZ(i * 3); const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx; return cy / (Math.hypot(cx, cy, cz) || 1); })();
      if (ny > 0.25) for (let k = 0; k < 3; k++) colA.setXYZ(i * 3 + k, 0.93, 0.96, 0.96);
    }
  }
  return g;
}

export function rockGeo(): THREE.BufferGeometry {
  const a = new Acc(5);
  a.add('dodeca', C.stone, { sx: 0.5, sy: 0.38, sz: 0.44, y: 0.3, ry: 0.4 }, 0.12);
  a.add('dodeca', C.stoneLight, { sx: 0.28, sy: 0.24, sz: 0.3, x: 0.3, y: 0.16, z: 0.12, ry: 1.1 }, 0.12);
  a.add('dodeca', C.stoneDark, { sx: 0.22, sy: 0.2, sz: 0.22, x: -0.28, y: 0.13, z: -0.1 }, 0.12);
  return a.build()!;
}
export function bushGeo(): THREE.BufferGeometry {
  const a = new Acc(7);
  a.add('ico1', '#4d6b3a', { sx: 0.46, sy: 0.34, sz: 0.44, y: 0.3 }, 0.1);
  a.add('ico1', '#5a7a43', { sx: 0.3, sy: 0.26, sz: 0.3, x: 0.26, y: 0.22, z: 0.1 }, 0.1);
  a.add('ico1', '#436034', { sx: 0.28, sy: 0.24, sz: 0.28, x: -0.25, y: 0.2, z: -0.08 }, 0.1);
  return a.build()!;
}
export function berryGeo(): THREE.BufferGeometry {
  const a = new Acc(9);
  for (const [x, y, z] of [[0.15, 0.5, 0.25], [-0.2, 0.42, 0.22], [0.3, 0.32, -0.1], [-0.05, 0.55, -0.2], [0.0, 0.34, 0.38], [-0.32, 0.3, -0.12]]) a.add('ico0', '#b83a3a', { sx: 0.05, sy: 0.05, sz: 0.05, x, y, z }, 0.05);
  return a.build()!;
}
export function stumpGeo(): THREE.BufferGeometry {
  const a = new Acc(2); a.add('cyl', C.timber, { sx: 0.2, sz: 0.2, sy: 0.22, y: 0.11 }); a.add('cyl', C.timberHi, { sx: 0.17, sz: 0.17, sy: 0.02, y: 0.225 }, 0.03); return a.build()!;
}
export function tuftGeo(): THREE.BufferGeometry {
  const a = new Acc(4);
  a.add('cone', '#7d8f4f', { sx: 0.03, sz: 0.03, sy: 0.22, y: 0.11, rz: 0.15 }, 0.15); a.add('cone', '#6c8044', { sx: 0.03, sz: 0.03, sy: 0.18, y: 0.09, x: 0.07, rz: -0.2 }, 0.15); a.add('cone', '#8a9a55', { sx: 0.03, sz: 0.03, sy: 0.16, y: 0.08, x: -0.06, z: 0.05, rx: 0.2 }, 0.15);
  return a.build()!;
}

/* ---------------- buildings ---------------- */

export interface BuildingModel { group: THREE.Group; chimneys: THREE.Vector3[]; anim: ((now: number, night: number) => void) | null; /** painted-sprite models: height in scene units, used for picking */ hgt?: number }
export interface BuildStage { site: boolean; progress: number; ratio: number; paused?: boolean }

function finish(body: Acc, glass: Acc | null, extra?: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  const m = mesh(body.build(), MAT_V); if (m) g.add(m);
  if (glass) { const w = mesh(glass.build(), MAT_GLASS, false); if (w) g.add(w); }
  for (const e of extra ?? []) g.add(e);
  return g;
}

/** Walls + roof used by most dwellings. Ground at y=0, footprint centred. */
function hut(a: Acc, gl: Acc, w: number, d: number, wallH: number, wall: string, roofCol: string, roofH: number, kind: 'gable' | 'hip', stone = true) {
  if (stone) a.add('box', C.stone, { sx: w, sz: d, sy: 0.14, y: 0.07 }, 0.1);
  a.add('box', wall, { sx: w - 0.2, sz: d - 0.2, sy: wallH, y: 0.14 + wallH / 2 }, 0.06);
  // timber framing
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.add('box', C.timberDark, { sx: 0.1, sz: 0.1, sy: wallH + 0.04, x: sx * (w / 2 - 0.1), z: sz * (d / 2 - 0.1), y: 0.14 + wallH / 2 }, 0.05);
  a.add('box', C.timberDark, { sx: w - 0.15, sz: 0.08, sy: 0.08, y: 0.14 + wallH + 0.01, z: d / 2 - 0.1 }, 0.04);
  const y0 = 0.14 + wallH;
  if (kind === 'gable') a.add('gable', roofCol, { sx: w + 0.3, sz: d + 0.3, sy: roofH, y: y0 - 0.02 }, 0.08);
  else a.add('cone4', roofCol, { sx: (w + 0.3) / Math.SQRT2, sz: (d + 0.3) / Math.SQRT2, sy: roofH, y: y0 + roofH / 2 - 0.02, ry: Math.PI / 4 }, 0.08);
  // door and window on the faces the camera sees
  a.add('box', '#3a281a', { sx: 0.34, sy: 0.55, sz: 0.04, x: -w * 0.18, y: 0.14 + 0.275, z: d / 2 - 0.09 }, 0.03);
  gl.add('box', '#f2c36b', { sx: 0.26, sy: 0.24, sz: 0.04, x: w / 2 - 0.09, y: 0.14 + wallH * 0.62, z: -d * 0.12 }, 0);
  gl.add('box', '#f2c36b', { sx: 0.22, sy: 0.22, sz: 0.04, x: w * 0.22, y: 0.14 + wallH * 0.62, z: d / 2 - 0.09 }, 0);
}

function crate(a: Acc, x: number, z: number, s = 0.22, y = 0) { a.add('box', C.timber, { sx: s, sy: s, sz: s, x, z, y: y + s / 2, ry: x * 3 }, 0.08); a.add('box', C.timberDark, { sx: s + 0.01, sy: 0.03, sz: s + 0.01, x, z, y: y + s * 0.5, ry: x * 3 }, 0.04); }
function barrel(a: Acc, x: number, z: number) { a.add('cyl', C.timberHi, { sx: 0.13, sz: 0.13, sy: 0.3, x, z, y: 0.15 }, 0.06); a.add('cyl', C.timberDark, { sx: 0.135, sz: 0.135, sy: 0.03, x, z, y: 0.1 }, 0.03); a.add('cyl', C.timberDark, { sx: 0.135, sz: 0.135, sy: 0.03, x, z, y: 0.22 }, 0.03); }
function fenceLine(a: Acc, x0: number, z0: number, x1: number, z1: number) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.5)); const ang = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) a.add('box', C.timberDark, { sx: 0.06, sz: 0.06, sy: 0.4, x: x0 + ((x1 - x0) * i) / n, z: z0 + ((z1 - z0) * i) / n, y: 0.2 }, 0.06);
  for (const hy of [0.17, 0.32]) a.add('box', C.timber, { sx: 0.04, sz: Math.hypot(x1 - x0, z1 - z0), sy: 0.04, x: (x0 + x1) / 2, z: (z0 + z1) / 2, y: hy, ry: ang }, 0.06);
}

/** A construction site: foundation, corner posts, rising walls and a roof frame near the end. */
function siteModel(w: number, h: number, p: number, kind: string): BuildingModel {
  const a = new Acc(21); const gl = new Acc(22);
  a.add('box', C.stoneDark, { sx: w - 0.1, sz: h - 0.1, sy: 0.1, y: 0.05 }, 0.1);
  if (kind === 'road') { a.add('box', C.stone, { sx: 0.9, sz: 0.9, sy: 0.05, y: 0.03 }, 0.15); return { group: finish(a, null), chimneys: [], anim: null }; }
  const wallP = Math.max(0, Math.min(1, (p - 0.34) / 0.66));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.add('box', C.timber, { sx: 0.1, sz: 0.1, sy: 1.2, x: sx * (w / 2 - 0.15), z: sz * (h / 2 - 0.15), y: 0.7 }, 0.06);
  if (wallP > 0) a.add('box', C.timberHi, { sx: w - 0.35, sz: h - 0.35, sy: Math.max(0.05, wallP * 0.9), y: 0.1 + (wallP * 0.9) / 2 }, 0.08);
  if (p > 0.34) { a.add('box', C.timber, { sx: w, sz: 0.07, sy: 0.07, y: 1.3, z: h / 2 - 0.15 }, 0.05); a.add('box', C.timber, { sx: w, sz: 0.07, sy: 0.07, y: 1.3, z: -h / 2 + 0.15 }, 0.05); }
  if (p > 0.8) for (let i = -2; i <= 2; i++) a.add('box', C.timber, { sx: 0.05, sz: h + 0.1, sy: 0.05, x: (i * w) / 5, y: 1.35, rx: 0, rz: i * 0.1 }, 0.05);
  a.add('box', C.timberHi, { sx: 0.5, sz: 0.2, sy: 0.12, x: w / 2 - 0.1, z: h / 2 + 0.3, y: 0.06 }, 0.1);
  a.add('box', C.timber, { sx: 0.45, sz: 0.18, sy: 0.1, x: w / 2 - 0.25, z: h / 2 + 0.38, y: 0.16 }, 0.1);
  return { group: finish(a, gl), chimneys: [], anim: null };
}

export function makeBuilding(kind: string, w: number, h: number, st: BuildStage): BuildingModel {
  if (st.site) return siteModel(w, h, st.progress, kind);
  const a = new Acc(hashStr(kind) % 97); const gl = new Acc(31);
  const chimneys: THREE.Vector3[] = []; const extra: THREE.Object3D[] = []; let anim: BuildingModel['anim'] = null;
  switch (kind) {
    case 'shelter': {
      hut(a, gl, w - 0.3, h - 0.25, 0.7, C.timberHi, C.thatch, 0.85, 'gable');
      a.add('box', C.stone, { sx: 0.2, sz: 0.2, sy: 0.55, x: -w * 0.28, z: -h * 0.2, y: 1.0 }, 0.1); chimneys.push(new THREE.Vector3(-w * 0.28, 1.35, -h * 0.2));
      crate(a, w / 2 - 0.05, h / 2 - 0.1, 0.2); a.add('box', C.thatchDark, { sx: 0.5, sz: 0.08, sy: 0.04, x: 0, y: 0.15, z: h / 2 + 0.08 }, 0.05);
      break;
    }
    case 'house': {
      hut(a, gl, w - 0.25, h - 0.25, 0.85, C.plaster, C.timberHi, 0.95, 'hip');
      a.add('box', C.stone, { sx: 0.22, sz: 0.22, sy: 0.7, x: w * 0.2, z: -h * 0.18, y: 1.15 }, 0.1); chimneys.push(new THREE.Vector3(w * 0.2, 1.55, -h * 0.18));
      barrel(a, -w / 2 + 0.05, h / 2 - 0.05);
      break;
    }
    case 'storage': {
      hut(a, gl, w - 0.2, h - 0.3, 0.8, C.timber, C.timberDark, 0.7, 'gable');
      crate(a, w / 2 - 0.05, h / 2 - 0.1, 0.28); crate(a, w / 2 - 0.05, h / 2 - 0.1, 0.22, 0.28); barrel(a, w / 2 - 0.35, h / 2 + 0.05); barrel(a, -w / 2 + 0.1, h / 2 - 0.02);
      a.add('box', C.thatch, { sx: 0.3, sy: 0.14, sz: 0.2, x: -w / 2 + 0.2, y: 0.07, z: -h / 2 + 0.1 }, 0.1);
      break;
    }
    case 'workshop': {
      a.add('box', C.stone, { sx: w, sz: h, sy: 0.12, y: 0.06 }, 0.1);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.add('box', C.timber, { sx: 0.11, sz: 0.11, sy: 1.2, x: sx * (w / 2 - 0.15), z: sz * (h / 2 - 0.15), y: 0.7 }, 0.06);
      a.add('gable', C.thatchDark, { sx: w + 0.2, sz: h + 0.2, sy: 0.55, y: 1.25 }, 0.08);
      a.add('box', C.timberHi, { sx: 1.0, sz: 0.4, sy: 0.08, x: 0.0, z: -0.2, y: 0.55 }, 0.06); a.add('box', C.timber, { sx: 0.06, sz: 0.06, sy: 0.5, x: -0.4, z: -0.2, y: 0.3 }, 0.05); a.add('box', C.timber, { sx: 0.06, sz: 0.06, sy: 0.5, x: 0.4, z: -0.2, y: 0.3 }, 0.05);
      a.add('box', C.stoneDark, { sx: 0.25, sz: 0.18, sy: 0.18, x: -0.55, z: 0.35, y: 0.21 }, 0.08); a.add('box', C.stoneDark, { sx: 0.35, sz: 0.1, sy: 0.07, x: -0.55, z: 0.35, y: 0.33 }, 0.08);
      a.add('box', C.stoneLight, { sx: 0.12, sz: 0.06, sy: 0.04, x: 0.15, z: -0.15, y: 0.62, ry: 0.5 }, 0.05);
      a.add('box', C.timberDark, { sx: 0.7, sz: 0.04, sy: 0.4, x: 0, z: -h / 2 + 0.12, y: 0.55 }, 0.05);
      chimneys.push(new THREE.Vector3(-0.55, 0.7, 0.35));
      break;
    }
    case 'granary': {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.add('cyl6', C.timberDark, { sx: 0.08, sz: 0.08, sy: 0.4, x: sx * (w / 2 - 0.3), z: sz * (h / 2 - 0.3), y: 0.2 }, 0.05);
      a.add('box', C.timberHi, { sx: w - 0.3, sz: h - 0.3, sy: 0.9, y: 0.4 + 0.45 }, 0.06);
      for (let i = -2; i <= 2; i++) a.add('box', C.timberDark, { sx: 0.03, sz: h - 0.28, sy: 0.9, x: i * 0.3, y: 0.85 }, 0.05);
      a.add('gable', C.thatch, { sx: w + 0.1, sz: h + 0.1, sy: 0.8, y: 1.28 }, 0.08);
      a.add('box', '#3a281a', { sx: 0.34, sy: 0.5, sz: 0.04, x: 0, y: 0.8, z: (h - 0.3) / 2 + 0.01 }, 0.03);
      a.add('box', C.timber, { sx: 0.3, sz: 0.5, sy: 0.04, x: 0, y: 0.38, z: (h - 0.3) / 2 + 0.28, rx: -0.5 }, 0.05);
      break;
    }
    case 'forge': {
      a.add('box', C.stone, { sx: w - 0.2, sz: h - 0.2, sy: 0.9, y: 0.45 }, 0.1);
      a.add('box', C.stoneDark, { sx: w - 0.1, sz: h - 0.1, sy: 0.1, y: 0.05 }, 0.1);
      a.add('box', C.stoneDark, { sx: 0.4, sz: 0.4, sy: 1.5, x: -w * 0.25, z: -h * 0.2, y: 0.75 }, 0.1); chimneys.push(new THREE.Vector3(-w * 0.25, 1.55, -h * 0.2));
      a.add('gable', C.timberDark, { sx: w * 0.95, sz: h * 0.9, sy: 0.5, y: 0.88, x: 0.1 }, 0.08);
      a.add('box', '#2a2a28', { sx: 0.5, sz: 0.04, sy: 0.4, x: w * 0.12, z: (h - 0.2) / 2 + 0.01, y: 0.35 }, 0.03);
      const em = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.04), MAT_EMBER); em.position.set(w * 0.12, 0.34, (h - 0.2) / 2 + 0.03); extra.push(em);
      a.add('box', C.stoneDark, { sx: 0.3, sz: 0.18, sy: 0.22, x: w / 2 - 0.1, z: h / 2 + 0.15, y: 0.11 }, 0.08); a.add('box', C.stoneDark, { sx: 0.4, sz: 0.12, sy: 0.06, x: w / 2 - 0.1, z: h / 2 + 0.15, y: 0.25 }, 0.08);
      anim = (now) => { em.scale.setScalar(0.92 + Math.sin(now / 130) * 0.08); };
      break;
    }
    case 'market': {
      a.add('box', C.stone, { sx: w, sz: h, sy: 0.08, y: 0.04 }, 0.1);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) a.add('box', C.timber, { sx: 0.08, sz: 0.08, sy: 1.1, x: sx * (w / 2 - 0.15), z: sz * (h / 2 - 0.15), y: 0.63 }, 0.05);
      const cols = ['#b5483a', '#e0d3b3'];
      for (let i = 0; i < 6; i++) a.add('box', cols[i % 2], { sx: (w - 0.1) / 6, sz: h + 0.1, sy: 0.05, x: -w / 2 + 0.05 + ((i + 0.5) * (w - 0.1)) / 6, y: 1.2 - Math.abs(i - 2.5) * 0.015, rx: 0.12 }, 0.05);
      a.add('box', C.timberHi, { sx: w - 0.5, sz: 0.4, sy: 0.4, y: 0.28, z: 0.1 }, 0.06);
      for (const [x, c] of [[-0.5, '#b5483a'], [-0.15, '#c9a24a'], [0.2, '#6f8a4a'], [0.5, '#d8cfae']] as [number, string][]) a.add('ico0', c, { sx: 0.1, sy: 0.1, sz: 0.1, x, y: 0.52, z: 0.1 }, 0.1);
      break;
    }
    case 'assembly': {
      a.add('box', C.stone, { sx: w, sz: h, sy: 0.16, y: 0.08 }, 0.1);
      a.add('box', C.timberHi, { sx: w - 0.4, sz: h - 0.4, sy: 0.9, y: 0.16 + 0.45 }, 0.06);
      for (let i = 0; i < 6; i++) a.add('cyl6', C.timberDark, { sx: 0.09, sz: 0.09, sy: 0.95, x: -w / 2 + 0.3 + (i * (w - 0.6)) / 5, z: h / 2 - 0.2, y: 0.62 }, 0.05);
      a.add('gable', C.thatch, { sx: w + 0.2, sz: h + 0.2, sy: 1.1, y: 1.05 }, 0.08);
      a.add('box', '#3a281a', { sx: 0.5, sy: 0.7, sz: 0.04, x: 0, y: 0.55, z: (h - 0.4) / 2 + 0.01 }, 0.03);
      a.add('box', C.timberDark, { sx: 0.04, sz: 0.04, sy: 0.7, x: w / 2 - 0.1, y: 1.9, z: 0 }, 0.04); a.add('box', C.clay, { sx: 0.32, sz: 0.02, sy: 0.2, x: w / 2 - 0.26, y: 2.1, z: 0 }, 0.06);
      gl.add('box', '#f2c36b', { sx: 0.3, sy: 0.3, sz: 0.04, x: -w * 0.3, y: 0.7, z: (h - 0.4) / 2 + 0.01 }, 0);
      break;
    }
    case 'records_hall': {
      a.add('box', C.stoneDark, { sx: w, sz: h, sy: 0.2, y: 0.1 }, 0.1); a.add('box', C.stoneLight, { sx: w - 0.2, sz: h - 0.2, sy: 0.08, y: 0.24, z: 0.05 }, 0.08);
      a.add('box', C.plaster, { sx: w - 0.5, sz: h - 0.6, sy: 1.1, y: 0.28 + 0.55 }, 0.06);
      for (let i = 0; i < 4; i++) a.add('cyl', C.stoneLight, { sx: 0.1, sz: 0.1, sy: 1.15, x: -w / 2 + 0.35 + (i * (w - 0.7)) / 3, z: h / 2 - 0.2, y: 0.28 + 0.575 }, 0.06);
      a.add('box', C.stoneLight, { sx: w - 0.2, sz: 0.35, sy: 0.1, y: 1.43, z: h / 2 - 0.2 }, 0.06);
      a.add('gable', C.clay, { sx: w - 0.1, sz: h - 0.2, sy: 0.6, y: 1.48 }, 0.07);
      gl.add('box', '#f2c36b', { sx: 0.24, sy: 0.4, sz: 0.04, x: 0, y: 0.7, z: (h - 0.6) / 2 + 0.01 }, 0);
      break;
    }
    case 'pottery_kiln': {
      a.add('cyl', C.stoneDark, { sx: 0.46, sz: 0.46, sy: 0.12, y: 0.06 }, 0.1);
      a.add('dome', C.clay, { sx: 0.42, sy: 0.55, sz: 0.42, y: 0.12 }, 0.08);
      a.add('cyl6', C.stoneDark, { sx: 0.1, sz: 0.1, sy: 0.4, x: -0.1, y: 0.7, z: -0.1 }, 0.08); chimneys.push(new THREE.Vector3(-0.1, 0.95, -0.1));
      a.add('box', '#2a2a28', { sx: 0.26, sy: 0.2, sz: 0.04, x: 0, y: 0.26, z: 0.4 }, 0.03);
      const em = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.04), MAT_EMBER); em.position.set(0, 0.24, 0.42); extra.push(em);
      for (const [x, z] of [[0.42, 0.3], [0.5, 0.15]]) a.add('cyl', C.clay, { sx: 0.08, sz: 0.08, sy: 0.16, x, z, y: 0.08 }, 0.1);
      anim = (now) => { em.scale.setScalar(0.9 + Math.sin(now / 150) * 0.1); };
      break;
    }
    case 'drying_rack': {
      for (const sx of [-1, 1]) a.add('box', C.timber, { sx: 0.06, sz: 0.06, sy: 0.95, x: sx * 0.38, y: 0.46, rz: -sx * 0.08 }, 0.05);
      a.add('box', C.timber, { sx: 0.9, sz: 0.06, sy: 0.06, y: 0.9 }, 0.05);
      for (let i = 0; i < 5; i++) a.add('box', i % 2 ? '#c9a24a' : '#8d4f32', { sx: 0.05, sz: 0.03, sy: 0.38 + (i % 3) * 0.05, x: -0.32 + i * 0.16, y: 0.68 }, 0.1);
      break;
    }
    case 'well': {
      a.add('cyl', C.stone, { sx: 0.34, sz: 0.34, sy: 0.38, y: 0.19 }, 0.1); a.add('cyl', '#2d3a3d', { sx: 0.24, sz: 0.24, sy: 0.02, y: 0.38 }, 0.03);
      for (const sx of [-1, 1]) a.add('box', C.timber, { sx: 0.06, sz: 0.06, sy: 0.85, x: sx * 0.32, y: 0.8 }, 0.05);
      a.add('gable', C.thatch, { sx: 0.9, sz: 0.6, sy: 0.3, y: 1.18 }, 0.08); a.add('cyl6', C.timberDark, { sx: 0.03, sz: 0.5, sy: 0.03, y: 0.95, rz: 0 }, 0.05);
      a.add('cyl', C.timberHi, { sx: 0.07, sz: 0.07, sy: 0.1, x: 0.1, y: 0.6, z: 0.0 }, 0.08);
      break;
    }
    case 'loom': {
      for (const sx of [-1, 1]) a.add('box', C.timber, { sx: 0.07, sz: 0.07, sy: 0.95, x: sx * 0.34, y: 0.48 }, 0.05);
      a.add('box', C.timber, { sx: 0.8, sz: 0.07, sy: 0.07, y: 0.95 }, 0.05); a.add('box', C.timber, { sx: 0.8, sz: 0.07, sy: 0.07, y: 0.2 }, 0.05);
      for (let i = 0; i < 9; i++) a.add('box', i < 5 ? '#b5483a' : '#d8cfae', { sx: 0.02, sz: 0.02, sy: 0.7, x: -0.28 + i * 0.07, y: 0.58 }, 0.1);
      a.add('box', '#8d4f32', { sx: 0.5, sz: 0.04, sy: 0.2, x: 0, y: 0.35, z: 0.02 }, 0.05);
      break;
    }
    case 'animal_pen': {
      const hx = w / 2 - 0.08; const hz = h / 2 - 0.08;
      fenceLine(a, -hx, -hz, hx, -hz); fenceLine(a, hx, -hz, hx, hz); fenceLine(a, hx, hz, -hx, hz); fenceLine(a, -hx, hz, -hx, -hz);
      a.add('box', C.thatch, { sx: w - 0.3, sz: h - 0.3, sy: 0.02, y: 0.01 }, 0.1);
      a.add('box', C.timberHi, { sx: 0.45, sz: 0.2, sy: 0.12, x: -hx + 0.35, z: -hz + 0.25, y: 0.06 }, 0.08);
      const sheep: THREE.Group[] = [];
      for (const [x, z] of [[-0.3, 0.05], [0.35, -0.02]]) {
        const s = new THREE.Group();
        const b = mesh(new Acc(3).add('ico1', '#e9e4d6', { sx: 0.2, sy: 0.15, sz: 0.14, y: 0.22 }, 0.06).add('ico0', '#3a3028', { sx: 0.07, sy: 0.07, sz: 0.07, x: 0.2, y: 0.28 }, 0.05).add('cyl6', '#3a3028', { sx: 0.02, sz: 0.02, sy: 0.14, x: -0.1, y: 0.07, z: 0.05 }, 0.05).add('cyl6', '#3a3028', { sx: 0.02, sz: 0.02, sy: 0.14, x: 0.1, y: 0.07, z: -0.05 }, 0.05).build(), MAT_V)!;
        s.add(b); s.position.set(x, 0, z); s.rotation.y = x > 0 ? 2.4 : 0.4; sheep.push(s); extra.push(s);
      }
      anim = (now) => { sheep.forEach((s, i) => { s.position.y = Math.max(0, Math.sin(now / 420 + i * 2)) * 0.012; s.rotation.y += Math.sin(now / 3000 + i) * 0.002; }); };
      break;
    }
    case 'road': {
      a.add('box', '#8a7e68', { sx: 0.98, sz: 0.98, sy: 0.05, y: 0.015 }, 0.12);
      for (const [x, z, s] of [[-0.25, -0.25, 0.3], [0.2, -0.2, 0.28], [-0.2, 0.25, 0.3], [0.25, 0.22, 0.26]]) a.add('box', '#a39a84', { sx: s, sz: s, sy: 0.02, x, z, y: 0.06, ry: x * 5 }, 0.14);
      break;
    }
    case 'farm': {
      a.add('box', C.earthDark, { sx: w - 0.06, sz: h - 0.06, sy: 0.1, y: 0.05 }, 0.08);
      const rows = Math.round((h - 0.4) / 0.28);
      const ripe = st.ratio > 0.66; const grow = st.ratio > 0;
      for (let r = 0; r < rows; r++) {
        const z = -h / 2 + 0.3 + r * ((h - 0.6) / Math.max(1, rows - 1));
        a.add('box', C.soil, { sx: w - 0.3, sz: 0.14, sy: 0.07, z, y: 0.12 }, 0.1);
        if (!grow) continue;
        const n = Math.round((w - 0.4) / 0.2);
        for (let i = 0; i < n; i++) {
          const x = -w / 2 + 0.25 + i * ((w - 0.5) / Math.max(1, n - 1)); const j = hash01(i, r, 3);
          if (ripe) { a.add('cone', C.cropRipe, { sx: 0.045, sz: 0.045, sy: 0.4 + j * 0.1, x, z, y: 0.15 + 0.2, rz: (j - 0.5) * 0.2 }, 0.1); a.add('ico0', '#e0be63', { sx: 0.05, sy: 0.07, sz: 0.05, x, z, y: 0.5 + j * 0.05 }, 0.08); }
          else a.add('cone', C.crop, { sx: 0.05, sz: 0.05, sy: 0.18 + st.ratio * 0.2 + j * 0.05, x, z, y: 0.16 + 0.09 + st.ratio * 0.1, rz: (j - 0.5) * 0.3 }, 0.1);
        }
      }
      break;
    }
    case 'orchard': {
      a.add('box', C.earthDark, { sx: w - 0.1, sz: h - 0.1, sy: 0.06, y: 0.03 }, 0.08);
      const nx = Math.max(2, Math.round(w / 1.0)); const nz = Math.max(1, Math.round(h / 1.0)); const full = Math.max(0, Math.min(1, st.ratio));
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = -w / 2 + (w * (i + 0.5)) / nx; const z = -h / 2 + (h * (j + 0.5)) / nz; const jr = hash01(i, j, 9);
        a.add('cyl6', C.timberDark, { sx: 0.05, sz: 0.05, sy: 0.5, x, z, y: 0.3 }, 0.06);
        a.add('ico1', jr > 0.5 ? '#587a3c' : '#4e6e36', { sx: 0.34, sy: 0.3, sz: 0.34, x, z, y: 0.72 + jr * 0.06 }, 0.1);
        if (full > 0.15) for (let k = 0; k < 3; k++) if (hash01(i, j, 20 + k) < full + 0.2) a.add('ico0', k % 2 ? '#c9452f' : '#d9a23a', { sx: 0.05, sy: 0.05, sz: 0.05, x: x + (hash01(i, j, 30 + k) - 0.5) * 0.4, z: z + (hash01(i, j, 40 + k) - 0.5) * 0.4, y: 0.6 + hash01(i, j, 50 + k) * 0.3 }, 0.05);
      }
      break;
    }
    case 'channel': {
      a.add('box', C.stoneDark, { sx: 1.0, sz: 1.0, sy: 0.05, y: 0.02 }, 0.1);
      a.add('box', C.stone, { sx: 1.0, sz: 0.14, sy: 0.12, z: -0.43, y: 0.06 }, 0.1); a.add('box', C.stone, { sx: 1.0, sz: 0.14, sy: 0.12, z: 0.43, y: 0.06 }, 0.1);
      a.add('box', '#5d8a96', { sx: 1.0, sz: 0.6, sy: 0.03, y: 0.07 }, 0);
      break;
    }
    case 'bridge': {
      const long = Math.max(w, h); const alongX = w >= h; const dx = alongX ? 1 : 0; const dz = alongX ? 0 : 1;
      const deck = (sx: number, sz: number, x: number, z: number, y: number, col: string) => a.add('box', col, { sx: alongX ? sx : sz, sz: alongX ? sz : sx, sy: 0.07, x: alongX ? x : z, z: alongX ? z : x, y }, 0.06);
      for (let i = 0; i < Math.round(long / 0.22); i++) deck(0.2, Math.min(w, h) - 0.1, -long / 2 + 0.15 + i * 0.22, 0, 0.42, i % 2 ? C.timber : C.timberHi);
      for (const sd of [-1, 1]) {
        deck(long, 0.07, 0, sd * (Math.min(w, h) / 2 - 0.12), 0.38, C.timberDark);
        for (const e of [-1, 1]) a.add('box', C.timberDark, { sx: 0.08, sz: 0.08, sy: 0.7, x: dx * e * (long / 2 - 0.1) + dz * sd * (Math.min(w, h) / 2 - 0.12), z: dz * e * (long / 2 - 0.1) + dx * sd * (Math.min(w, h) / 2 - 0.12), y: 0.35 }, 0.05);
        deck(long - 0.2, 0.05, 0, sd * (Math.min(w, h) / 2 - 0.12), 0.66, C.timber);
      }
      break;
    }
    case 'watermill': {
      a.add('box', C.stoneDark, { sx: w - 0.2, sz: h - 0.2, sy: 0.14, y: 0.07 }, 0.1);
      hut(a, gl, w - 0.7, h - 0.5, 0.9, C.plaster, C.thatchDark, 0.7, 'gable');
      const wheel = new Acc(8);
      wheel.add('cyl6', C.timberDark, { sx: 0.07, sz: 0.07, sy: 0.5, rz: Math.PI / 2 }, 0.04);
      for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2; wheel.add('box', C.timberHi, { sx: 0.1, sy: 0.05, sz: 0.62, rx: ang }, 0.05); wheel.add('box', C.timber, { sx: 0.34, sy: 0.05, sz: 0.2, x: 0, y: Math.cos(ang) * 0.36, z: Math.sin(ang) * 0.36, rx: -ang }, 0.05); }
      const spin = new THREE.Group(); const wm = mesh(wheel.build(), MAT_V); if (wm) spin.add(wm);
      spin.position.set(w / 2 - 0.05, 0.55, 0); extra.push(spin);
      anim = (now) => { spin.rotation.x = -now / 1400; };
      break;
    }
    case 'gatehouse': {
      const pw = 0.5;
      for (const sx of [-1, 1]) { a.add('box', C.stone, { sx: pw, sz: h - 0.3, sy: 1.9, x: sx * (w / 2 - pw / 2 - 0.05), y: 0.95 }, 0.1); a.add('box', C.stoneDark, { sx: pw + 0.1, sz: h - 0.2, sy: 0.12, x: sx * (w / 2 - pw / 2 - 0.05), y: 1.95 }, 0.06); for (let m = -1; m <= 1; m += 2) a.add('box', C.stoneLight, { sx: 0.14, sz: 0.14, sy: 0.14, x: sx * (w / 2 - pw / 2 - 0.05), z: m * (h / 2 - 0.25), y: 2.08 }, 0.05); }
      a.add('box', C.stone, { sx: w - 0.1, sz: h - 0.3, sy: 0.4, y: 1.55 }, 0.1);
      a.add('box', C.timberDark, { sx: w - 0.1, sz: 0.08, sy: 0.14, y: 1.1, z: h / 2 - 0.1 }, 0.05);
      a.add('gable', C.thatchDark, { sx: w - 0.2, sz: h - 0.1, sy: 0.5, y: 1.75 }, 0.08);
      a.add('box', '#2a1d14', { sx: w - pw * 2 - 0.2, sz: 0.06, sy: 1.2, y: 0.6, z: h / 2 - 0.2 }, 0.03);
      a.add('box', C.ember, { sx: 0.12, sz: 0.05, sy: 0.28, x: w / 2 - pw - 0.05, y: 1.4, z: h / 2 - 0.12 }, 0.02);
      break;
    }
    default: {
      hut(a, gl, w - 0.2, h - 0.2, 0.8, C.timberHi, C.thatch, 0.8, 'gable');
    }
  }
  const g = finish(a, gl, extra);
  g.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.castShadow !== false; } });
  return { group: g, chimneys, anim };
}

/* ---------------- people and animals ---------------- */

export interface Person {
  group: THREE.Group; body: THREE.Group; head: THREE.Group; armL: THREE.Group; armR: THREE.Group; legL: THREE.Group; legR: THREE.Group;
  tools: Record<'axe' | 'pick' | 'hammer' | 'basket' | 'staff' | 'logs' | 'block' | 'sickle' | 'bowl', THREE.Object3D>;
}

export function makePerson(id: string, elder: boolean): Person {
  const h = hashStr(id);
  const cloth = C.cloth[h % C.cloth.length]; const cloth2 = C.cloth[(h >>> 3) % C.cloth.length];
  const skin = C.skin[(h >>> 5) % C.skin.length]; const hair = elder ? '#cfcac0' : C.hair[(h >>> 7) % C.hair.length];
  const scale = 0.98 + ((h >>> 9) % 7) * 0.012;
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body); body.scale.setScalar(scale);
  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
  const bx = (w: number, hh: number, d: number) => new THREE.BoxGeometry(w, hh, d);

  // legs pivot at the hip
  const mkLeg = (x: number) => { const l = new THREE.Group(); l.position.set(x, 0.52, 0); add(l, bx(0.14, 0.52, 0.15), lam(elder ? '#6b5a46' : '#5a4632'), 0, -0.26, 0); add(l, bx(0.16, 0.07, 0.22), lam('#3a2a1e'), 0, -0.5, 0.03); body.add(l); return l; };
  const legL = mkLeg(-0.1); const legR = mkLeg(0.1);
  // torso (tunic) with a belt
  const torso = new THREE.Group(); torso.position.set(0, 0.52, 0); body.add(torso);
  add(torso, bx(0.36, 0.5, 0.22), lam(cloth), 0, 0.25, 0); add(torso, bx(0.38, 0.06, 0.24), lam('#4a3322'), 0, 0.07, 0);
  add(torso, bx(0.38, 0.1, 0.24), lam(cloth2), 0, 0.46, 0);
  // arms pivot at the shoulder
  const mkArm = (x: number) => { const a = new THREE.Group(); a.position.set(x, 0.46, 0); add(a, bx(0.1, 0.38, 0.11), lam(cloth), 0, -0.18, 0); add(a, bx(0.09, 0.09, 0.1), lam(skin), 0, -0.4, 0); torso.add(a); return a; };
  const armL = mkArm(-0.25); const armR = mkArm(0.25);
  // head with hair
  const head = new THREE.Group(); head.position.set(0, 0.56, 0); torso.add(head);
  add(head, new THREE.IcosahedronGeometry(0.15, 1), lam(skin), 0, 0.12, 0);
  add(head, new THREE.IcosahedronGeometry(0.16, 1), lam(hair), 0, 0.17, -0.03).scale.set(1, 0.7, 1);
  if (elder) { add(head, bx(0.16, 0.14, 0.06), lam(hair), 0, 0.02, 0.12); }
  add(head, bx(0.03, 0.03, 0.02), lam('#1c1612'), -0.05, 0.14, 0.14); add(head, bx(0.03, 0.03, 0.02), lam('#1c1612'), 0.05, 0.14, 0.14);

  const mkTool = (build: (o: THREE.Group) => void, parent: THREE.Object3D, x: number, y: number, z: number) => { const o = new THREE.Group(); o.position.set(x, y, z); build(o); o.visible = false; parent.add(o); return o; };
  const axe = mkTool(o => { add(o, bx(0.04, 0.5, 0.04), lam(C.timber), 0, 0.1, 0); add(o, bx(0.04, 0.14, 0.2), lam(C.stoneLight), 0, 0.32, 0.08); }, armR, 0, -0.4, 0.05);
  const pick = mkTool(o => { add(o, bx(0.04, 0.55, 0.04), lam(C.timber), 0, 0.1, 0); add(o, bx(0.04, 0.06, 0.4), lam(C.stoneDark), 0, 0.36, 0); }, armR, 0, -0.4, 0.05);
  const hammer = mkTool(o => { add(o, bx(0.04, 0.4, 0.04), lam(C.timber), 0, 0.08, 0); add(o, bx(0.1, 0.1, 0.16), lam(C.stoneDark), 0, 0.3, 0); }, armR, 0, -0.4, 0.05);
  const sickle = mkTool(o => { add(o, bx(0.03, 0.22, 0.03), lam(C.timber), 0, 0.05, 0); add(o, bx(0.02, 0.04, 0.3), lam('#b9b9b0'), 0, 0.2, 0.1); }, armR, 0, -0.4, 0.05);
  const basket = mkTool(o => { add(o, new THREE.CylinderGeometry(0.14, 0.1, 0.14, 8), lam(C.thatchDark), 0, 0, 0); add(o, new THREE.IcosahedronGeometry(0.09, 0), lam('#b83a3a'), 0, 0.08, 0); }, torso, 0, 0.1, 0.25);
  const bowl = mkTool(o => { add(o, new THREE.CylinderGeometry(0.08, 0.05, 0.06, 8), lam(C.clay), 0, 0, 0); }, armL, 0, -0.45, 0.08);
  const staff = mkTool(o => { add(o, bx(0.04, 1.3, 0.04), lam(C.timber), 0, 0.15, 0); add(o, new THREE.IcosahedronGeometry(0.06, 0), lam(C.timberHi), 0, 0.82, 0); }, armL, 0, -0.4, 0.05);
  const logs = mkTool(o => { for (let i = 0; i < 3; i++) { const m = add(o, new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), lam(i === 1 ? C.timberHi : C.timber), (i - 1) * 0.1, i === 1 ? 0.07 : 0, 0); m.rotation.z = Math.PI / 2; m.rotation.y = Math.PI / 2; } }, torso, 0.05, 0.52, 0);
  const block = mkTool(o => { add(o, bx(0.3, 0.2, 0.22), lam(C.stone), 0, 0, 0); add(o, bx(0.26, 0.04, 0.18), lam(C.stoneLight), 0, 0.11, 0); }, torso, 0, 0.18, 0.28);
  staff.visible = elder;
  return { group: g, body, head, armL, armR, legL, legR, tools: { axe, pick, hammer, basket, staff, logs, block, sickle, bowl } as Person['tools'] };
}

export function makeDeer(): THREE.Group {
  const g = new THREE.Group();
  const a = new Acc(8);
  a.add('ico1', '#9a6a3c', { sx: 0.34, sy: 0.17, sz: 0.16, y: 0.52 }, 0.08).add('ico0', '#e9dcc0', { sx: 0.1, sy: 0.08, sz: 0.12, x: -0.3, y: 0.55 }, 0.06);
  for (const [x, z] of [[-0.2, -0.07], [-0.2, 0.07], [0.2, -0.07], [0.2, 0.07]]) a.add('cyl6', '#6d4524', { sx: 0.025, sz: 0.025, sy: 0.4, x, z, y: 0.2 }, 0.08);
  const body = new THREE.Mesh(a.build()!, MAT_V); body.castShadow = true; g.add(body);
  const neck = new THREE.Group(); neck.position.set(0.3, 0.6, 0); g.add(neck);
  const n = new Acc(9).add('box', '#9a6a3c', { sx: 0.07, sy: 0.3, sz: 0.07, y: 0.14, rz: -0.35 }, 0.06).add('ico0', '#9a6a3c', { sx: 0.1, sy: 0.07, sz: 0.07, x: 0.1, y: 0.3 }, 0.06).add('cyl6', '#6d4524', { sx: 0.01, sz: 0.01, sy: 0.2, x: 0.08, y: 0.4, rz: 0.4 }, 0.05).add('cyl6', '#6d4524', { sx: 0.01, sz: 0.01, sy: 0.2, x: 0.1, y: 0.4, rz: -0.3 }, 0.05);
  neck.add(new THREE.Mesh(n.build()!, MAT_V));
  g.userData.neck = neck;
  return g;
}

export function makeMule(): THREE.Group {
  const g = new THREE.Group();
  const a = new Acc(12);
  a.add('box', '#7b6a58', { sx: 0.7, sy: 0.38, sz: 0.3, y: 0.62 }, 0.07);
  for (const [x, z] of [[-0.25, -0.1], [-0.25, 0.1], [0.25, -0.1], [0.25, 0.1]]) a.add('cyl6', '#5d4d3e', { sx: 0.05, sz: 0.05, sy: 0.45, x, z, y: 0.22 }, 0.06);
  a.add('box', '#7b6a58', { sx: 0.16, sy: 0.4, sz: 0.14, x: 0.42, y: 0.85, rz: -0.35 }, 0.06).add('box', '#6c5c4b', { sx: 0.2, sy: 0.14, sz: 0.14, x: 0.55, y: 1.02 }, 0.06);
  a.add('box', '#b5483a', { sx: 0.5, sy: 0.22, sz: 0.4, y: 0.92 }, 0.08).add('box', '#c9a24a', { sx: 0.34, sy: 0.18, sz: 0.34, y: 1.12, x: 0.05 }, 0.08).add('box', '#6f8a4a', { sx: 0.12, sy: 0.3, sz: 0.34, x: -0.3, y: 0.95 }, 0.08);
  g.add(new THREE.Mesh(a.build()!, MAT_V));
  g.traverse(o => { o.castShadow = true; });
  return g;
}
