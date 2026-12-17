import { clamp, easeInOutCubic } from '@/lib/world/geo';

/* EARTH VIEW MATH: rotation, zoom, focus and transitions for a flat world picture (equirectangular), with no DOM and no pictures of
   its own. It only moves a camera over whatever picture the owner supplied. Pure, so it is fully testable. */

export interface EarthView {
  /** longitude at the centre of the screen, degrees, wrapped to [-180, 180) */
  lon: number;
  /** latitude at the centre, degrees; limited so the picture always fills the screen */
  lat: number;
  /** 1 = the whole map fits the stage height; larger = closer */
  zoom: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 6;
export const HOME: EarthView = { lon: 0, lat: 0, zoom: 1 };
/** auto-rotation speed, degrees of longitude per second (slow on purpose) */
export const AUTO_ROTATE_DEG_PER_S = 3;
export const TRANSITION_MS = 1200;

export const wrapLon = (lon: number): number => { const x = ((lon + 180) % 360 + 360) % 360 - 180; return x; };
export const clampZoom = (z: number): number => clamp(Number.isFinite(z) ? z : 1, MIN_ZOOM, MAX_ZOOM);
/** At zoom z only 180/z degrees of latitude are visible, so the centre may move at most 90 - 90/z from the equator. */
export const maxLat = (zoom: number): number => 90 - 90 / clampZoom(zoom);
export const clampLat = (lat: number, zoom: number): number => clamp(Number.isFinite(lat) ? lat : 0, -maxLat(zoom), maxLat(zoom));

export function normalise(v: EarthView): EarthView {
  const zoom = clampZoom(v.zoom);
  return { lon: wrapLon(Number.isFinite(v.lon) ? v.lon : 0), lat: clampLat(v.lat, zoom), zoom };
}

export const rotateBy = (v: EarthView, dLon: number, dLat = 0): EarthView => normalise({ ...v, lon: v.lon + dLon, lat: v.lat + dLat });
export const zoomBy = (v: EarthView, factor: number): EarthView => normalise({ ...v, zoom: v.zoom * factor });
export const autoRotate = (v: EarthView, dtSec: number, degPerS = AUTO_ROTATE_DEG_PER_S): EarthView => rotateBy(v, dtSec * degPerS);
export const focusOn = (lat: number, lon: number, zoom = 3): EarthView => normalise({ lon, lat, zoom });

/** Interpolates two views. Longitude takes the SHORT way round the globe (170 -> -170 crosses the date line, not the whole map). */
export function lerpView(a: EarthView, b: EarthView, t: number): EarthView {
  const k = easeInOutCubic(clamp(t, 0, 1));
  const dLon = wrapLon(b.lon - a.lon);
  // zoom in the log domain so zooming feels even
  const zoom = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * k);
  return normalise({ lon: a.lon + dLon * k, lat: a.lat + (b.lat - a.lat) * k, zoom });
}

/** Layout of the three-tile panorama layer for CSS: size and translation as percentages (derivation in docs/EARTH_FRAMEWORK.md).
 *  The layer is 3 tiles wide so rotation never shows an edge. */
export function layerLayout(v: EarthView): { widthPct: number; heightPct: number; txPct: number; tyPct: number } {
  const n = normalise(v);
  const fx = (n.lon + 180) / 360;
  const fy = (90 - n.lat) / 180;
  return {
    widthPct: 300 * n.zoom,
    heightPct: 100 * n.zoom,
    txPct: ((1 / (2 * n.zoom)) - 1 - fx) / 3 * 100,
    tyPct: ((1 / (2 * n.zoom)) - fy) * 100,
  };
}

/** Where a place sits inside the layer, in percent, for tile 0, 1 or 2. */
export function pinInLayer(lat: number, lon: number, tile: 0 | 1 | 2): { leftPct: number; topPct: number } {
  return { leftPct: (tile + (wrapLon(lon) + 180) / 360) / 3 * 100, topPct: ((90 - clamp(lat, -90, 90)) / 180) * 100 };
}

/** Degrees of longitude and latitude per screen pixel at this zoom, for dragging. */
export function degPerPixel(stageW: number, stageH: number, zoom: number): { lon: number; lat: number } {
  const z = clampZoom(zoom);
  return { lon: 360 / Math.max(1, stageW * z), lat: 180 / Math.max(1, stageH * z) };
}
