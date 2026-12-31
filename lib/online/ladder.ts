/* HOW HARD A RACE IS — by the minimum path of the thing to be made (lib/online/path.ts), and how long one may take over it. The steps and the
   minutes come from the measured spread of the whole catalogue: about twenty seconds for each thing on the way. Pure. */

export interface Rung { id: 'easy' | 'medium' | 'hard' | 'expert' | 'legend'; name: string; /** shortest path in this class */ from: number; minutes: number; /** how often it comes up when nobody chose, in a hundred */ share: number }

export const LADDER: readonly Rung[] = [
  { id: 'easy', name: 'Easy', from: 3, minutes: 3, share: 35 },
  { id: 'medium', name: 'Medium', from: 10, minutes: 7, share: 30 },
  { id: 'hard', name: 'Hard', from: 20, minutes: 12, share: 20 },
  { id: 'expert', name: 'Expert', from: 35, minutes: 20, share: 8 },
  { id: 'legend', name: 'Legend', from: 60, minutes: 12, share: 7 },
];
/** From here on nobody could get there from four pieces in one sitting: both are handed the same shelf, and the last so many things are left to make. */
export const FAR = 60;
export const HEAD_LEFT = 30;

/** Which class a path belongs to; -1: too short for a race. */
export function rungOf(path: number): number { let k = -1; LADDER.forEach((r, i) => { if (path >= r.from) k = i; }); return k; }
/** The class that comes up for this throw of the dice (0 to 1), or the one that was asked for. */
export function drawRung(dice: number, asked: unknown = null): number {
  const i = LADDER.findIndex(r => r.id === asked); if (i >= 0) return i;
  let left = dice * LADDER.reduce((a, r) => a + r.share, 0);
  for (let k = 0; k < LADDER.length; k++) { left -= LADDER[k].share; if (left < 0) return k; }
  return 0;
}

/** Hints: each player may ask once in this long, and both get one. */
export const HINT_MS = 30_000;
/** So many steps behind, a hint shows two steps. */
export const BEHIND = 4;
/** For so long after the start both may agree on another item. */
export const SWAP_MS = 30_000;
/** The last stretch: the clock says so. */
export const LAST_MS = 30_000;

/** How many steps a hint uncovers for this player. */
export const hintSteps = (mine: number, theirs: number | null): number => (theirs !== null && mine - theirs >= BEHIND ? 2 : 1);
