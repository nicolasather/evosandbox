/* Ambient animals: butterflies over the grass, birds crossing the sky, fish jumping in the river. A pure function of the clock
   (nothing is saved or simulated), like the particles in fx.ts; each view draws the list with its own projection. */
import type { CivState } from '@/lib/civ/types';
import { isWater, tileAt, type WorldMap } from '@/lib/civ/world';
import { activeSeason } from '@/lib/civ/sim';
import { nightOf } from './fx';
import { isoHash } from './renderIso';

export interface Critter { key: 'critter_bird' | 'critter_butterfly' | 'critter_fish'; x: number; y: number; z: number; flip: boolean; /** sprite width in tiles */ size: number }

const seen = (s: CivState, w: number, x: number, y: number) => s.revealed[Math.floor(y) * w + Math.floor(x)] === '1';

export function critterList(map: WorldMap, s: CivState, now: number, animate: boolean, quality: 'low' | 'medium' | 'high'): Critter[] {
  if (!animate || quality === 'low') return [];
  const out: Critter[] = []; const t = now; const season = activeSeason(s); const night = nightOf(s) > 0.2;
  const cold = season === 'Winter';
  // fish: a few jumps per minute in each of a handful of river tiles
  const water: [number, number][] = [];
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) if (map.terrain[y * map.w + x] === 'water' && isWater(tileAt(map, x - 1, y)) && isWater(tileAt(map, x, y - 1)) && isoHash(x, y, 5) % 6 === 0) water.push([x, y]);
  if (!cold) for (let i = 0; i < Math.min(6, water.length); i++) {
    const [wx, wy] = water[(i * 7) % water.length]; const period = 7000 + (i % 3) * 1500; const ph = ((t + i * 2300) % period) / 700;
    if (ph < 1 && seen(s, map.w, wx, wy)) out.push({ key: 'critter_fish', x: wx + 0.5, y: wy + 0.5, z: Math.sin(ph * Math.PI) * 0.55, flip: i % 2 === 0, size: 0.8 });
  }
  if (night) return out;
  // butterflies: slow looping flight around a grass tile
  if (season !== 'Winter') {
    const grass: [number, number][] = [];
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) if (map.terrain[y * map.w + x] === 'grass' && isoHash(x, y, 9) % 23 === 0) grass.push([x, y]);
    for (let i = 0; i < Math.min(8, grass.length); i++) {
      const [gx, gy] = grass[(i * 5) % grass.length]; if (!seen(s, map.w, gx, gy)) continue;
      const a = t * 0.0006 + i * 2.1; const b = t * 0.0009 + i * 1.3;
      out.push({ key: 'critter_butterfly', x: gx + 0.5 + Math.sin(a) * 1.4 + Math.sin(b * 2) * 0.4, y: gy + 0.5 + Math.cos(b) * 1.4, z: 0.55 + Math.sin(t * 0.003 + i) * 0.18, flip: Math.cos(a) < 0, size: 0.4 });
    }
  }
  // birds: cross the map high up, one every so often per lane
  for (let i = 0; i < 3; i++) {
    const span = map.w + map.h + 16; const sp = 0.0011 + i * 0.0003; const p = ((t * sp + i * span * 0.37) % span) - 8;
    const lane = (map.h * (0.2 + i * 0.3));
    out.push({ key: 'critter_bird', x: p * 0.55 + (map.w * 0.1), y: lane + p * 0.3 - map.h * 0.1 + Math.sin(t * 0.001 + i) * 1.2, z: 3.2 + i * 0.4 + Math.sin(t * 0.002 + i) * 0.2, flip: false, size: 0.55 });
  }
  return out;
}
