import { BUILDINGS } from '@/lib/civ/data/buildings';
import { DAY_TICKS, NIGHT_FRACTION } from '@/lib/civ/data/config';
import type { BuildingState, Citizen, CivState, NodeState } from '@/lib/civ/types';
import {
  TILE,
  hitTest,
  tileAt,
  isWater,
  type Hit,
  type MapLike,
  type Terrain,
  type WorldMap,
} from '@/lib/civ/world';
import { project, unproject, depthOf, footprintCorners, type Pt } from '@/lib/civ/iso';
import { activeSeason, hasCapability, capacity } from '@/lib/civ/sim';
import type { AssetStore } from './assets';
import type { IsoAssets } from './isoAssets';
import { seasonIndex } from './decor';
import { CHILD_GROWTH_TICKS } from '@/lib/civ/extras';
import { critterList, lanternSpots } from './critters';
import { drawFx, fxFrame, nightOf } from './fx';
import { childGrowth, roleOf } from '@/lib/civ/roles';

import type { FrameState } from './render';

/* Isometric "warm painterly diorama" renderer. It reads the same simulation state as the legacy renderer and decides nothing.
   The camera is still in legacy world px; every thing is projected with lib/civ/iso.ts. Ground is a cached offscreen layer;
   sprites come from public/assets/civ-iso and each has a procedural stand-in, so a missing file never breaks the scene.
   Hit regions are recorded while drawing, so picking matches exactly what the player sees. */

const BG = '#0C0D0E';
const PAD = 48;
const SLAB = 34;

/* ---------- ground ---------- */

const GROUND: Record<Terrain, string> = {
  grass: '#687448',
  dirt: '#8B6A49',
  water: '#526D73',
  path: '#A7835B',
  sand: '#C9B27F',
}; // v3 world palette
const AUTUMN = '#a8873c';
const WINTER = '#cfd8d6';

export const isoHash = (x: number, y: number, k = 0) =>
  (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(k, 83492791)) >>> 0;

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

const center = (x: number, y: number): Pt => project((x + 0.5) * TILE, (y + 0.5) * TILE);

function diamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, grow = 0.5) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - 16 - grow);
  ctx.lineTo(cx + 32 + grow, cy);
  ctx.lineTo(cx, cy + 16 + grow);
  ctx.lineTo(cx - 32 - grow, cy);
  ctx.closePath();
}

export interface IsoGround {
  canvas: HTMLCanvasElement;
  ox: number;
  oy: number;
  key: string;
}

/** Draw a ground-tile sprite so the centre of its top diamond lands on (cx, cy); `k` scales it (65 px diamond / sprite diamond width). */
function tileSprite(
  ctx: CanvasRenderingContext2D,
  a: IsoAssets | null,
  key: string,
  cx: number,
  cy: number,
): boolean {
  const img = a?.get(key);
  const sz = a?.sizes[key];
  if (!a || !img || !sz || sz.ax === undefined || sz.ay === undefined) return false;
  const k = 66.6 / sz.w;
  ctx.drawImage(img, cx - sz.ax * k, cy - sz.ay * k, sz.w * k, sz.h * k);
  return true;
}

/** Small ground sprite (flowers, reeds, snow...) with its bottom-centre at (cx, by), `size` px wide. */
function groundSprite(
  ctx: CanvasRenderingContext2D,
  a: IsoAssets,
  key: string,
  cx: number,
  by: number,
  size: number,
) {
  const img = a.get(key);
  if (!img) return;
  const k = size / img.width;
  ctx.drawImage(img, cx - size / 2, by - img.height * k, size, img.height * k);
}

/** The whole map as a floating diorama slab: painted tiles on top, earth cut-away on the two front faces.
    With the v4 tile sprites loaded the tiles are real 3D-looking blocks; without them the painterly fallback below is used. */
export function buildIsoGround(
  m: WorldMap,
  season: number,
  key: string,
  a: IsoAssets | null = null,
): IsoGround {
  const W = m.w * TILE;
  const H = m.h * TILE;
  const ox = H + PAD;
  const oy = PAD;
  const c = document.createElement('canvas');
  c.width = W + H + PAD * 2;
  c.height = Math.ceil((W + H) / 2) + SLAB + PAD * 2;
  const ctx = c.getContext('2d');
  if (!ctx) return { canvas: c, ox, oy, key };
  ctx.imageSmoothingQuality = 'high';
  const base = (t: Terrain) =>
    t === 'grass' ? (season === 0 ? AUTUMN : season === 1 ? WINTER : GROUND.grass) : GROUND[t];
  const cliff = !!(a?.get('tile_cliff_edge_L') && a?.get('tile_cliff_edge_R'));
  const cliffOn = (t: Terrain) => cliff && t === 'grass';
  // front faces first (so the top diamonds overlap the seam); grass edges use the cliff sprites instead
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const onRight = x === m.w - 1;
      const onLeft = y === m.h - 1;
      if (!onRight && !onLeft) continue;
      const t = m.terrain[y * m.w + x];
      if (cliffOn(t)) continue;
      const p = center(x, y);
      const cx = p.x + ox;
      const cy = p.y + oy;
      const earth = t === 'water' ? '#244a60' : '#5b4128';
      const g = ctx.createLinearGradient(0, cy, 0, cy + SLAB + 16);
      if (onLeft) {
        // bottom-left edge: from left corner to bottom corner
        g.addColorStop(0, shade(earth, 0.78));
        g.addColorStop(1, shade(earth, 0.42));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx - 32, cy);
        ctx.lineTo(cx, cy + 16);
        ctx.lineTo(cx, cy + 16 + SLAB);
        ctx.lineTo(cx - 32, cy + SLAB);
        ctx.closePath();
        ctx.fill();
      }
      if (onRight) {
        // bottom-right edge: from bottom corner to right corner
        g.addColorStop(0, shade(earth, 0.95));
        g.addColorStop(1, shade(earth, 0.52));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, cy + 16);
        ctx.lineTo(cx + 32, cy);
        ctx.lineTo(cx + 32, cy + SLAB);
        ctx.lineTo(cx, cy + 16 + SLAB);
        ctx.closePath();
        ctx.fill();
      }
      // strata bands for a hand-painted cut-away
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1;
      for (const d of [10, 20]) {
        if (onLeft) {
          ctx.beginPath();
          ctx.moveTo(cx - 32, cy + d);
          ctx.lineTo(cx, cy + 16 + d);
          ctx.stroke();
        }
        if (onRight) {
          ctx.beginPath();
          ctx.moveTo(cx, cy + 16 + d);
          ctx.lineTo(cx + 32, cy + d);
          ctx.stroke();
        }
      }
    }
  const SEASON_TINT =
    season === 0 ? 'rgba(168,128,40,0.36)' : season === 1 ? 'rgba(232,240,240,0.6)' : '';
  for (let y = 0; y < m.h; y++)
    for (let x = 0; x < m.w; x++) {
      const t = m.terrain[y * m.w + x];
      const p = center(x, y);
      const cx = p.x + ox;
      const cy = p.y + oy;
      const h = isoHash(x, y);
      const onEdge = x === m.w - 1 || y === m.h - 1;
      let spriteKey: string | null = null;
      if (t === 'grass')
        spriteKey =
          onEdge && cliffOn(t)
            ? y === m.h - 1
              ? 'tile_cliff_edge_L'
              : 'tile_cliff_edge_R'
            : `tile_grass_${h % 5}`;
      else if (t === 'dirt') spriteKey = 'tile_dirt';
      else if (t === 'path') spriteKey = 'tile_cobble';
      else if (t === 'sand') spriteKey = h % 3 === 0 ? 'tile_sand_1' : 'tile_sand';
      else if (t === 'water') {
        const upLand = !isWater(tileAt(m, x, y - 1));
        const leftLand = !isWater(tileAt(m, x - 1, y));
        spriteKey =
          upLand && leftLand
            ? 'foam_corner'
            : leftLand
              ? 'foam_straight'
              : upLand
                ? 'foam_straight'
                : 'tile_water';
      }
      let drawn = false;
      if (spriteKey) {
        if (
          t === 'water' &&
          spriteKey === 'foam_straight' &&
          !isWater(tileAt(m, x, y - 1)) &&
          isWater(tileAt(m, x - 1, y))
        ) {
          // shore on the other side: mirror
          ctx.save();
          ctx.translate(cx, 0);
          ctx.scale(-1, 1);
          ctx.translate(-cx, 0);
          drawn = tileSprite(ctx, a, spriteKey, cx, cy);
          ctx.restore();
        } else drawn = tileSprite(ctx, a, spriteKey, cx, cy);
        if (!drawn && t === 'water') drawn = tileSprite(ctx, a, 'tile_water', cx, cy);
      }
      if (drawn) {
        if (t === 'grass' && SEASON_TINT) {
          ctx.save();
          diamond(ctx, cx, cy, 0.4);
          ctx.clip();
          ctx.fillStyle = SEASON_TINT;
          ctx.fillRect(cx - 34, cy - 18, 68, 36);
          ctx.restore();
        }
        continue;
      }
      ctx.fillStyle = shade(base(t), 0.94 + (h % 100) / 800);
      diamond(ctx, cx, cy);
      ctx.fill();
      // Enhanced painterly bevels and micro-texture for 2.5D depth
      ctx.save();
      diamond(ctx, cx, cy, 0);
      ctx.clip();
      for (let i = 0; i < 4; i++) {
        const hh = isoHash(x, y, i + 1);
        const bx = cx + ((hh % 43) - 21);
        const by = cy + (((hh >> 6) % 19) - 9);
        ctx.fillStyle = (hh >> 3) & 1 ? 'rgba(255,255,220,0.12)' : 'rgba(15,25,5,0.12)';
        ctx.beginPath();
        ctx.ellipse(bx, by, 8 + (hh % 7), 2.5 + ((hh >> 4) % 3), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (t === 'grass' && season !== 1) {
        ctx.strokeStyle = season === 0 ? 'rgba(100,55,15,0.4)' : 'rgba(25,55,18,0.45)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
          const hh = isoHash(x, y, 9 + i);
          const tx = cx + ((hh % 46) - 23);
          const ty = cy + (((hh >> 5) % 17) - 8);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(tx - 0.5, ty - 5);
          ctx.moveTo(tx + 2, ty);
          ctx.lineTo(tx + 2.5, ty - 4);
          ctx.stroke();
        }
      }
      if (t === 'water') {
        const up = tileAt(m, x, y - 1);
        const left = tileAt(m, x - 1, y);
        if (!isWater(up) || !isWater(left)) {
          ctx.strokeStyle = 'rgba(240,250,255,0.45)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          if (!isWater(up)) {
            ctx.moveTo(cx - 32, cy);
            ctx.lineTo(cx, cy - 16);
          }
          if (!isWater(left)) {
            ctx.moveTo(cx, cy - 16);
            ctx.lineTo(cx + 32, cy);
          }
          ctx.stroke();
        }
      }
      // Subtle top-edge specular highlight for 2.5D bevel effect
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 32, cy);
      ctx.stroke();
      ctx.restore();
    }
  // seasonal and wetland ground details: flowers, reeds, snow, fallen leaves, puddles (static, seeded per tile)
  if (a)
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const t = m.terrain[y * m.w + x];
        const h = isoHash(x, y, 77);
        const p = center(x, y);
        const cx = p.x + ox + ((h >> 8) % 17) - 8;
        const by = p.y + oy + 9 + ((h >> 12) % 5);
        const nearWater = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => isWater(tileAt(m, x + dx, y + dy)));
        if (t === 'grass') {
          if (season === 1) {
            if (h % 11 === 2) groundSprite(ctx, a, 'snow_pile', cx, by, 40);
          } else if (season === 0) {
            if (h % 9 === 2) groundSprite(ctx, a, 'leaf_pile', cx, by, 46);
            else if (h % 23 === 5) groundSprite(ctx, a, 'puddle', cx, by, 52);
          } else if (h % 8 === 3) groundSprite(ctx, a, `flowers_${(h >> 4) % 4}`, cx, by, 34);
          if (nearWater && h % 4 === 1)
            groundSprite(ctx, a, `reeds_${(h >> 3) % 2}`, cx, by - 2, 28);
        } else if (t === 'sand' && (nearWater || h % 3 === 0) && h % 2 === 0)
          groundSprite(ctx, a, `reeds_${(h >> 3) % 2}`, cx, by - 2, 28);
      }
  // dark rim under the top edge: lifts the diorama off the background
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  const q = footprintCorners(0, 0, m.w, m.h);
  ctx.beginPath();
  ctx.moveTo(q[3].x + ox, q[3].y + oy);
  ctx.lineTo(q[2].x + ox, q[2].y + oy);
  ctx.lineTo(q[1].x + ox, q[1].y + oy);
  ctx.stroke();
  return { canvas: c, ox, oy, key };
}

export const isoGroundKey = (m: WorldMap, s: CivState, version: number) =>
  `${m.seed}:${m.w}x${m.h}:${seasonIndex(s)}:${version}`;

/* ---------- sprites and hit regions ---------- */

interface Region {
  hit: Hit;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  depth: number;
}
let regions: Region[] = [];

/** Draw a sprite with its bottom-centre at (bx, by), scaled so it is `h` px tall (or `w` px wide when `byWidth`). Returns its box. */
function spr(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement | null,
  bx: number,
  by: number,
  size: number,
  byWidth: boolean,
  flip = false,
  alpha = 1,
) {
  if (!img) return null;
  const k = byWidth ? size / img.width : size / img.height;
  const w = img.width * k;
  const h = img.height * k;
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (flip) {
    ctx.translate(bx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-bx, 0);
  }
  ctx.drawImage(img, bx - w / 2, by - h, w, h);
  ctx.restore();
  return { x0: bx - w / 2, y0: by - h, x1: bx + w / 2, y1: by };
}

/* Seasonal foliage: broadleaf trees go autumn gold, every tree gets a snow cap in winter (cached per image and season). */
let curSeason = -1;
const tinted = new Map<string, HTMLCanvasElement>();
function seasonal(
  img: HTMLImageElement | null,
  broadleaf: boolean,
): HTMLImageElement | HTMLCanvasElement | null {
  if (!img || curSeason < 0 || typeof document === 'undefined' || (curSeason === 0 && !broadleaf))
    return img;
  const k = `${img.src}|${curSeason}`;
  let c = tinted.get(k);
  if (!c) {
    c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext('2d');
    if (!g) return img;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    if (curSeason === 0) {
      g.fillStyle = 'rgba(214,132,38,0.42)';
      g.fillRect(0, 0, c.width, c.height);
    } else {
      const gr = g.createLinearGradient(0, 0, 0, c.height);
      gr.addColorStop(0, 'rgba(240,244,244,0.62)');
      gr.addColorStop(0.7, 'rgba(240,244,244,0.18)');
      gr.addColorStop(1, 'rgba(240,244,244,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, c.width, c.height);
    }
    tinted.set(k, c);
  }
  return c;
}

function addRegion(
  hit: Hit,
  box: { x0: number; y0: number; x1: number; y1: number } | null,
  depth: number,
  shrink = 0.14,
) {
  if (!box) return;
  const w = box.x1 - box.x0;
  const h = box.y1 - box.y0;
  regions.push({
    hit,
    x0: box.x0 + w * shrink,
    x1: box.x1 - w * shrink,
    y0: box.y0 + h * 0.06,
    y1: box.y1,
    depth,
  });
}

/** Ground contact shadow: a soft ellipse, warm-dark rather than black. */
function shadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  a = 0.28,
) {
  ctx.fillStyle = `rgba(30,22,12,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A column of soft round puffs rising from (x, y): size grows and alpha fades over the life of each puff. */
export function puffs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  now: number,
  n: number,
  rise: number,
  r0: number,
  a0: number,
  drift: number,
  color = '#cfcac0',
) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const t = (now / 2600 + i / n) % 1;
    const px = x + Math.sin(now / 900 + i * 2.1) * 4 * drift + t * 10 * drift;
    const py = y - t * rise;
    const r = r0 * (0.5 + t * 0.9);
    ctx.globalAlpha = a0 * Math.sin(Math.PI * Math.min(1, t * 1.15));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1, r), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Painted smoke sprites (smoke_0..5) rising and fading from (x, y); falls back to the soft procedural puffs when they are missing. */
export function smoke(
  ctx: CanvasRenderingContext2D,
  a: IsoAssets,
  x: number,
  y: number,
  now: number,
  n: number,
  rise: number,
  w0: number,
  a0: number,
  drift: number,
  fallbackColor = '#cfcac0',
) {
  if (!a.get('smoke_0')) {
    puffs(ctx, x, y, now, n, rise, w0 * 0.45, a0, drift, fallbackColor);
    return;
  }
  ctx.save();
  for (let i = 0; i < n; i++) {
    const t = (now / 3200 + i / n) % 1;
    const img = a.get(`smoke_${(i * 5 + Math.floor(now / 3200 + i / n)) % 6}`);
    if (!img) continue;
    const w = w0 * (0.45 + t * 0.9);
    const hh = (w * img.height) / img.width;
    ctx.globalAlpha = a0 * 2.4 * Math.sin(Math.PI * Math.min(1, t * 1.1));
    ctx.drawImage(
      img,
      x + Math.sin(now / 1100 + i * 2.1) * 4 * drift + t * 12 * drift - w / 2,
      y - t * rise - hh / 2,
      w,
      hh,
    );
  }
  ctx.restore();
}

/* ---------- what each thing looks like ---------- */

const STAGED: Record<string, string> = {
  shelter: 'bld_shelter',
  storage: 'bld_storage',
  workshop: 'bld_workshop',
  granary: 'bld_granary',
  market: 'bld_market',
  well: 'bld_well',
  assembly: 'bld_assembly',
  forge: 'bld_forge',
};

/** Second frame of a two-frame pose (`key_1`) on odd beats when the sprite exists, else the plain pose. */

let pierCache: { key: string; x: number; y: number } | null = null;
/** The river-bank water tile closest to the fire whose west neighbour is land, so a pier can reach out from the shore. */
export function findPier(
  m: WorldMap,
  fire: { x: number; y: number },
): { x: number; y: number } | null {
  const key = `${m.seed}:${m.w}x${m.h}`;
  if (pierCache?.key === key) return pierCache.x < 0 ? null : pierCache;
  let best: { x: number; y: number } | null = null;
  let bd = Infinity;
  for (let y = 1; y < m.h - 1; y++)
    for (let x = 1; x < m.w - 1; x++) {
      if (
        m.terrain[y * m.w + x] !== 'water' ||
        isWater(tileAt(m, x - 1, y)) ||
        !isWater(tileAt(m, x + 1, y)) ||
        !isWater(tileAt(m, x, y + 1))
      )
        continue;
      const d = (x - fire.x) ** 2 + (y - fire.y) ** 2;
      if (d < bd) {
        bd = d;
        best = { x, y };
      }
    }
  pierCache = best ? { key, ...best } : { key, x: -1, y: -1 };
  return best;
}

export function buildingSprite(
  a: IsoAssets,
  b: BuildingState,
  s: CivState,
): HTMLImageElement | null {
  const site = b.state === 'site';
  const stage = site ? (b.progress < 0.34 ? 0 : 1) : 2; // 0-33 % foundation, 34-99 % frame, 100 % finished
  const staged = STAGED[b.kind];
  if (staged) {
    return a.first(`${staged}_${stage}`, `${staged}_2`, `${staged}_1`, `${staged}_0`);
  }
  switch (b.kind) {
    case 'house':
      return a.first(
        `bld_house_${stage}`,
        site ? 'bld_shelter_1' : 'bld_shelter_2',
        'bld_workshop_2',
      );
    case 'pottery_kiln':
      return a.first(`bld_pottery_kiln_${stage}`, 'bld_pottery_kiln_2');
    case 'records_hall':
      return a.first(site ? 'bld_assembly_1' : 'bld_records_hall_2');
    case 'drying_rack':
    case 'loom':
      return a.first('prop_rack');
    case 'animal_pen':
      return a.first('prop_fence');
    case 'road':
      return a.first(`prop_cobble_${isoHash(b.x, b.y) % 8}`, 'prop_cobble_0');
    case 'orchard':
      return a.first('orchard');
    case 'channel':
      return a.first(isoHash(b.x, b.y) % 2 ? 'prop_channel_1' : 'prop_channel', 'prop_channel');
    case 'bridge':
      return a.first(b.h > b.w ? 'prop_bridge' : 'prop_bridge_1', 'prop_bridge');
    case 'watermill':
      return a.first('watermill');
    case 'gatehouse':
      return a.first('gatehouse');
    case 'farm': {
      const ratio = (b.amount ?? 0) / Math.max(1, b.max ?? 1);
      return a.first(
        site
          ? 'farm_bare'
          : ratio > 0.66
            ? 'farm_ripe'
            : ratio > 0.33
              ? 'farm_grow_1'
              : ratio > 0
                ? 'farm_grow'
                : isoHash(b.x, b.y) % 2
                  ? 'farm_furrow'
                  : 'farm_plowed',
        'farm_grow',
        'farm_plowed',
      );
    }
    default:
      void s;
      return null;
  }
}

export const FLAT_KINDS = new Set(['road', 'farm', 'channel', 'bridge']);

/** Width in diorama px a building sprite is drawn at (shared with the 3D view so both size the art the same way). */
export function buildingWidthPx(b: { kind: string; w: number; h: number }): number {
  const span = b.w + b.h;
  const flat = FLAT_KINDS.has(b.kind);
  return b.kind === 'road'
    ? 66
    : flat
      ? span * 30
      : b.kind === 'records_hall'
        ? 150
        : b.kind === 'pottery_kiln' || b.kind === 'well'
          ? 82
          : Math.min(span * 36, 190);
}

/** A tinted rhombus block: the stand-in for any building whose sprite is missing. */
function placeholderBox(ctx: CanvasRenderingContext2D, b: BuildingState, ph: number) {
  const c = footprintCorners(b.x, b.y, b.w, b.h);
  const hgt = 26 + ph * 6;
  const col = b.kind === 'farm' ? '#6b5a30' : '#9a7a52';
  ctx.fillStyle = shade(col, 0.7);
  ctx.beginPath();
  ctx.moveTo(c[3].x, c[3].y);
  ctx.lineTo(c[2].x, c[2].y);
  ctx.lineTo(c[2].x, c[2].y - hgt);
  ctx.lineTo(c[3].x, c[3].y - hgt);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade(col, 0.9);
  ctx.beginPath();
  ctx.moveTo(c[2].x, c[2].y);
  ctx.lineTo(c[1].x, c[1].y);
  ctx.lineTo(c[1].x, c[1].y - hgt);
  ctx.lineTo(c[2].x, c[2].y - hgt);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = b.kind === 'farm' ? '#4f7f3a' : '#b4663a';
  ctx.beginPath();
  ctx.moveTo(c[0].x, c[0].y - hgt);
  ctx.lineTo(c[1].x, c[1].y - hgt);
  ctx.lineTo(c[2].x, c[2].y - hgt);
  ctx.lineTo(c[3].x, c[3].y - hgt);
  ctx.closePath();
  ctx.fill();
}

function drawBuildingIso(
  ctx: CanvasRenderingContext2D,
  a: IsoAssets,
  s: CivState,
  b: BuildingState,
  now: number,
  animate: boolean,
  ph: number,
) {
  const fw = b.w;
  const fh = b.h;
  const cp = project((b.x + b.w / 2) * TILE, (b.y + b.h / 2) * TILE);
  const depth = FLAT_KINDS.has(b.kind)
    ? b.x + b.y - 0.4
    : depthOf(b.x + b.w - 0.5, b.y + b.h - 0.5);
  const site = b.state === 'site';
  const span = fw + fh;
  const by = cp.y + span * 8 * 0.82;
  a.setClock(animate ? now : 0, nightOf(s));
  let box: { x0: number; y0: number; x1: number; y1: number } | null = null;
  if (b.kind === 'campfire') {
    const img = a.first('fire_loop', 'fire_2');
    shadow(ctx, cp.x, cp.y + 4, 34, 13, 0.3);
    box = spr(ctx, img, cp.x, cp.y + 14, 86, true);
    if (!img) {
      ctx.fillStyle = '#e8943a';
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 9, 0, Math.PI * 2);
      ctx.fill();
      box = { x0: cp.x - 16, y0: cp.y - 16, x1: cp.x + 16, y1: cp.y + 16 };
    }
  } else {
    const img = buildingSprite(a, b, s);
    const flat = FLAT_KINDS.has(b.kind);
    if (!flat) shadow(ctx, cp.x + 6, cp.y + span * 3.5, span * 17, span * 6.4, 0.24);
    if (img) {
      const target = buildingWidthPx(b);
      box = spr(
        ctx,
        img,
        cp.x,
        flat ? cp.y + span * 8 * 0.7 : by,
        target,
        true,
        false,
        site ? 0.8 + 0.2 * b.progress : 1,
      );
      if (b.kind === 'storage' && !site) {
        // stock shows as piles beside the store
        const st = s.stock as unknown as Record<string, number>;
        const wp = (st.wood ?? 0) > 5 ? a.get('prop_woodpile') : null;
        const sp = (st.stone ?? 0) > 5 ? a.get('prop_stonepile') : null;
        if (wp) spr(ctx, wp, cp.x - span * 17, by + 6, 34, true);
        if (sp) spr(ctx, sp, cp.x + span * 17, by + 8, 30, true);
      }
    } else {
      placeholderBox(ctx, b, ph);
      const c = footprintCorners(b.x, b.y, b.w, b.h);
      box = { x0: c[3].x, y0: c[0].y - 40, x1: c[1].x, y1: c[2].y };
    }
  }
  if (site) {
    // progress strip above the build
    const top = box ? box.y0 - 10 : cp.y - 40;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(cp.x - 24, top, 48, 6);
    ctx.fillStyle = '#C4642C';
    ctx.fillRect(cp.x - 23, top + 1, Math.round(46 * b.progress), 4);
  } else if (b.kind === 'workshop' && b.note && box) {
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(box.x1 - 14, box.y0 + 4, 8, 8);
  }
  if (b.kind !== 'campfire' || box) {
    const cheap = b.kind === 'road' || b.kind === 'farm';
    // Precise semi-3D hitbox matching exact sprite boundaries and corrected z-order depth
    if (box)
      regions.push({
        hit: { type: 'building', building: b as unknown as import('@/lib/civ/world').Building },
        x0: box.x0 + (cheap ? 0 : (box.x1 - box.x0) * 0.08),
        x1: box.x1 - (cheap ? 0 : (box.x1 - box.x0) * 0.08),
        y0: cheap ? cp.y - span * 8 : box.y0 + (box.y1 - box.y0) * 0.08,
        y1: Math.max(box.y1, cp.y + span * 8),
        depth: depth + 0.15,
      });
  }
}

/** Which painted tree a map cell grows (`season`: -1 spring/summer, 0 autumn, 1 winter). Shared by the diorama and the 3D view. */
export function treeSprite(
  a: IsoAssets,
  x: number,
  y: number,
  season: number,
): { img: HTMLImageElement | HTMLCanvasElement | null; conifer: boolean } {
  const hv = isoHash(x, y);
  const conifer = hv % 2 === 1;
  const fruit =
    !conifer && hv % 7 === 0 && season !== 1 && a.get('tree_fruit_0')
      ? `tree_fruit_${(hv >> 3) % 2}`
      : null;
  const key = conifer ? `tree_con_${hv % 4}` : (fruit ?? `tree_br_${hv % 4}`);
  // winter / autumn have their own painted trees; the tint is only the fallback when those sprites are missing
  const own =
    season === 1
      ? conifer
        ? a.get('tree_con_winter')
        : a.get('tree_br_winter')
      : season === 0 && !conifer
        ? a.get('tree_br_autumn')
        : null;
  const prev = curSeason;
  curSeason = season;
  const img =
    own ?? seasonal(a.get(key), key.startsWith('tree_br') || key.startsWith('tree_fruit'));
  curSeason = prev;
  return { img, conifer };
}
export const treeHeightPx = (x: number, y: number) => 104 + (isoHash(x, y) % 5) * 4;
/** Size in diorama px of a resource sprite (rock/bush), by width. */
export const resourceWidthPx = (kind: string) => (kind === 'rock' ? 62 : 58);
export const resourceSpriteKey = (kind: string, ratio: number) =>
  `res_${kind}_${ratio > 0.5 ? 'full' : ratio > 0 ? 'part' : 'empty'}`;

const NODE_H = { bush: 52, rock: 56 };

function drawNodeIso(ctx: CanvasRenderingContext2D, a: IsoAssets, n: NodeState, now: number) {
  const cp = center(n.x, n.y);
  const depth = depthOf(n.x + 0.5, n.y + 0.5);
  const by = cp.y + 8;
  const ratio = n.max > 0 ? n.amount / n.max : 0;
  const state = ratio > 0.5 ? 'full' : ratio > 0 ? 'part' : 'empty';
  const hit = {
    type: 'node' as const,
    node: { id: n.id, kind: n.kind, x: n.x, y: n.y, amount: n.amount },
  };
  let box: { x0: number; y0: number; x1: number; y1: number } | null = null;
  if (n.kind === 'game') {
    if (n.amount <= 0) return;
    const dsp = a.get('critter_deer');
    if (dsp) {
      a.setClock(now, 0);
      shadow(ctx, cp.x, by - 2, 20, 7);
      box = spr(ctx, dsp, cp.x, by + 2, 54, true, n.x % 2 === 0);
      addRegion(hit, box, depthOf(n.x + 0.5, n.y + 0.5));
      return;
    }
    shadow(ctx, cp.x, by - 2, 20, 7);
    const sw = Math.sin(now / 220) * 1.5;
    ctx.save();
    ctx.translate(cp.x, by - 4);
    const body = '#9a6a3c';
    const dark = '#6d4524';
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [lx, o] of [
      [-10, 0],
      [-6, 1],
      [8, 1],
      [12, 0],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(lx, -14);
      ctx.lineTo(lx + (o ? sw : -sw), 0);
      ctx.stroke();
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(1, -19, 17, 8.5, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,230,180,0.28)';
    ctx.beginPath();
    ctx.ellipse(-1, -22, 12, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = body;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(14, -22);
    ctx.lineTo(20, -33);
    ctx.stroke();
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(23, -35, 5.5, 3.6, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(21, -38);
    ctx.lineTo(19, -46);
    ctx.moveTo(24, -38);
    ctx.lineTo(27, -46);
    ctx.stroke();
    ctx.restore();
    box = { x0: cp.x - 18, y0: by - 52, x1: cp.x + 28, y1: by };
  } else if (n.kind === 'tree') {
    if (n.amount <= 0) {
      box = spr(ctx, a.get('res_stump'), cp.x, by, 46, true);
    } else {
      const { img: timg } = treeSprite(a, n.x, n.y, curSeason);
      shadow(ctx, cp.x + 4, by - 1, 22, 8, 0.26);
      box = spr(ctx, timg, cp.x, by + 2, treeHeightPx(n.x, n.y), false);
      if (!box) {
        ctx.fillStyle = '#5a3b26';
        ctx.fillRect(cp.x - 3, by - 24, 6, 24);
        ctx.fillStyle = '#3f7a35';
        ctx.beginPath();
        ctx.ellipse(cp.x, by - 42, 20, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        box = { x0: cp.x - 20, y0: by - 70, x1: cp.x + 20, y1: by };
      }
    }
  } else {
    const key = `res_${n.kind}_${state}`;
    // Enhanced semi-3D shadow and volume lighting for resource nodes
    shadow(ctx, cp.x, by - 1, 24, 9, 0.32);
    box = spr(ctx, a.get(key), cp.x, by + 2, n.kind === 'rock' ? 66 : 62, true);
    if (!box) {
      ctx.fillStyle = n.kind === 'bush' ? '#327439' : '#94948f';
      ctx.beginPath();
      ctx.ellipse(cp.x, by - 12, 19, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      box = { x0: cp.x - 19, y0: by - 24, x1: cp.x + 19, y1: by };
    }
    void NODE_H;
  }
  addRegion(hit, box, depth + 0.05, 0.22);
}

/* One painted look for every adult: the v4 character set (elder, hunter, toolmaker, Ivo) so no villager
   is blocky while another is hand-painted. Work is shown by bobbing, not by swapping to another art style. */
const PAINTED = ['npc_ivo', 'npc_hunter', 'npc_toolmaker'] as const;

/** Clip table of the villager sheets g01–g03 (192 frames): name_dir -> [first frame, count]. Generated from manifest_frames.csv. */
const VIL: Record<string, [number, number]> = {
  idle_se: [0, 4],
  walk_se: [4, 8],
  carrywood_se: [12, 8],
  carrystone_se: [20, 8],
  carryfood_se: [28, 8],
  chop_se: [36, 6],
  mine_se: [42, 6],
  gather_se: [48, 6],
  sow_se: [54, 6],
  harvest_se: [60, 6],
  cook_se: [66, 6],
  build_se: [72, 6],
  eat_se: [78, 4],
  talk_se: [82, 4],
  hungry_se: [86, 4],
  tired_se: [90, 4],
  idle_ne: [94, 4],
  walk_ne: [98, 8],
  carrywood_ne: [106, 8],
  carrystone_ne: [114, 8],
  carryfood_ne: [122, 8],
  chop_ne: [130, 6],
  mine_ne: [136, 6],
  gather_ne: [142, 6],
  sow_ne: [148, 6],
  harvest_ne: [154, 6],
  cook_ne: [160, 6],
  build_ne: [166, 6],
  eat_ne: [172, 4],
  talk_ne: [176, 4],
  hungry_ne: [180, 4],
  tired_ne: [184, 4],
  sleep_se: [188, 4],
};
const FRAME_H = 80;

/** The animation clip for what a citizen is doing right now. */
function clipOf(c: Citizen, s: CivState): string {
  const t = c.task;
  const carry =
    c.carrying && c.carrying.n > 0
      ? c.carrying.res === 'wood'
        ? 'carrywood'
        : c.carrying.res === 'stone'
          ? 'carrystone'
          : c.carrying.res === 'tools'
            ? 'carrywood'
            : 'carryfood'
      : null;
  switch (t.kind) {
    case 'rest':
      return 'sleep';
    case 'eat':
      return 'eat';
    case 'build':
      return 'build';
    case 'craft':
      return 'cook';
    case 'gather': {
      const n = s.nodes.find((q) => q.id === t.targetId);
      if (!n) return 'sow';
      return n.kind === 'tree' ? 'chop' : n.kind === 'rock' ? 'mine' : 'gather';
    }
    case 'walk':
    case 'deposit':
    case 'away':
      return carry ?? 'walk';
    default:
      return c.hunger >= 55 ? 'hungry' : c.energy <= 30 ? 'tired' : carry ? carry : 'idle';
  }
}

/** Realistic set: the elder (g14) and the child (g16) only have idle and walk clips; every adult villager uses g17, g21, g23 (same clip table as g01-g03). */
const REAL_ELDER: Record<string, [number, number]> = {
  idle_se: [0, 4],
  walk_se: [4, 4],
  idle_ne: [32, 4],
  walk_ne: [32, 4],
  sit: [24, 4],
};
/** Realistic set only: the hunter (g18) and the smith (g11) have their own sheets. role -> clip -> [sheet, first frame, count]; what is not listed uses the common villager clips. */
const REAL_ROLE: Record<string, Record<string, [string, number, number]>> = {
  hunter: {
    idle_se: ['g18', 0, 4],
    idle_ne: ['g18', 34, 4],
    walk_se: ['g18', 4, 8],
    walk_ne: ['g18', 40, 6],
    carryfood_se: ['g18', 19, 7],
    carryfood_ne: ['g18', 19, 7],
    gather_se: ['g18', 12, 6],
    gather_ne: ['g18', 12, 6],
  },
  toolmaker: {
    idle_se: ['g11', 0, 4],
    idle_ne: ['g11', 40, 4],
    walk_se: ['g11', 4, 6],
    walk_ne: ['g11', 44, 6],
    cook_se: ['g11', 30, 8],
    cook_ne: ['g11', 30, 8],
  },
};
export function childImage(
  a: IsoAssets,
  now: number,
  i: number,
  moving: boolean,
): HTMLImageElement | HTMLCanvasElement | null {
  if (a.chars === 'real') {
    const f = moving ? 4 + ((Math.floor(now / 110) + i) % 8) : Math.floor(now / 260 + i) % 4;
    const fr = a.frame('g16', f);
    if (fr) return fr;
  }
  return a.get('npc_child');
}

export function citizenSprite(
  a: IsoAssets,
  c: Citizen,
  s: CivState,
  now: number,
  animate: boolean,
): { img: HTMLImageElement | HTMLCanvasElement | null; flip: boolean; h: number; bob: number } {
  const clip = clipOf(c, s);
  const real = a.chars === 'real';
  const away = c.facing === 'n' || c.facing === 'w';
  const flip = c.facing === 'w' || c.facing === 's';
  const dir = away && clip !== 'sleep' ? 'ne' : 'se';
  const moving = c.task.kind === 'walk' || c.task.kind === 'deposit' || c.task.kind === 'away';
  if (real && c.age === 'elder') {
    const resting = clip === 'sleep' || clip === 'eat';
    const name = resting
      ? 'sit'
      : moving || clip.startsWith('carry')
        ? `walk_${dir}`
        : `idle_${dir}`;
    const [st, n] = REAL_ELDER[name] ?? REAL_ELDER.idle_se;
    const i = animate ? Math.floor(moving ? c.dist * 2 : now / 260) % n : 0;
    const fr = a.frame('g14', st + i);
    if (fr) return { img: fr, flip, h: 78, bob: 0 };
  }
  if (real && c.age !== 'elder') {
    const rc = REAL_ROLE[roleOf(c, s)]?.[`${clip}_${dir}`];
    if (rc) {
      const i = animate
        ? Math.floor(
            Math.abs(moving ? c.dist * (rc[2] / 2) : now / (clip === 'walk' ? 110 : 150)),
          ) % rc[2]
        : 0;
      const fr = a.frame(rc[0], rc[1] + i);
      if (fr) return { img: fr, flip, h: FRAME_H, bob: 0 };
    }
  }
  const [start, n] = VIL[`${clip}_${dir}`] ?? VIL.idle_se;
  // walking is driven by distance so feet never slide; work and idle loops by the clock
  const walking = clip === 'walk' || clip.startsWith('carry');
  const t = moving ? c.dist * (n / 2) : now / (clip === 'sleep' ? 520 : walking ? 110 : 150);
  const i = animate ? Math.floor(Math.abs(t)) % n : 0;
  const sheets = real ? ['g17', 'g21', 'g23'] : ['g01', 'g02', 'g03'];
  const frame = a.frame(sheets[Math.floor((start + i) / 64)], (start + i) % 64);
  if (frame) return { img: frame, flip, h: FRAME_H, bob: 0 };
  // sheets still loading, or missing: the painted v4 figure
  const key =
    c.age === 'elder'
      ? 'npc_elder'
      : roleOf(c, s) === 'hunter'
        ? 'npc_hunter'
        : roleOf(c, s) === 'toolmaker'
          ? 'npc_toolmaker'
          : PAINTED[
              isoHash(
                [...c.id].reduce((q, ch) => q + ch.charCodeAt(0), 0),
                7,
                3,
              ) % PAINTED.length
            ];
  return {
    img: a.get(key) ?? a.get('npc_ivo'),
    flip: c.facing === 'w' || c.facing === 'n',
    h: c.task.kind === 'rest' ? 56 : 70,
    bob: 0,
  };
}

function drawCitizenIso(
  ctx: CanvasRenderingContext2D,
  a: IsoAssets,
  assets: AssetStore,
  c: Citizen,
  s: CivState,
  alpha: number,
  now: number,
  animate: boolean,
) {
  const ix = c.px + (c.x - c.px) * alpha;
  const iy = c.py + (c.y - c.py) * alpha;
  const p = project((ix + 0.5) * TILE, (iy + 0.5) * TILE);
  const feet = p.y + 6;
  const { img, flip, h, bob } = citizenSprite(a, c, s, now, animate);
  shadow(ctx, p.x, feet, 14, 5, 0.3);
  let box = spr(ctx, img, p.x, feet - bob, h, false, flip);
  if (!img) {
    ctx.fillStyle = '#4a704f';
    ctx.fillRect(p.x - 6, feet - 28, 12, 22);
    ctx.fillStyle = '#da9a63';
    ctx.fillRect(p.x - 4, feet - 38, 8, 10);
    box = { x0: p.x - 8, y0: feet - 40, x1: p.x + 8, y1: feet };
  }
  if (box) {
    const r = { x0: box.x0 - 6, x1: box.x1 + 6, y0: box.y0 - 4, y1: box.y1 + 4 };
    regions.push({
      hit: { type: 'citizen', id: c.id },
      ...r,
      depth: depthOf(ix + 0.5, iy + 0.5) + 0.9,
    });
  }
  const top = box ? box.y0 : feet - 50;
  if (c.task.kind === 'rest') {
    const zz = assets.get('fx_sleep_z');
    if (zz)
      ctx.drawImage(
        zz,
        (animate ? Math.floor(now / 330) % 4 : 0) * 32,
        0,
        32,
        32,
        p.x - 8,
        top - 30,
        32,
        32,
      );
    return;
  }
  const em =
    c.hunger >= 55
      ? 'ui_emote_hungry'
      : c.energy <= 30
        ? 'ui_emote_tired'
        : c.task.kind === 'craft'
          ? 'ui_emote_idea'
          : c.task.kind === 'idle' && c.idleReason
            ? 'ui_emote_alert'
            : null;
  const eimg = em ? assets.get(em) : null;
  if (eimg) ctx.drawImage(eimg, p.x + 4, top - 22, 22, 22);
}

/* ---------- overlays ---------- */

function tileDiamond(ctx: CanvasRenderingContext2D, x: number, y: number, w = 1, h = 1) {
  const c = footprintCorners(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(c[0].x, c[0].y);
  ctx.lineTo(c[1].x, c[1].y);
  ctx.lineTo(c[2].x, c[2].y);
  ctx.lineTo(c[3].x, c[3].y);
  ctx.closePath();
}

function outlineIso(
  ctx: CanvasRenderingContext2D,
  h: Hit,
  s: CivState,
  color: string,
  lw: number,
  alpha: number,
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  if (h.type === 'tile') {
    tileDiamond(ctx, h.x, h.y);
    ctx.stroke();
  } else if (h.type === 'node') {
    tileDiamond(ctx, h.node.x, h.node.y);
    ctx.stroke();
  } else if (h.type === 'building') {
    tileDiamond(ctx, h.building.x, h.building.y, h.building.w, h.building.h);
    ctx.stroke();
  } else {
    const c = s.citizens.find((q) => q.id === h.id);
    if (!c) return;
    const p = project(
      (c.px + (c.x - c.px) * alpha + 0.5) * TILE,
      (c.py + (c.y - c.py) * alpha + 0.5) * TILE,
    );
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 6, 18, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

const same = (a: Hit | null, b: Hit | null) =>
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

/* ---------- picking ---------- */

/** What is under a screen point: the nearest recorded sprite box first, then the ground tile (with its building or node). */
export function isoPick(
  cam: { cx: number; cy: number; zoom: number },
  view: { w: number; h: number },
  sx: number,
  sy: number,
  m: MapLike,
  citizens: readonly { id: string; x: number; y: number }[],
): Hit | null {
  const p0 = project(cam.cx, cam.cy);
  const px = p0.x + (sx - view.w / 2) / cam.zoom;
  const py = p0.y + (sy - view.h / 2) / cam.zoom;
  let best: Region | null = null;
  for (const r of regions)
    if (px >= r.x0 && px <= r.x1 && py >= r.y0 && py <= r.y1 && (!best || r.depth > best.depth))
      best = r;
  if (best) return best.hit;
  const w = unproject(px, py);
  const tx = Math.floor(w.x / TILE);
  const ty = Math.floor(w.y / TILE);
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return null;
  for (const b of m.buildings)
    if (tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h)
      return { type: 'building', building: b };
  const nd = m.nodes.find((q) => q.x === tx && q.y === ty);
  if (nd) return { type: 'node', node: nd };
  void citizens;
  return hitTest({ ...m, nodes: [], buildings: [] }, w.x, w.y, []);
}

/* ---------- frame ---------- */

/** Painted weather: soft drifting snow in winter, slanted rain during a flood, fireflies at night. Procedural, so it has no tiling. */
function weatherIso(
  ctx: CanvasRenderingContext2D,
  s: CivState,
  view: { w: number; h: number },
  now: number,
  quality: string,
  animate: boolean,
) {
  if (quality === 'low' || !animate) return;
  const raining = !!s.hazard && s.hazard.phase !== 'scheduled';
  const night = (s.tick % DAY_TICKS) / DAY_TICKS >= 1 - NIGHT_FRACTION;
  const rnd = (i: number, k: number) => {
    let h = Math.imul(i + 1, 374761393) ^ Math.imul(k + 11, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  ctx.save();
  if (raining) {
    ctx.strokeStyle = 'rgba(190,210,220,0.38)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = ((rnd(i, 1) * (view.w + 80) + now * 0.05) % (view.w + 80)) - 40;
      const y = ((rnd(i, 2) * view.h + now * (0.55 + rnd(i, 3) * 0.3)) % (view.h + 30)) - 15;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 14);
    }
    ctx.stroke();
  } else if (activeSeason(s) === 'Winter') {
    ctx.fillStyle = 'rgba(240,244,246,0.8)';
    for (let i = 0; i < 90; i++) {
      const sz = 1 + rnd(i, 4) * 1.8;
      const sp = 0.03 + rnd(i, 5) * 0.04;
      const x = (rnd(i, 1) * view.w + Math.sin(now / 900 + i) * 14) % view.w;
      const y = (rnd(i, 2) * view.h + now * sp) % view.h;
      ctx.beginPath();
      ctx.arc(x < 0 ? x + view.w : x, y, sz, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (night && quality === 'high') {
    for (let i = 0; i < 9; i++) {
      const x = rnd(i, 8) * view.w + Math.sin(now / 1300 + i * 2) * 26;
      const y = view.h * (0.3 + rnd(i, 9) * 0.55) + Math.cos(now / 1700 + i) * 18;
      const a = 0.35 + 0.35 * Math.sin(now / 420 + i * 3);
      const g = ctx.createRadialGradient(x, y, 0, x, y, 9);
      g.addColorStop(0, `rgba(245,214,120,${a})`);
      g.addColorStop(1, 'rgba(245,214,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 9, y - 9, 18, 18);
    }
  }
  ctx.restore();
}

export function drawFrameIso(
  ctx: CanvasRenderingContext2D,
  map: WorldMap,
  s: CivState,
  assets: AssetStore,
  a: IsoAssets,
  ground: IsoGround | null,
  f: FrameState,
) {
  const { cam, view, dpr } = f;
  curSeason = seasonIndex(s);
  a.setClock(f.animate ? f.now : 0, nightOf(s));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, view.w, view.h);
  const g = ctx.createRadialGradient(
    view.w / 2,
    view.h / 2,
    0,
    view.w / 2,
    view.h / 2,
    Math.max(view.w, view.h) * 0.7,
  );
  g.addColorStop(0, '#191B1D');
  g.addColorStop(1, BG);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, view.w, view.h);
  regions = [];
  const p0 = project(cam.cx, cam.cy);
  ctx.save();
  ctx.translate(Math.round(view.w / 2 - p0.x * cam.zoom), Math.round(view.h / 2 - p0.y * cam.zoom));
  ctx.scale(cam.zoom, cam.zoom);
  if (ground) ctx.drawImage(ground.canvas, -ground.ox, -ground.oy);
  if (ground && f.animate && a.animated && a.get('tile_water')) {
    // rippling water and shore foam, drawn over the baked ground
    a.setClock(f.now, 0);
    for (let y = 0; y < map.h; y++)
      for (let x = 0; x < map.w; x++) {
        if (map.terrain[y * map.w + x] !== 'water') continue;
        const upLand = !isWater(tileAt(map, x, y - 1));
        const leftLand = !isWater(tileAt(map, x - 1, y));
        const p = center(x, y);
        const key =
          upLand && leftLand ? 'foam_corner' : leftLand || upLand ? 'foam_straight' : 'tile_water';
        if (key === 'foam_straight' && upLand && !leftLand) {
          ctx.save();
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.translate(-p.x, 0);
          tileSprite(ctx, a, key, p.x, p.y);
          ctx.restore();
        } else tileSprite(ctx, a, key, p.x, p.y);
      }
  }

  // which tiles can be on screen: the view corners, unprojected, give a tile box with a margin for tall sprites
  const cs = [
    [0, 0],
    [view.w, 0],
    [0, view.h],
    [view.w, view.h],
  ].map(([sx, sy]) =>
    unproject(p0.x + (sx - view.w / 2) / cam.zoom, p0.y + (sy - view.h / 2) / cam.zoom),
  );
  const x0 = Math.floor(Math.min(...cs.map((q) => q.x)) / TILE) - 4;
  const x1 = Math.ceil(Math.max(...cs.map((q) => q.x)) / TILE) + 4;
  const y0 = Math.floor(Math.min(...cs.map((q) => q.y)) / TILE) - 4;
  const y1 = Math.ceil(Math.max(...cs.map((q) => q.y)) / TILE) + 4;
  const inView = (x: number, y: number, w = 1, h = 1) =>
    x + w >= x0 && x <= x1 && y + h >= y0 && y <= y1;
  const mid = f.quality !== 'low';

  // shimmer on open water
  if (mid && f.animate) {
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    for (let y = Math.max(0, y0); y < Math.min(map.h, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(map.w, x1); x++) {
        if (map.terrain[y * map.w + x] !== 'water') continue;
        const o = (Math.floor(f.now / 500 + x * 3 + y * 5) % 4) * 6;
        const p = center(x, y);
        ctx.beginPath();
        ctx.moveTo(p.x - 14 + o, p.y - 3 + (x % 2) * 5);
        ctx.lineTo(p.x - 4 + o, p.y - 3 + (x % 2) * 5);
        ctx.stroke();
      }
  }

  if (f.overlays) {
    ctx.strokeStyle = 'rgba(120,200,255,0.6)';
    ctx.lineWidth = 1.2;
    for (const c of s.citizens) {
      if (c.path.length === 0) continue;
      const q = center(c.x, c.y);
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      for (const [px2, py2] of c.path) {
        const r = center(px2, py2);
        ctx.lineTo(r.x, r.y);
      }
      ctx.stroke();
    }
    const fire = s.buildings[0];
    ctx.save();
    const o = project((fire.x + 0.5) * TILE, (fire.y + 0.5) * TILE);
    ctx.transform(1, 0.5, -1, 0.5, o.x, o.y); // a world circle is an ellipse on the diorama
    ctx.strokeStyle = 'rgba(255,209,102,0.5)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 12 * TILE, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // stumps are small ground details: part of the scene, drawn first
  type Drawable = { d: number; draw: () => void };
  const list: Drawable[] = [];
  const phIdx = Math.min(4, s.capabilities.length > 8 ? 3 : s.capabilities.length > 4 ? 2 : 1);
  void hasCapability;
  void capacity;
  void activeSeason;
  for (const n of s.nodes)
    if (inView(n.x, n.y) && s.revealed[n.y * map.w + n.x] === '1')
      list.push({ d: depthOf(n.x + 0.5, n.y + 0.5), draw: () => drawNodeIso(ctx, a, n, f.now) });
  for (const st of s.stumps ?? []) {
    const x = st % map.w;
    const y = Math.floor(st / map.w);
    if (inView(x, y) && s.revealed[st] === '1' && !s.nodes.some((q) => q.x === x && q.y === y))
      list.push({
        d: depthOf(x + 0.5, y + 0.5) - 0.2,
        draw: () => {
          const p = center(x, y);
          spr(ctx, a.get('res_stump'), p.x, p.y + 8, 40, true);
        },
      });
  }
  for (const b of s.buildings)
    if (inView(b.x, b.y, b.w, b.h))
      list.push({
        d: FLAT_KINDS.has(b.kind) ? b.x + b.y - 0.4 : depthOf(b.x + b.w - 0.5, b.y + b.h - 0.5),
        draw: () => drawBuildingIso(ctx, a, s, b, f.now, f.animate, phIdx),
      });
  for (const c of s.citizens) {
    const ix = c.px + (c.x - c.px) * f.alpha;
    const iy = c.py + (c.y - c.py) * f.alpha;
    list.push({
      d: depthOf(ix + 0.5, iy + 0.5) + 0.5,
      draw: () => drawCitizenIso(ctx, a, assets, c, s, f.alpha, f.now, f.animate),
    });
  }
  {
    // children play around the fire and grow with their age
    const fire = s.buildings[0];
    (s.children ?? []).forEach((born, i) => {
      const t = f.animate ? f.now : 0;
      const sgn = i % 2 ? 1 : -1;
      const ang = (t / (2600 + i * 450)) * sgn + i * 1.9;
      const rad = 1.6 + (i % 3) * 0.7;
      const tx = fire.x + fire.w / 2 + Math.cos(ang) * rad - 0.5;
      const ty = fire.y + fire.h / 2 + Math.sin(ang) * rad - 0.5;
      if (!inView(tx, ty)) return;
      const k = childGrowth(born, s.tick, CHILD_GROWTH_TICKS);
      const hgt = 34 + 24 * k;
      const hop = f.animate ? Math.abs(Math.sin(t / 130 + i)) * 2 : 0;
      list.push({
        d: depthOf(tx + 0.5, ty + 0.5) + 0.5,
        draw: () => {
          const p = center(tx, ty);
          shadow(ctx, p.x, p.y + 6, 9 + 4 * k, 3.5);
          spr(
            ctx,
            childImage(a, f.now, i, true),
            p.x,
            p.y + 8 - hop,
            hgt,
            -Math.sin(ang) * sgn < 0,
          );
        },
      });
    });
  }
  if (s.visitor && (s.visitor.kind === 'trader' || s.visitor.kind === 'caravan')) {
    const fire = s.buildings[0];
    list.push({
      d: depthOf(fire.x + 2.5, fire.y + 2.5),
      draw: () => {
        const p = center(fire.x + 2, fire.y + 2);
        shadow(ctx, p.x, p.y + 6, 22, 8);
        spr(ctx, a.get('npc_trader'), p.x, p.y + 8, 84, false);
      },
    });
  }
  if (a.animated)
    for (const l of lanternSpots(s, map.w))
      if (inView(l.x, l.y))
        list.push({
          d: depthOf(l.x + 0.5, l.y + 0.5),
          draw: () => {
            const p = center(l.x - 0.5, l.y - 0.5);
            shadow(ctx, p.x, p.y + 6, 7, 3, 0.25);
            spr(ctx, a.get(l.lit ? 'prop_lantern_lit' : 'prop_lantern'), p.x, p.y + 8, 58, false);
          },
        });
  {
    // a wooden pier at the river bank once traders come by water
    const pier = hasCapability(s, 'trade') ? findPier(map, s.buildings[0]) : null;
    if (
      pier &&
      inView(pier.x, pier.y) &&
      s.revealed[pier.y * map.w + pier.x] === '1' &&
      a.get('prop_pier')
    )
      list.push({
        d: depthOf(pier.x + 0.5, pier.y + 0.5) - 0.1,
        draw: () => {
          const p = center(pier.x, pier.y);
          spr(ctx, a.get('prop_pier'), p.x, p.y + 21, 72, true);
        },
      });
  }
  // soft painted smoke and dust: translucent puffs that rise and fade (no pixel-art sheets, so nothing clashes with the 3D look)
  if (mid && f.animate) {
    const fire = s.buildings[0];
    {
      const p = center(fire.x, fire.y);
      list.push({
        d: depthOf(fire.x + 1, fire.y + 1),
        draw: () => smoke(ctx, a, p.x + 4, p.y - 18, f.now, 4, 80, 34, 0.22, 1),
      });
    }
    for (const b of s.buildings) {
      if (!inView(b.x, b.y, b.w, b.h)) continue;
      const p = project((b.x + b.w / 2) * TILE, (b.y + b.h / 2) * TILE);
      if (b.state === 'site' && b.workers > 0)
        list.push({
          d: depthOf(b.x + b.w, b.y + b.h),
          draw: () => puffs(ctx, p.x, p.y + 6, f.now + b.x * 90, 4, 26, 7, 0.28, 0.45, '#d9c7a0'),
        });
      else if (
        b.state === 'done' &&
        (b.kind === 'house' ||
          b.kind === 'shelter' ||
          b.kind === 'forge' ||
          b.kind === 'pottery_kiln')
      )
        list.push({
          d: depthOf(b.x + b.w, b.y + b.h) + 0.3,
          draw: () => smoke(ctx, a, p.x + 12, p.y - 52, f.now + b.x * 130, 3, 50, 22, 0.16, 0.8),
        });
    }
  }
  list.sort((p, q) => p.d - q.d);
  for (const d of list) d.draw();

  // Enhanced discovery ring animation with warm pulse and particle aura
  const lastFind = [...s.events].reverse().find((e) => e.kind === 'discovery');
  if (lastFind && s.tick - lastFind.tick < 100 && f.animate) {
    const fire = s.buildings[0];
    const k = (s.tick - lastFind.tick) / 100;
    const o = project((fire.x + 0.5) * TILE, (fire.y + 0.5) * TILE);
    ctx.strokeStyle = `rgba(255,160,60,${(0.9 * (1 - k)).toFixed(2)})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, (12 + k * 80) * 1.4, (12 + k * 80) * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,230,120,${(0.6 * (1 - k)).toFixed(2)})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(o.x, o.y, (6 + k * 50) * 1.4, (6 + k * 50) * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // flood tint / warning
  if (s.hazard && (s.hazard.phase === 'active' || s.hazard.phase === 'warned')) {
    for (let y = Math.max(0, y0); y < Math.min(map.h, y1); y++)
      for (let x = Math.max(0, x0); x < Math.min(map.w, x1); x++) {
        const t = tileAt(map, x, y);
        if (t === 'water' || t === null) continue;
        let near = false;
        for (let dy = -2; dy <= 2 && !near; dy++)
          for (let dx = -2; dx <= 2; dx++)
            if (tileAt(map, x + dx, y + dy) === 'water') {
              near = true;
              break;
            }
        if (!near) continue;
        if (s.hazard.phase === 'active') {
          ctx.fillStyle = 'rgba(40,110,170,0.38)';
          tileDiamond(ctx, x, y);
          ctx.fill();
          if (isoHash(x, y, 5) % 4 === 0) {
            const q = center(x, y);
            groundSprite(ctx, a, 'puddle', q.x, q.y + 9, 44);
          }
        } else {
          ctx.strokeStyle = 'rgba(255,193,7,0.55)';
          ctx.lineWidth = 1;
          tileDiamond(ctx, x, y);
          ctx.stroke();
        }
      }
  }
  for (const n of s.notes) {
    if (!inView(n.x, n.y)) continue;
    const p = center(n.x, n.y);
    ctx.fillStyle = '#E9E5DD';
    ctx.fillRect(p.x - 1, p.y - 30, 2, 32);
    ctx.fillStyle = '#C4642C';
    ctx.beginPath();
    ctx.moveTo(p.x + 1, p.y - 30);
    ctx.lineTo(p.x + 16, p.y - 25);
    ctx.lineTo(p.x + 1, p.y - 20);
    ctx.fill();
  }
  // fog of war: unseen ground is dark and soft-edged
  ctx.fillStyle = 'rgba(8,10,8,0.88)';
  ctx.beginPath(); // one path: neighbouring diamonds never double the alpha, so no grid shows through
  for (let y = Math.max(0, y0); y < Math.min(map.h, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(map.w, x1); x++)
      if (s.revealed[y * map.w + x] !== '1') {
        const p = center(x, y);
        ctx.moveTo(p.x, p.y - 17);
        ctx.lineTo(p.x + 33, p.y);
        ctx.lineTo(p.x, p.y + 17);
        ctx.lineTo(p.x - 33, p.y);
        ctx.closePath();
      }
  ctx.fill('nonzero');

  if (f.ghost) {
    const def = BUILDINGS[f.ghost.kind];
    ctx.fillStyle = f.ghost.valid
      ? f.ghost.far
        ? 'rgba(255,193,7,0.38)'
        : 'rgba(76,175,80,0.38)'
      : 'rgba(229,57,53,0.42)';
    tileDiamond(ctx, f.ghost.x, f.ghost.y, def.footprint.w, def.footprint.h);
    ctx.fill();
    ctx.strokeStyle = f.ghost.valid ? (f.ghost.far ? '#ffc107' : '#66bb6a') : '#ef5350';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (f.ghost.valid) {
      // a faint preview of the finished building
      const fake = {
        id: 'ghost',
        kind: f.ghost.kind,
        x: f.ghost.x,
        y: f.ghost.y,
        w: def.footprint.w,
        h: def.footprint.h,
        state: 'done',
        progress: 1,
        paid: {},
        workers: 0,
      } as BuildingState;
      const img = buildingSprite(a, fake, s);
      if (img) {
        const cp = project((fake.x + fake.w / 2) * TILE, (fake.y + fake.h / 2) * TILE);
        const span = fake.w + fake.h;
        spr(ctx, img, cp.x, cp.y + span * 8 * 0.82, Math.min(span * 36, 190), true, false, 0.5);
      }
    }
  }
  if (f.hover && !same(f.hover, f.selected))
    outlineIso(ctx, f.hover, s, 'rgba(233,229,221,0.7)', 1.5, f.alpha);
  for (const selItem of f.selectedHits ?? (f.selected ? [f.selected] : [])) {
    outlineIso(ctx, selItem, s, '#C4642C', 2.5, f.alpha);
  }
  // Right-click order pings + rally points (visual only; never drives the sim).
  for (const ping of s.orderPings ?? []) {
    const age = s.tick - ping.startedTick;
    const k = Math.max(0, 1 - age / 90);
    if (k <= 0) continue;
    const c = project((ping.x + 0.5) * TILE, (ping.y + 0.5) * TILE);
    const r = 10 + (1 - k) * 18;
    ctx.strokeStyle =
      ping.kind === 'rally'
        ? `rgba(102,187,106,${(0.85 * k).toFixed(3)})`
        : `rgba(255,209,102,${(0.9 * k).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c.x - 6, c.y);
    ctx.lineTo(c.x + 6, c.y);
    ctx.moveTo(c.x, c.y - 6);
    ctx.lineTo(c.x, c.y + 6);
    ctx.stroke();
  }
  for (const b of s.buildings) {
    if (!b.rallyPoint) continue;
    const c = project((b.rallyPoint.x + 0.5) * TILE, (b.rallyPoint.y + 0.5) * TILE);
    ctx.strokeStyle = 'rgba(102,187,106,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x - 10, c.y - 10, 20, 20);
    ctx.fillStyle = 'rgba(102,187,106,0.9)';
    ctx.fillRect(c.x - 2, c.y - 2, 4, 4);
  }
  for (const p of fxFrame(map, s, f.now, f.animate, { x0, x1, y0, y1 }, f.quality)) {
    const q = project(p.x * TILE, p.y * TILE);
    drawFx(ctx, p, q.x, q.y - p.z * 36, 24);
  }
  if (a.animated)
    for (const c of critterList(map, s, f.now, f.animate, f.quality)) {
      const img = a.get(c.key);
      if (img) {
        const q = project(c.x * TILE, c.y * TILE);
        spr(ctx, img, q.x, q.y - c.z * 36, c.size * 66, true, c.flip);
      }
    }
  ctx.restore();

  // night, weather and dawn: screen-space, shared with the legacy view
  const t = (s.tick % DAY_TICKS) / DAY_TICKS;
  const start = 1 - NIGHT_FRACTION;
  const night = t >= start ? Math.min(1, (t - start) / 0.06, (1 - t) / 0.04) : 0;
  weatherIso(ctx, s, view, f.now, f.quality, f.animate);
  if (night > 0) {
    ctx.fillStyle = `rgba(14,22,56,${(0.36 * night).toFixed(3)})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  if (t < 0.06) {
    ctx.fillStyle = `rgba(255,190,120,${((1 - t / 0.06) * 0.12).toFixed(3)})`;
    ctx.fillRect(0, 0, view.w, view.h);
  }
  // soft vignette keeps the eye on the diorama
  const vg = ctx.createRadialGradient(
    view.w / 2,
    view.h / 2,
    Math.min(view.w, view.h) * 0.45,
    view.w / 2,
    view.h / 2,
    Math.max(view.w, view.h) * 0.8,
  );
  vg.addColorStop(0, 'rgba(12,13,14,0)');
  vg.addColorStop(1, 'rgba(12,13,14,0.45)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, view.w, view.h);
}
