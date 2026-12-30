/* WARM-UP — something to do with one's hands while nobody has come yet. Things of the race drift in, each inside a ring that closes; strike it before
   the ring is shut. It only gets quicker, it never ends and it never counts for the race. Pure: the clock and the dice come from outside. */

export interface Spark { n: number; item: string; /** place on the board, % */ x: number; y: number; born: number; life: number }
export interface WarmUp { sparks: Spark[]; next: number; made: number; score: number; row: number; hits: number; missed: number; /** the longest row this time */ long: number }

export const cold = (now: number): WarmUp => ({ sparks: [], next: now + 700, made: 0, score: 0, row: 0, hits: 0, missed: 0, long: 0 });
/** how long a ring takes to close, and how soon the next thing comes: quicker with every hit, never too quick for a hand */
export const lifeOf = (hits: number): number => Math.max(1050, 2300 - hits * 32);
export const gapOf = (hits: number): number => Math.max(430, 1150 - hits * 17);
/** every fifth in a row is worth one more */
export const worth = (row: number): number => 1 + Math.floor(row / 5);
const MOST = 5;

/** One look at the clock: what was not struck in time is gone and breaks the row; a new one comes when it is due. */
export function tickWarmUp(s: WarmUp, now: number, items: readonly string[], dice: () => number): WarmUp {
  const kept = s.sparks.filter(p => now < p.born + p.life), lost = s.sparks.length - kept.length, due = now >= s.next && kept.length < MOST && items.length > 0;
  if (!lost && !due) return s;
  const out: WarmUp = { ...s, sparks: kept, missed: s.missed + lost, row: lost ? 0 : s.row };
  if (due) {
    // not on top of one that is there already
    let x = 0, y = 0; for (let i = 0; i < 12; i++) { x = 8 + dice() * 84; y = 16 + dice() * 68; if (kept.every(p => Math.hypot(p.x - x, (p.y - y) * 0.5) > 13)) break; }
    out.sparks = [...kept, { n: s.made, item: items[Math.min(items.length - 1, Math.floor(dice() * items.length))], x, y, born: now, life: lifeOf(s.hits) }];
    out.made = s.made + 1; out.next = now + gapOf(s.hits);
  }
  return out;
}
export function strike(s: WarmUp, n: number, now: number): WarmUp {
  const p = s.sparks.find(q => q.n === n); if (!p || now >= p.born + p.life) return s;
  const row = s.row + 1;
  return { ...s, sparks: s.sparks.filter(q => q !== p), hits: s.hits + 1, row, long: Math.max(s.long, row), score: s.score + worth(s.row), next: Math.min(s.next, now + 260) };
}

const KEY = 'evo.online.warmup';
export const bestWarmUp = { get: (): number => { try { const n = Number(window.localStorage.getItem(KEY)); return Number.isInteger(n) && n > 0 ? n : 0; } catch { return 0; } }, set(n: number) { try { window.localStorage.setItem(KEY, String(n)); } catch { /* it lasts this visit */ } } };
