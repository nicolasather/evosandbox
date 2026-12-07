import type { BuildingState, Citizen, CivState, NodeState } from '@/lib/civ/types';
import { TILE, type WorldMap } from '@/lib/civ/world';
import { decalCanvas, decorList, paintGround } from './flatArt';
import type { IsoAssets } from './isoAssets';
import { nightOf } from './fx';
import { buildingSprite, buildingWidthPx, citizenSprite, FLAT_KINDS, resourceSpriteKey, resourceWidthPx, treeHeightPx, treeSprite } from './renderIso';

/* The v4 painted art in the classic top-down view. The sprites are drawn for a tile 64 px wide; here a tile is 32 px, so every size is halved.
   Each function returns false (or null) when its sprite is missing, and the caller falls back to the old pixel art. */

const K = TILE / 64;
type Img = HTMLImageElement | HTMLCanvasElement;

function spr(ctx: CanvasRenderingContext2D, img: Img | null, bx: number, by: number, size: number, byWidth: boolean, flip = false, alpha = 1): { x0: number; y0: number; x1: number; y1: number } | null {
  if (!img) return null;
  const k = byWidth ? size / img.width : size / img.height; const w = img.width * k; const h = img.height * k;
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = alpha;
  if (flip) { ctx.translate(bx, 0); ctx.scale(-1, 1); ctx.translate(-bx, 0); }
  ctx.drawImage(img, bx - w / 2, by - h, w, h);
  ctx.restore();
  return { x0: bx - w / 2, y0: by - h, x1: bx + w / 2, y1: by };
}
const shadow = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a = 0.26) => { ctx.fillStyle = `rgba(30,22,12,${a})`; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };

/** Resolution of the cached ground layer relative to the classic view (the painted tiles are far sharper than 32 px). */
export const GROUND_SCALE = 2;
export const artStamp = (a: IsoAssets | null): string => (!a || !a.get('tile_grass_0') ? 'p' : a.total > 0 && a.loaded >= a.total ? 'f' : String(Math.floor(a.loaded / 20)));

/** The whole map as one top-down canvas of painted tiles, shore foam and ground details; null when the tile art is not loaded yet. */
export function buildArtGround(m: WorldMap, a: IsoAssets, si: number): HTMLCanvasElement | null {
  if (!a.get('tile_grass_0') || typeof document === 'undefined') return null;
  const S = TILE * GROUND_SCALE;
  const c = document.createElement('canvas'); c.width = m.w * S; c.height = m.h * S;
  const ctx = c.getContext('2d'); if (!ctx) return null;
  ctx.imageSmoothingQuality = 'high';
  const base: Record<string, string> = { grass: '#687448', dirt: '#8B6A49', path: '#A7835B', sand: '#C9B27F', water: '#526D73' };
  if (!paintGround(ctx, ctx, m, a, si, S, '#245b7d', t => base[t] ?? '#687448')) return null;
  const decals = new Map<Img, HTMLCanvasElement>();
  for (const d of decorList(m, a, si)) {
    if (d.flat) {
      let dc = decals.get(d.img); if (!dc) { dc = decalCanvas(d.img); decals.set(d.img, dc); }
      const w = (d.px / 64) * S; ctx.globalAlpha = 0.9; ctx.drawImage(dc, d.x * S - w / 2, d.z * S - w / 2, w, w); ctx.globalAlpha = 1;
    } else spr(ctx, d.img, d.x * S, d.z * S + 0.12 * S, d.px * K * GROUND_SCALE, true);
  }
  return c;
}

/** A tree, rock or bush. Game animals keep their old pixel art (v4 has none), so they return false. */
export function drawNodeArt(ctx: CanvasRenderingContext2D, a: IsoAssets, n: NodeState, season: number): boolean {
  if (n.kind === 'game') { const d = a.get('critter_deer'); if (!d || n.amount <= 0) return false; return !!spr(ctx, d, n.x * TILE + TILE / 2, (n.y + 1) * TILE - 2, 40 * K, true, n.x % 2 === 0); }
  const bx = n.x * TILE + TILE / 2; const by = (n.y + 1) * TILE - 2;
  if (n.kind === 'tree') {
    if (n.amount <= 0) return !!spr(ctx, a.get('res_stump'), bx, by, 46 * K, true);
    const img = treeSprite(a, n.x, n.y, season).img; if (!img) return false;
    shadow(ctx, bx + 2, by - 1, 11, 4); return !!spr(ctx, img, bx, by + 1, treeHeightPx(n.x, n.y) * K, false);
  }
  const img = a.get(resourceSpriteKey(n.kind, n.max > 0 ? n.amount / n.max : 0)); if (!img) return false;
  shadow(ctx, bx, by - 1, 11, 4); return !!spr(ctx, img, bx, by + 1, resourceWidthPx(n.kind) * K, true);
}

/** A building (or the campfire) standing on its footprint, with the construction strip while it is a site. */
export function drawBuildingArt(ctx: CanvasRenderingContext2D, a: IsoAssets, s: CivState, b: BuildingState, now: number, animate: boolean): boolean {
  const px = b.x * TILE; const py = b.y * TILE; const w = b.w * TILE; const h = b.h * TILE; const cx = px + w / 2;
  a.setClock(animate ? now : 0, nightOf(s));
  if (b.kind === 'campfire') {
    const img = a.first('fire_loop', 'fire_2'); if (!img) return false;
    shadow(ctx, cx, py + h - 4, 17, 6.5, 0.3); return !!spr(ctx, img, cx, py + h + 3, 43, true);
  }
  const img = buildingSprite(a, b, s); if (!img) return false;
  const site = b.state === 'site'; const flat = FLAT_KINDS.has(b.kind); const span = b.w + b.h;
  const wpx = buildingWidthPx(b) * K; const ih = (img.height / img.width) * wpx;
  const by = flat ? py + h / 2 + ih / 2 : py + h - 1;
  if (!flat) shadow(ctx, cx + 3, py + h - 3, span * 8.5, span * 3.2, 0.24);
  spr(ctx, img, cx, by, wpx, true, false, site ? 0.8 + 0.2 * b.progress : 1);
  if (b.kind === 'storage' && !site) {
    const st = s.stock as unknown as Record<string, number>;
    if ((st.wood ?? 0) > 5) spr(ctx, a.get('prop_woodpile'), cx - span * 8.5, by + 3, 17, true);
    if ((st.stone ?? 0) > 5) spr(ctx, a.get('prop_stonepile'), cx + span * 8.5, by + 4, 15, true);
  }
  if (site) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(px + 2, py - 6, w - 4, 5);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(px + 3, py - 5, Math.round((w - 6) * b.progress), 3);
  } else if (b.kind === 'workshop' && b.note) { ctx.fillStyle = '#e07a5f'; ctx.fillRect(px + w - 9, py - 12, 7, 7); }
  return true;
}

/** A villager in the pose, direction and walk cycle of the sprite view. Returns the sprite's top (for the emote above it), or null when it has no sprite. */
export function drawCitizenArt(ctx: CanvasRenderingContext2D, a: IsoAssets, s: CivState, c: Citizen, alpha: number, now: number, animate: boolean): number | null {
  const sp = citizenSprite(a, c, s, now, animate); if (!sp.img) return null;
  const ix = c.px + (c.x - c.px) * alpha; const iy = c.py + (c.y - c.py) * alpha;
  const fx = Math.round(ix * TILE + TILE / 2); const fy = Math.round((iy + 1) * TILE - 2);
  shadow(ctx, fx, fy, 8, 3, 0.3);
  return spr(ctx, sp.img, fx, fy - sp.bob * K, sp.h * K, false, sp.flip)?.y0 ?? null;
}
