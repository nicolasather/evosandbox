import type { Hazard } from './catalogue';
import { leapPath } from '../leap';

/* A hazard the crew itself leaves lying about (a campfire, a puddle, a patch of ice…): one small, non-interactive element
   in the crew lane, marked `data-crew-hazard` so the scan finds it. At most one at a time; it fades after a while.
   Nothing here touches the game. */

export const PROP_MS = 28_000;
const HAZARDS: Hazard[] = ['fire', 'water', 'ice', 'electric', 'spikes', 'mud', 'wind', 'smoke'];

export function spawnHazardProp(lane: HTMLElement, x: number, y: number, h?: Hazard, rnd: () => number = Math.random, /** the claw it is thrown from: things do not appear by themselves */ from?: { x: number; y: number }): HTMLElement | null {
  if (lane.querySelector('.crew-prop')) return null;
  const kind = h ?? HAZARDS[Math.floor(rnd() * HAZARDS.length)];
  const el = document.createElement('div');
  el.className = 'crew-prop';
  el.setAttribute('data-crew-hazard', kind);
  el.setAttribute('aria-hidden', 'true');
  el.style.transform = `translate3d(${Math.round(x - 24)}px, ${Math.round(y - 40)}px, 0)`;
  lane.appendChild(el);
  if (from && el.animate) {
    const f = leapPath({ x: from.x, y: from.y + 20 }, { x, y }, 50, 20);
    el.animate(f.keys.map(k => ({ offset: k.offset, transform: `translate3d(${(k.x - 24).toFixed(1)}px, ${(k.y - 40).toFixed(1)}px, 0) scale(${(0.35 + 0.65 * Math.min(1, k.offset * 1.6)).toFixed(3)})` })), { duration: f.ms, easing: 'linear' });
  }
  window.setTimeout(() => { el.classList.add('crew-prop-out'); window.setTimeout(() => el.remove(), 600); }, PROP_MS);
  return el;
}

export const clearHazardProps = (lane: HTMLElement) => lane.querySelectorAll('.crew-prop').forEach(e => e.remove());
