/* The thing in the claw. Nothing appears in the air: a creature reaches over its back, takes the thing out from behind its shell,
   and puts it back the same way. One number per creature, `k`, runs 0 (put away) → 1 (in the claw); it only ever moves at a hand's
   pace, so a clip that is cut short still ends with the thing being put away. */
import type { HeldProp } from './looks';
import type { CharacterId } from './types';

export interface P2 { x: number; y: number }
interface Reach { shoulder: P2; tip: P2; /** out of sight, behind the shell */ pocket: P2; /** the arm's angle when the claw is over its back */ back: number }

/** measured on the painted parts, in the rig's own 100 x 100 box */
export const REACH: Record<CharacterId, Reach> = {
  kip: { shoulder: { x: 76, y: 49 }, tip: { x: 80, y: 74 }, pocket: { x: 56, y: 57 }, back: -172 },
  vex: { shoulder: { x: 62, y: 44 }, tip: { x: 70, y: 71 }, pocket: { x: 50, y: 58 }, back: -165 },
  orra: { shoulder: { x: 76, y: 48.5 }, tip: { x: 83, y: 72 }, pocket: { x: 52, y: 44 }, back: -160 },
};

export const DRAW_MS = 440, STOW_MS = 320;
const OUT = 0.24, GRAB = 0.56; // when it starts to come up from behind the shell, and when it is in the claw
const smooth = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

/** how far the arm is over the back at `k`: up, hold while the thing is taken, down again */
export const reachAt = (k: number): number => (k <= 0 || k >= 1 ? 0 : k < OUT ? smooth(k / OUT) : k < GRAB ? 1 : 1 - smooth((k - GRAB) / (1 - GRAB)));
/** 0 = in the pocket, 1 = in the claw */
export const liftAt = (k: number): number => smooth((k - OUT) / (GRAB - OUT));
/** it is behind the body until the claw has it */
export const isBehind = (k: number): boolean => k < GRAB;

export interface HandState { kind: HeldProp | null; k: number }
/** One step towards holding `want` (null = nothing). Another thing is only taken once this one is away. */
export function stepHandState(s: HandState, want: HeldProp | null, dtMs: number): HandState {
  const away = want === null || (s.kind !== null && s.kind !== want);
  if (away) {
    const k = Math.max(0, s.k - dtMs / STOW_MS);
    return k > 0 ? { kind: s.kind, k } : { kind: null, k: 0 };
  }
  return { kind: want, k: Math.min(1, s.k + dtMs / DRAW_MS) };
}

const turn = (p: P2, about: P2, deg: number): P2 => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), x = p.x - about.x, y = p.y - about.y;
  return { x: about.x + x * c - y * s, y: about.y + x * s + y * c };
};

/** Where a claw is on the screen right now, wherever the arm, the lean and the jump have taken it. */
export function clawAt(rig: Element, side: 'L' | 'R' = 'R'): P2 | null {
  const r = rig.querySelector(`[data-claw="${side}"]`)?.getBoundingClientRect();
  return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}
/** the thing it is reaching for is in the claw */
export const inClaw = (rig: Element): boolean => (states.get(rig)?.k ?? 0) > 0.97;

const states = new WeakMap<Element, HandState>();

/** It threw the thing away: the claw is empty from now on. */
export function lose(rig: Element): void {
  states.delete(rig);
  rig.querySelector('[data-hand]')?.removeAttribute('data-kind');
  rig.querySelector('[data-joint="armR"] [data-reach]')?.removeAttribute('transform');
}

/** One frame for one creature: move the arm and the thing. */
export function stepHand(rig: Element, dtMs: number): void {
  const actor = rig.closest('.crew-actor');
  // a real piece from the bench is in its claws: nothing from the pocket as well
  const want = actor?.hasAttribute('data-holding') ? null : (((rig as HTMLElement).dataset.keep ?? (rig as HTMLElement).dataset.prop) as HeldProp | undefined) ?? null;
  const was = states.get(rig) ?? { kind: null, k: 0 };
  if (!want && !was.kind) return;
  const s = stepHandState(was, want, dtMs);
  states.set(rig, s);
  const hand = rig.querySelector<SVGGElement>('[data-hand]');
  const arm = rig.querySelector<SVGGElement>('[data-joint="armR"]');
  const inner = arm?.querySelector<SVGGElement>('[data-reach]');
  const front = rig.querySelector('[data-slot="front"]'), back = rig.querySelector('[data-slot="back"]');
  if (!hand || !arm || !inner || !front || !back) return;
  if (!s.kind) { hand.removeAttribute('data-kind'); inner.removeAttribute('transform'); return; }
  if (hand.getAttribute('data-kind') !== s.kind) hand.setAttribute('data-kind', s.kind);
  const slot = isBehind(s.k) ? back : front;
  if (hand.parentNode !== slot) slot.appendChild(hand);
  const at = REACH[(rig as HTMLElement).dataset.char as CharacterId];
  const base = (slot as SVGGElement).getCTM?.(), am = arm.getCTM?.();
  if (!at || !base || !am) return;
  const m = base.inverse().multiply(am); // the arm as the clip has it now, in the rig's box
  const clip = (Math.atan2(m.b, m.a) * 180) / Math.PI;
  const w = reachAt(s.k);
  let extra = at.back - clip; while (extra > 40) extra -= 360; while (extra < -320) extra += 360;
  extra *= w;
  if (w > 0.001) inner.setAttribute('transform', `rotate(${extra.toFixed(1)} ${at.shoulder.x} ${at.shoulder.y})`); else inner.removeAttribute('transform');
  const q = turn(at.tip, at.shoulder, extra);
  const tip = { x: m.a * q.x + m.c * q.y + m.e, y: m.b * q.x + m.d * q.y + m.f };
  const l = liftAt(s.k);
  const x = at.pocket.x + (tip.x - at.pocket.x) * l, y = at.pocket.y + (tip.y - at.pocket.y) * l;
  // a thing in the claw leans a little with the arm but stays the right way up
  const lean = Math.max(-28, Math.min(28, (clip + extra) * 0.16)) * l;
  const size = (0.7 + 0.3 * l) * (s.k < OUT ? 0.001 : 1); // still in the pocket: nothing to see
  hand.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${lean.toFixed(1)}) scale(${size.toFixed(3)})`);
}
