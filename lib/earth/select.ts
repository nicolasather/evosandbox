import type { EarthAsset } from './manifest';

/* Which supplied asset to show. Pure scoring over what the manifest says; nothing is ever created. Returns null when the owner
   has supplied nothing that fits, and the view then says so honestly instead of drawing a stand-in picture. */

export interface EarthMoment { eraId?: string; year?: number; itemId?: string; lat?: number; lon?: number }

export function scoreAsset(a: EarthAsset, m: EarthMoment): number {
  const an = a.anchor;
  if (!an) return 1; // a general picture of Earth: usable anywhere, loses to anything specific
  let s = 1;
  if (an.itemId) { if (an.itemId === m.itemId) s += 100; else return 0; }
  if (an.eraId) { if (an.eraId === m.eraId) s += 20; else return 0; }
  if (an.fromYear !== undefined || an.toYear !== undefined) {
    if (m.year === undefined) return 0;
    if ((an.fromYear !== undefined && m.year < an.fromYear) || (an.toYear !== undefined && m.year > an.toYear)) return 0;
    s += 10;
  }
  if (an.lat !== undefined && an.lon !== undefined) {
    if (m.lat === undefined || m.lon === undefined) return 0;
    const d = Math.hypot(an.lat - m.lat, (an.lon - m.lon) * Math.cos((m.lat * Math.PI) / 180));
    if (d > 30) return 0;
    s += 5 - d / 10;
  }
  return s;
}

/** Best match, ties broken by id so the choice is stable. */
export function pickEarthAsset(assets: readonly EarthAsset[], m: EarthMoment): EarthAsset | null {
  let best: EarthAsset | null = null;
  let bestScore = 0;
  for (const a of assets) {
    const s = scoreAsset(a, m);
    if (s > bestScore || (s === bestScore && s > 0 && best && a.id < best.id)) { best = a; bestScore = s; }
  }
  return best;
}

/** Position of a lat/lon on an equirectangular picture, in percent. Only meaningful when `asset.projection` is set. */
export function markerPercent(lat: number, lon: number): { x: number; y: number } {
  return { x: ((lon + 180) / 360) * 100, y: ((90 - lat) / 180) * 100 };
}
