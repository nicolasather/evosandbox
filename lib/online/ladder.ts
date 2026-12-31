/* HOW LONG A RACE IS — the players choose it themselves; nothing is dealt by chance. A longer race is for something further away (its minimum path,
   lib/online/path.ts) and is worth more. Also every number the balance of a race hangs on. Pure. */

export interface Rung { id: 'm3' | 'm5' | 'm8' | 'm10'; minutes: number; /** shortest path in this length */ from: number; /** the most crafts one starts with in front of oneself */ steps: number; /** what winning is worth */ points: number }

/** `steps` is a promise: tools/online/paths/keep.ts leaves out whatever would take more. */
export const LADDER: readonly Rung[] = [
  { id: 'm3', minutes: 3, from: 3, steps: 9, points: 1 },
  { id: 'm5', minutes: 5, from: 10, steps: 14, points: 2 },
  { id: 'm8', minutes: 8, from: 20, steps: 16, points: 4 },
  { id: 'm10', minutes: 10, from: 60, steps: 20, points: 6 },
];
export const USUAL: Rung['id'] = 'm5';
export const rungById = (id: unknown): Rung | null => LADDER.find(r => r.id === id) ?? null;

/** So many things fit on the shelf, the four pieces among them. One more, and the one that is of least use goes. */
export const SHELF = 20;
/** From so many crafts on both are handed a kit, so that only the last part of the way is left to make. */
export const NEAR = 15;
/** The kit leaves room on the shelf. */
export const KIT_MOST = 14;
/** How many of the last things a kit may leave to be made: the first that works out. */
export const leftTries = (path: number): number[] => (path < 20 ? [13, 11, 9] : path < 60 ? [16, 14, 12] : [20, 18, 16, 14, 12, 10]);

/** Which length a path belongs to; -1: too short for a race. */
export function rungOf(path: number): number { let k = -1; LADDER.forEach((r, i) => { if (path >= r.from) k = i; }); return k; }

/** Hints: each player may ask once in this long, the first time this long after the start, and both get one: in ten minutes nine at most for each, and
 *  eighteen to be had (the referee's clock: supabase/online/0008_a_hint_a_minute.sql). */
export const HINT_MS = 60_000;
/** So many steps behind, a hint shows two steps. */
export const BEHIND = 4;
/** For so long after the start both may agree on another item. */
export const SWAP_MS = 30_000;
/** The last stretch: the clock says so. */
export const LAST_MS = 30_000, FINAL_MS = 10_000;
/** How long a face is shown to the other one. */
export const FACE_MS = 4_000;
/** How many steps a hint uncovers for this player. */
export const hintSteps = (mine: number, theirs: number | null): number => (theirs !== null && mine - theirs >= BEHIND ? 2 : 1);
/** What a finished race adds to the points: winning the full worth, a draw half of it, and one point when the other one simply left. */
export const worth = (r: Rung | null, o: 'w' | 'd' | 'l', left = false): number => (!r || o === 'l' ? 0 : left ? 1 : o === 'w' ? r.points : Math.floor(r.points / 2));

/** What one is called with so many points. */
export const TITLES: readonly (readonly [number, string])[] = [[0, 'Gatherer'], [5, 'Toolmaker'], [15, 'Farmer'], [35, 'Smith'], [70, 'Engineer'], [120, 'Star sailor']];
export const titleOf = (points: number): string => TITLES.reduce((name, [from, t]) => (points >= from ? t : name), '');
