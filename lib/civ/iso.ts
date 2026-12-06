import type { Camera, Size } from './camera';
import { clampZoom } from './camera';

/* Isometric (2:1 dimetric, about 26.6 degrees from horizontal, drawn as a 64x32 tile diamond) view of the SAME world grid.
   The simulation still lives in legacy world pixels (a tile is 32 px); this module only maps those to and from the screen,
   so hit testing, placement and save data are unchanged. Pure functions: unit-tested without a canvas. */

export const ISO_TW = 64; // projected tile width
export const ISO_TH = 32; // projected tile height
export const ISO_START_ZOOM = 1.5;

/** The sprite diorama is a 2:1 dimetric view: vertical squash 0.5, i.e. 30 degrees above the horizon.
    The real 3D view looks down at GL_ELEV_DEG degrees (spec: 35-45); its ground plane squashes by sin(elevation).
    Every function below takes that squash as `t`, so one set of camera maths serves both views. */
export const ISO_T = 0.5;
export const GL_ELEV_DEG = 38;
export const GL_T = Math.sin((GL_ELEV_DEG * Math.PI) / 180);

export interface Pt { x: number; y: number }

/** World px (wx right, wy down) to projected px. A step of one tile (32 px) in x gives (+32, +16); in y gives (-32, +16). */
export const project = (wx: number, wy: number, t = ISO_T): Pt => ({ x: wx - wy, y: (wx + wy) * t });
export const unproject = (px: number, py: number, t = ISO_T): Pt => ({ x: (px + py / t) / 2, y: (py / t - px) / 2 });

/** A screen-space movement (already divided by zoom) as the world movement that produces it. */
export const screenDeltaToWorld = (dx: number, dy: number, t = ISO_T): Pt => unproject(dx, dy, t);

export function isoScreenToWorld(c: Camera, view: Size, sx: number, sy: number, t = ISO_T): Pt {
  const p0 = project(c.cx, c.cy, t);
  return unproject(p0.x + (sx - view.w / 2) / c.zoom, p0.y + (sy - view.h / 2) / c.zoom, t);
}

export function isoWorldToScreen(c: Camera, view: Size, wx: number, wy: number, t = ISO_T): Pt {
  const p0 = project(c.cx, c.cy, t);
  const p = project(wx, wy, t);
  return { x: view.w / 2 + (p.x - p0.x) * c.zoom, y: view.h / 2 + (p.y - p0.y) * c.zoom };
}

/** The map's outline on the projected plane: a rhombus, bounded by this box. */
export const isoBounds = (map: Size, t = ISO_T) => ({ minX: -map.h, maxX: map.w, minY: 0, maxY: (map.w + map.h) * t });

/** Keep the view over the diorama: centred when it fits, otherwise its edge cannot leave the screen (with a little slack). */
export function isoClampCamera(c: Camera, view: Size, map: Size, slack = 80, t = ISO_T): Camera {
  const b = isoBounds(map, t);
  const p = project(c.cx, c.cy, t);
  const fix = (v: number, half: number, lo: number, hi: number) => (half * 2 >= hi - lo + 2 * slack ? (lo + hi) / 2 : Math.min(hi + slack - half, Math.max(lo - slack + half, v)));
  const px = fix(p.x, view.w / c.zoom / 2, b.minX, b.maxX);
  const py = fix(p.y, view.h / c.zoom / 2, b.minY, b.maxY);
  const w = unproject(px, py, t);
  return { zoom: c.zoom, cx: Math.min(map.w, Math.max(0, w.x)), cy: Math.min(map.h, Math.max(0, w.y)) };
}

export function isoZoomAt(c: Camera, view: Size, map: Size, nextZoom: number, sx: number, sy: number, t = ISO_T): Camera {
  const z = clampZoom(nextZoom);
  if (z === c.zoom) return c;
  const under = isoScreenToWorld(c, view, sx, sy, t);
  const before = project(under.x, under.y, t);
  const mid = { x: before.x - (sx - view.w / 2) / z, y: before.y - (sy - view.h / 2) / z };
  const w = unproject(mid.x, mid.y, t);
  return isoClampCamera({ zoom: z, cx: w.x, cy: w.y }, view, map, 80, t);
}

/** Depth for painter's-algorithm sorting: things nearer the viewer (larger x + y) are drawn later. */
export const depthOf = (tx: number, ty: number) => tx + ty;

/** The four corners of a tile footprint on screen, clockwise from the top: for outlines, ghosts and highlights. */
export function footprintCorners(tx: number, ty: number, tw: number, th: number, tile = 32, t = ISO_T): Pt[] {
  return [project(tx * tile, ty * tile, t), project((tx + tw) * tile, ty * tile, t), project((tx + tw) * tile, (ty + th) * tile, t), project(tx * tile, (ty + th) * tile, t)];
}
