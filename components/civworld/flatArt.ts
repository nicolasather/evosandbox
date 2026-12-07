import { isWater, tileAt, type WorldMap } from '@/lib/civ/world';
import type { IsoAssets } from './isoAssets';
import { isoHash } from './renderIso';

/* The v4 sprites were painted for the isometric view. The top-down views (classic and the 3D ground) need the flat ground art seen from above:
   each tile diamond is turned into a square. Pure canvas code, no three.js, so the classic view can use it without loading the 3D engine. */

type Img = HTMLImageElement | HTMLCanvasElement;
const imgSize = (i: Img) => ({ w: (i as HTMLImageElement).naturalWidth || i.width, h: (i as HTMLImageElement).naturalHeight || i.height });

/** Draw the diamond of `img` centred at (ax, ay) with half-width `halfW` (and half-height halfW / 2) into the S x S cell at (cx, cy),
    inflated a little so neighbouring cells overlap and no seam shows. */
export function diamondToCell(ctx: CanvasRenderingContext2D, img: Img, ax: number, ay: number, halfW: number, cx: number, cy: number, S: number, mirror = false, inflate = 1.09) {
  const hh = halfW / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(cx, cy, S, S); ctx.clip();
  ctx.translate(cx + S / 2, cy + S / 2); ctx.scale(inflate, inflate); ctx.translate(-S / 2, -S / 2);
  // u runs along +x (down-right on screen), v along +y (down-left); the cell is (u, v) in [0, 1]
  ctx.transform(S / (2 * halfW), -S / (2 * halfW), S / (2 * hh), S / (2 * hh), S * (0.5 - ax / (2 * halfW) - ay / (2 * hh)), S * (0.5 + ax / (2 * halfW) - ay / (2 * hh)));
  if (mirror) { ctx.translate(ax, 0); ctx.scale(-1, 1); ctx.translate(-ax, 0); }
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

/** A canvas holding one ground decal (a puddle, say) as a square top view. */
export function decalCanvas(img: Img, S = 128): HTMLCanvasElement {
  const { w, h } = imgSize(img);
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); if (x) diamondToCell(x, img, w / 2, h * 0.5, w / 2, 0, 0, S, false, 1);
  return c;
}

/** Paint every tile of the map seen from above: land into `land` (water tiles get `bed` there), water and shore foam into `water`.
    Season tint follows the diorama (`si`: -1 spring/summer, 0 autumn, 1 winter). `S` is the cell size in px. Returns false when the tile art is missing. */
/** Paint just the water tiles (the animated frame of the water / shore foam art) into `ctx`; the land is untouched. */
export function paintWaterTiles(ctx: CanvasRenderingContext2D, map: WorldMap, A: IsoAssets, S: number, fallback?: (x: number, y: number) => string) {
  const put = (key: string, x: number, y: number, mirror = false) => {
    const img = A.get(key); const sz = A.sizes[key]; if (!img || !sz) return false;
    diamondToCell(ctx, img, sz.ax ?? sz.w / 2, sz.ay ?? 32, sz.w / 2, x * S, y * S, S, mirror); return true;
  };
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    if (map.terrain[y * map.w + x] !== 'water') continue;
    const upLand = !isWater(tileAt(map, x, y - 1)); const leftLand = !isWater(tileAt(map, x - 1, y));
    const key = upLand && leftLand ? 'foam_corner' : leftLand || upLand ? 'foam_straight' : 'tile_water';
    if (!put(key, x, y, upLand && !leftLand) && !put('tile_water', x, y) && fallback) { ctx.fillStyle = fallback(x, y); ctx.fillRect(x * S, y * S, S, S); }
  }
}

export function paintGround(land: CanvasRenderingContext2D, water: CanvasRenderingContext2D, map: WorldMap, A: IsoAssets, si: number, S: number, bed: string, fallback: (t: string, x: number, y: number) => string): boolean {
  if (!A.get('tile_grass_0')) return false;
  const tile = (ctx: CanvasRenderingContext2D, key: string, x: number, y: number, mirror = false) => {
    const img = A.get(key); const sz = A.sizes[key]; if (!img || !sz) return false;
    diamondToCell(ctx, img, sz.ax ?? sz.w / 2, sz.ay ?? 32, sz.w / 2, x * S, y * S, S, mirror); return true;
  };
  const tint = si === 0 ? 'rgba(168,128,40,0.36)' : si === 1 ? 'rgba(232,240,240,0.6)' : '';
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const t = map.terrain[y * map.w + x]; const h = isoHash(x, y);
    if (t === 'water') {
      land.fillStyle = bed; land.fillRect(x * S, y * S, S, S);
      continue; // painted below by paintWaterTiles
    }
    const key = t === 'grass' ? `tile_grass_${h % 5}` : t === 'dirt' ? 'tile_dirt' : t === 'path' ? 'tile_cobble' : h % 3 === 0 ? 'tile_sand_1' : 'tile_sand';
    if (!tile(land, key, x, y)) { land.fillStyle = fallback(t, x, y); land.fillRect(x * S, y * S, S, S); }
    if (t === 'grass' && tint) { land.fillStyle = tint; land.fillRect(x * S, y * S, S, S); }
  }
  paintWaterTiles(water, map, A, S, (x, y) => fallback('water', x, y));
  if (A.gloss) { const W = map.w * S; const H = map.h * S; const g = land.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,248,230,0.14)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(10,20,40,0.10)'); land.fillStyle = g; land.fillRect(0, 0, W, H); }
  return true;
}

export interface DecorItem { key: string; img: Img; x: number; z: number; px: number; flat: boolean; tile: number }

/** Small painted ground details (flowers, reeds, snow, fallen leaves, puddles), seeded per tile exactly as in the sprite view.
    (x, z) is the position in tiles; `px` the sprite's width in diorama px. */
export function decorList(map: WorldMap, A: IsoAssets, si: number): DecorItem[] {
  const out: DecorItem[] = [];
  const put = (key: string, x: number, z: number, px: number, tile: number, flat = false) => { const img = A.get(key); if (img) out.push({ key, img, x, z, px, flat, tile }); };
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const t = map.terrain[y * map.w + x]; const hh = isoHash(x, y, 77); const tile = y * map.w + x;
    const px = x + 0.5 + (((hh >> 8) % 17) - 8) / 17 * 0.7; const pz = y + 0.5 + (((hh >> 12) % 5) - 2) / 5 * 0.5;
    const nearWater = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isWater(tileAt(map, x + dx, y + dy)));
    if (t === 'grass') {
      if (si === 1) { if (hh % 11 === 2) put('snow_pile', px, pz, 40, tile); }
      else if (si === 0) { if (hh % 9 === 2) put('leaf_pile', px, pz, 46, tile); else if (hh % 23 === 5) put('puddle', px, pz, 52, tile, true); }
      else if (hh % 8 === 3) put(`flowers_${(hh >> 4) % 4}`, px, pz, 34, tile);
      if (nearWater && hh % 4 === 1) put(`reeds_${(hh >> 3) % 2}`, px, pz, 28, tile);
    } else if (t === 'sand' && (nearWater || hh % 3 === 0) && hh % 2 === 0) put(`reeds_${(hh >> 3) % 2}`, px, pz, 28, tile);
  }
  return out;
}
