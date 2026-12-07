import type { Hazard, TargetKind } from './catalogue';
import type { RClass } from '../../processing/reactions';

/* What is on the screen that a creature could walk up to. A pure DOM read: it never mutates the page.
   Items come from the bench bodies (`.wb-body[data-item][data-mat]`), buttons only from the explicit
   `data-crew-press="answer|ui"` marker (so a reset/delete/purchase control can never be pressed), hazards from
   `data-crew-hazard` and from burning / liquid bodies on the bench. */

export interface Target {
  kind: TargetKind; el: HTMLElement; rect: { left: number; top: number; right: number; bottom: number; width: number; height: number };
  /** centre in viewport px */
  x: number; y: number; itemId?: string; hazard?: Hazard; key: string;
}

const CLASS_OF_MAT: Record<string, RClass> = {
  stone: 'mineral', wood: 'wood', bone: 'bone', fibre: 'fibre', earth: 'earth', liquid: 'liquid', fire: 'flame', life: 'living',
  metal: 'metal', glass: 'glass', machine: 'machine', energy: 'energy', signal: 'signal', structure: 'place', tool: 'tool', idea: 'idea',
};
const HAZARD_SET = new Set<Hazard>(['fire', 'water', 'ice', 'electric', 'spikes', 'mud', 'wind', 'smoke']);

/** controls that may never be pressed by a creature, whatever the marker says (defence in depth) */
export const PRESS_DENY = /reset|delete|remove|clear|erase|wipe|restart|new game|start over|buy|purchase|pay|sign|log ?out|share|export|import|undo|quit|exit|confirm|submit|send/i;

export function itemClass(el: HTMLElement): RClass | null {
  const mat = el.dataset.mat; if (!mat) return null;
  const base = CLASS_OF_MAT[mat]; if (!base) return null;
  if (base === 'tool' && /\bsharp\b/.test(el.dataset.props ?? '')) return 'edge';
  return base;
}

export function pressable(el: HTMLElement): 'answer' | 'ui' | null {
  const v = el.getAttribute('data-crew-press');
  if (v !== 'answer' && v !== 'ui') return null;
  if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') return null;
  if (PRESS_DENY.test(`${el.getAttribute('aria-label') ?? ''} ${el.textContent ?? ''}`.slice(0, 80))) return null;
  if (el.closest('[data-crew-skip], [aria-modal="true"], form')) return null;
  return v;
}

const toRect = (r: DOMRect) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height });
const visible = (r: { width: number; height: number; right: number; bottom: number; left: number; top: number }, W: number, H: number) =>
  r.width > 4 && r.height > 4 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H;

export function scanTargets(root: ParentNode = document, W = window.innerWidth, H = window.innerHeight): Target[] {
  const out: Target[] = [];
  const add = (kind: TargetKind, el: HTMLElement, extra: Partial<Target> = {}) => {
    const r = toRect(el.getBoundingClientRect());
    if (!visible(r, W, H)) return;
    out.push({ kind, el, rect: r, x: r.left + r.width / 2, y: r.top + r.height / 2, key: `${kind}:${extra.itemId ?? extra.hazard ?? el.getAttribute('data-crew-press') ?? ''}:${Math.round(r.left / 20)}:${Math.round(r.top / 20)}`, ...extra });
  };
  root.querySelectorAll<HTMLElement>('.wb-body[data-item]').forEach(el => {
    if (el.closest('[data-variant="civilization"], [data-crew-skip]')) return;
    if (el.classList.contains('wb-held') || el.classList.contains('wb-part') || el.classList.contains('wb-out')) return;
    const cls = itemClass(el); if (!cls) return;
    add(`item:${cls}`, el, { itemId: el.dataset.item });
    // a burning or liquid piece is also a hazard to walk into
    if (cls === 'flame' || el.hasAttribute('data-warm')) add('hazard:fire', el, { hazard: 'fire', itemId: el.dataset.item });
    else if (cls === 'liquid') add('hazard:water', el, { hazard: 'water', itemId: el.dataset.item });
    else if (cls === 'energy') add('hazard:electric', el, { hazard: 'electric', itemId: el.dataset.item });
  });
  root.querySelectorAll<HTMLElement>('[data-crew-hazard]').forEach(el => {
    const h = el.getAttribute('data-crew-hazard') as Hazard;
    if (HAZARD_SET.has(h)) add(`hazard:${h}`, el, { hazard: h });
  });
  root.querySelectorAll<HTMLElement>('[data-crew-press]').forEach(el => {
    const k = pressable(el); if (k) add(`button:${k}`, el);
  });
  return out;
}
