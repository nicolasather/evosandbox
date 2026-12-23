/* The ruler of the Earth tab: always long enough to show a Type II civilization, and longer when the game reaches further.
   Everything a player can do today lies below Type I, so that part gets two thirds of the height. */
const LOWER = 0.66;
export const rulerTop = (ceiling: number): number => Math.max(2, Math.ceil(ceiling - 1e-9));
/** 0..100, from the bottom */
export const toRuler = (k: number, top: number): number => 100 * (k <= 1 ? Math.max(0, k) * LOWER : LOWER + ((Math.min(k, top) - 1) / (top - 1)) * (1 - LOWER));
export const fromRuler = (y: number, top: number): number => { const t = Math.min(1, Math.max(0, y / 100)); return t <= LOWER ? t / LOWER : 1 + ((t - LOWER) / (1 - LOWER)) * (top - 1); };
