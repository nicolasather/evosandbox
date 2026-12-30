/* WARM-UP — something to do with one's hands while nobody has come yet. Things of the race drift in, each inside a ring that closes; strike it before
   the ring is shut. It only gets quicker, it never ends and it never counts for the race. Pure: the clock and the dice come from outside. */

export interface Spark { n: number; item: string; /** place on the board, 0 to 100 of the room there is for a whole ring */ x: number; y: number; born: number; life: number }
export interface WarmUp { sparks: Spark[]; next: number; made: number; score: number; row: number; hits: number; missed: number; /** the longest row this time */ long: number; /** how long all the things struck were on the board together, ms */ spent: number }

export const cold = (now: number): WarmUp => ({ sparks: [], next: now + 700, made: 0, score: 0, row: 0, hits: 0, missed: 0, long: 0, spent: 0 });
/** how long a ring takes to close, and how soon the next thing comes: quicker with every hit, never too quick for a hand */
export const lifeOf = (hits: number): number => Math.max(1050, 2300 - hits * 32);
export const gapOf = (hits: number): number => Math.max(430, 1150 - hits * 17);
/** every fifth in a row is worth one more */
export const worth = (row: number): number => 1 + Math.floor(row / 5);
const MOST = 5;
/** middles of two rings stay at least so far apart, px (a ring is 88 wide) */
const APART = 100;
/** how long one thing takes this hand, ms, over all of them; not before there are enough to speak of */
export const SOME = 5;
export const average = (s: WarmUp): number | null => (s.hits < SOME ? null : s.spent / s.hits);
/** the best so many in a hundred one belongs to: 1 for the very first of many, 100 for the last */
export const topOf = (place: number, of: number): number => Math.max(1, Math.min(100, Math.ceil((place / of) * 100)));

/** One look at the clock: what was not struck in time is gone and breaks the row; a new one comes when it is due. */
export function tickWarmUp(s: WarmUp, now: number, items: readonly string[], dice: () => number, board = { w: 1000, h: 210 }): WarmUp {
  const kept = s.sparks.filter(p => now < p.born + p.life), lost = s.sparks.length - kept.length, due = now >= s.next && kept.length < MOST && items.length > 0;
  if (!lost && !due) return s;
  const out: WarmUp = { ...s, sparks: kept, missed: s.missed + lost, row: lost ? 0 : s.row };
  if (due) {
    // not on top of one that is there already: the first free place, or the freest of those tried
    let x = 50, y = 50, free = -1;
    for (let i = 0; i < 24 && free < APART; i++) {
      const tx = dice() * 100, ty = dice() * 100, d = Math.min(Infinity, ...kept.map(p => Math.hypot((p.x - tx) * board.w, (p.y - ty) * board.h) / 100));
      if (d > free) { free = d; x = tx; y = ty; }
    }
    out.sparks = [...kept, { n: s.made, item: items[Math.min(items.length - 1, Math.floor(dice() * items.length))], x, y, born: now, life: lifeOf(s.hits) }];
    out.made = s.made + 1; out.next = now + gapOf(s.hits);
  }
  return out;
}
export function strike(s: WarmUp, n: number, now: number): WarmUp {
  const p = s.sparks.find(q => q.n === n); if (!p || now >= p.born + p.life) return s;
  const row = s.row + 1;
  return { ...s, sparks: s.sparks.filter(q => q !== p), hits: s.hits + 1, row, long: Math.max(s.long, row), score: s.score + worth(s.row), spent: s.spent + Math.max(0, now - p.born), next: Math.min(s.next, now + 260) };
}

const KEY = 'evo.online.warmup';
export const bestWarmUp = { get: (): number => { try { const n = Number(window.localStorage.getItem(KEY)); return Number.isInteger(n) && n > 0 ? n : 0; } catch { return 0; } }, set(n: number) { try { window.localStorage.setItem(KEY, String(n)); } catch { /* it lasts this visit */ } } };
