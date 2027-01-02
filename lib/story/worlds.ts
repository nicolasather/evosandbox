import data from '@/data/story/worlds.json';
import { deployEnvironment } from '../dev/env';
import type { StorySave } from './store';

/* The three worlds: where they are, when one may enter, and where their places lie on them. */
export interface Place { id: string; name: string; first: string; closer: string; star: boolean; draw: string }
export interface World { id: 'kip' | 'vex' | 'orra'; name: string; far: string; finds: number; clues: number; home: string; places: Place[] }
export const WORLDS = data.worlds as unknown as readonly World[];

/** The story is being built: the live site shows nothing of it until a whole stretch is done. */
export const STORY_SHOWN = deployEnvironment() !== 'production' && process.env.NODE_ENV !== 'test';
/** Worlds that can be entered so far. The others can be seen and flown to. */
export const BUILT: ReadonlySet<string> = new Set(['kip', 'vex', 'orra']);

/** In the galaxy, light-years from the Sun; the middle of the galaxy lies at z = -26,000. Kip's world is beside Jupiter: at that size, the Sun. */
export const AT: Record<World['id'], readonly [number, number, number]> = { kip: [0, 0, 0], vex: [-15500, 60, -6500], orra: [8200, -90, -43500] };

export type Way = 'strange' | 'open' | 'seen';
/** More finds than the gate asks for open it by themselves, however few clues there are. */
export const MERCY = 200;
export function wayTo(w: World, finds: number, clues: number, s: Pick<StorySave, 'visited'>): Way {
  if (s.visited.includes(w.id)) return 'seen';
  return finds >= w.finds && (clues >= w.clues || finds >= w.finds + MERCY) ? 'open' : 'strange';
}

type V3 = readonly [number, number, number];
const on = (a: number, b: number): V3 => [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)], hull = (a: number, z: number): V3 => [Math.sin(a) * 0.8, Math.cos(a) * 0.8, z];
/** The home first, then the five places, in units of the world's own radius. */
export const SPOTS: Record<World['id'], readonly V3[]> = {
  kip: [on(0.15, -0.12), on(-0.75, 0.3), on(1.1, 0.42), on(2.5, 0.1), on(-2.2, -0.35), on(0.7, -0.75)],
  vex: [hull(0.35, 0.75), [0, 0, 1.25], hull(-0.55, -0.1), hull(1.5, -0.6), hull(-1.9, 0.5), hull(2.8, 0.1)],
  orra: [on(0.35, 0.18), on(-0.35, 0.5), [1.15, -0.9, 1.04], [-0.5, -0.28, 0.82], on(2.6, 0.2), [1.75, 0.88, 1.35]],
};
/** Where one first looks from: how far round, how high, how far off. */
export const VIEW: Record<World['id'], readonly [number, number, number]> = { kip: [-0.25, 0.12, 6], vex: [-0.62, 0.3, 7.2], orra: [0.1, 0.16, 7] };
export const COLOUR: Record<World['id'], string> = { kip: '#8fe0f2', vex: '#ffb070', orra: '#ffd28a' };

/** Nine stars, nine traces: found together they make a waving hand. */
export const HAND: readonly (readonly [number, number])[] = [[30, 128], [72, 140], [26, 84], [14, 52], [50, 30], [74, 20], [97, 30], [120, 58], [92, 92]];
export const HAND_LINES = 'M30 128L72 140L92 92L120 58M26 84L14 52M26 84L50 30M26 84L74 20M92 92L97 30M26 84L30 128M26 84L92 92';
export const STARS: readonly string[] = WORLDS.flatMap(w => w.places.filter(p => p.star).map(p => p.id));

/** Three knocks, long, short, short: near enough? */
export function knocked(at: readonly number[], gaps: readonly number[], slack: number): boolean {
  if (at.length !== gaps.length + 1) return false;
  const g = gaps.map((_, i) => at[i + 1] - at[i]);
  return g.every((v, i) => Math.abs(v - gaps[i]) <= slack) && g[0] > g[1];
}
