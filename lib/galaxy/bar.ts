/* THE BAR FROM 0 TO 3, under the Earth and the galaxy alike. The left part is the player's own past, up to where the world stands now; right of
   "Now" lies one possible future, from the real world of today (or from where the player stands, once that is further) to 3. While 2 still lies ahead the right
   part has two halves: up to Type II round the Sun, then on to Type III. A little ground on each side of "Now" belongs to it, so that it is easy to hit. */
export const NOW_AT = 0.62, TODAY = 0.73;
const EDGE = 0.006, FIRST = NOW_AT + EDGE;
export interface OnBar { /** the player's own past, on the scale; null = not there */ past: number | null; /** the future, up to 3; null = not there */ ahead: number | null }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** the place of a moment of the player's own past; `now` is where the world stands */
export const pastPlace = (k: number, now: number): number => (now > 0 ? clamp(k / now, 0, 1) * NOW_AT : 0);
/** where the future on the right of the bar begins */
export const aheadFrom = (now: number): number => clamp(now, TODAY, 3);
/** the part of the right side that lies before 2 */
const half = (a: number) => (a < 2 ? 0.5 : 0);
export const aheadPlace = (k: number, now = 2): number => {
  const a = aheadFrom(now), h = half(a); if (a >= 3 - 1e-6) return 1;
  return FIRST + (k < 2 && h ? clamp((k - a) / (2 - a), 0, 1) * h : h + clamp((k - Math.max(a, 2)) / (3 - Math.max(a, 2)), 0, 1) * (1 - h)) * (1 - FIRST);
};
export function onBar(x: number, now: number): OnBar {
  if (x >= FIRST) { const a = aheadFrom(now), h = half(a), t = clamp((x - FIRST) / (1 - FIRST), 0, 1), b = Math.max(a, 2); return { past: null, ahead: t < h ? a + (t / h) * (2 - a) : b + ((t - h) / (1 - h)) * (3 - b) }; }
  return { past: x > NOW_AT - EDGE || now <= 0 ? null : (Math.max(0, x) / NOW_AT) * now, ahead: null };
}
