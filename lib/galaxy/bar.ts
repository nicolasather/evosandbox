/* THE BAR FROM 0 TO 3, under the Earth and the galaxy alike. The left part is the player's own past, up to where the world stands now; right of
   "Now" lies one possible future, from the real world of today (or from where the player stands, once that is further) to 3. Type I and II have
   places of their own there while they still lie ahead. A little ground on each side of "Now" belongs to it, so that it is easy to hit. */
export const NOW_AT = 0.62, TODAY = 0.73;
const EDGE = 0.006, FIRST = NOW_AT + EDGE;
export interface OnBar { /** the player's own past, on the scale; null = not there */ past: number | null; /** the future, up to 3; null = not there */ ahead: number | null }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** the place of a moment of the player's own past; `now` is where the world stands */
export const pastPlace = (k: number, now: number): number => (now > 0 ? clamp(k / now, 0, 1) * NOW_AT : 0);
/** where the future on the right of the bar begins */
export const aheadFrom = (now: number): number => clamp(now, TODAY, 3);
/** the places of Type I and II on the right side, 0 to 1, while they still lie ahead: apart enough for their names to be read */
const knots = (a: number): readonly (readonly [number, number])[] => (a < 0.97 ? [[a, 0], [1, 0.3], [2, 0.64], [3, 1]] : a < 1.97 ? [[a, 0], [2, 0.5], [3, 1]] : [[a, 0], [3, 1]]);
export const aheadPlace = (k: number, now = 2): number => {
  const a = aheadFrom(now); if (a >= 3 - 1e-6) return 1; const l = knots(a), q = clamp(k, a, 3), i = Math.max(1, l.findIndex(p => p[0] >= q)), [x, u] = l[i - 1], [y, v] = l[i];
  return FIRST + (u + ((q - x) / (y - x)) * (v - u)) * (1 - FIRST);
};
export function onBar(x: number, now: number): OnBar {
  if (x >= FIRST) { const a = aheadFrom(now); if (a >= 3 - 1e-6) return { past: null, ahead: 3 }; const l = knots(a), t = clamp((x - FIRST) / (1 - FIRST), 0, 1), i = Math.max(1, l.findIndex(p => p[1] >= t)), [b, u] = l[i - 1], [y, v] = l[i]; return { past: null, ahead: t >= 1 ? 3 : b + ((t - u) / (v - u)) * (y - b) }; }
  return { past: x > NOW_AT - EDGE || now <= 0 ? null : (Math.max(0, x) / NOW_AT) * now, ahead: null };
}
