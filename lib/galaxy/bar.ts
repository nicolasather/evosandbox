/* THE BAR FROM 0 TO 3, under the Earth and the galaxy alike. The left part is the player's own past, up to where the world stands now; right of
   "Now" lies one possible future, from 2 (or from where the player stands, once that is further) to 3. A little ground on each side of "Now" belongs to it, so that it is easy to hit. */
export const NOW_AT = 0.62;
const EDGE = 0.006, FIRST = NOW_AT + EDGE;
export interface OnBar { /** the player's own past, on the scale; null = not there */ past: number | null; /** the future, 2 to 3; null = not there */ ahead: number | null }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** the place of a moment of the player's own past; `now` is where the world stands */
export const pastPlace = (k: number, now: number): number => (now > 0 ? clamp(k / now, 0, 1) * NOW_AT : 0);
/** where the future on the right of the bar begins */
export const aheadFrom = (now: number): number => clamp(now, 2, 3);
export const aheadPlace = (k: number, now = 2): number => { const a = aheadFrom(now); return a >= 3 - 1e-6 ? 1 : FIRST + clamp((k - a) / (3 - a), 0, 1) * (1 - FIRST); };
export function onBar(x: number, now: number): OnBar {
  if (x >= FIRST) return { past: null, ahead: aheadFrom(now) + clamp((x - FIRST) / (1 - FIRST), 0, 1) * (3 - aheadFrom(now)) };
  return { past: x > NOW_AT - EDGE || now <= 0 ? null : (Math.max(0, x) / NOW_AT) * now, ahead: null };
}
