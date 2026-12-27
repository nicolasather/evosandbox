/* WINS, DRAWS, LOSSES — kept in this browser only. The other player is shown them for the length of a match (lib/online/race.ts sends them). */
export interface Card { k: number; w: number; d: number; l: number }
export type Outcome = 'w' | 'd' | 'l';
type Kept = Omit<Card, 'k'> & { last: string };

const KEY = 'evo.online.record';
const NONE: Kept = { w: 0, d: 0, l: 0, last: '' };
const whole = (v: unknown) => (typeof v === 'number' && Number.isInteger(v) && v >= 0 ? Math.min(v, 99_999) : 0);
const subs = new Set<() => void>();
let kept: Kept | null = null;

function get(): Kept {
  if (typeof window === 'undefined') return NONE;
  if (kept) return kept;
  try {
    const d = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<Kept> | null;
    kept = d ? { w: whole(d.w), d: whole(d.d), l: whole(d.l), last: String(d.last ?? '') } : NONE;
  } catch { kept = NONE; }
  return kept;
}

export const record = {
  get,
  server: () => NONE,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  /** `seat` is the key of the finished match: a reload on the result screen does not count it twice. */
  add(o: Outcome, seat: string) {
    const r = get();
    if (r.last === seat) return;
    kept = { ...r, [o]: r[o] + 1, last: seat };
    try { window.localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* it lasts this visit */ }
    subs.forEach(f => f());
  },
  forget() { kept = null; },
};

/** A card as it may arrive from outside: anything odd becomes zero. */
export function cleanCard(c: unknown): Card {
  const o = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>;
  const k = typeof o.k === 'number' && Number.isFinite(o.k) ? Math.round(Math.min(Math.max(o.k, 0), 9) * 1000) / 1000 : 0;
  return { k, w: whole(o.w), d: whole(o.d), l: whole(o.l) };
}
