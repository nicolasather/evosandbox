/* KEEP IT TURNING — eight houses for a ring that turns. Put them where their weights hold each other up. Angles in radians. */
export const SIZES = [1, 1, 1, 2, 2, 2, 3, 3] as const, LIMIT = 0.12, HOLD = 3;
export interface House { w: number; /** where on the ring, or null: still lying below */ at: number | null }
export const TURN = Math.PI * 2;
export const newHouses = (r: () => number): House[] => { const a = SIZES.map(w => ({ w, at: null as number | null })); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** to where it is heavy, and how much: 0 balanced, 1 everything on one side. Empty houses below count as nothing. */
export function tilt(h: readonly House[]): { x: number; y: number; off: number } { let x = 0, y = 0, all = 0; for (const q of h) if (q.at !== null) { x += Math.cos(q.at) * q.w; y += Math.sin(q.at) * q.w; all += q.w; } const n = all || 1; return { x: x / n, y: y / n, off: Math.hypot(x, y) / n }; }
const wide = (w: number) => 0.13 + w * 0.05;
const gap = (a: number, b: number) => { const d = Math.abs(a - b) % TURN; return Math.min(d, TURN - d); };
/** the free place nearest to where a house is let go */
export function settle(h: readonly House[], i: number, at: number): number { const w = h[i].w, ok = (a: number) => h.every((q, j) => j === i || q.at === null || gap(a, q.at) >= wide(w) + wide(q.w) - 0.001); for (let d = 0; d < Math.PI; d += 0.02) for (const a of [at + d, at - d]) if (ok(a)) return ((a % TURN) + TURN) % TURN; return at; }
export const placed = (h: readonly House[]): boolean => h.every(q => q.at !== null);
export const spinStars = (seconds: number): 1 | 2 | 3 => (seconds <= 30 ? 3 : seconds <= 60 ? 2 : 1);
