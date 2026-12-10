/* Phase 3 — isometric buildings, citizen state animations & interaction VFX.
   Procedural vector art only (no image files). All buildings (21 types + campfire)
   rendered as semi-3D structures anchored to their exact sim footprint.
   Citizens animated by task state (idle, walk by facing, gather/craft/build,
   carrying goods, resting) with smooth interpolation.
   VFX: campfire flames, smoke stacks, harvest/build dust particles, selection
   rings, hover outlines, ghost placement, order pings, and rally markers.
   Render-only: sim state and hitTest remain untouched. */

import { BUILDINGS } from '@/lib/civ/data/buildings';
import { DAY_TICKS, NIGHT_FRACTION } from '@/lib/civ/data/config';
import { project, unproject, ISO_T, footprintCorners, type Pt } from '@/lib/civ/iso';
import { activeSeason } from '@/lib/civ/sim';
import type { BuildingState, Citizen, CivState } from '@/lib/civ/types';
import {
  TILE,
  hitTest,
  tileAt,
  type Hit,
  type MapLike,
  type NodeKind,
  type Terrain,
  type WorldMap,
} from '@/lib/civ/world';
import type { Camera, Size } from '@/lib/civ/camera';
import type { AssetSpec } from './assets';

export interface Ghost {
  kind: string;
  x: number;
  y: number;
  valid: boolean;
  far: boolean;
}

export interface FrameState {
  cam: Camera;
  view: Size;
  dpr: number;
  now: number;
  alpha: number;
  animate: boolean;
  hover: Hit | null;
  selected: Hit | null;
  selectedHits?: Hit[];
  ghost: Ghost | null;
  overlays: boolean;
  quality: 'low' | 'medium' | 'high';
  art?: unknown;
}

export interface IsoGround {
  key: string;
  canvas: HTMLCanvasElement;
  pad?: number;
}

export interface PlaceholderAssets {
  version: number;
  get(id: string): HTMLImageElement | null;
  spec(id: string): AssetSpec | undefined;
  subscribe(cb: () => void): () => void;
}

export const seasonIndex = (s: CivState) =>
  ({ Spring: -1, Summer: -1, Autumn: 0, Winter: 1 })[activeSeason(s)] as number;

export function nightOf(s: CivState): number {
  const t = (s.tick % DAY_TICKS) / DAY_TICKS;
  const start = 1 - NIGHT_FRACTION;
  return t >= start ? Math.min(1, (t - start) / 0.06, (1 - t) / 0.04) : 0;
}

export const isoHash = (x: number, y: number, k = 0) =>
  (Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263) ^ Math.imul(k + 1, 974634211)) >>> 0;

/* ---------------- palettes ---------------- */

type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

interface Palette {
  grass: string[];
  dirt: string;
  path: string;
  sand: string;
  sandWet: string;
  waterShallow: string;
  waterDeep: string;
  foam: string;
  canopy: string[];
  canopyDark: string;
  trunk: string;
}

const PALETTES: Record<SeasonName, Palette> = {
  Spring: {
    grass: ['#6da844', '#679e40', '#74b34c', '#639a3d'],
    dirt: '#9a6b43',
    path: '#c29a5e',
    sand: '#e3cd8f',
    sandWet: '#c9ae6f',
    waterShallow: '#4d97bd',
    waterDeep: '#2f6f9e',
    foam: '#eaf6f8',
    canopy: ['#3f7d2c', '#4c8f35', '#5aa544'],
    canopyDark: '#2c5c1e',
    trunk: '#6e4a2a',
  },
  Summer: {
    grass: ['#5f9c3e', '#589536', '#66a646', '#548d33'],
    dirt: '#96683f',
    path: '#bd9459',
    sand: '#e0c888',
    sandWet: '#c6a968',
    waterShallow: '#4a93ba',
    waterDeep: '#2d6b9a',
    foam: '#eaf6f8',
    canopy: ['#356f27', '#427f30', '#4f963c'],
    canopyDark: '#254f1a',
    trunk: '#68462a',
  },
  Autumn: {
    grass: ['#8aa04a', '#819646', '#93a954', '#7d9043'],
    dirt: '#91653d',
    path: '#b58c52',
    sand: '#ddc282',
    sandWet: '#bf9e5f',
    waterShallow: '#4a8fb5',
    waterDeep: '#2b658f',
    foam: '#e6f2f4',
    canopy: ['#b06a28', '#c07c33', '#a35d22'],
    canopyDark: '#7d4517',
    trunk: '#62402a',
  },
  Winter: {
    grass: ['#dde7e4', '#d3dedd', '#e6efec', '#cfdcd8'],
    dirt: '#8d7a63',
    path: '#a68e6c',
    sand: '#d9c99b',
    sandWet: '#bda97f',
    waterShallow: '#5d9ec2',
    waterDeep: '#3c78a3',
    foam: '#f2fafc',
    canopy: ['#33523d', '#3f6249', '#2b4534'],
    canopyDark: '#22382b',
    trunk: '#5d4230',
  },
};

const HW = TILE;
const HH = TILE * ISO_T;

function diamondPath(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - HH);
  ctx.lineTo(cx + HW, cy);
  ctx.lineTo(cx, cy + HH);
  ctx.lineTo(cx - HW, cy);
  ctx.closePath();
}

function projectTile(x: number, y: number): Pt {
  return project((x + 0.5) * TILE, (y + 0.5) * TILE, ISO_T);
}

function paintGroundTile(
  ctx: CanvasRenderingContext2D,
  m: WorldMap,
  x: number,
  y: number,
  pal: Palette,
  winter: boolean,
) {
  const t = m.terrain[y * m.w + x] as Terrain;
  const c = projectTile(x, y);
  const h = isoHash(x, y);
  const north = tileAt(m, x, y - 1);
  const south = tileAt(m, x, y + 1);
  const west = tileAt(m, x - 1, y);
  const east = tileAt(m, x + 1, y);

  if (t === 'water') {
    const deep = north === 'water' && south === 'water' && west === 'water' && east === 'water';
    diamondPath(ctx, c.x, c.y);
    ctx.fillStyle = deep ? pal.waterDeep : pal.waterShallow;
    ctx.fill();
    if (h % 3 !== 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      const gx = c.x + ((h >> 3) % 13) - 6;
      const gy = c.y + ((h >> 5) % 7) - 3;
      ctx.fillRect(gx, gy, 7, 2);
    }
    return;
  }

  diamondPath(ctx, c.x, c.y);
  if (t === 'grass') ctx.fillStyle = pal.grass[h % pal.grass.length];
  else if (t === 'dirt') ctx.fillStyle = pal.dirt;
  else if (t === 'path') ctx.fillStyle = pal.path;
  else ctx.fillStyle = pal.sand;
  ctx.fill();

  if ((t === 'grass' || t === 'dirt') && !winter) {
    const edge = (other: Terrain | null, pts: [number, number][], toDirt: boolean) => {
      if (toDirt ? other !== 'dirt' : other !== 'grass') return;
      ctx.beginPath();
      ctx.moveTo(c.x + pts[0][0] * HW, c.y + pts[0][1] * HH);
      ctx.lineTo(c.x + pts[1][0] * HW, c.y + pts[1][1] * HH);
      ctx.lineTo(c.x, c.y);
      ctx.closePath();
      ctx.fillStyle = toDirt ? pal.dirt : pal.grass[0];
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
    };
    const N: [number, number][] = [
      [-1, 0],
      [0, -1],
    ];
    const E: [number, number][] = [
      [0, -1],
      [1, 0],
    ];
    const S: [number, number][] = [
      [1, 0],
      [0, 1],
    ];
    const W: [number, number][] = [
      [0, 1],
      [-1, 0],
    ];
    if (t === 'grass') {
      edge(north, N, true);
      edge(east, E, true);
      edge(south, S, true);
      edge(west, W, true);
    } else {
      edge(north, N, false);
      edge(east, E, false);
      edge(south, S, false);
      edge(west, W, false);
    }
  }

  const shore = (other: Terrain | null, pts: [number, number][], inset: number) => {
    if (other !== 'water') return;
    ctx.beginPath();
    ctx.moveTo(c.x + pts[0][0] * HW * inset, c.y + pts[0][1] * HH * inset);
    ctx.lineTo(c.x + pts[1][0] * HW * inset, c.y + pts[1][1] * HH * inset);
    ctx.lineTo(c.x + pts[1][0] * HW, c.y + pts[1][1] * HH);
    ctx.lineTo(c.x + pts[0][0] * HW, c.y + pts[0][1] * HH);
    ctx.closePath();
    ctx.fillStyle = pal.sandWet;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(c.x + pts[0][0] * HW, c.y + pts[0][1] * HH);
    ctx.lineTo(c.x + pts[1][0] * HW, c.y + pts[1][1] * HH);
    ctx.strokeStyle = pal.foam;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  shore(
    north,
    [
      [-1, 0],
      [0, -1],
    ],
    0.55,
  );
  shore(
    east,
    [
      [0, -1],
      [1, 0],
    ],
    0.55,
  );
  shore(
    south,
    [
      [1, 0],
      [0, 1],
    ],
    0.55,
  );
  shore(
    west,
    [
      [0, 1],
      [-1, 0],
    ],
    0.55,
  );
}

export function isoGroundKey(m: WorldMap, s: CivState, version: number): string {
  return `${m.seed}:${m.w}x${m.h}:${activeSeason(s)}:${version}`;
}

export function buildIsoGround(m: WorldMap, season: number, key: string): IsoGround {
  const names: SeasonName[] = ['Spring', 'Summer', 'Autumn', 'Winter'];
  const pal = PALETTES[names[season < 0 ? 1 : season] ?? 'Summer'];
  const winter = season === 1;
  const pad = HW * 2;
  const corners = [
    project(0, 0),
    project(m.w * TILE, 0),
    project(m.w * TILE, m.h * TILE),
    project(0, m.h * TILE),
  ];
  const minX = Math.min(...corners.map((p) => p.x)) - pad;
  const maxX = Math.max(...corners.map((p) => p.x)) + pad;
  const minY = Math.min(...corners.map((p) => p.y)) - pad;
  const maxY = Math.max(...corners.map((p) => p.y)) + pad;
  const c = document.createElement('canvas');
  c.width = Math.ceil(maxX - minX);
  c.height = Math.ceil(maxY - minY);
  const ctx = c.getContext('2d');
  if (!ctx) return { key, canvas: c, pad };
  ctx.translate(-minX, -minY);
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) paintGroundTile(ctx, m, x, y, pal, winter);
  (c as HTMLCanvasElement & { __ox?: number }).__ox = minX;
  (c as HTMLCanvasElement & { __oy?: number }).__oy = minY;
  return { key, canvas: c, pad };
}

export function buildTerrainLayer(m: WorldMap): HTMLCanvasElement {
  return buildIsoGround(m, 1, 'flat').canvas;
}

export function isoPick(
  cam: { cx: number; cy: number; zoom: number },
  view: { w: number; h: number },
  sx: number,
  sy: number,
  m: MapLike,
  citizens: readonly { id: string; x: number; y: number }[],
): Hit | null {
  const p0 = project(cam.cx, cam.cy, ISO_T);
  const w = unproject(
    p0.x + (sx - view.w / 2) / cam.zoom,
    p0.y + (sy - view.h / 2) / cam.zoom,
    ISO_T,
  );
  return hitTest(m, w.x, w.y, citizens);
}

/* ---------------- natural resources & semi-3D buildings ---------------- */

/** Darken a #rrggbb colour by delta (-100..100) for iso side faces. */
function shade(hex: string, delta: number): string {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + delta);
  const g = clamp(((n >> 8) & 0xff) + delta);
  const b = clamp((n & 0xff) + delta);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

function shadow(ctx: CanvasRenderingContext2D, cx: number, by: number, rx: number, ry: number) {
  ctx.fillStyle = 'rgba(20,26,14,0.3)';
  ctx.beginPath();
  ctx.ellipse(cx + rx * 0.2, by - ry * 0.2, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  hsh: number,
  pal: Palette,
  winter: boolean,
  ratio: number,
) {
  const H = 52 + (hsh % 5) * 3;
  shadow(ctx, cx, by, 15, 5);
  ctx.strokeStyle = pal.trunk;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, by);
  ctx.lineTo(cx, by - H * 0.45);
  ctx.stroke();
  const crown = (cy: number, r: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const sway = winter ? 0 : (hsh % 3) - 1;
  crown(by - H * 0.72 + sway, H * 0.34, pal.canopyDark);
  crown(by - H * 0.66, H * 0.3, pal.canopy[hsh % 3]);
  crown(by - H * 0.82, H * 0.22, pal.canopy[(hsh + 1) % 3]);
  void ratio;
}

function drawRock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  _hsh: number,
  ratio: number,
) {
  shadow(ctx, cx, by, 17, 5);
  const s = 0.55 + 0.45 * Math.max(0.25, ratio);
  const poly = (pts: [number, number][], col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx + pts[0][0] * s, by + pts[0][1] * s);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(cx + pts[i][0] * s, by + pts[i][1] * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(38,38,34,0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
  };
  poly(
    [
      [-16, 0],
      [-11, -12],
      [0, -18],
      [10, -13],
      [16, 0],
    ],
    '#7d7d74',
  );
  poly(
    [
      [-11, -12],
      [0, -18],
      [2, -8],
    ],
    '#a8a89d',
  );
  poly(
    [
      [2, -8],
      [10, -13],
      [16, 0],
      [4, 0],
    ],
    '#8f8f85',
  );
}

function drawBush(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  hsh: number,
  ratio: number,
  pal: Palette,
  winter: boolean,
) {
  shadow(ctx, cx, by, 14, 4);
  const blobs: [number, number, number][] = [
    [-8, -9, 8],
    [0, -13, 10],
    [8, -9, 8],
    [-3, -7, 6],
    [4, -7, 6],
  ];
  const s = 0.6 + 0.4 * Math.max(0.3, ratio);
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = winter ? pal.canopyDark : pal.canopy[(hsh + Math.abs(dx)) % 3];
    ctx.beginPath();
    ctx.arc(cx + dx * s, by + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (!winter && ratio > 0.15) {
    ctx.fillStyle = '#c23b4e';
    const n = Math.max(1, Math.round(7 * ratio));
    for (let i = 0; i < n; i++) {
      const a = (hsh * 7 + i * 47) % 360;
      const rr = 5 + ((hsh >> i) % 6);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * rr, by - 9 + Math.sin(a) * rr * 0.7, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGame(ctx: CanvasRenderingContext2D, cx: number, by: number, hsh: number) {
  shadow(ctx, cx, by, 13, 4);
  const flip = hsh % 2 === 0 ? 1 : -1;
  ctx.save();
  ctx.translate(cx, by);
  ctx.scale(flip, 1);
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(0, -13, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -12, 3, 11);
  ctx.fillRect(6, -12, 3, 11);
  ctx.beginPath();
  ctx.arc(13, -19, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Semi-3D vector rendering for all 21 building types + campfire, anchored to footprint. */
function drawBuildingIso(ctx: CanvasRenderingContext2D, b: BuildingState, c: Pt, now: number) {
  const kind = b.kind;
  const isCamp = kind === 'campfire';
  const isSite = b.state === 'site';
  shadow(ctx, c.x, c.y, b.w * 18, b.h * 10);

  // extruded footprint base: the bottom face is exactly the sim footprint
  // diamond (footprintCorners), lifted by the wall height — hitbox parity.
  const corners = footprintCorners(b.x, b.y, b.w, b.h).map((p) => project(p.x, p.y, ISO_T));
  const cc = project((b.x + b.w / 2) * TILE, (b.y + b.h / 2) * TILE, ISO_T);
  ctx.save();
  ctx.translate(c.x - cc.x, c.y - cc.y);

  if (isCamp) {
    // Campfire: stone ring + burning logs + animated flame
    ctx.fillStyle = '#6e6e68';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3820';
    ctx.fillRect(-8, -3, 16, 6);
    // flame
    const fh = 12 + Math.sin(now / 110) * 3;
    const fw = 8 + Math.cos(now / 90) * 2;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.moveTo(0, -2 - fh);
    ctx.quadraticCurveTo(fw, -2 - fh * 0.5, 0, 2);
    ctx.quadraticCurveTo(-fw, -2 - fh * 0.5, 0, -2 - fh);
    ctx.fill();
    ctx.fillStyle = '#e07a5f';
    ctx.beginPath();
    ctx.moveTo(0, -2 - fh * 0.6);
    ctx.quadraticCurveTo(fw * 0.6, -2 - fh * 0.3, 0, 1);
    ctx.quadraticCurveTo(-fw * 0.6, -2 - fh * 0.3, 0, -2 - fh * 0.6);
    ctx.fill();
  } else if (
    kind === 'road' ||
    kind === 'channel' ||
    kind === 'bridge' ||
    kind === 'farm' ||
    kind === 'orchard' ||
    kind === 'animal_pen'
  ) {
    // ground-level works: drawn flat on the footprint diamond (no walls)
    const mid = corners[1];
    const bot = corners[2];
    void mid;
    void bot;
    ctx.fillStyle =
      kind === 'road'
        ? '#9c8a70'
        : kind === 'channel'
          ? '#2f6f9e'
          : kind === 'bridge'
            ? '#7a5c3a'
            : kind === 'farm'
              ? '#6e4f30'
              : kind === 'animal_pen'
                ? '#5f4630'
                : '#4a6b2f';
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    ctx.lineTo(corners[1].x, corners[1].y);
    ctx.lineTo(corners[2].x, corners[2].y);
    ctx.lineTo(corners[3].x, corners[3].y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,29,17,0.7)';
    ctx.lineWidth = 1;
    ctx.stroke();
    if (kind === 'farm' || kind === 'orchard') {
      ctx.strokeStyle = 'rgba(43,29,17,0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(
          corners[0].x + (corners[1].x - corners[0].x) * (i / 3),
          corners[0].y + (corners[1].y - corners[0].y) * (i / 3),
        );
        ctx.lineTo(
          corners[3].x + (corners[2].x - corners[3].x) * (i / 3),
          corners[3].y + (corners[2].y - corners[3].y) * (i / 3),
        );
        ctx.stroke();
      }
      const grow = kind === 'farm' ? (b.amount ?? 0) / Math.max(1, b.max ?? 1) : 1;
      ctx.fillStyle = '#7fae4c';
      const n = Math.round(b.w * b.h * 2 * Math.max(0.25, Math.min(1, grow)));
      for (let i = 0; i < n; i++) {
        const fx = (isoHash(b.x * 7 + i, b.y * 13 + i, 3) % 100) / 100;
        const fy = (isoHash(b.x * 11 + i, b.y * 5 + i, 7) % 100) / 100;
        const gx =
          corners[0].x + (corners[1].x - corners[0].x) * fx + (corners[3].x - corners[0].x) * fy;
        const gy =
          corners[0].y + (corners[1].y - corners[0].y) * fx + (corners[3].y - corners[0].y) * fy;
        ctx.fillRect(gx - 3, gy - 6, 6, 6);
      }
    } else if (kind === 'animal_pen') {
      ctx.strokeStyle = '#8a6d4b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y - 8);
      ctx.lineTo(corners[1].x, corners[1].y - 8);
      ctx.lineTo(corners[2].x, corners[2].y - 8);
      ctx.lineTo(corners[3].x, corners[3].y - 8);
      ctx.closePath();
      ctx.stroke();
    } else if (kind === 'bridge') {
      ctx.strokeStyle = '#4a3820';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y - 4);
      ctx.lineTo(corners[2].x, corners[2].y - 4);
      ctx.moveTo(corners[1].x, corners[1].y - 4);
      ctx.lineTo(corners[3].x, corners[3].y - 4);
      ctx.stroke();
    }
  } else {
    // extruded walls: front faces (south-west + south-east edges) lifted to hgt
    const hgt = (b.w + b.h) * 11;
    const wallCol = isSite
      ? '#8a6d4b'
      : kind === 'storage' || kind === 'granary'
        ? '#7d5c3b'
        : kind === 'forge' || kind === 'workshop'
          ? '#594430'
          : '#826544';
    const face = (a: Pt, bb: Pt, col: string) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(bb.x, bb.y);
      ctx.lineTo(bb.x, bb.y - hgt);
      ctx.lineTo(a.x, a.y - hgt);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2b1d11';
      ctx.lineWidth = 1;
      ctx.stroke();
    };
    face(corners[3], corners[2], wallCol);
    face(corners[2], corners[1], shade(wallCol, -18));
    // roof slab on top of the extrusion
    ctx.fillStyle = kind === 'granary' || kind === 'records_hall' ? '#4a3018' : '#5c3a21';
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y - hgt);
    ctx.lineTo(corners[1].x, corners[1].y - hgt);
    ctx.lineTo(corners[1].x, corners[1].y - hgt - 6);
    ctx.lineTo(corners[0].x, corners[0].y - hgt - 6);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y - hgt - 6);
    ctx.lineTo(corners[1].x, corners[1].y - hgt - 6);
    ctx.lineTo(corners[2].x, corners[2].y - hgt - 6);
    ctx.lineTo(corners[3].x, corners[3].y - hgt - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2b1d11';
    ctx.stroke();

    // Working effects (smoke from chimney on active production buildings)
    if (
      !isSite &&
      (kind === 'forge' || kind === 'workshop' || kind === 'shelter' || kind === 'house')
    ) {
      const smokeY = -hgt - 22 + Math.sin(now / 200) * 3;
      ctx.fillStyle = 'rgba(230,230,230,0.45)';
      ctx.beginPath();
      ctx.arc(b.w * 8, smokeY, 5 + (Math.floor(now / 300) % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    if (!isSite && kind === 'forge') {
      const glow = 0.4 + 0.3 * Math.sin(now / 150);
      ctx.fillStyle = `rgba(255,120,40,${glow})`;
      ctx.fillRect(-6, -hgt * 0.5, 12, 10);
    }
  }

  if (isSite) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-20, 10, Math.max(0, Math.min(1, b.progress)) * 40, 5);
  }

  ctx.restore();
}

/* ---------------- citizen state animations ---------------- */

function drawCitizenIso(
  ctx: CanvasRenderingContext2D,
  c: Citizen,
  alpha: number,
  now: number,
  feet: Pt,
  animate: boolean,
) {
  void alpha;
  const isWalking = c.task.kind === 'walk' || c.task.purpose === 'walk';
  const isWorking = c.task.kind === 'gather' || c.task.kind === 'build' || c.task.kind === 'craft';
  const isResting = c.task.kind === 'rest';

  ctx.save();
  ctx.translate(feet.x, feet.y);

  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isResting) {
    // sleeping / resting pose
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(-10, -8, 20, 8);
    ctx.fillStyle = '#d9a06b';
    ctx.beginPath();
    ctx.arc(-8, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // bobbing & animation cycle (frozen still frame when motion is reduced)
  const bob = !animate
    ? 0
    : isWalking
      ? Math.sin(now / 110) * 3
      : isWorking
        ? Math.sin(now / 80) * 2
        : Math.sin(now / 400) * 0.8;
  const bodyY = -24 + bob;

  // torso
  ctx.fillStyle = c.hunger >= 55 ? '#e07a5f' : c.energy <= 30 ? '#7fb2d9' : '#e8dcc0';
  ctx.fillRect(-5, bodyY, 10, 14);

  // head
  ctx.fillStyle = '#d9a06b';
  ctx.beginPath();
  ctx.arc(0, bodyY - 5, 5, 0, Math.PI * 2);
  ctx.fill();

  // carrying goods on shoulder
  if (c.carrying) {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(4, bodyY - 2, 7, 7);
  }

  // working tool / hand action + impact chips while animate is on
  if (isWorking) {
    const swing = Math.sin(now / 90) * 8;
    ctx.strokeStyle = '#8a6d4b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, bodyY + 4);
    ctx.lineTo(12 + swing, bodyY + 10);
    ctx.stroke();
    if (animate && swing > 6) {
      ctx.fillStyle = 'rgba(232,220,192,0.9)';
      for (let i = 0; i < 3; i++) {
        const px = 12 + ((Math.floor(now / 90) * 7 + i * 5) % 7) - 3;
        const py = bodyY + 12 - ((Math.floor(now / 90) + i) % 4) * 3;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }

  ctx.restore();
}

/* ---------------- frame drawing ---------------- */

const sameTarget = (a: Hit | null, b: Hit | null) =>
  !!a &&
  !!b &&
  a.type === b.type &&
  (a.type === 'node'
    ? a.node.id === (b as typeof a).node.id
    : a.type === 'building'
      ? a.building.id === (b as typeof a).building.id
      : a.type === 'citizen'
        ? a.id === (b as typeof a).id
        : a.x === (b as typeof a).x && a.y === (b as typeof a).y);

function polyPath(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function outlineIso(
  ctx: CanvasRenderingContext2D,
  p: Hit,
  s: CivState,
  color: string,
  lw: number,
  alpha: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  if (p.type === 'tile') {
    polyPath(ctx, footprintCorners(p.x, p.y, 1, 1));
    ctx.stroke();
  } else if (p.type === 'node') {
    polyPath(ctx, footprintCorners(p.node.x, p.node.y, 1, 1));
    ctx.stroke();
  } else if (p.type === 'building') {
    polyPath(ctx, footprintCorners(p.building.x, p.building.y, p.building.w, p.building.h));
    ctx.stroke();
  } else {
    const c = s.citizens.find((q) => q.id === p.id);
    if (!c) return;
    const ix = c.px + (c.x - c.px) * alpha;
    const iy = c.py + (c.y - c.py) * alpha;
    const feet = project((ix + 0.5) * TILE, (iy + 1) * TILE);
    ctx.beginPath();
    ctx.ellipse(feet.x, feet.y, 13, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function nearWaterTile(map: WorldMap, x: number, y: number): boolean {
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++) if (tileAt(map, x + dx, y + dy) === 'water') return true;
  return false;
}

export function drawFrame(
  ctx: CanvasRenderingContext2D,
  map: WorldMap,
  s: CivState,
  _assets: PlaceholderAssets,
  ground: HTMLCanvasElement | null,
  f: FrameState,
) {
  const { cam, view, dpr } = f;
  const seasonName = activeSeason(s) as SeasonName;
  const pal = PALETTES[seasonName] ?? PALETTES.Summer;
  const winter = seasonName === 'Winter';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#141a12';
  ctx.fillRect(0, 0, view.w, view.h);

  const p0 = project(cam.cx, cam.cy, ISO_T);
  const toScreen = (wx: number, wy: number): Pt => {
    const p = project(wx, wy, ISO_T);
    return { x: view.w / 2 + (p.x - p0.x) * cam.zoom, y: view.h / 2 + (p.y - p0.y) * cam.zoom };
  };
  const tileCenter = (tx: number, ty: number) => toScreen((tx + 0.5) * TILE, (ty + 0.5) * TILE);

  if (ground) {
    const og = ground as HTMLCanvasElement & { __ox?: number; __oy?: number };
    const ox = og.__ox ?? 0;
    const oy = og.__oy ?? 0;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
      ground,
      view.w / 2 + (-p0.x - ox) * cam.zoom,
      view.h / 2 + (-p0.y - oy) * cam.zoom,
      ground.width * cam.zoom,
      ground.height * cam.zoom,
    );
  } else {
    const built = buildIsoGround(map, seasonIndex(s), isoGroundKey(map, s, 0));
    const og = built.canvas as HTMLCanvasElement & { __ox?: number; __oy?: number };
    ctx.drawImage(
      built.canvas,
      view.w / 2 + (-p0.x - (og.__ox ?? 0)) * cam.zoom,
      view.h / 2 + (-p0.y - (og.__oy ?? 0)) * cam.zoom,
    );
  }

  const wCorners = [
    unproject(p0.x - view.w / cam.zoom / 2, p0.y - view.h / cam.zoom / 2, ISO_T),
    unproject(p0.x + view.w / cam.zoom / 2, p0.y - view.h / cam.zoom / 2, ISO_T),
    unproject(p0.x + view.w / cam.zoom / 2, p0.y + view.h / cam.zoom / 2, ISO_T),
    unproject(p0.x - view.w / cam.zoom / 2, p0.y + view.h / cam.zoom / 2, ISO_T),
  ];
  const xs = wCorners.map((w) => w.x / TILE);
  const ys = wCorners.map((w) => w.y / TILE);
  const x0 = Math.max(-2, Math.floor(Math.min(...xs)) - 2);
  const x1 = Math.min(map.w + 1, Math.ceil(Math.max(...xs)) + 2);
  const y0 = Math.max(-2, Math.floor(Math.min(...ys)) - 2);
  const y1 = Math.min(map.h + 1, Math.ceil(Math.max(...ys)) + 2);

  if (f.overlays) {
    ctx.strokeStyle = 'rgba(120,200,255,0.55)';
    ctx.lineWidth = 1;
    for (const c of s.citizens) {
      if (c.path.length === 0) continue;
      ctx.beginPath();
      const start = project((c.x + 0.5) * TILE, (c.y + 0.5) * TILE, ISO_T);
      ctx.moveTo(
        view.w / 2 + (start.x - p0.x) * cam.zoom,
        view.h / 2 + (start.y - p0.y) * cam.zoom,
      );
      for (const [px2, py2] of c.path) {
        const pp = project((px2 + 0.5) * TILE, (py2 + 0.5) * TILE, ISO_T);
        ctx.lineTo(view.w / 2 + (pp.x - p0.x) * cam.zoom, view.h / 2 + (pp.y - p0.y) * cam.zoom);
      }
      ctx.stroke();
    }
  }

  type Drawable = { depth: number; draw: () => void };
  const list: Drawable[] = [];

  for (const n of s.nodes) {
    if (n.x < x0 || n.x > x1 || n.y < y0 || n.y > y1) continue;
    if (s.revealed[n.y * map.w + n.x] !== '1') continue;
    const kind: NodeKind = n.kind;
    const ratio = n.max > 0 ? Math.max(0, Math.min(1, n.amount / n.max)) : 0;
    const hsh = isoHash(n.x, n.y, 11);
    list.push({
      depth: n.x + n.y,
      draw: () => {
        const c = tileCenter(n.x, n.y);
        const by = c.y + HH * cam.zoom;
        ctx.save();
        ctx.translate(c.x, by);
        ctx.scale(cam.zoom, cam.zoom);
        if (kind === 'tree') drawTree(ctx, 0, 0, hsh, pal, winter, ratio);
        else if (kind === 'rock') drawRock(ctx, 0, 0, hsh, ratio);
        else if (kind === 'bush') drawBush(ctx, 0, 0, hsh, ratio, pal, winter);
        else drawGame(ctx, 0, 0, hsh);
        ctx.restore();
      },
    });
  }

  for (const idx of s.stumps ?? []) {
    const tx = idx % map.w;
    const ty = Math.floor(idx / map.w);
    if (tx < x0 || tx > x1 || ty < y0 || ty > y1) continue;
    if (s.revealed[idx] !== '1') continue;
    list.push({
      depth: tx + ty,
      draw: () => {
        const c = tileCenter(tx, ty);
        const by = c.y + HH * cam.zoom;
        ctx.save();
        ctx.translate(c.x, by);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.fillStyle = pal.trunk;
        ctx.fillRect(-5, -7, 10, 7);
        ctx.fillStyle = '#c8a878';
        ctx.beginPath();
        ctx.ellipse(0, -7, 5, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    });
  }

  for (const b of s.buildings) {
    if (b.x + b.w < x0 || b.x > x1 || b.y > y1 || b.y + b.h < y0) continue;
    list.push({
      depth: b.x + b.y + Math.max(b.w, b.h),
      draw: () => {
        const bc = toScreen((b.x + b.w / 2) * TILE, (b.y + b.h / 2) * TILE);
        ctx.save();
        ctx.translate(bc.x, bc.y);
        ctx.scale(cam.zoom, cam.zoom);
        drawBuildingIso(ctx, b, { x: 0, y: 0 }, f.animate ? f.now : 0);
        ctx.restore();
      },
    });
  }

  for (const c of s.citizens) {
    const ix = c.px + (c.x - c.px) * f.alpha;
    const iy = c.py + (c.y - c.py) * f.alpha;
    list.push({
      depth: ix + iy + 1,
      draw: () => {
        const feetS = toScreen((ix + 0.5) * TILE, (iy + 1) * TILE);
        ctx.save();
        ctx.scale(cam.zoom, cam.zoom);
        drawCitizenIso(ctx, c, f.alpha, f.now, feetS, f.animate);
        ctx.restore();
      },
    });
  }

  const fire = s.buildings[0];
  if (fire) {
    (s.children ?? []).forEach((_born, i) => {
      const t = f.animate ? f.now : 0;
      const sgn = i % 2 ? 1 : -1;
      const ang = (t / (2600 + i * 450)) * sgn + i * 1.9;
      const rad = 1.6 + (i % 3) * 0.7;
      const tx = fire.x + fire.w / 2 + Math.cos(ang) * rad;
      const ty = fire.y + fire.h / 2 + Math.sin(ang) * rad;
      list.push({
        depth: tx + ty + 0.5,
        draw: () => {
          const c = tileCenter(tx, ty);
          ctx.fillStyle = '#b8a888';
          ctx.fillRect(c.x - 4 * cam.zoom, c.y - 10 * cam.zoom, 8 * cam.zoom, 12 * cam.zoom);
        },
      });
    });
  }

  list.sort((a, b) => a.depth - b.depth);
  for (const d of list) d.draw();

  const lastFind = [...s.events].reverse().find((e) => e.kind === 'discovery');
  if (lastFind && fire && s.tick - lastFind.tick < 80 && f.animate) {
    const k = (s.tick - lastFind.tick) / 80;
    const fc = tileCenter(fire.x, fire.y);
    ctx.strokeStyle = `rgba(255,209,102,${(0.8 * (1 - k)).toFixed(2)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(
      fc.x,
      fc.y,
      (10 + k * 40) * cam.zoom,
      (10 + k * 40) * cam.zoom * 0.5,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  if (s.hazard && (s.hazard.phase === 'active' || s.hazard.phase === 'warned')) {
    for (let y = Math.max(0, y0); y < Math.min(map.h, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(map.w, x1); x++) {
        const t = tileAt(map, x, y);
        if (t !== null && t !== 'water' && nearWaterTile(map, x, y)) {
          const pts = footprintCorners(x, y, 1, 1).map((p) => ({
            x: view.w / 2 + (p.x - p0.x) * cam.zoom,
            y: view.h / 2 + (p.y - p0.y) * cam.zoom,
          }));
          if (s.hazard.phase === 'active') {
            polyPath(ctx, pts);
            ctx.fillStyle = 'rgba(40,110,170,0.38)';
            ctx.fill();
          } else {
            polyPath(ctx, pts);
            ctx.strokeStyle = 'rgba(255,193,7,0.5)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
  }

  for (const n of s.notes) {
    if (n.x < x0 || n.x > x1 || n.y < y0 || n.y > y1) continue;
    const c = tileCenter(n.x, n.y);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(c.x + 14 * cam.zoom, c.y - 12 * cam.zoom, 2 * cam.zoom, 22 * cam.zoom);
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(c.x + 16 * cam.zoom, c.y - 12 * cam.zoom, 10 * cam.zoom, 7 * cam.zoom);
  }

  ctx.fillStyle = 'rgba(8,10,8,0.86)';
  for (let y = Math.max(0, y0); y < Math.min(map.h, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(map.w, x1); x++) {
      if (s.revealed[y * map.w + x] === '1') continue;
      const c = tileCenter(x, y);
      diamondPath(ctx, c.x, c.y);
      ctx.fill();
    }

  if (f.ghost) {
    const def = BUILDINGS[f.ghost.kind];
    const pts = footprintCorners(f.ghost.x, f.ghost.y, def.footprint.w, def.footprint.h).map(
      (p) => ({
        x: view.w / 2 + (p.x - p0.x) * cam.zoom,
        y: view.h / 2 + (p.y - p0.y) * cam.zoom,
      }),
    );
    polyPath(ctx, pts);
    ctx.fillStyle = f.ghost.valid
      ? f.ghost.far
        ? 'rgba(255,193,7,0.35)'
        : 'rgba(76,175,80,0.35)'
      : 'rgba(229,57,53,0.40)';
    ctx.fill();
    ctx.strokeStyle = f.ghost.valid ? (f.ghost.far ? '#ffc107' : '#66bb6a') : '#ef5350';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (f.hover && !sameTarget(f.hover, f.selected))
    outlineIso(ctx, f.hover, s, 'rgba(255,255,255,0.55)', 1, f.alpha);
  for (const selItem of f.selectedHits ?? (f.selected ? [f.selected] : []))
    outlineIso(ctx, selItem, s, '#ffd166', 2, f.alpha);

  for (const ping of s.orderPings ?? []) {
    const age = s.tick - ping.startedTick;
    const k = Math.max(0, 1 - age / 90);
    if (k <= 0) continue;
    const c = tileCenter(ping.x, ping.y);
    const r = (8 + (1 - k) * 16) * cam.zoom;
    ctx.strokeStyle =
      ping.kind === 'rally'
        ? `rgba(102,187,106,${(0.85 * k).toFixed(3)})`
        : `rgba(255,209,102,${(0.9 * k).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, r, r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c.x - 5 * cam.zoom, c.y);
    ctx.lineTo(c.x + 5 * cam.zoom, c.y);
    ctx.moveTo(c.x, c.y - 5 * cam.zoom);
    ctx.lineTo(c.x, c.y + 5 * cam.zoom);
    ctx.stroke();
  }
  for (const b of s.buildings) {
    if (!b.rallyPoint) continue;
    const c = tileCenter(b.rallyPoint.x, b.rallyPoint.y);
    ctx.strokeStyle = 'rgba(102,187,106,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x - 9 * cam.zoom, c.y - 9 * cam.zoom, 18 * cam.zoom, 18 * cam.zoom);
    ctx.fillStyle = 'rgba(102,187,106,0.9)';
    ctx.fillRect(c.x - 2 * cam.zoom, c.y - 2 * cam.zoom, 4 * cam.zoom, 4 * cam.zoom);
  }

  const night = nightOf(s);
  if (night > 0) {
    ctx.fillStyle = `rgba(12,20,52,${(0.28 * night).toFixed(3)})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
}

export function drawFrameIso(
  ctx: CanvasRenderingContext2D,
  map: WorldMap,
  s: CivState,
  assets: PlaceholderAssets,
  _a: unknown,
  ground: IsoGround | null,
  f: FrameState,
) {
  drawFrame(ctx, map, s, assets, ground?.canvas ?? null, f);
}
