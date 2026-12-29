/* HOW EACH OF THEM GETS ABOUT (owner, 29/12/2026). Kip the crab walks, and climbs the walls. Vex, all springs, jumps: over the ground,
   from piece to piece, off the walls. Orra floats, always: nothing of hers ever stands on the ground, except when she sleeps.
   Pure numbers, no DOM; the stage (components/characters/CharacterStage) puts them on the screen. */
import type { CharacterId } from './types';

export const WAY: Readonly<Record<CharacterId, 'walk' | 'hop' | 'float'>> = { kip: 'walk', vex: 'hop', orra: 'float' };

/** A height that is always on its way to where it is wanted: softly off, softly there, never faster than `most` px/s, never past it. */
export class Hover {
  v = 0; to: number;
  constructor(public x: number) { this.to = x; }
  set(x: number): void { this.x = x; this.v = 0; }
  aim(to: number): void { this.to = to; }
  /** `want`: where to be just now, if not at `to`. `quick`: she is expected on the ground */
  step(dt: number, want = this.to, quick = false): number {
    const w = quick ? 5 : 1.7, most = quick ? 420 : 95; let left = Math.min(0.1, Math.max(0, dt));
    while (left > 1e-6) { const h = Math.min(1 / 120, left); this.v += (w * w * (want - this.x) - 2 * w * this.v) * h; this.v = Math.max(-most, Math.min(most, this.v)); this.x += this.v * h; left -= h; }
    if (Math.abs(want - this.x) < 0.05 && Math.abs(this.v) < 0.5) { this.x = want; this.v = 0; }
    return this.x;
  }
}
/** The air moves her a little, slowly, and never twice the same way: px aside and px up at `t` seconds, for a body this big. */
export const sway = (t: number, S: number): { x: number; y: number } => ({ x: S * (0.045 * Math.sin(t * 0.61) + 0.025 * Math.sin(t * 1.13 + 1.3)), y: S * (0.055 * Math.sin(t * 1.27) + 0.03 * Math.sin(t * 0.47 + 0.6)) });
/** how high she likes to be, px: mostly at eye level with the others, now and then well above them */
export const height = (S: number, rnd: () => number = Math.random): number => S * (rnd() < 0.68 ? 0.4 + rnd() * 0.7 : 1.2 + rnd() * 1.1);

/** Is somebody standing between `a` and `b` (or right at `b`)? */
export const inTheWay = (a: number, b: number, others: readonly number[], room: number): boolean => { const d = Math.sign(b - a); return others.some(o => (o - a) * d > 0 && (o - b) * d < room); };

export interface Hop { x: number; /** how far over the ground it goes, px */ clear: number }
/** The jumps from `a` to `b`: no two alike, none that ends on somebody's head, and high over whoever stands on the way. */
export function hops(a: number, b: number, S: number, others: readonly number[], rnd: () => number = Math.random): Hop[] {
  const d = Math.sign(b - a), out: Hop[] = []; let x = a;
  while ((b - x) * d > 6 && out.length < 40) {
    const left = (b - x) * d; let far = Math.min(left, S * (1.2 + rnd() * 0.7)); if (left - far < S * 0.5) far = left;
    let to = x + d * far;
    for (const o of [...others].sort((p, q) => (p - q) * d)) if ((o - x) * d > 0 && Math.abs(to - o) < S * 0.95 && (b - to) * d > 1) to = o + d * S; // beyond them, then
    if ((b - to) * d < 0) to = b;
    out.push({ x: to, clear: others.some(o => (o - x) * d > 0 && (to - o) * d > 0) ? S * 1.3 : S * (0.3 + rnd() * 0.42) }); x = to;
  }
  return out;
}

/** How far up a wall the crab goes, px over the ground: never as far as the buttons at the top. */
export const climbTo = (H: number, S: number, rnd: () => number = Math.random): number => { const most = Math.max(S, H - S * 2.2); return Math.min(most, S * 1.6 + rnd() * (most - S * 1.6)); };
