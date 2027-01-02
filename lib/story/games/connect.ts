/* CONNECT — three homes, nine signs between them. Two neighbours can be joined when they have one thing in common: the colour (each has a
   pattern of its own), the number of sides or the sign inside. One thread through all three homes, in as few steps as one can. */
export interface Sign { /** 0 to 4 each */ c: number; n: number; m: number }
export interface Board { /** 0 to 2 the homes, then nine signs in rows of three */ signs: Sign[]; least: number }
/** places in a field of 6 x 4 */
export const SPOT: readonly (readonly [number, number])[] = [[0.35, 2], [5.65, 2], [3, 0.1], ...[1, 2, 3].flatMap(y => [1.7, 3, 4.3].map(x => [x, y] as const))];
export const alike = (a: Sign, b: Sign): boolean => a.c === b.c || a.n === b.n || a.m === b.m;
export const near = (i: number, j: number): boolean => i !== j && Math.hypot(SPOT[i][0] - SPOT[j][0], SPOT[i][1] - SPOT[j][1]) < 1.75;
export const joins = (b: Pick<Board, 'signs'>, i: number, j: number): boolean => near(i, j) && alike(b.signs[i], b.signs[j]);
export const done = (path: readonly number[]): boolean => [0, 1, 2].every(h => path.includes(h));
/** the shortest thread that begins at a home and has been at all three; a sign may be used once */
export function least(signs: readonly Sign[]): { n: number; path: number[] } | null {
  const b = { signs: [...signs] }, next = signs.map((_, i) => signs.map((__, j) => j).filter(j => joins(b, i, j))); let best: number[] | null = null;
  const walk = (p: number[], used: number) => { if (best && p.length >= best.length) return; if (done(p)) { best = [...p]; return; } if (p.length > 10) return; for (const j of next[p[p.length - 1]]) if (!(used & (1 << j))) { p.push(j); walk(p, used | (1 << j)); p.pop(); } };
  for (const h of [0, 1, 2]) walk([h], 1 << h); return best ? { n: (best as number[]).length - 1, path: best } : null;
}
export function newBoard(r: () => number): Board { for (;;) { const signs = SPOT.map(() => ({ c: Math.floor(r() * 5), n: Math.floor(r() * 5), m: Math.floor(r() * 5) })), q = least(signs); if (q && q.n >= 6 && q.n <= 8) return { signs, least: q.n }; } }
export const connectStars = (b: Board, steps: number): 1 | 2 | 3 => (steps <= b.least ? 3 : steps <= b.least + 2 ? 2 : 1);
