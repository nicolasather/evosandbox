/* KEEP THE FIRE — one long night at the mouth of a cave. Logs feed the fire, the wind takes from it, a hand held up on the side of
   the wind keeps it out. The rules only, so they can be tested. Times are in seconds.

   The story guide gave 9 logs of 3 seconds and a fire of 8: 35 seconds at the very best for a night of 40, so nobody could win. A dry
   log gives 4 here. That leaves 4 seconds to spare: one gust let through, or one wet log and a little waste. */

export const NIGHT = 40;
export const FULL = 8;
/** the fire cannot be heaped higher than this, so the logs cannot all go on at once */
export const MOST = 13;
export const DRY = 4, WET = -2, GUST = -4;
export const DRY_LOGS = 9, WET_LOGS = 2;
export const GUSTS = [8, 17, 27, 34] as const;
/** the grass lies down this long before the wind is here, and the wind blows this long */
export const WARNING = 1, BLOW = 1.1;

export type Side = 'left' | 'right';
export interface Night {
  t: number;
  fire: number;
  logs: { wet: boolean; used: boolean }[];
  /** the side each gust comes from */
  sides: Side[];
  /** gusts already settled: kept out or not */
  settled: (boolean | null)[];
  /** how long the hand was up on the right side while the wind blew */
  guarded: number[];
  slips: number;
  end: 'dawn' | 'out' | null;
}

export function newNight(rnd: () => number): Night {
  const logs = Array.from({ length: DRY_LOGS + WET_LOGS }, (_, i) => ({ wet: i >= DRY_LOGS, used: false }));
  // never a wet one first: the first thing anybody learns here is that a log feeds the fire
  for (let i = logs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [logs[i], logs[j]] = [logs[j], logs[i]]; }
  if (logs[0].wet) { const k = logs.findIndex(l => !l.wet); [logs[0], logs[k]] = [logs[k], logs[0]]; }
  const sides = GUSTS.map((): Side => (rnd() < 0.5 ? 'left' : 'right'));
  if (sides.every(s => s === sides[0])) sides[2] = sides[0] === 'left' ? 'right' : 'left';
  return { t: 0, fire: FULL, logs, sides, settled: GUSTS.map(() => null), guarded: GUSTS.map(() => 0), slips: 0, end: null };
}

/** The gust on its way or here, with how far it is: below 0 a warning, 0 to 1 blowing. */
export function wind(n: Night): { i: number; side: Side; at: number } | null {
  const i = GUSTS.findIndex(g => n.t >= g - WARNING && n.t < g + BLOW);
  return i < 0 ? null : { i, side: n.sides[i], at: n.t < GUSTS[i] ? (n.t - GUSTS[i]) / WARNING : (n.t - GUSTS[i]) / BLOW };
}

export function step(n: Night, dt: number, hand: Side | null): void {
  if (n.end) return;
  n.t += dt; n.fire -= dt;
  for (let i = 0; i < GUSTS.length; i++) {
    if (n.settled[i] !== null || n.t < GUSTS[i]) continue;
    if (n.t < GUSTS[i] + BLOW) { if (hand === n.sides[i]) n.guarded[i] += dt; continue; }
    // kept out when the hand was there for more than half of it
    const kept = n.guarded[i] >= BLOW * 0.55;
    n.settled[i] = kept;
    if (!kept) { n.fire += GUST; n.slips++; }
  }
  if (n.fire <= 0) { n.fire = 0; n.end = 'out'; } else if (n.t >= NIGHT) { n.t = NIGHT; n.end = 'dawn'; }
}

/** Puts a log on. Returns what it was, or null when it could not go on. */
export function feed(n: Night, k: number): 'dry' | 'wet' | null {
  const l = n.logs[k];
  if (n.end || !l || l.used) return null;
  l.used = true;
  if (l.wet) { n.fire = Math.max(0.05, n.fire + WET); n.slips++; } else n.fire = Math.min(MOST, n.fire + DRY);
  return l.wet ? 'wet' : 'dry';
}

/** Dawn with no slip at all: three stars. */
export const nightStars = (n: Night): 0 | 1 | 2 | 3 => (n.end !== 'dawn' ? 0 : n.slips === 0 ? 3 : n.slips === 1 ? 2 : 1);
