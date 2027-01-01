/* WINS, DRAWS, LOSSES, the points for them (lib/online/ladder.ts: a longer race is worth more) and the things that were won — kept in this browser only.
   The other player is shown the numbers for the length of a match, and players with a like record are put together by them (lib/online/race.ts sends them). */
export interface Card { k: number; w: number; d: number; l: number; /** points */ p: number }
export type Outcome = 'w' | 'd' | 'l';
/** `won`: the things that were raced for and won, the newest last. */
type Kept = Omit<Card, 'k'> & { last: string; /** what the last race did to the points */ lp: number; won: readonly string[] };
const WON_KEPT = 60;

const KEY = 'evo.online.record';
const NONE: Kept = { w: 0, d: 0, l: 0, p: 0, last: '', lp: 0, won: [] };
const whole = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? Math.min(v, 99_999) : 0);
const subs = new Set<() => void>();
let kept: Kept | null = null;

function get(): Kept {
  if (typeof window === 'undefined') return NONE;
  if (kept) return kept;
  try {
    const d = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null;
    kept = d ? { w: whole(d.w), d: whole(d.d), l: whole(d.l), p: whole(d.p), last: String(d.last ?? ''), lp: Number.isInteger(d.lp) ? d.lp as number : 0, won: Array.isArray(d.won) ? d.won.filter(x => typeof x === 'string').slice(-WON_KEPT) : [] } : NONE;
  } catch { kept = NONE; }
  return kept;
}

export const record = {
  get,
  server: () => NONE,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  /** `seat` is the key of the finished match: a reload on the result screen does not count it twice. Answers what the race did to the points,
   *  which never go below 0. */
  add(o: Outcome, seat: string, points = 0, item: string | null = null): number {
    const r = get();
    if (r.last === seat) return r.lp;
    const p = Math.max(0, r.p + points);
    kept = { ...r, [o]: r[o] + 1, p, lp: p - r.p, last: seat, won: o === 'w' && item ? [...r.won.filter(x => x !== item), item].slice(-WON_KEPT) : r.won };
    try { window.localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* it lasts this visit */ }
    subs.forEach(f => f());
    return kept.lp;
  },
  forget() { kept = null; },
};

/** A card as it may arrive from outside: anything odd becomes zero. */
export function cleanCard(c: unknown): Card {
  const o = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
  const k = typeof o.k === 'number' && Number.isFinite(o.k) ? Math.round(Math.min(Math.max(o.k, 0), 9) * 1000) / 1000 : 0;
  return { k, w: whole(o.w), d: whole(o.d), l: whole(o.l), p: whole(o.p) };
}
