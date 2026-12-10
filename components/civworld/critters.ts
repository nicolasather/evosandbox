/* Ambient animals: butterflies over the grass, birds crossing the sky, fish jumping in the river. A pure function of the clock
   (nothing is saved or simulated), like the particles in fx.ts; each view draws the list with its own projection. */
import type { CivState } from '@/lib/civ/types';
import { isWater, tileAt, type WorldMap } from '@/lib/civ/world';
import { activeSeason } from '@/lib/civ/sim';
import { isoHash, nightOf } from './render';

export interface Critter {
  key:
    | 'critter_bird'
    | 'critter_butterfly'
    | 'critter_fish'
    | 'critter_deer_walk'
    | 'critter_deer_run'
    | 'critter_deer_alert'
    | 'critter_perch';
  x: number;
  y: number;
  z: number;
  flip: boolean;
  /** sprite width in tiles */ size: number;
}

const seen = (s: CivState, w: number, x: number, y: number) =>
  s.revealed[Math.floor(y) * w + Math.floor(x)] === '1';

export function critterList(
  map: WorldMap,
  s: CivState,
  now: number,
  animate: boolean,
  quality: 'low' | 'medium' | 'high',
): Critter[] {
  if (!animate || quality === 'low') return [];
  const out: Critter[] = [];
  const t = now;
  const season = activeSeason(s);
  const night = nightOf(s) > 0.2;
  const cold = season === 'Winter';
  // fish: a few jumps per minute in each of a handful of river tiles
  const water: [number, number][] = [];
  for (let y = 0; y < map.h; y++)
    for (let x = 0; x < map.w; x++)
      if (
        map.terrain[y * map.w + x] === 'water' &&
        isWater(tileAt(map, x - 1, y)) &&
        isWater(tileAt(map, x, y - 1)) &&
        isoHash(x, y, 5) % 6 === 0
      )
        water.push([x, y]);
  if (!cold)
    for (let i = 0; i < Math.min(6, water.length); i++) {
      const [wx, wy] = water[(i * 7) % water.length];
      const period = 7000 + (i % 3) * 1500;
      const ph = ((t + i * 2300) % period) / 700;
      if (ph < 1 && seen(s, map.w, wx, wy))
        out.push({
          key: 'critter_fish',
          x: wx + 0.5,
          y: wy + 0.5,
          z: Math.sin(ph * Math.PI) * 0.55,
          flip: i % 2 === 0,
          size: 0.8,
        });
    }
  if (night) return out;
  // deer: now and then one crosses a stretch of grass (walk, stop and look up, then bolt), never over water or unexplored ground
  if (!cold)
    for (let i = 0; i < 2; i++) {
      const P = 36000;
      const tt = t + i * 17000;
      const cyc = Math.floor(tt / P);
      const ph = tt % P;
      if (ph > 21000) continue;
      const hx = isoHash(cyc, i, 31);
      const x0 = 3 + (hx % Math.max(1, map.w - 14));
      const y0 = 3 + ((hx >>> 8) % Math.max(1, map.h - 6));
      const dist =
        ph < 14000
          ? ph * 0.00055
          : ph < 17000
            ? 14000 * 0.00055
            : 14000 * 0.00055 + (ph - 17000) * 0.0032;
      const x = x0 + dist;
      const y = y0;
      const ok = (gx: number, gy: number) =>
        map.terrain[Math.floor(gy) * map.w + Math.floor(gx)] === 'grass' && seen(s, map.w, gx, gy);
      if (!ok(x0, y0) || !ok(x, y)) continue;
      out.push({
        key:
          ph < 14000 ? 'critter_deer_walk' : ph < 17000 ? 'critter_deer_alert' : 'critter_deer_run',
        x,
        y,
        z: 0,
        flip: false,
        size: 0.95,
      });
    }
  // a bird on a twig in a few spots, hopping and looking around
  for (let i = 0, n = 0; i < 40 && n < 4; i++) {
    const hx = isoHash(i, 4, 77);
    const gx = 2 + (hx % Math.max(1, map.w - 4));
    const gy = 2 + ((hx >>> 9) % Math.max(1, map.h - 4));
    if (
      map.terrain[gy * map.w + gx] !== 'grass' ||
      !seen(s, map.w, gx, gy) ||
      isoHash(gx, gy, 5) % 9 !== 0
    )
      continue;
    n++;
    out.push({
      key: 'critter_perch',
      x: gx + 0.5,
      y: gy + 0.5,
      z: 0,
      flip: hx % 2 === 0,
      size: 0.42,
    });
  }
  // butterflies: slow looping flight around a grass tile
  if (season !== 'Winter') {
    const grass: [number, number][] = [];
    for (let y = 0; y < map.h; y++)
      for (let x = 0; x < map.w; x++)
        if (map.terrain[y * map.w + x] === 'grass' && isoHash(x, y, 9) % 23 === 0)
          grass.push([x, y]);
    for (let i = 0; i < Math.min(8, grass.length); i++) {
      const [gx, gy] = grass[(i * 5) % grass.length];
      if (!seen(s, map.w, gx, gy)) continue;
      const a = t * 0.0006 + i * 2.1;
      const b = t * 0.0009 + i * 1.3;
      out.push({
        key: 'critter_butterfly',
        x: gx + 0.5 + Math.sin(a) * 1.4 + Math.sin(b * 2) * 0.4,
        y: gy + 0.5 + Math.cos(b) * 1.4,
        z: 0.55 + Math.sin(t * 0.003 + i) * 0.18,
        flip: Math.cos(a) < 0,
        size: 0.4,
      });
    }
  }
  // birds: cross the map high up, one every so often per lane
  for (let i = 0; i < 3; i++) {
    const span = map.w + map.h + 16;
    const sp = 0.0011 + i * 0.0003;
    const p = ((t * sp + i * span * 0.37) % span) - 8;
    const lane = map.h * (0.2 + i * 0.3);
    out.push({
      key: 'critter_bird',
      x: p * 0.55 + map.w * 0.1,
      y: lane + p * 0.3 - map.h * 0.1 + Math.sin(t * 0.001 + i) * 1.2,
      z: 3.2 + i * 0.4 + Math.sin(t * 0.002 + i) * 0.2,
      flip: false,
      size: 0.55,
    });
  }
  return out;
}

/** Lantern posts stand at the front corner of the gathering places; they glow at dusk. */
export interface LanternSpot {
  x: number;
  y: number;
  lit: boolean;
}
export function lanternSpots(s: CivState, w: number): LanternSpot[] {
  const lit = nightOf(s) > 0.15;
  const out: LanternSpot[] = [];
  for (const b of s.buildings) {
    if (
      b.state !== 'done' ||
      !(b.kind === 'assembly' || b.kind === 'market' || b.kind === 'well' || b.kind === 'gatehouse')
    )
      continue;
    if (s.revealed[b.y * w + b.x] !== '1') continue;
    out.push({ x: b.x + b.w - 0.3, y: b.y + b.h + 0.1, lit });
  }
  return out;
}
