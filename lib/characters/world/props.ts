import type { Hazard } from './catalogue';

/* A hazard the crew itself leaves lying about (a campfire, a puddle, a patch of ice…): one small, non-interactive element
   in the crew lane, marked `data-crew-hazard` so the scan finds it. At most one at a time; it fades after a while.
   Nothing here touches the game. */

export const PROP_MS = 28_000;
const HAZARDS: Hazard[] = ['fire', 'water', 'ice', 'electric', 'spikes', 'mud', 'wind', 'smoke'];

export function spawnHazardProp(lane: HTMLElement, x: number, y: number, h?: Hazard, rnd: () => number = Math.random): HTMLElement | null {
  if (lane.querySelector('.crew-prop')) return null;
  const kind = h ?? HAZARDS[Math.floor(rnd() * HAZARDS.length)];
  const el = document.createElement('div');
  el.className = 'crew-prop';
  el.setAttribute('data-crew-hazard', kind);
  el.setAttribute('aria-hidden', 'true');
  el.style.transform = `translate3d(${Math.round(x - 24)}px, ${Math.round(y - 40)}px, 0)`;
  lane.appendChild(el);
  window.setTimeout(() => { el.classList.add('crew-prop-out'); window.setTimeout(() => el.remove(), 600); }, PROP_MS);
  return el;
}

export const clearHazardProps = (lane: HTMLElement) => lane.querySelectorAll('.crew-prop').forEach(e => e.remove());
