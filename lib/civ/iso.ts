import type { Camera, Size } from './camera';
import { clampZoom } from './camera';

/* Isometric (2:1 dimetric, about 26.6 degrees from horizontal, drawn as a 64x32 tile diamond) view of the SAME world grid.
   The simulation still lives in legacy world pixels (a tile is 32 px); this module only maps those to and from the screen,
   so hit testing, placement and save data are unchanged. Pure functions: unit-tested without a canvas. */

export const ISO_TW = 64; // projected tile width
export const ISO_TH = 32; // projected tile height
export const ISO_START_ZOOM = 1.5;

export interface Pt { x: number; y: number }

/** World px (wx right, wy down) to projected px. A step of one tile (32 px) in x gives (+32, +16); in y gives (-32, +16). */
export const project = (wx: number, wy: number): Pt => ({ x: wx - wy, y: (wx + wy) / 2 });
export const unproject = (px: number, py: number): Pt => ({ x: (px + 2 * py) / 2, y: (2 * py - px) / 2 });

/** A screen-space movement (already divided by zoom) as the world movement that produces it. */
export const screenDeltaToWorld = (dx: number, dy: number): Pt => unproject(dx, dy);

export function isoScreenToWorld(c: Camera, view: Size, sx: number, sy: number): Pt {
  const p0 = project(c.cx, c.cy);
  return unproject(p0.x + (sx - view.w / 2) / c.zoom, p0.y + (sy - view.h / 2) / c.zoom);
}

export function isoWorldToScreen(c: Camera, view: Size, wx: number, wy: number): Pt {
  const p0 = project(c.cx, c.cy);
  const p = project(wx, wy);
  return { x: view.w / 2 + (p.x - p0.x) * c.zoom, y: view.h / 2 + (p.y - p0.y) * c.zoom };
}

/** The map's outline on the projected plane: a rhombus, bounded by this box. */
export const isoBounds = (map: Size) => ({ minX: -map.h, maxX: map.w, minY: 0, maxY: (map.w + map.h) / 2 });

/** Keep the view over the diorama: centred when it fits, otherwise its edge cannot leave the screen (with a little slack). */
export function isoClampCamera(c: Camera, view: Size, map: Size, slack = 80): Camera {
  const b = isoBounds(map);
  const p = project(c.cx, c.cy);
  const fix = (v: number, half: number, lo: number, hi: number) => (half * 2 >= hi - lo + 2 * slack ? (lo + hi) / 2 : Math.min(hi + slack - half, Math.max(lo - slack + half, v)));
  const px = fix(p.x, view.w / c.zoom / 2, b.minX, b.maxX);
  const py = fix(p.y, view.h / c.zoom / 2, b.minY, b.maxY);
  const w = unproject(px, py);
  return { zoom: c.zoom, cx: Math.min(map.w, Math.max(0, w.x)), cy: Math.min(map.h, Math.max(0, w.y)) };
}

export function isoZoomAt(c: Camera, view: Size, map: Size, nextZoom: number, sx: number, sy: number): Camera {
  const z = clampZoom(nextZoom);
  if (z === c.zoom) return c;
  const before = project(isoScreenToWorld(c, view, sx, sy).x, isoScreenToWorld(c, view, sx, sy).y);
  const mid = { x: before.x - (sx - view.w / 2) / z, y: before.y - (sy - view.h / 2) / z };
  const w = unproject(mid.x, mid.y);
  return isoClampCamera({ zoom: z, cx: w.x, cy: w.y }, view, map);
}

/** Depth for painter's-algorithm sorting: things nearer the viewer (larger x + y) are drawn later. */
export const depthOf = (tx: number, ty: number) => tx + ty;

/** The four corners of a tile footprint on screen, clockwise from the top: for outlines, ghosts and highlights. */
export function footprintCorners(tx: number, ty: number, tw: number, th: number, tile = 32): Pt[] {
  return [project(tx * tile, ty * tile), project((tx + tw) * tile, ty * tile), project((tx + tw) * tile, (ty + th) * tile), project(tx * tile, (ty + th) * tile)];
}
