import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { BUILDINGS } from '@/lib/civ/data/buildings';
import { DAY_TICKS, NIGHT_FRACTION } from '@/lib/civ/data/config';
import { GL_ELEV_DEG } from '@/lib/civ/iso';
import { activeSeason, hasCapability } from '@/lib/civ/sim';
import { CHILD_GROWTH_TICKS } from '@/lib/civ/extras';
import { roleOf, childGrowth } from '@/lib/civ/roles';
import type { BuildingState, Citizen, CivState } from '@/lib/civ/types';
import { TILE, hitTest, isWater, tileAt, type Hit, type MapLike, type Terrain, type WorldMap } from '@/lib/civ/world';
import type { FrameState } from '../render';
import type { IsoAssets } from '../isoAssets';
import { FxLayer } from './particles';
import { critterList, lanternSpots } from '../critters';
import { fxFrame } from '../fx';
import { childImage, buildingSprite, buildingWidthPx, citizenSprite, FLAT_KINDS, findPier, isoHash, resourceSpriteKey, resourceWidthPx, treeHeightPx, treeSprite } from '../renderIso';
import { Acc } from './acc';
import { paintWaterTiles, decalCanvas, decorList, paintGround, type DecorItem } from '../flatArt';
import { Billboard, COS_EL, FLAT, PX_PER_UNIT, SpriteKit, TOWARD, towardCamera, UNIT, unitsOf, YAW } from './sprites';
import { C, GROUND_BY_SEASON, hash01, type SeasonName } from './palette';
import { MAT_GLASS, MAT_V, lam, bushGeo, berryGeo, makeBuilding, makeDeer, makeMule, makePerson, rockGeo, stumpGeo, treeCanopy, treeTrunk, tuftGeo, type BuildingModel, type Person } from './models';

/* The real 3D diorama: WebGL scene with an orthographic camera looking down GL_ELEV_DEG degrees, a warm key light with shadows,
   cool sky fill, low-poly procedural models and a day/night cycle. The simulation is untouched: this only reads state.
   One world tile is one unit; world pixels / TILE map to scene X (east) and Z (south). */

const WATER_Y = -0.2;
const SLAB = 1.0;
const tmpV = new THREE.Vector3();

export interface Stats { calls: number; triangles: number }

interface BuildingEntry { sig: string; group: THREE.Group; model: BuildingModel; box: THREE.Box3 }
/** A villager: a procedural model (`p`) or a painted billboard (`bb`), never both. `h` is its height in scene units (picking). */
interface PersonEntry { p: Person | null; bb: Billboard | null; h: number; yaw: number; phase: number; lastNow: number }
type Img = HTMLImageElement | HTMLCanvasElement;
const QY = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, YAW, 0));

/** Free a group's GPU geometry, except the unit planes every sprite shares. */
function freeObj(g: THREE.Object3D) { g.traverse(o => { const m = o as THREE.Mesh; if (m.geometry && m.geometry !== UNIT && m.geometry !== FLAT) m.geometry.dispose(); }); }
interface PickRect { hit: Hit; box: THREE.Box3; depth: number; pad: number }

function campfireModel(): BuildingModel {
  const g = new THREE.Group();
  const a = new Acc(41);
  for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; a.add('dodeca', i % 2 ? C.stone : C.stoneLight, { x: Math.cos(t) * 0.5, z: Math.sin(t) * 0.5, y: 0.1, sx: 0.17, sy: 0.12, sz: 0.15, ry: t }, 0.1); }
  a.add('cyl', '#2e2a26', { sx: 0.42, sz: 0.42, sy: 0.04, y: 0.04 }, 0.1);
  for (let i = 0; i < 4; i++) a.add('cyl6', i % 2 ? C.timber : C.timberDark, { sx: 0.06, sz: 0.06, sy: 0.7, y: 0.14, ry: (i * Math.PI) / 4, rz: Math.PI / 2 - 0.08 }, 0.08);
  const body = new THREE.Mesh(a.build()!, MAT_V); body.castShadow = true; body.receiveShadow = true; g.add(body);
  const flames: THREE.Mesh[] = [];
  const cols = ['#d96e2f', '#f08a34', '#F5B65B', '#ffe29a'];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.2 - i * 0.04, 0.8 - i * 0.12, 7), new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0.9 - i * 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.position.y = 0.35 + (0.8 - i * 0.12) / 2 - 0.2; g.add(m); flames.push(m);
  }
  return { group: g, chimneys: [new THREE.Vector3(0, 0.9, 0)], anim: now => { flames.forEach((f, i) => { const k = 1 + Math.sin(now / (90 + i * 25) + i * 2) * 0.16; f.scale.set(k, 1 + Math.sin(now / (70 + i * 31) + i) * 0.22, k); f.rotation.y = now / 400 + i; f.position.x = Math.sin(now / 110 + i) * 0.015; }); } };
}

function radialTexture(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rippleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!;
  x.clearRect(0, 0, 256, 256); x.strokeStyle = 'rgba(210,235,235,0.55)'; x.lineWidth = 2; x.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const px = hash01(i, 1) * 256; const py = hash01(i, 2) * 256; const w = 10 + hash01(i, 3) * 26; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + w / 2, py - 3, px + w, py); x.stroke(); x.moveTo(px - 256, py); x.quadraticCurveTo(px - 256 + w / 2, py - 3, px - 256 + w, py); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Diorama3D {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
  lost = false;
  stats: Stats = { calls: 0, triangles: 0 };

  private hemi = new THREE.HemisphereLight('#cfdcf0', '#6b5a3c', 0.95);
  private sun = new THREE.DirectionalLight('#ffe2b8', 2.5);
  private fireLight = new THREE.PointLight('#ff9a3c', 0, 11, 1.4);
  private world = new THREE.Group();
  private terrainKey = '';
  private terrain: THREE.Mesh | null = null;
  private terrainBase = new Float32Array(0);
  private water: THREE.Mesh | null = null;
  private ripple = rippleTexture();
  private rippleMesh: THREE.Mesh | null = null;
  private tufts: THREE.InstancedMesh | null = null;
  private revealedSeen = '';

  private nodeSig = '';
  private nodeGroup = new THREE.Group();
  private inst: Record<string, THREE.InstancedMesh> = {};
  private deer = new Map<string, THREE.Group>();
  private buildings = new Map<string, BuildingEntry>();
  private people = new Map<string, PersonEntry>();
  private trader: THREE.Group | null = null;
  private kids: { p: Person | null; bb: Billboard | null; born: number }[] = [];
  private pier: { key: string; g: THREE.Group } | null = null;
  private traderArt = false;
  private traderBB: Billboard | null = null;
  private lanternPool: Billboard[] = [];
  private notesG = new THREE.Group();
  private notesKey = '';
  private smokeTex = radialTexture('rgba(235,232,225,0.9)', 'rgba(235,232,225,0)');
  private smoke: THREE.Sprite[] = [];
  private weather: { snow: THREE.Points; rain: THREE.LineSegments; flies: THREE.Points };
  private outline = new THREE.Group();
  private markSel!: { ring: THREE.Mesh; frame: THREE.Group }; private markHov!: { ring: THREE.Mesh; frame: THREE.Group };
  private ghostG = new THREE.Group(); private ghostKey = '';
  private reach: THREE.LineLoop; private paths: THREE.Line[] = [];
  private floodMesh: THREE.Mesh | null = null; private floodKey = '';
  private discRing: THREE.Mesh;
  private fire: BuildingEntry | null = null;
  /* painted v4 sprites (null until the pane hands them over) */
  private art: IsoAssets | null = null; private artWant = true;
  private kit = new SpriteKit();
  private swayImgs = new Set<object>(); private fx: FxLayer | null = null;
  private groundTex: THREE.CanvasTexture | null = null; private waterTex: THREE.CanvasTexture | null = null;
  private wCtx: CanvasRenderingContext2D | null = null; private wS = 0; private wMap: WorldMap | null = null; private wFrame = -1;
  private terrainMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  private decor: { im: THREE.InstancedMesh; items: { m: THREE.Matrix4; tile: number }[] }[] = [];
  private nodeH = new Map<string, number>();
  private mode = 'proc';
  private glow: THREE.Sprite;
  private tmpC = new THREE.Color(); private nightC = new THREE.Color('#6672b0');
  private onLost = (e: Event) => { e.preventDefault(); this.lost = true; };

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.NeutralToneMapping; this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor(C.bg, 1);
    canvas.addEventListener('webglcontextlost', this.onLost);
    this.scene.add(this.hemi, this.sun, this.sun.target, this.fireLight, this.world, this.nodeGroup, this.notesG, this.outline, this.ghostG);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.intensity = 0.7; this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.world.name = 'world';

    const marker = (color: string, order: number) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.44, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = order; ring.visible = false;
      const frame = new THREE.Group(); frame.visible = false;
      for (let i = 0; i < 4; i++) { const bx = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1), new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.95 })); bx.renderOrder = order; frame.add(bx); }
      this.outline.add(ring, frame); return { ring, frame };
    };
    this.markSel = marker('#C4642C', 21); this.markHov = marker('#E9E5DD', 20);
    this.discRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 64), new THREE.MeshBasicMaterial({ color: '#C4642C', transparent: true, depthWrite: false })); this.discRing.rotation.x = -Math.PI / 2; this.discRing.visible = false; this.scene.add(this.discRing);
    const rl = new THREE.BufferGeometry(); const pts: number[] = []; for (let i = 0; i < 96; i++) { const t = (i / 96) * Math.PI * 2; pts.push(Math.cos(t) * 12, 0.05, Math.sin(t) * 12); } rl.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    this.reach = new THREE.LineLoop(rl, new THREE.LineDashedMaterial({ color: '#F5B65B', dashSize: 0.4, gapSize: 0.4, transparent: true, opacity: 0.6 })); this.reach.computeLineDistances(); this.reach.visible = false; this.scene.add(this.reach);
    for (let i = 0; i < 12; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(64 * 3), 3)); g.setDrawRange(0, 0); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#78c8ff', transparent: true, opacity: 0.7 })); l.frustumCulled = false; l.visible = false; this.scene.add(l); this.paths.push(l); }

    const mkPts = (n: number, size: number, color: string, additive: boolean) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, sizeAttenuation: false, transparent: true, opacity: 0.9, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending })); p.frustumCulled = false; p.visible = false; this.scene.add(p); return p; };
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 6), 3));
    const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#bcd0da', transparent: true, opacity: 0.4 })); rain.frustumCulled = false; rain.visible = false; this.scene.add(rain);
    this.weather = { snow: mkPts(420, 3, '#f4f8f8', false), rain, flies: mkPts(14, 5, '#f5d678', true) };
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture('rgba(255,176,90,0.95)', 'rgba(255,120,40,0)'), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    this.glow.visible = false; this.glow.renderOrder = 5; this.scene.add(this.glow);
    this.kit.setAnisotropy(Math.min(8, this.renderer.capabilities.getMaxAnisotropy()));
  }

  /** Sharpness follows the quality setting: weak machines get a lower pixel ratio and a smaller shadow map. */
  private glossOn: boolean | null = null; private glossArt = false; private envTex: THREE.Texture | null = null;
  /** A subtle sheen: soft sky reflections and a lower roughness on every model, a little more on the river. Off restores the matte look. */
  setGloss(on: boolean) {
    const art = this.artWant && !!this.art; if (this.glossOn === on && this.glossArt === art) return; this.glossOn = on; this.glossArt = art;
    if (on && !this.envTex) { const pm = new THREE.PMREMGenerator(this.renderer); this.envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); }
    this.scene.environment = on ? this.envTex : null; this.scene.environmentIntensity = art ? 0.25 : 0.1;
    MAT_V.roughness = on ? 0.62 : 1; MAT_V.envMapIntensity = on ? 0.07 : 0; MAT_V.needsUpdate = true;
    this.terrainMat.roughness = on ? (art ? 0.4 : 0.62) : 1; this.terrainMat.envMapIntensity = on ? (art ? 0.2 : 0.07) : 0; this.terrainMat.needsUpdate = true;
    const wm = this.water?.material as THREE.MeshStandardMaterial | undefined; if (wm) { wm.roughness = on ? (art ? 0.05 : 0.14) : 0.28; wm.envMapIntensity = on ? (art ? 1.5 : 0.9) : 0; wm.needsUpdate = true; }
  }

  /** Hand over the painted v4 sprites. With `on` false (or while they load) the scene keeps its low-poly models. */
  setArt(a: IsoAssets | null, on: boolean) { this.art = a; this.artWant = on; }
  private artReady(): boolean { return this.artWant && !!this.art && !!this.art.get('tile_grass_0'); }
  /** Changes as sprites finish loading (in coarse steps), so the scene rebuilds a handful of times rather than once per file. */
  private artStamp(): string { const a = this.art; if (!this.artReady() || !a) return 'p'; return a.loaded >= a.total ? 'f' : String(Math.floor(a.loaded / 20)); }

  resize(w: number, h: number, dpr: number, quality: 'low' | 'medium' | 'high' = 'high') {
    this.renderer.setPixelRatio(Math.min(dpr, quality === 'low' ? 1 : quality === 'medium' ? 1.4 : 1.75));
    const sm = quality === 'high' ? 2048 : 1024;
    if (this.sun.shadow.mapSize.x !== sm) { this.sun.shadow.mapSize.set(sm, sm); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.onLost);
    this.scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); });
    this.fx?.dispose(); this.kit.dispose(); this.groundTex?.dispose(); this.waterTex?.dispose(); this.terrainMat.dispose();
    this.renderer.dispose();
  }

  /* ---------------- camera ---------------- */

  private syncCamera(cam: { cx: number; cy: number; zoom: number }, view: { w: number; h: number }) {
    const ppu = TILE * Math.SQRT2 * cam.zoom; // screen pixels per scene unit across the view
    const c = this.camera;
    c.left = -view.w / 2 / ppu; c.right = view.w / 2 / ppu; c.top = view.h / 2 / ppu; c.bottom = -view.h / 2 / ppu;
    const el = (GL_ELEV_DEG * Math.PI) / 180; const a = Math.cos(el) / Math.SQRT2;
    const tx = cam.cx / TILE; const tz = cam.cy / TILE;
    c.position.set(tx + a * 90, Math.sin(el) * 90, tz + a * 90);
    c.up.set(0, 1, 0); c.lookAt(tx, 0, tz); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }

  /* ---------------- ground ---------------- */

  private tileBase(t: Terrain, x: number, y: number, season: SeasonName): THREE.Color {
    const col = new THREE.Color();
    if (t === 'grass') col.set(GROUND_BY_SEASON[season]); else if (t === 'dirt') col.set(season === 'Winter' ? '#8a7459' : C.soil); else if (t === 'path') col.set(season === 'Winter' ? '#a4916f' : C.soilSun); else if (t === 'sand') col.set(season === 'Winter' ? '#cdc4ac' : '#c9b27f'); else col.set(C.waterBed);
    const patch = 1 + Math.sin(x * 0.55 + Math.cos(y * 0.4) * 2) * 0.035 + Math.sin(y * 0.7 - x * 0.2) * 0.03;
    const f = patch * (1 + (hash01(x, y, 5) - 0.5) * 0.12);
    return col.multiplyScalar(f);
  }

  private buildGround(map: WorldMap, season: SeasonName, key: string) {
    for (const o of [this.terrain, this.water, this.rippleMesh, this.tufts]) if (o) { this.world.remove(o); o.geometry.dispose(); }
    this.clearDecor();
    const { w, h } = map; const T = map.terrain;
    const si = season === 'Autumn' ? 0 : season === 'Winter' ? 1 : -1;
    const tex = this.artReady() ? this.groundTextures(map, si) : null; // painted v4 tiles seen from above, or null for the flat-colour ground
    const pos: number[] = []; const col: number[] = []; const base: number[] = []; const uv: number[] = [];
    const push = (x: number, y: number, z: number, c: THREE.Color, k = 1, u = 0, v = 0) => { pos.push(x, y, z); col.push(c.r * k, c.g * k, c.b * k); uv.push(u, v); };
    const quad = (p: number[][], c: THREE.Color, k = 1, uvs?: number[][]) => { for (const i of [0, 2, 1, 0, 3, 2]) push(p[i][0], p[i][1], p[i][2], c, k, uvs?.[i][0] ?? 0, uvs?.[i][1] ?? 0); };
    const at = (x: number, y: number): Terrain | null => (x < 0 || y < 0 || x >= w || y >= h ? null : T[y * w + x]);
    const topY = (t: Terrain | null) => (t === 'water' ? -0.18 : 0);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = T[y * w + x]; const c = tex ? new THREE.Color().setScalar(0.95 + hash01(x, y, 5) * 0.07) : this.tileBase(t, x, y, season); const yy = topY(t);
      quad([[x, yy, y], [x + 1, yy, y], [x + 1, yy, y + 1], [x, yy, y + 1]], c, 1, [[x / w, y / h], [(x + 1) / w, y / h], [(x + 1) / w, (y + 1) / h], [x / w, (y + 1) / h]]);
      base.push(c.r, c.g, c.b);
    }
    // banks: land next to water drops to the river bed; the slab's two front faces are layered earth
    const bank = new THREE.Color('#6e553b');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = T[y * w + x]; if (t === 'water') continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        if (at(x + dx, y + dz) !== 'water') continue;
        const x0 = dx === 1 ? x + 1 : x; const z0 = dz === 1 ? y + 1 : y;
        const p = dx !== 0 ? [[x0, 0, y], [x0, 0, y + 1], [x0, -0.18, y + 1], [x0, -0.18, y]] : [[x, 0, z0], [x + 1, 0, z0], [x + 1, -0.18, z0], [x, -0.18, z0]];
        if (dx === -1 || dz === -1) p.reverse();
        quad(p, bank, 0.9 + (dx === 1 || dz === 1 ? 0.1 : -0.1));
      }
    }
    const bands: [number, string][] = [[0.12, '#4c5a33'], [0.32, '#7a5b3f'], [0.36, '#4c3a2a'], [0.2, '#3a3834']];
    const face = (x0: number, z0: number, x1: number, z1: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const ax = x0 + ((x1 - x0) * i) / n; const az = z0 + ((z1 - z0) * i) / n; const bx = x0 + ((x1 - x0) * (i + 1)) / n; const bz = z0 + ((z1 - z0) * (i + 1)) / n;
        const tile = x1 !== x0 ? at(Math.floor(ax), h - 1) : at(w - 1, Math.floor(az)); const top = topY(tile);
        let y0 = top; let used = 0;
        for (const [bh, bc] of bands) { const y1 = Math.max(-SLAB, top - used - bh); used += bh; const c = new THREE.Color(bc).multiplyScalar(0.92 + hash01(i, Math.round(y0 * 10), 3) * 0.16); quad([[ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az]], c, x1 !== x0 ? 0.78 : 1); y0 = y1; if (y0 <= -SLAB) break; }
      }
    };
    face(w, h, w, 0, h); face(0, h, w, h, w);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    if (tex) { g.addGroup(0, w * h * 6, 0); g.addGroup(w * h * 6, pos.length / 3 - w * h * 6, 1); this.terrainMat.map = tex.ground; this.terrainMat.needsUpdate = true; } // tops are painted, banks and slab faces stay coloured
    this.terrain = new THREE.Mesh(g, tex ? [this.terrainMat, MAT_V] : MAT_V); this.terrain.receiveShadow = true; this.terrain.castShadow = false; this.world.add(this.terrain);
    this.terrainBase = new Float32Array(base);

    // water: a translucent sheet plus a scrolling ripple layer
    const wp: number[] = []; const wu: number[] = []; const wt: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (T[y * w + x] !== 'water') continue;
      for (const [i, j] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { wp.push(x + i, WATER_Y + 0.12, y + j); wu.push((x + i) * 0.35, (y + j) * 0.35); wt.push((x + i) / w, (y + j) / h); }
    }
    if (wp.length) {
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(wu, 2)); wg.computeVertexNormals();
      let wb = wg; if (tex) { wb = wg.clone(); wb.setAttribute('uv', new THREE.Float32BufferAttribute(wt, 2)); } // painted water + shore foam, one texel per map tile
      this.water = new THREE.Mesh(wb, new THREE.MeshStandardMaterial({ color: tex ? '#ffffff' : C.water, map: tex?.water ?? null, transparent: true, opacity: tex ? 0.95 : 0.86, roughness: this.glossOn ? (tex ? 0.05 : 0.14) : 0.28, envMapIntensity: this.glossOn ? (tex ? 1.5 : 0.9) : 0, metalness: 0.05 })); this.water.receiveShadow = true; this.world.add(this.water);
      const rg = wg.clone(); rg.translate(0, 0.012, 0);
      this.rippleMesh = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: this.ripple, transparent: true, depthWrite: false, opacity: 0.75 })); this.world.add(this.rippleMesh);
    } else { this.water = null; this.rippleMesh = null; }

    // grass tufts
    const spots: [number, number, number][] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (T[y * w + x] === 'grass') for (let k = 0; k < 2; k++) if (hash01(x, y, k + 40) > 0.3) spots.push([x + 0.1 + hash01(x, y, k + 50) * 0.8, y + 0.1 + hash01(x, y, k + 60) * 0.8, y * w + x]);
    if (tex) { this.tufts = null; this.buildDecor(map, si); } // the painted grass already has its own tufts
    else {
      const tg = tuftGeo(); const tm = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: new THREE.Color(season === 'Winter' ? '#6f7c70' : '#000000') });
      this.tufts = new THREE.InstancedMesh(tg, tm, Math.max(1, spots.length)); this.tufts.receiveShadow = true;
      const mat = new THREE.Matrix4(); const q = new THREE.Quaternion(); const sc = new THREE.Vector3();
      spots.forEach(([x, z], i) => { const s = 0.8 + hash01(i, 3) * 0.7; q.setFromEuler(new THREE.Euler(0, hash01(i, 4) * 6.28, 0)); mat.compose(new THREE.Vector3(x, 0, z), q, sc.set(s, s, s)); this.tufts!.setMatrixAt(i, mat); });
      this.tufts.userData.spots = spots; this.world.add(this.tufts);
    }
    this.terrainKey = key; this.revealedSeen = '';

    // shadow frustum covers the whole map
    const half = Math.hypot(w, h) * 0.62;
    const sc2 = this.sun.shadow.camera; sc2.left = -half; sc2.right = half; sc2.top = half; sc2.bottom = -half; sc2.near = 1; sc2.far = 160; sc2.updateProjectionMatrix();
    this.sun.target.position.set(w / 2, 0, h / 2); this.sun.target.updateMatrixWorld();
    this.sun.position.set(w / 2 - 34, 46, h / 2 + 9);
  }

  /** The map's top faces as two canvases: the land (v4 tile sprites turned from their isometric diamonds into top-down squares, season tint like the
      diorama) and the water with its shore foam. One texel block per tile, so a tile's art never bleeds into its neighbour's cell. */
  private groundTextures(map: WorldMap, si: number): { ground: THREE.CanvasTexture; water: THREE.CanvasTexture } | null {
    const A = this.art; if (!A || typeof document === 'undefined') return null;
    const S = Math.max(24, Math.min(64, Math.floor(4096 / Math.max(map.w, map.h))));
    const mk = () => { const c = document.createElement('canvas'); c.width = map.w * S; c.height = map.h * S; return c; };
    const gc = mk(); const wc = mk(); const g = gc.getContext('2d'); const w = wc.getContext('2d'); if (!g || !w) return null;
    g.imageSmoothingQuality = 'high'; w.imageSmoothingQuality = 'high';
    const names = ['Spring', 'Autumn', 'Winter'] as const;
    if (!paintGround(g, w, map, A, si, S, C.waterBed, (t, x, y) => (t === 'water' ? C.water : this.tileBase(t as Terrain, x, y, names[si + 1]).getStyle()))) return null;
    const mkT = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy()); return t; };
    this.groundTex?.dispose(); this.waterTex?.dispose();
    this.groundTex = mkT(gc); this.waterTex = mkT(wc); this.wCtx = w; this.wS = S; this.wMap = map; this.wFrame = -1;
    return { ground: this.groundTex, water: this.waterTex };
  }

  private clearDecor() { for (const d of this.decor) { this.world.remove(d.im); d.im.dispose(); } this.decor = []; }

  /** Small painted ground details (flowers, reeds, snow, fallen leaves, puddles), seeded per tile exactly as in the sprite view. */
  private buildDecor(map: WorldMap, si: number) {
    const groups = new Map<string, DecorItem[]>();
    for (const d of decorList(map, this.art!, si)) { const l = groups.get(d.key); if (l) l.push(d); else groups.set(d.key, [d]); }
    for (const list of groups.values()) {
      const first = list[0]; const flat = first.flat;
      const mat = flat
        ? this.kit.track(new THREE.MeshBasicMaterial({ map: this.decalTex(first.img), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }))
        : this.kit.pack(first.img).mat;
      const im = new THREE.InstancedMesh(flat ? FLAT : UNIT, mat, list.length); im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false;
      const items = list.map(d => {
        const m = new THREE.Matrix4();
        if (flat) { const u = d.px / 64; m.compose(new THREE.Vector3(d.x, 0.012, d.z), new THREE.Quaternion(), new THREE.Vector3(u, 1, u)); }
        else { const u = unitsOf(d.img, d.px); m.compose(new THREE.Vector3(d.x, 0, d.z), QY, new THREE.Vector3(u.w, u.h, 1)); }
        return { m, tile: d.tile };
      });
      items.forEach((it, i) => im.setMatrixAt(i, it.m));
      this.world.add(im); this.decor.push({ im, items });
    }
  }
  private decalCache = new WeakMap<object, THREE.CanvasTexture>();
  private decalTex(img: Img): THREE.CanvasTexture { let t = this.decalCache.get(img); if (!t) { t = new THREE.CanvasTexture(decalCanvas(img)); t.colorSpace = THREE.SRGBColorSpace; this.decalCache.set(img, t); } return t; }

  private syncReveal(map: WorldMap, revealed: string) {
    if (revealed === this.revealedSeen || !this.terrain) return;
    this.revealedSeen = revealed;
    const col = this.terrain.geometry.attributes.color as THREE.BufferAttribute; const n = map.w * map.h;
    for (let i = 0; i < n; i++) { const k = revealed[i] === '1' ? 1 : 0.07; for (let v = 0; v < 6; v++) col.setXYZ(i * 6 + v, this.terrainBase[i * 3] * k, this.terrainBase[i * 3 + 1] * k, this.terrainBase[i * 3 + 2] * k); }
    col.needsUpdate = true;
    if (this.decor.length) {
      const zero = new THREE.Matrix4().makeScale(0, 0, 0);
      for (const d of this.decor) { d.items.forEach((it, i) => d.im.setMatrixAt(i, revealed[it.tile] === '1' ? it.m : zero)); d.im.instanceMatrix.needsUpdate = true; }
    }
    if (this.tufts) {
      const spots = this.tufts.userData.spots as [number, number, number][]; const m = new THREE.Matrix4(); const q = new THREE.Quaternion();
      spots.forEach(([x, z, tile], i) => { const vis = revealed[tile] === '1'; const s = vis ? 0.8 + hash01(i, 3) * 0.7 : 0.0001; q.setFromEuler(new THREE.Euler(0, hash01(i, 4) * 6.28, 0)); m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s, s)); this.tufts!.setMatrixAt(i, m); });
      this.tufts.instanceMatrix.needsUpdate = true;
    }
  }

  /* ---------------- nodes: trees, rocks, bushes, game ---------------- */

  private canopyCache = new Map<string, THREE.BufferGeometry>();
  private geoCache: Record<string, THREE.BufferGeometry> = {};
  private geo(k: 'rock' | 'bush' | 'berry' | 'stump' | 'trunkCon' | 'trunkBr'): THREE.BufferGeometry {
    if (!this.geoCache[k]) this.geoCache[k] = k === 'rock' ? rockGeo() : k === 'bush' ? bushGeo() : k === 'berry' ? berryGeo() : k === 'stump' ? stumpGeo() : treeTrunk(k === 'trunkCon' ? 'con' : 'br');
    return this.geoCache[k];
  }
  private canopy(kind: 'con' | 'br', season: SeasonName): THREE.BufferGeometry {
    const k = `${kind}|${season}`; let g = this.canopyCache.get(k);
    if (!g) { g = treeCanopy(kind, season); this.canopyCache.set(k, g); }
    return g;
  }

  private syncNodes(map: WorldMap, s: CivState, season: SeasonName) {
    let h = s.nodes.length * 31 + (s.stumps?.length ?? 0) * 17;
    for (const n of s.nodes) h = (Math.imul(h, 31) + n.x * 97 + n.y * 13 + (s.revealed[n.y * map.w + n.x] === '1' ? 1 : 0) + (n.amount > n.max * 0.4 ? 3 : 0) + (n.amount > 0 ? 5 : 0)) | 0;
    for (const st of s.stumps ?? []) h = (Math.imul(h, 31) + st + (s.revealed[st] === '1' ? 1 : 0)) | 0;
    const sig = `${map.seed}|${season}|${h}|${s.revealed.length}|${this.artStamp()}`;
    if (sig === this.nodeSig) return;
    this.nodeSig = sig; this.nodeH.clear();
    const A = this.artReady() ? this.art! : null; const si = season === 'Autumn' ? 0 : season === 'Winter' ? 1 : -1;
    const sprites = new Map<Img, [number, number, number, number][]>(); // painted trees, rocks, bushes and stumps, grouped by image
    const spr = (img: Img, x: number, z: number, w: number, hg: number) => { let l = sprites.get(img); if (!l) { l = []; sprites.set(img, l); } l.push([x, z, w, hg]); };
    const sh = towardCamera(8) * TOWARD; // the sprite's feet sit a little in front of the tile centre
    for (const m of Object.values(this.inst)) { this.nodeGroup.remove(m); m.dispose(); }
    this.inst = {};
    for (const [, g] of this.deer) this.nodeGroup.remove(g);
    this.deer.clear();
    const vis = (x: number, y: number) => s.revealed[y * map.w + x] === '1';
    const groups: Record<string, [number, number, number, number][]> = { trunkCon: [], canopyCon: [], trunkBr: [], canopyBr: [], rock: [], bush: [], berry: [], stump: [] };
    for (const n of s.nodes) {
      if (!vis(n.x, n.y)) continue;
      const r = hash01(n.x, n.y, 9); const sc = 0.88 + hash01(n.x, n.y, 4) * 0.4; const rot = hash01(n.x, n.y, 6) * 6.28;
      const cx = n.x + 0.5 + (hash01(n.x, n.y, 21) - 0.5) * 0.3; const cz = n.y + 0.5 + (hash01(n.x, n.y, 22) - 0.5) * 0.3;
      const tx = A && n.kind === 'tree' ? treeSprite(A, n.x, n.y, si).img : null;
      const rx = A && (n.kind === 'rock' || n.kind === 'bush') ? A.get(resourceSpriteKey(n.kind, n.max > 0 ? n.amount / n.max : 0)) : null;
      const gx = A && n.kind === 'game' && n.amount > 0 ? A.get('critter_deer') : null;
      if (gx) { const u = unitsOf(gx, 54); spr(gx, n.x + 0.5 + sh, n.y + 0.5 + sh, u.w, u.h); this.nodeH.set(`${n.x},${n.y}`, u.h); }
      else if (tx) { this.swayImgs.add(tx); const u = unitsOf(tx, treeHeightPx(n.x, n.y), true); spr(tx, n.x + 0.5 + sh, n.y + 0.5 + sh, u.w, u.h); this.nodeH.set(`${n.x},${n.y}`, u.h); }
      else if (rx) { if (n.kind === 'bush') this.swayImgs.add(rx); const u = unitsOf(rx, resourceWidthPx(n.kind)); spr(rx, n.x + 0.5 + sh, n.y + 0.5 + sh, u.w, u.h); this.nodeH.set(`${n.x},${n.y}`, u.h); }
      else if (n.kind === 'tree') { const k = r < 0.55 ? 'Con' : 'Br'; groups[`trunk${k}`].push([cx, cz, sc, rot]); groups[`canopy${k}`].push([cx, cz, sc, rot]); }
      else if (n.kind === 'rock') groups.rock.push([cx, cz, sc * 0.95, rot]);
      else if (n.kind === 'bush') { groups.bush.push([cx, cz, sc, rot]); if (n.amount > n.max * 0.4) groups.berry.push([cx, cz, sc, rot]); }
      else if (n.kind === 'game') { const d = makeDeer(); d.position.set(cx, 0, cz); d.rotation.y = rot; d.userData.id = n.id; d.userData.ph = r * 9; this.nodeGroup.add(d); this.deer.set(n.id, d); }
    }
    const stump = A?.get('res_stump');
    for (const st of s.stumps ?? []) {
      const x = st % map.w; const y = Math.floor(st / map.w);
      if (!vis(x, y) || s.nodes.some(q => q.x === x && q.y === y)) continue;
      if (stump) { const u = unitsOf(stump, 40); spr(stump, x + 0.5 + sh, y + 0.5 + sh, u.w, u.h); } else groups.stump.push([x + 0.5, y + 0.5, 0.9 + hash01(x, y, 3) * 0.3, hash01(x, y, 6) * 6.28]);
    }
    let si2 = 0;
    for (const [img, list] of sprites) {
      const pk = this.kit.pack(img, this.swayImgs.has(img)); const im = new THREE.InstancedMesh(UNIT, pk.mat, list.length);
      const m4s = new THREE.Matrix4(); const pv2 = new THREE.Vector3(); const sv2 = new THREE.Vector3();
      list.forEach(([x, z, w, hg], i) => { m4s.compose(pv2.set(x, 0, z), QY, sv2.set(w, hg, 1)); im.setMatrixAt(i, m4s); });
      im.customDepthMaterial = pk.depth; im.castShadow = true; im.frustumCulled = false;
      this.nodeGroup.add(im); this.inst[`spr${si2++}`] = im;
    }
    const mats: Record<string, THREE.Material> = { berry: lam('#b83a3a') };
    const q = new THREE.Quaternion(); const m4 = new THREE.Matrix4(); const e = new THREE.Euler(); const sv = new THREE.Vector3(); const pv = new THREE.Vector3();
    for (const [key, list] of Object.entries(groups)) {
      if (!list.length) continue;
      const geo = key === 'canopyCon' ? this.canopy('con', season) : key === 'canopyBr' ? this.canopy('br', season) : this.geo(key as 'rock');
      const im = new THREE.InstancedMesh(geo, mats[key] ?? MAT_V, list.length);
      list.forEach(([x, z, sc, rot], i) => { e.set(0, rot, 0); q.setFromEuler(e); m4.compose(pv.set(x, 0, z), q, sv.set(sc, sc, sc)); im.setMatrixAt(i, m4); });
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
      this.nodeGroup.add(im); this.inst[key] = im;
    }
  }

  /* ---------------- buildings ---------------- */

  private heightOf(kind: string): number {
    switch (kind) { case 'road': return 0.05; case 'farm': return 0.5; case 'campfire': return 0.9; case 'well': case 'drying_rack': case 'loom': return 1.2; case 'animal_pen': return 0.7; case 'orchard': return 1.1; case 'channel': return 0.15; case 'bridge': return 0.7; case 'watermill': return 2.0; case 'gatehouse': return 2.4; case 'granary': case 'records_hall': case 'assembly': return 2.4; default: return 1.9; }
  }

  /** Rippling water: the water canvas is repainted a few times a second from the water / foam frame strips. */
  private animWater(now: number, animate: boolean) {
    const A = this.art; if (!A || !this.wCtx || !this.wMap || !animate || !A.animated || !this.waterTex) return;
    const f = Math.floor(now / 250); if (f === this.wFrame) return; this.wFrame = f;
    A.setClock(now, 0); this.wCtx.clearRect(0, 0, this.wMap.w * this.wS, this.wMap.h * this.wS);
    paintWaterTiles(this.wCtx, this.wMap, A, this.wS); this.waterTex.needsUpdate = true;
  }

  private syncBuildings(s: CivState, night: number, now: number, animate: boolean) {
    this.animWater(now, animate);
    const seen = new Set<string>();
    for (const b of s.buildings) {
      seen.add(b.id);
      const site = b.state === 'site';
      const stock = s.stock as unknown as Record<string, number>;
      const piles = b.kind === 'storage' && !site ? (stock.wood > 5 ? 1 : 0) + (stock.stone > 5 ? 2 : 0) : 0;
      const sig = `${this.artStamp()}|${piles}|${b.kind}|${site ? 's' : 'd'}|${site ? Math.floor(b.progress * 12) : b.kind === 'farm' ? Math.floor(b.progress * 4) : b.kind === 'orchard' ? Math.floor(((b.amount ?? 0) / Math.max(1, b.max ?? 1)) * 4) : 0}|${b.paused ? 1 : 0}|${b.w}x${b.h}|${b.x},${b.y}`;
      let e = this.buildings.get(b.id);
      if (!e || e.sig !== sig) {
        if (e) { this.world.remove(e.group); freeObj(e.group); }
        const model = this.artBuilding(b, s, site, piles) ?? (b.kind === 'campfire' && !site ? campfireModel() : makeBuilding(b.kind, b.w, b.h, { site, progress: b.progress, ratio: b.kind === 'farm' ? b.progress : b.kind === 'orchard' ? (b.amount ?? 0) / Math.max(1, b.max ?? 1) : 0, paused: b.paused }));
        model.group.position.set(b.x + b.w / 2, 0, b.y + b.h / 2);
        this.world.add(model.group);
        e = { sig, group: model.group, model, box: new THREE.Box3() };
        this.buildings.set(b.id, e);
      }
      e.model.group.visible = true;
      if (animate) e.model.anim?.(now, night);
      if (b.kind === 'campfire') this.fire = e;
    }
    for (const [id, e] of this.buildings) if (!seen.has(id)) { this.world.remove(e.group); freeObj(e.group); this.buildings.delete(id); if (this.fire === e) this.fire = null; }
    this.syncPier(s);
  }

  /** A painted building (or the campfire) as an upright sprite in front of its footprint centre, sized like the sprite view; null while its image is missing. */
  private artBuilding(b: BuildingState, s: CivState, site: boolean, piles: number): BuildingModel | null {
    const A = this.artReady() ? this.art : null; if (!A) return null;
    const g = new THREE.Group();
    if (b.kind === 'campfire' && !site) {
      const bb = new Billboard(this.kit, true); const f0 = towardCamera(14) * TOWARD; bb.mesh.position.set(f0, 0, f0); g.add(bb.mesh);
      const frame = () => { const img = A.first('fire_loop', 'fire_2'); if (img) { const u = unitsOf(img, 86); bb.set(img, u.w, u.h); } };
      frame();
      return { group: g, chimneys: [], anim: (now, night) => { A.setClock(now, night); frame(); }, hgt: 1.6 };
    }
    const img = buildingSprite(A, b, s); if (!img) return null;
    const flat = FLAT_KINDS.has(b.kind); const span = b.w + b.h;
    const bb = new Billboard(this.kit, !flat); const u = unitsOf(img, buildingWidthPx(b)); bb.set(img, u.w, u.h);
    const sh = towardCamera(span * 8 * (flat ? 0.7 : 0.82)) * TOWARD; bb.mesh.position.set(sh, 0, sh); g.add(bb.mesh);
    if (piles) { // stock shows as piles beside the store
      for (const [bit, key, dir, size, off] of [[1, 'prop_woodpile', -1, 34, 6], [2, 'prop_stonepile', 1, 30, 8]] as const) {
        const pi = A.get(key); if (!(piles & bit) || !pi) continue;
        const pu = unitsOf(pi, size); const pb = new Billboard(this.kit); pb.set(pi, pu.w, pu.h);
        const across = (dir * span * 17) / PX_PER_UNIT * TOWARD; const down = towardCamera(span * 8 * 0.82 + off) * TOWARD;
        pb.mesh.position.set(across + down, 0, -across + down); g.add(pb.mesh);
      }
    }
    if (site) { // progress strip above the build
      const bar = new THREE.Group(); bar.rotation.y = YAW; bar.position.set(sh, u.h + 0.3, sh);
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.14), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.6, depthTest: false }));
      const fw = Math.max(0.001, 1.04 * b.progress); const fill = new THREE.Mesh(new THREE.PlaneGeometry(fw, 0.09), new THREE.MeshBasicMaterial({ color: '#C4642C', depthTest: false }));
      fill.position.set(-0.52 + fw / 2, 0, 0.001); bg.renderOrder = 30; fill.renderOrder = 31; bar.add(bg, fill); g.add(bar);
    }
    const smokes = !site && (b.kind === 'house' || b.kind === 'shelter' || b.kind === 'forge' || b.kind === 'pottery_kiln');
    const anim = A.animated && !site ? (now: number, night?: number) => { A.setClock(now, night ?? 0); const im = buildingSprite(A, b, s); if (im) bb.set(im, u.w, u.h); } : null;
    return { group: g, chimneys: smokes ? [new THREE.Vector3(sh + 0.15, u.h * 0.8, sh)] : [], anim, hgt: flat ? Math.min(u.h, 0.6) : u.h };
  }

  /** A wooden pier at the river bank once traders come by water. */
  private syncPier(s: CivState) {
    const map = this.lastMap; const A = this.artReady() ? this.art : null;
    const at = A && map && hasCapability(s, 'trade') && A.get('prop_pier') ? findPier(map, s.buildings[0]) : null;
    const key = at && s.revealed[at.y * (map as WorldMap).w + at.x] === '1' ? `${at.x},${at.y}|${this.artStamp()}` : '';
    if (this.pier?.key === key) return;
    if (this.pier) { this.world.remove(this.pier.g); this.pier = null; }
    if (!key || !at || !A) return;
    const img = A.get('prop_pier')!; const u = unitsOf(img, 72); const bb = new Billboard(this.kit); bb.set(img, u.w, u.h);
    const sh = towardCamera(21) * TOWARD; const g = new THREE.Group(); bb.mesh.position.set(sh, 0.04, sh); g.add(bb.mesh); g.position.set(at.x + 0.5, 0, at.y + 0.5);
    this.world.add(g); this.pier = { key, g };
  }

  /* ---------------- people ---------------- */

  private animPerson(pe: PersonEntry, c: Citizen, s: CivState, now: number, animate: boolean) {
    const P = pe.p!; const t = animate ? now : 0;
    P.body.position.set(0, 0, 0); P.body.rotation.set(0, 0, 0); P.head.rotation.set(0, 0, 0);
    P.armL.rotation.set(0, 0, 0); P.armR.rotation.set(0, 0, 0); P.legL.rotation.set(0, 0, 0); P.legR.rotation.set(0, 0, 0);
    for (const [k, o] of Object.entries(P.tools)) o.visible = k === 'staff' ? c.age === 'elder' : false;
    const role = roleOf(c, s);
    if (role === 'hunter') P.tools.staff.visible = true;
    const kind = c.task.kind; const tgt = c.task.targetId ? s.nodes.find(q => q.id === c.task.targetId) : undefined;
    const crouch = () => { P.body.position.y = -0.2; P.body.rotation.x = 0.5; P.legL.rotation.x = -0.9; P.legR.rotation.x = -0.9; };
    if (kind === 'walk' || kind === 'deposit' || kind === 'away') {
      const ph = c.dist * Math.PI * 1.5; const sw = Math.sin(ph);
      const carry = c.carrying;
      P.legL.rotation.x = sw * 0.75; P.legR.rotation.x = -sw * 0.75;
      if (carry && (carry.res === 'wood' || carry.res === 'stone')) { P.armL.rotation.x = -1.0; P.armR.rotation.x = -1.0; P.tools[carry.res === 'wood' ? 'logs' : 'block'].visible = true; }
      else { P.armL.rotation.x = -sw * 0.55; P.armR.rotation.x = sw * 0.55; if (carry) P.tools.basket.visible = true; }
      P.body.position.y = Math.abs(sw) * 0.035; P.body.rotation.z = sw * 0.03;
    } else if (kind === 'gather') {
      const sw = Math.sin(t / 150);
      if (tgt?.kind === 'tree' || tgt?.kind === 'rock') { P.tools[tgt.kind === 'tree' ? 'axe' : 'pick'].visible = true; P.armR.rotation.x = -1.35 - sw * 1.0; P.armL.rotation.x = -0.5; P.body.rotation.x = 0.12 + sw * 0.1; P.legL.rotation.x = 0.15; P.legR.rotation.x = -0.15; }
      else if (tgt?.kind === 'bush' || tgt?.kind === 'game') { crouch(); P.tools.basket.visible = true; P.armR.rotation.x = -0.9 + Math.sin(t / 210) * 0.45; P.armL.rotation.x = -0.5; }
      else { crouch(); P.tools.sickle.visible = true; P.armR.rotation.x = -0.8 + Math.sin(t / 240) * 0.6; P.armL.rotation.x = -0.4; }
    } else if (kind === 'build' || kind === 'craft') {
      const sw = Math.sin(t / (kind === 'build' ? 170 : 260)); P.tools.hammer.visible = true; P.armR.rotation.x = -1.4 - sw * 0.9; P.armL.rotation.x = -0.6; P.body.rotation.x = 0.1 + sw * 0.06;
    } else if (kind === 'eat') {
      P.tools.bowl.visible = true; P.armL.rotation.x = -1.8 + Math.sin(t / 260) * 0.15; P.armR.rotation.x = -0.4; P.head.rotation.x = 0.12;
    } else if (kind === 'rest') {
      P.body.rotation.x = -Math.PI / 2; P.body.position.set(0, 0.14 + Math.sin(t / 900) * 0.01, 0.42);
    } else { // idle
      if (role === 'toolmaker') P.tools.hammer.visible = true;
      P.body.position.y = Math.sin(t / 700 + pe.phase) * 0.008;
      if (c.hunger >= 70) { P.head.rotation.x = 0.35; P.armL.rotation.x = 0.1; P.armR.rotation.x = -0.9; P.body.rotation.x = 0.1; }
      else if (c.energy <= 25) { P.body.rotation.x = 0.28; P.head.rotation.x = 0.4; P.armL.rotation.x = 0.15; P.armR.rotation.x = 0.15; }
      else P.head.rotation.y = Math.sin(t / 1700 + pe.phase) * 0.45;
    }
  }

  /** Children are a cohort of birth ticks, so each small figure plays near the fire and grows with its age. */
  private syncChildren(s: CivState, f: FrameState) {
    const fire = s.buildings[0]; const list = fire ? (s.children ?? []) : [];
    const A = this.artReady() ? this.art : null;
    while (this.kids.length > list.length) { const k = this.kids.pop()!; const o = k.p?.group ?? k.bb!.mesh; this.world.remove(o); freeObj(o); }
    for (let i = 0; i < list.length; i++) {
      let k = this.kids[i];
      if (!k) {
        if (A) { const bb = new Billboard(this.kit, true, true); this.world.add(bb.mesh); k = { p: null, bb, born: list[i] }; }
        else { const p = makePerson('child' + i + ':' + list[i], false); p.body.scale.setScalar(1); this.world.add(p.group); k = { p, bb: null, born: list[i] }; }
        this.kids[i] = k;
      }
      k.born = list[i]; const grow = childGrowth(k.born, s.tick, CHILD_GROWTH_TICKS);
      const t = f.animate ? f.now : 0; const rad = 1.6 + (i % 3) * 0.7; const sp = 1 / (2600 + i * 450); const a = t * sp * (i % 2 ? 1 : -1) + i * 1.9;
      const x = fire!.x + fire!.w / 2 + Math.cos(a) * rad; const z = fire!.y + fire!.h / 2 + Math.sin(a) * rad;
      const sw = f.animate ? Math.sin(t / 130 + i) : 0;
      if (k.bb) {
        const img = (A ? childImage(A, f.now, i, true) : null) as HTMLImageElement | null; const u = img ? unitsOf(img, 34 + 24 * grow, true) : { w: 0, h: 0 };
        const sgn = i % 2 ? 1 : -1; k.bb.set(img, u.w, u.h, -Math.sin(a) * sgn < 0);
        const sh = towardCamera(5) * TOWARD; k.bb.mesh.position.set(x + sh, Math.abs(sw) * 0.05, z + sh);
        continue;
      }
      const P = k.p!;
      for (const o of Object.values(P.tools)) o.visible = false;
      P.group.scale.setScalar(0.5 + 0.38 * grow); P.group.position.set(x, 0, z); P.group.rotation.y = Math.atan2(-Math.sin(a) * (i % 2 ? 1 : -1), Math.cos(a) * (i % 2 ? 1 : -1));
      P.body.position.set(0, Math.abs(sw) * 0.05, 0); P.body.rotation.set(0, 0, 0); P.legL.rotation.x = sw * 0.8; P.legR.rotation.x = -sw * 0.8; P.armL.rotation.x = -sw * 0.6; P.armR.rotation.x = sw * 0.6;
    }
  }

  private dropPerson(pe: PersonEntry) { const o = pe.p?.group ?? pe.bb!.mesh; this.world.remove(o); freeObj(o); }

  private syncPeople(s: CivState, f: FrameState) {
    const seen = new Set<string>();
    const A = this.artReady() ? this.art : null;
    for (const c of s.citizens) {
      seen.add(c.id);
      let pe = this.people.get(c.id);
      if (!pe) {
        const phase = hash01(c.id.length, c.id.charCodeAt(c.id.length - 1)) * 6.28;
        if (A) { const bb = new Billboard(this.kit, true, true); this.world.add(bb.mesh); pe = { p: null, bb, h: 1.6, yaw: 0, phase, lastNow: f.now }; }
        else { const p = makePerson(c.id, c.age === 'elder'); this.world.add(p.group); pe = { p, bb: null, h: 1.2, yaw: 0, phase, lastNow: f.now }; }
        this.people.set(c.id, pe);
      }
      const ix = c.px + (c.x - c.px) * f.alpha; const iy = c.py + (c.y - c.py) * f.alpha;
      const dx = c.x - c.px; const dy = c.y - c.py;
      const onBridge = s.buildings.some(b => b.kind === 'bridge' && b.state === 'done' && ix + 0.5 >= b.x && ix + 0.5 <= b.x + b.w && iy + 0.5 >= b.y && iy + 0.5 <= b.y + b.h);
      if (pe.bb && A) { // a painted villager: the sprite view's pose, direction and walk cycle, standing in the 3D scene
        const sp = citizenSprite(A, c, s, f.now, f.animate);
        const u = sp.img ? unitsOf(sp.img, sp.h, true) : { w: 0, h: 0 };
        pe.bb.set(sp.img, u.w, u.h, sp.flip); pe.h = u.h || 1.6;
        const sh = towardCamera(5) * TOWARD;
        pe.bb.mesh.position.set(ix + 0.5 + sh, (onBridge ? 0.45 : 0) + sp.bob / (PX_PER_UNIT * COS_EL), iy + 0.5 + sh);
        continue;
      }
      const want = Math.hypot(dx, dy) > 0.01 ? Math.atan2(dx, dy) : ({ e: Math.PI / 2, w: -Math.PI / 2, s: 0, n: Math.PI } as const)[c.facing];
      let d = want - pe.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pe.yaw += d * (f.animate ? 0.25 : 1);
      const P = pe.p!;
      P.group.position.set(ix + 0.5, onBridge ? 0.45 : 0, iy + 0.5); P.group.rotation.y = pe.yaw;
      this.animPerson(pe, c, s, f.now, f.animate);
    }
    for (const [id, pe] of this.people) if (!seen.has(id)) { this.dropPerson(pe); this.people.delete(id); }
    this.syncChildren(s, f);
    // a visiting trader with a mule, beside the fire
    const fire = s.buildings[0];
    const show = !!s.visitor && (s.visitor.kind === 'trader' || s.visitor.kind === 'caravan') && !!fire;
    if (this.trader && this.traderArt !== !!A) { this.world.remove(this.trader); freeObj(this.trader); this.trader = null; }
    if (show && !this.trader) {
      const g = new THREE.Group();
      const ti = A?.get('npc_trader');
      if (A && ti) { const u = unitsOf(ti, 84, true); const bb = new Billboard(this.kit, true, true); bb.set(ti, u.w, u.h); const sh = towardCamera(8) * TOWARD; bb.mesh.position.set(sh, 0, sh); g.add(bb.mesh); this.traderArt = true; this.traderBB = bb; }
      else { const p = makePerson('trader', false); p.group.position.x = -0.5; p.tools.staff.visible = true; const mule = makeMule(); mule.position.x = 0.5; mule.rotation.y = -0.6; g.add(p.group, mule); this.traderArt = false; }
      this.world.add(g); this.trader = g;
    }
    if (!show && this.trader) { this.world.remove(this.trader); this.trader = null; this.traderBB = null; }
    if (this.trader && this.traderArt && this.traderBB && A) { const ti = A.get('npc_trader'); if (ti) { const u = unitsOf(ti, 84, true); this.traderBB.set(ti, u.w, u.h); } } // the trader talks: the strip advances with the clock
    if (this.trader && fire) { const o = this.traderArt ? 2.5 : 3; this.trader.position.set(fire.x + o, 0, fire.y + o); }
  }

  /* ---------------- sky, fire, smoke, weather ---------------- */

  private lights(s: CivState, now: number, animate: boolean): number {
    const t = (s.tick % DAY_TICKS) / DAY_TICKS; const start = 1 - NIGHT_FRACTION;
    const night = t >= start ? Math.min(1, (t - start) / 0.06, (1 - t) / 0.04) : 0;
    const dawn = t < 0.06 ? 1 - t / 0.06 : 0;
    const lerpC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
    this.sun.intensity = 2.5 * (1 - night) + 0.18 * night; this.sun.color.copy(lerpC('#ffe2b8', '#7f8fd0', night).lerp(new THREE.Color('#ffc58a'), dawn * 0.6));
    this.hemi.intensity = 0.95 * (1 - night) + 0.42 * night; this.hemi.color.copy(lerpC('#cfdcf0', '#5568a8', night)); this.hemi.groundColor.copy(lerpC('#6b5a3c', '#1f2438', night));
    MAT_GLASS.emissiveIntensity = night * 1.8;
    const fl = animate ? 1 + Math.sin(now / 90) * 0.12 + Math.sin(now / 37) * 0.08 : 1;
    this.fireLight.intensity = (3 + night * 38) * fl;
    const fire = s.buildings[0]; if (fire) this.fireLight.position.set(fire.x + fire.w / 2, 0.9, fire.y + fire.h / 2);
    return night;
  }

  /** Painted sprites are unlit, so the day-night cycle reaches them as a tint, and the campfire gets a warm glow after dark. */
  private tintArt(night: number, s: CivState, f: FrameState) {
    this.tmpC.setRGB(1, 1, 1).lerp(this.nightC, night * 0.85); this.kit.tint(this.tmpC);
    const fire = s.buildings[0]; const on = this.mode === 'art' && !!fire && night > 0.02;
    this.glow.visible = on;
    if (on) {
      const fl = f.animate ? 1 + Math.sin(f.now / 90) * 0.08 + Math.sin(f.now / 37) * 0.05 : 1; const r = 9 * fl;
      this.glow.position.set(fire.x + fire.w / 2, 0.8, fire.y + fire.h / 2); this.glow.scale.set(r, r, 1); (this.glow.material as THREE.SpriteMaterial).opacity = night * 0.5;
    }
  }

  /** Painted and low-poly actors are different objects: when the art becomes available (or is switched off) every one is rebuilt. */
  private resetActors() {
    for (const pe of this.people.values()) this.dropPerson(pe);
    this.people.clear();
    for (const k of this.kids) { const o = k.p?.group ?? k.bb!.mesh; this.world.remove(o); freeObj(o); }
    this.kids = [];
    if (this.trader) { this.world.remove(this.trader); freeObj(this.trader); this.trader = null; }
    for (const e of this.buildings.values()) { this.world.remove(e.group); freeObj(e.group); }
    this.buildings.clear(); this.fire = null; this.ghostKey = ''; this.nodeSig = '';
    if (this.pier) { this.world.remove(this.pier.g); this.pier = null; }
  }

  private puff(i: number): THREE.Sprite {
    while (this.smoke.length <= i) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.smokeTex, transparent: true, depthWrite: false })); sp.visible = false; this.scene.add(sp); this.smoke.push(sp); }
    return this.smoke[i];
  }

  private effects(s: CivState, f: FrameState) {
    let used = 0;
    const emit = (x: number, y: number, z: number, now: number, n: number, rise: number, r0: number, a0: number, drift: number, color: string) => {
      for (let i = 0; i < n; i++) {
        const k = (now / 2600 + i / n) % 1; const sp = this.puff(used++);
        sp.visible = true; sp.position.set(x + Math.sin(now / 900 + i * 2.1) * 0.12 * drift + k * 0.3 * drift, y + k * rise, z);
        const r = r0 * (0.5 + k * 0.9); sp.scale.set(r, r, 1); const mat = sp.material as THREE.SpriteMaterial; mat.opacity = a0 * Math.sin(Math.PI * Math.min(1, k * 1.15)); mat.color.set(color);
      }
    };
    if (f.quality !== 'low' && f.animate) {
      for (const b of s.buildings) {
        const e = this.buildings.get(b.id); if (!e) continue;
        if (b.kind === 'campfire') emit(b.x + 0.5, 1.0, b.y + 0.5, f.now, 5, 2.2, 0.55, 0.28, 1, '#d8d4cb');
        else if (b.state === 'site' && b.workers > 0) emit(b.x + b.w / 2, 0.3, b.y + b.h / 2, f.now + b.x * 90, 4, 0.9, 0.5, 0.3, 0.4, '#d9c7a0');
        else if (b.state === 'done' && e.model.chimneys.length) for (const ch of e.model.chimneys) emit(e.group.position.x + ch.x, ch.y, e.group.position.z + ch.z, f.now + b.x * 130, 3, 1.5, 0.4, 0.2, 0.8, '#cfcac0');
      }
    }
    for (let i = used; i < this.smoke.length; i++) this.smoke[i].visible = false;
  }

  /** Leaves, petals, embers, dust, chips, glints and pollen (shared with the 2D views); painted-art mode only, so the low-poly look stays as it was. */
  private particles(map: WorldMap, s: CivState, f: FrameState) {
    if (!this.fx) this.fx = new FxLayer(this.scene);
    const on = this.mode === 'art';
    const tx = f.cam.cx / TILE; const tz = f.cam.cy / TILE; const span = Math.max(9, Math.min(26, f.view.w / (TILE * Math.SQRT2 * f.cam.zoom) * 0.75));
    this.fx.update(on ? fxFrame(map, s, f.now, f.animate, { x0: tx - span, x1: tx + span, y0: tz - span, y1: tz + span }, f.quality) : [], this.camera, this.kit.color);
  }

  private critterPool: Billboard[] = [];
  /** Butterflies, birds and jumping fish as small upright sprites. */
  private critters(map: WorldMap, s: CivState, f: FrameState, night: number) {
    const A = this.artReady() && this.mode === 'art' ? this.art : null; const list = A && A.animated ? critterList(map, s, f.now, f.animate, f.quality) : [];
    if (A) A.setClock(f.now, night);
    list.forEach((c, i) => {
      let bb = this.critterPool[i];
      if (!bb) { bb = new Billboard(this.kit, false); this.critterPool[i] = bb; this.world.add(bb.mesh); }
      const img = A?.get(c.key); if (!img) { bb.mesh.visible = false; return; }
      const u = unitsOf(img, c.size * 66); bb.set(img, u.w, u.h, c.flip); bb.mesh.position.set(c.x, c.z, c.y);
    });
    for (let i = list.length; i < this.critterPool.length; i++) this.critterPool[i].mesh.visible = false;
    const lan = A && A.animated ? lanternSpots(s, map.w) : [];
    lan.forEach((l, i) => {
      let bb = this.lanternPool[i];
      if (!bb) { bb = new Billboard(this.kit, true, true); this.lanternPool[i] = bb; this.world.add(bb.mesh); }
      const img = A?.get(l.lit ? 'prop_lantern_lit' : 'prop_lantern'); if (!img) { bb.mesh.visible = false; return; }
      const u = unitsOf(img, 58, true); bb.set(img, u.w, u.h); bb.mesh.position.set(l.x, 0, l.y);
    });
    for (let i = lan.length; i < this.lanternPool.length; i++) this.lanternPool[i].mesh.visible = false;
  }

  private weatherFx(s: CivState, f: FrameState, night: number, season: SeasonName) {
    const W = this.weather; const raining = !!s.hazard && s.hazard.phase !== 'scheduled';
    const snowing = season === 'Winter' && !raining;
    const tx = f.cam.cx / TILE; const tz = f.cam.cy / TILE; const span = Math.max(9, Math.min(26, f.view.w / (TILE * Math.SQRT2 * f.cam.zoom) * 0.75));
    const on = f.quality !== 'low' && f.animate;
    W.snow.visible = on && snowing; W.rain.visible = on && raining; W.flies.visible = on && night > 0.3 && f.quality === 'high' && season !== 'Winter';
    const t = f.now / 1000;
    if (W.snow.visible) { const a = W.snow.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const fy = 12 - ((hash01(i, 2) * 12 + t * (0.9 + hash01(i, 3) * 0.7)) % 12); a.setXYZ(i, tx + (hash01(i, 1) * 2 - 1) * span + Math.sin(t * 0.6 + i) * 0.4, fy, tz + (hash01(i, 4) * 2 - 1) * span); } a.needsUpdate = true; }
    if (W.rain.visible) { const a = W.rain.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count / 2; i++) { const fy = 12 - ((hash01(i, 2) * 12 + t * 14) % 12); const x = tx + (hash01(i, 1) * 2 - 1) * span; const z = tz + (hash01(i, 4) * 2 - 1) * span; a.setXYZ(i * 2, x, fy, z); a.setXYZ(i * 2 + 1, x - 0.12, fy - 0.55, z); } a.needsUpdate = true; }
    if (W.flies.visible) { const a = W.flies.geometry.attributes.position as THREE.BufferAttribute; const fire = s.buildings[0]; const ox = fire ? fire.x : tx; const oz = fire ? fire.y : tz; for (let i = 0; i < a.count; i++) a.setXYZ(i, ox + Math.sin(t * 0.5 + i * 3.1) * 5 + (hash01(i, 5) - 0.5) * 8, 0.5 + Math.sin(t * 0.9 + i) * 0.35 + hash01(i, 6), oz + Math.cos(t * 0.4 + i * 2.3) * 5 + (hash01(i, 7) - 0.5) * 8); a.needsUpdate = true; (W.flies.material as THREE.PointsMaterial).opacity = 0.4 + 0.5 * Math.abs(Math.sin(t * 2.3)); }
  }

  /* ---------------- overlays: markers, ghost, notes, flood, paths ---------------- */

  private placeMarker(mk: { ring: THREE.Mesh; frame: THREE.Group }, h: Hit | null, s: CivState, alpha: number) {
    mk.ring.visible = false; mk.frame.visible = false;
    if (!h) return;
    const rect = (x: number, y: number, w: number, d: number) => {
      mk.frame.visible = true; const t = 0.06; const k = mk.frame.children as THREE.Mesh[];
      k[0].scale.set(w + t, 1, t); k[0].position.set(x + w / 2, 0.05, y); k[1].scale.set(w + t, 1, t); k[1].position.set(x + w / 2, 0.05, y + d);
      k[2].scale.set(t, 1, d + t); k[2].position.set(x, 0.05, y + d / 2); k[3].scale.set(t, 1, d + t); k[3].position.set(x + w, 0.05, y + d / 2);
    };
    if (h.type === 'tile') rect(h.x, h.y, 1, 1);
    else if (h.type === 'node') rect(h.node.x, h.node.y, 1, 1);
    else if (h.type === 'building') rect(h.building.x, h.building.y, h.building.w, h.building.h);
    else { const c = s.citizens.find(q => q.id === h.id); if (c) { mk.ring.visible = true; mk.ring.position.set(c.px + (c.x - c.px) * alpha + 0.5, 0.06, c.py + (c.y - c.py) * alpha + 0.5); } }
  }

  private syncGhost(f: FrameState, s: CivState) {
    const g = f.ghost;
    if (!g) { this.ghostG.visible = false; return; }
    const def = BUILDINGS[g.kind as keyof typeof BUILDINGS]; if (!def) { this.ghostG.visible = false; return; }
    const A = this.artReady() ? this.art : null;
    const key = `${g.kind}|${g.valid}|${g.far}|${this.artStamp()}`;
    if (key !== this.ghostKey) {
      this.ghostKey = key; this.ghostG.clear();
      const { w, h } = def.footprint; const col = g.valid ? (g.far ? '#ffc107' : '#4caf50') : '#e53935';
      const slab = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.4, depthWrite: false })); slab.rotation.x = -Math.PI / 2; slab.position.y = 0.04; this.ghostG.add(slab);
      const fake = { id: 'ghost', kind: g.kind, x: g.x, y: g.y, w, h, state: 'done', progress: 1, paid: {}, workers: 0 } as unknown as BuildingState;
      const gi = g.valid && A ? buildingSprite(A, fake, s) : null;
      if (gi) { // a faint preview of the painted building
        const u = unitsOf(gi, buildingWidthPx(fake)); const sp = towardCamera((w + h) * 8 * 0.82) * TOWARD;
        const m = new THREE.Mesh(UNIT, new THREE.MeshBasicMaterial({ map: this.kit.pack(gi).tex, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
        m.rotation.y = YAW; m.scale.set(u.w, u.h, 1); m.position.set(sp, 0, sp); this.ghostG.add(m);
      } else if (g.valid) {
        const m = makeBuilding(g.kind, w, h, { site: false, progress: 1, ratio: 0 }).group;
        m.traverse(o => { const me = o as THREE.Mesh; if (me.isMesh) { const mat = (me.material as THREE.Material).clone(); mat.transparent = true; (mat as THREE.MeshLambertMaterial).opacity = 0.55; mat.depthWrite = false; me.material = mat; me.castShadow = false; } });
        this.ghostG.add(m);
      }
    }
    this.ghostG.visible = true;
    const fp = def.footprint; this.ghostG.position.set(g.x + fp.w / 2, 0, g.y + fp.h / 2);
  }

  private syncNotes(s: CivState) {
    const key = s.notes.map(n => `${n.id}:${n.x},${n.y}`).join('|');
    if (key === this.notesKey) return; this.notesKey = key; this.notesG.clear();
    for (const n of s.notes) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 5), lam('#E9E5DD')); pole.position.set(n.x + 0.5, 0.55, n.y + 0.5); pole.castShadow = true;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.02), lam('#C4642C')); flag.position.set(n.x + 0.7, 0.95, n.y + 0.5); flag.castShadow = true;
      this.notesG.add(pole, flag);
    }
  }

  private syncFlood(map: WorldMap, s: CivState) {
    const ph = s.hazard && (s.hazard.phase === 'active' || s.hazard.phase === 'warned') ? s.hazard.phase : '';
    const key = `${map.seed}|${ph}|${this.artStamp()}`;
    if (key === this.floodKey) return; this.floodKey = key;
    if (this.floodMesh) { this.scene.remove(this.floodMesh); this.floodMesh.geometry.dispose(); this.floodMesh = null; }
    if (!ph) return;
    const T = map.terrain; const pos: number[] = [];
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      if (T[y * map.w + x] === 'water') continue; let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx; const yy = y + dy; if (xx >= 0 && yy >= 0 && xx < map.w && yy < map.h && T[yy * map.w + xx] === 'water') { near = true; break; } }
      if (near) pos.push(x, 0.03, y, x, 0.03, y + 1, x + 1, 0.03, y + 1, x, 0.03, y, x + 1, 0.03, y + 1, x + 1, 0.03, y);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.floodMesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ph === 'active' ? '#286eaa' : '#ffc107', transparent: true, opacity: ph === 'active' ? 0.42 : 0.2, depthWrite: false }));
    this.scene.add(this.floodMesh);
    const pud = this.artReady() && ph === 'active' ? this.art!.get('puddle') : null;
    if (pud) { // a few painted puddles on the flooded ground, as in the sprite view
      const spots: [number, number][] = [];
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) if (T[y * map.w + x] !== 'water' && isoHash(x, y, 5) % 4 === 0 && [-2, -1, 0, 1, 2].some(dy => [-2, -1, 0, 1, 2].some(dx => isWater(tileAt(map, x + dx, y + dy))))) spots.push([x + 0.5, y + 0.55]);
      if (spots.length) {
        const im = new THREE.InstancedMesh(FLAT, this.kit.track(new THREE.MeshBasicMaterial({ map: this.decalTex(pud), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2 })), spots.length);
        const m4 = new THREE.Matrix4(); spots.forEach(([x, z], i) => { m4.compose(new THREE.Vector3(x, 0.035, z), new THREE.Quaternion(), new THREE.Vector3(0.9, 1, 0.9)); im.setMatrixAt(i, m4); });
        im.frustumCulled = false; this.floodMesh.add(im);
      }
    }
  }

  private syncOverlays(s: CivState, f: FrameState) {
    const fire = s.buildings[0];
    this.reach.visible = f.overlays && !!fire; if (fire) this.reach.position.set(fire.x + 0.5, 0, fire.y + 0.5);
    let n = 0;
    if (f.overlays) for (const c of s.citizens) {
      if (!c.path.length || n >= this.paths.length) continue;
      const l = this.paths[n++]; const a = l.geometry.attributes.position as THREE.BufferAttribute; const pts = [[c.x, c.y], ...c.path].slice(0, 64);
      pts.forEach(([x, y], i) => a.setXYZ(i, x + 0.5, 0.1, y + 0.5)); a.needsUpdate = true; l.geometry.setDrawRange(0, pts.length); l.visible = true;
    }
    for (let i = n; i < this.paths.length; i++) this.paths[i].visible = false;
    const lastFind = [...s.events].reverse().find(e => e.kind === 'discovery');
    if (lastFind && fire && s.tick - lastFind.tick < 80 && f.animate) { const k = (s.tick - lastFind.tick) / 80; this.discRing.visible = true; this.discRing.position.set(fire.x + 0.5, 0.08, fire.y + 0.5); const r = 0.5 + k * 3; this.discRing.scale.set(r, r, r); (this.discRing.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - k); }
    else this.discRing.visible = false;
  }

  /* ---------------- frame ---------------- */

  private lastS: CivState | null = null; private lastMap: WorldMap | null = null; private lastAlpha = 1;
  private shadowOn = true;

  render(map: WorldMap, s: CivState, f: FrameState) {
    if (this.lost) return;
    this.lastS = s; this.lastMap = map; this.lastAlpha = f.alpha;
    const season = activeSeason(s) as SeasonName;
    const key = `${map.seed}|${map.w}x${map.h}|${season}|${this.artStamp()}`;
    const mode = this.artReady() ? 'art' : 'proc';
    if (mode !== this.mode) { this.mode = mode; this.resetActors(); }
    if (key !== this.terrainKey) { this.buildGround(map, season, key); this.nodeSig = ''; }
    this.syncReveal(map, s.revealed);
    if (this.rippleMesh) this.ripple.offset.set((f.now / 14000) % 1, (f.now / 23000) % 1);
    this.syncCamera(f.cam, f.view);
    const night = this.lights(s, f.now, f.animate);
    this.tintArt(night, s, f);
    const wantShadow = f.quality !== 'low';
    if (wantShadow !== this.shadowOn) { this.shadowOn = wantShadow; this.sun.castShadow = wantShadow; this.renderer.shadowMap.needsUpdate = true; }
    this.syncNodes(map, s, season);
    for (const [, d] of this.deer) { const neck = d.userData.neck as THREE.Object3D; neck.rotation.z = f.animate ? Math.sin(f.now / 900 + (d.userData.ph as number)) * 0.35 - 0.15 : 0; }
    this.syncBuildings(s, night, f.now, f.animate);
    this.syncPeople(s, f);
    this.syncNotes(s); this.syncFlood(map, s); this.syncGhost(f, s); this.syncOverlays(s, f);
    this.effects(s, f); this.weatherFx(s, f, night, season); this.particles(map, s, f); this.critters(map, s, f, night);
    this.kit.setTime(f.animate ? f.now / 1000 : 0);
    const mk = (m: typeof this.markSel, h: Hit | null) => this.placeMarker(m, h, s, f.alpha);
    mk(this.markSel, f.selected); mk(this.markHov, f.hover && !this.sameHit(f.hover, f.selected) ? f.hover : null);
    this.renderer.render(this.scene, this.camera);
    const i = this.renderer.info.render; this.stats = { calls: i.calls, triangles: i.triangles };
  }

  private sameHit(a: Hit | null, b: Hit | null) { return !!a && !!b && a.type === b.type && (a.type === 'node' ? a.node.id === (b as typeof a).node.id : a.type === 'building' ? a.building.id === (b as typeof a).building.id : a.type === 'citizen' ? a.id === (b as typeof a).id : a.x === (b as typeof a).x && a.y === (b as typeof a).y); }

  /** Where a point on the map (tile units, height above ground) lands on screen: used for the emote bubbles drawn above the view. */
  screenOf(tx: number, ty: number, h: number, view: { w: number; h: number }): { x: number; y: number } {
    tmpV.set(tx, h, ty).project(this.camera);
    return { x: (tmpV.x + 1) / 2 * view.w, y: (1 - tmpV.y) / 2 * view.h };
  }

  /* ---------------- picking ---------------- */

  pick(cam: { cx: number; cy: number; zoom: number }, view: { w: number; h: number }, sx: number, sy: number): Hit | null {
    const map = this.lastMap; const s = this.lastS; if (!map || !s) return null;
    this.syncCamera(cam, view);
    const rects: PickRect[] = [];
    const add = (hit: Hit, x0: number, z0: number, x1: number, z1: number, hgt: number, depth: number, pad: number) => {
      const box = new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, hgt, z1));
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const px of [x0, x1]) for (const py of [0, hgt]) for (const pz of [z0, z1]) { tmpV.set(px, py, pz).project(this.camera); const X = (tmpV.x + 1) / 2 * view.w; const Y = (1 - tmpV.y) / 2 * view.h; a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, Y); d = Math.max(d, Y); }
      const sh = (c - a) * 0.08; rects.push({ hit, box, depth, pad: 0 });
      const r = rects[rects.length - 1] as PickRect & { r?: number[] }; r.r = [a + sh - pad, b - pad, c - sh + pad, d + pad];
    };
    for (const n of s.nodes) if (s.revealed[n.y * map.w + n.x] === '1') add({ type: 'node', node: n as never }, n.x + 0.2, n.y + 0.2, n.x + 0.8, n.y + 0.8, this.nodeH.get(`${n.x},${n.y}`) ?? (n.kind === 'tree' ? 2.3 : n.kind === 'rock' ? 0.7 : 0.8), n.x + n.y + 1, this.mode === 'art' ? 14 : 4);
    for (const b of s.buildings) add({ type: 'building', building: b as never }, b.x, b.y, b.x + b.w, b.y + b.h, this.buildings.get(b.id)?.model.hgt ?? this.heightOf(b.kind), b.x + b.w + b.y + b.h - 0.5 - (b.kind === 'road' || b.kind === 'farm' || b.kind === 'channel' || b.kind === 'bridge' || b.kind === 'orchard' ? 3 : 0), this.mode === 'art' ? 12 : 0);
    for (const c of s.citizens) { const ix = c.px + (c.x - c.px) * this.lastAlpha + 0.5; const iy = c.py + (c.y - c.py) * this.lastAlpha + 0.5; add({ type: 'citizen', id: c.id }, ix - 0.3, iy - 0.3, ix + 0.3, iy + 0.3, this.people.get(c.id)?.h ?? 1.2, ix + iy + 20, 8); }
    let best: PickRect | null = null;
    for (const r of rects) { const q = (r as PickRect & { r: number[] }).r; if (sx >= q[0] && sx <= q[2] && sy >= q[1] && sy <= q[3] && (!best || r.depth > best.depth)) best = r; }
    if (best) return best.hit;
    // ground: ray from the camera through the pixel to the y = 0 plane
    const ndc = new THREE.Vector2((sx / view.w) * 2 - 1, -(sy / view.h) * 2 + 1); const rc = new THREE.Raycaster(); rc.setFromCamera(ndc, this.camera);
    const o = rc.ray.origin; const d = rc.ray.direction; if (Math.abs(d.y) < 1e-6) return null;
    const t = -o.y / d.y; const gx = o.x + d.x * t; const gz = o.z + d.z * t;
    const tx = Math.floor(gx); const ty = Math.floor(gz);
    if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return null;
    return hitTest({ ...map, nodes: [], buildings: [] } as MapLike, (gx) * TILE, (gz) * TILE, []);
  }
}
