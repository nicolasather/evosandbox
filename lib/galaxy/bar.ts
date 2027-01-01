/* THE BAR FROM 0 TO 3, under the Earth and the galaxy alike. The left part is the player's own past, up to where the world stands now; right of
   "Now" lies one possible future, from the real world of today (or from where the player stands, once that is further) to 3. Type I and II have
   places of their own there while they still lie ahead. A little ground on each side of "Now" belongs to it, so that it is easy to hit.
   While the player's world is not yet as far as the real one, the two stand apart on the bar (owner, 31/12/2026): first the player's world, then
   people as they are in 2027. Between them lies nothing: one is at the nearer of the two. */
export const NOW_AT = 0.62, TODAY = 0.73;
const EDGE = 0.006;
/** Where the player's world stands on the bar. Past 2 it moves on toward the end, as the road left grows short: at 3 it is the end itself (owner, 01/01/2027:
    a world at Type III stood a third of the bar short of "Type III"). */
const MOVES_FROM = 2;
export const nowAt = (now: number): number => (now <= MOVES_FROM ? NOW_AT : NOW_AT + ((Math.min(now, 3) - MOVES_FROM) / (3 - MOVES_FROM)) * (1 - NOW_AT));
/** the year that stands for the real people of today */
export const REAL_YEAR = 2027;
const GAP = 0.074, apart = (now: number): boolean => now < TODAY - 0.01;
/** where the way ahead begins on the bar */
const begins = (now: number): number => (apart(now) ? NOW_AT + GAP : Math.min(1, nowAt(now) + EDGE));
/** the empty stretch between the player's world and the real one; null = they stand together */
export const between = (now: number): readonly [number, number] | null => (apart(now) ? [NOW_AT, NOW_AT + GAP] : null);
// (apart means the world is still short of 2027, so nowAt(now) is NOW_AT there)
export interface OnBar { /** the player's own past, on the scale; null = not there */ past: number | null; /** the future, up to 3; null = not there */ ahead: number | null }
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** the place of a moment of the player's own past; `now` is where the world stands */
export const pastPlace = (k: number, now: number): number => (now > 0 ? clamp(k / now, 0, 1) * nowAt(now) : 0);
/** where the future on the right of the bar begins */
export const aheadFrom = (now: number): number => clamp(now, TODAY, 3);
/** the places of Type I and II on the right side, 0 to 1, while they still lie ahead: apart enough for their names to be read */
const knots = (a: number, now: number): readonly (readonly [number, number])[] => (apart(now) ? [[a, 0], [1, 0.216], [2, 0.55], [3, 1]] : a < 0.97 ? [[a, 0], [1, 0.3], [2, 0.64], [3, 1]] : a < 1.97 ? [[a, 0], [2, 0.5], [3, 1]] : [[a, 0], [3, 1]]);
export const aheadPlace = (k: number, now = 2): number => {
  const a = aheadFrom(now); if (a >= 3 - 1e-6) return 1; const l = knots(a, now), F = begins(now), q = clamp(k, a, 3), i = Math.max(1, l.findIndex(p => p[0] >= q)), [x, u] = l[i - 1], [y, v] = l[i];
  return F + (u + ((q - x) / (y - x)) * (v - u)) * (1 - F);
};
export function onBar(x: number, now: number): OnBar {
  const F = begins(now); if (apart(now) && x > NOW_AT - EDGE && x < F) return { past: null, ahead: x > (NOW_AT + F) / 2 ? TODAY : null };
  if (x >= F && nowAt(now) < 1 - EDGE) { const a = aheadFrom(now); if (a >= 3 - 1e-6) return { past: null, ahead: 3 }; const l = knots(a, now), t = clamp((x - F) / (1 - F), 0, 1), i = Math.max(1, l.findIndex(p => p[1] >= t)), [b, u] = l[i - 1], [y, v] = l[i]; return { past: null, ahead: t >= 1 ? 3 : b + ((t - u) / (v - u)) * (y - b) }; }
  const here = nowAt(now);
  return { past: x > here - EDGE || now <= 0 ? null : (Math.max(0, x) / here) * now, ahead: null };
}
