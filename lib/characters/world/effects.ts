import { benchNudge } from '../../craft/bus';
import type { Effect } from './catalogue';
import { pressable, type Target } from './scan';

/* What an interaction does to the thing it touches. Everything goes through a narrow, existing path: a bench piece is
   shoved with the Workbench's own physics (`benchNudge`), a button is pressed with a real click on a marked,
   re-validated element. Nothing here can end, reset or buy anything. */

/** viewport px/s of push, and a spin, per effect (dir: +1 to the right, -1 to the left) */
export const SHOVE: Partial<Record<Effect, { vx: number; vy: number; spin: number }>> = {
  nudge: { vx: 120, vy: -10, spin: 0.6 }, knock: { vx: 420, vy: -30, spin: 3 }, toss: { vx: 260, vy: -380, spin: 5 },
  roll: { vx: 300, vy: 0, spin: 7 }, spin: { vx: 20, vy: 0, spin: 9 }, pull: { vx: -170, vy: 0, spin: 0 }, gust: { vx: 140, vy: -40, spin: 1.5 },
  nuzzle: { vx: 30, vy: 0, spin: 0.4 },
};

export interface Outcome { applied: boolean; kind: 'shove' | 'press' | 'none' }

export function applyEffect(t: Target, effect: Effect, dir: 1 | -1): Outcome {
  const sh = SHOVE[effect];
  if (sh && t.itemId && t.el.classList.contains('wb-body')) {
    const ok = benchNudge(t.itemId, sh.vx * dir, sh.vy, sh.spin * dir);
    return { applied: ok, kind: 'shove' };
  }
  if (effect === 'press') return { applied: pressSafe(t.el), kind: 'press' };
  return { applied: false, kind: 'none' };
}

/** Click a marked, still-valid, still-attached button. Re-checks everything at press time (the page moves on). */
export function pressSafe(el: HTMLElement): boolean {
  if (!el.isConnected || !pressable(el)) return false;
  el.click();
  return true;
}
