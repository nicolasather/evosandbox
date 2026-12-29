/* The playback adapter: turns a ClipDef into native Web Animations on the rig's joints (transform + opacity only), retargeted to
   the character. No setInterval, no per-frame React work; every animation is tracked so cancel() kills them all. */
import { faceFor, flies, heldFor, throws } from './looks';
import { DRAW_MS, lose, STOW_MS } from './hands';
import { CHARACTERS } from './registry';
import { JOINTS, type CharacterId, type ClipDef, type Joint, type Keyframe as CKeyframe, type Pose, type Xf } from './types';

export interface PlayOpts {
  char: CharacterId;
  /** creature size in px (the DSL's hundredths scale against it) */
  unit: number;
  /** 0..1 amplitude (mobile / low power scale it down) */
  amp?: number;
  /** pick the keyframes of this role in a pair / trio clip (0 = lead) */
  role?: number;
  /** +1 travels right, -1 left */
  dir?: 1 | -1;
  reduced?: boolean;
  /** called once with the net horizontal travel in px, just before the animation is released */
  onTravel?: (dx: number) => void;
  speed?: number;
  /** a clip that goes round for ever: this often, and then it is over. Without it the caller has to cancel it. */
  rounds?: number;
  /** play the pose only; the caller moves the creature (so it glides continuously and an interrupted walk never snaps back) */
  noTravel?: boolean;
  /** each joint's transform at the moment the previous clip was interrupted: the new clip crossfades from it */
  from?: Partial<Record<Joint, string>>;
}

/** how long one clip takes to melt into the next */
export const BLEND_MS = 150;

/** What every joint looks like right now (call before cancelling the running clip). */
export function snapshotPose(root: HTMLElement | null): Partial<Record<Joint, string>> {
  const out: Partial<Record<Joint, string>> = {};
  if (!root || typeof window === 'undefined') return out;
  for (const j of JOINTS) {
    const el = jointEl(root, j); if (!el) continue;
    const t = window.getComputedStyle(el).transform;
    if (t && t !== 'none') out[j] = t;
  }
  return out;
}

/** Start the timeline from the pose being left, reaching the clip's own first pose BLEND_MS later. */
export function blendFrames(frames: Keyframe2[], from: string | undefined, total: number): Keyframe2[] {
  if (!from || frames.length < 2) return frames;
  const at = Math.min(BLEND_MS / total, frames[1].offset * 0.8);
  if (!(at > 0)) return frames;
  return [{ ...frames[0], transform: from }, { ...frames[0], offset: at }, ...frames.slice(1)];
}

export interface Playing {
  cancel(): void;
  /** drop a held end pose (clips that leave the stage keep it until the next clip starts) */
  release(): void;
  finished: Promise<'done' | 'cancelled'>;
  readonly cancelled: boolean;
}

const NOOP: Playing = { cancel() {}, release() {}, finished: Promise.resolve('done'), cancelled: false };

export const supportsAnimation = (el: Element): boolean => typeof (el as HTMLElement).animate === 'function';

function jointEl(root: HTMLElement, j: Joint): HTMLElement | null {
  return j === 'root' ? root : root.querySelector<HTMLElement>(`[data-joint="${j}"]`);
}

/** up fast and slowing, down slow and quickening: what gravity does (never an overshoot into the floor) */
const RISE = 'cubic-bezier(.2,.6,.4,1)', DROP = 'cubic-bezier(.6,0,.8,.4)';

/** One joint's WAAPI keyframes: identity at 0 and 1, retargeted, with opacity carried forward for the prop.
 *  `loose`: the prop leaves the claw in this clip (a toss), so its own path and opacity count; otherwise it stays in the claw. */
export function buildJointFrames(
  joint: Joint, frames: readonly CKeyframe[], char: CharacterId, unit: number, amp: number, travelPx: number, ease: string, loose = false,
): Keyframe2[] {
  const rt = CHARACTERS[char].retarget;
  const out: (Keyframe2 & { ty: number })[] = [];
  const held = joint === 'prop' && !loose;
  // a somersault is a whole turn for everyone: scaled by temperament, 360° became 414° and ended askew with a snap back
  const turns = (joint === 'root' || joint === 'head' || joint === 'body' || joint === 'prop') && frames.some(f => Math.abs(f.pose[joint]?.r ?? 0) >= 150);
  let lastO = joint === 'prop' && loose ? 0 : 1;
  for (const f of frames) {
    const xf: Xf = f.pose[joint] ?? {};
    const present = f.pose[joint] !== undefined;
    if (!present && f.at !== 0 && f.at !== 1 && !(joint === 'root' && travelPx)) continue;
    // the eye looks about inside its glass; a thing in the claw only shifts in the grip; the legs step by themselves (physics)
    const near = held ? 0.25 : joint === 'eye' ? 1.3 : 1;
    const tx = ((xf.x ?? 0) * rt.ax * amp * unit * near) / 100 + (joint === 'root' ? travelPx * f.at : 0);
    let ty = ((xf.y ?? 0) * rt.ay * amp * unit * near) / 100;
    if (joint === 'root') ty = Math.min(0, ty); // the feet never go under the floor
    if (joint === 'body' && (xf.y ?? 0) < 12) ty = Math.min((4 * unit) / 100, ty); // a crouch; more than 12 is the shell set down on the floor
    const r = (xf.r ?? 0) * (turns ? 1 : rt.ar * (Math.abs(xf.r ?? 0) >= 150 ? 1 : amp)) * (joint === 'legs' ? 0.3 : 1);
    const sx = 1 + ((xf.sx ?? 1) - 1) * rt.as * amp;
    let sy = 1 + ((xf.sy ?? 1) - 1) * rt.as * amp;
    if (joint === 'eye') sy = Math.max(1, sy); // a blink is a lid (buildLidFrames), not a flattened eye
    if (xf.o !== undefined && !held) lastO = xf.o;
    out.push({
      offset: f.at, ty,
      transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`,
      opacity: lastO,
      easing: joint === 'root' || joint === 'body' || joint === 'legs' ? 'ease-in-out' : ease, // only the light parts overshoot
    });
  }
  if (out[0].offset !== 0) out.unshift({ ...out[0], offset: 0 });
  if (out[out.length - 1].offset !== 1) out.push({ ...out[out.length - 1], offset: 1 });
  if (joint === 'root') for (let i = 0; i < out.length - 1; i++) { const d = out[i + 1].ty - out[i].ty; if (Math.abs(d) > unit * 0.02) out[i].easing = d < 0 ? RISE : DROP; }
  return out.map(k => ({ offset: k.offset, transform: k.transform, opacity: k.opacity, easing: k.easing }));
}

/** The upper lid: every moment a clip narrows the eye (`eye.sy` under 1) it comes down by that much. `drop` = its full way, in rig units. */
export function buildLidFrames(frames: readonly CKeyframe[], drop: number): Keyframe2[] | null {
  if (!frames.some(f => (f.pose.eye?.sy ?? 1) < 1)) return null;
  return frames.filter(f => f.pose.eye || f.at === 0 || f.at === 1).map(f => ({
    offset: f.at, opacity: 1, easing: 'ease-in-out', transform: `translate(0px, ${(Math.min(1, Math.max(0, 1 - (f.pose.eye?.sy ?? 1)) * 1.05) * drop).toFixed(2)}px)`,
  }));
}

const REST: Xf = {};
const atRest = (x: Xf | undefined) => !x || ((x.x ?? 0) === 0 && (x.y ?? 0) === 0 && (x.r ?? 0) % 360 === 0 && (x.sx ?? 1) === 1 && (x.sy ?? 1) === 1);
/** A clip that stops in the middle of a pose gets a moment to come back to rest, so the next one does not start with a jerk. */
export function settleFrames(frames: readonly CKeyframe[], share: number): readonly CKeyframe[] {
  const last = frames[frames.length - 1];
  if (JOINTS.every(j => j === 'prop' || j === 'fx' || atRest(last.pose[j]))) return frames;
  const end: Pose = {};
  for (const j of JOINTS) { const r = last.pose[j]?.r ?? 0; end[j] = r && r % 360 === 0 ? { r } : REST; }
  return [...frames.map(f => ({ ...f, at: f.at * (1 - share) })), { at: 1, pose: end }];
}
export interface Keyframe2 { offset: number; transform: string; opacity: number; easing: string }

export function playClip(root: HTMLElement | null, clip: ClipDef, o: PlayOpts): Playing {
  if (!root || !supportsAnimation(root)) return NOOP;
  const rt = CHARACTERS[o.char].retarget;
  const amp = Math.max(0.2, Math.min(1, o.amp ?? 1));
  const role = o.role ?? 0, forever = clip.loop && !o.rounds;
  const raw = role > 0 ? clip.roles?.[role - 1] ?? clip.keyframes : clip.keyframes;
  const frames = clip.loop || clip.holdEnd || o.reduced ? raw : settleFrames(raw, Math.min(0.2, 170 / clip.durationMs));
  const anims: Animation[] = [];
  let cancelled = false;
  // line-drawn effect marks (tears, stars, zzz…) are shown only while the clip plays
  const fxOn = !!clip.fx?.length && role === 0;
  if (fxOn) root.setAttribute('data-fx', clip.fx!.join(' '));
  const face = faceFor(clip), held = o.reduced || (role > 0 && !raw.some(f => f.pose.prop)) ? null : heldFor(clip), loose = throws(clip), fly = !o.reduced && flies(clip);
  if (face) root.setAttribute('data-face', face);
  if (fly) root.setAttribute('data-fly', '');
  // a somersault turns about the middle of the body; everything else leans from the feet
  root.style.transformOrigin = raw.some(f => Math.abs(f.pose.root?.r ?? 0) >= 60) ? '50% 66%' : '';
  const clocks: number[] = [];
  const putAway = () => { if (held && root.getAttribute('data-prop') === held) { root.removeAttribute('data-prop'); if (loose) lose(root); } };
  const fxOff = () => {
    if (fxOn) root.removeAttribute('data-fx');
    if (face && root.getAttribute('data-face') === face) root.removeAttribute('data-face');
    if (fly) root.removeAttribute('data-fly');
    for (const t of clocks) window.clearTimeout(t);
    putAway();
  };
  let travelPx = 0;

  const run = (joint: Joint, fr: Keyframe2[], dur: number, iterations: number) => {
    const el = jointEl(root, joint);
    if (!el) return;
    try {
      const a = el.animate(fr as unknown as Keyframe[], { duration: dur, iterations, fill: 'forwards', easing: 'linear' });
      anims.push(a);
    } catch { /* an element that cannot animate just sits still */ }
  };

  let total: number;
  if (o.reduced) {
    // reduced motion: a short pose swap, no travel, no loops; the meaning (a beat of acknowledgement) survives
    total = clip.reducedMotionFallback.durationMs;
    const pose: Pose = clip.reducedMotionFallback.pose;
    const fb: CKeyframe[] = [{ at: 0, pose: {} }, { at: 0.5, pose }, { at: 1, pose: {} }];
    for (const j of JOINTS) {
      if (!fb.some(f => f.pose[j])) continue;
      run(j, buildJointFrames(j, fb, o.char, o.unit, 0.5, 0, 'ease-out'), total, 1);
    }
  } else {
    total = Math.max(250, clip.durationMs * rt.speed * (o.speed ?? 1));
    travelPx = o.noTravel ? 0 : (clip.travel ?? 0) * o.unit * (o.dir ?? 1) * amp; // noTravel: the stage glides the whole creature instead
    const ease = clip.easing === 'ease-in-out' ? rt.easing : clip.easing;
    for (const j of JOINTS) {
      if (!frames.some(f => f.pose[j]) && !(j === 'root' && travelPx)) continue;
      const built = buildJointFrames(j, frames, o.char, o.unit, amp, travelPx, ease, loose);
      run(j, clip.loop ? built : blendFrames(built, o.from?.[j], total), total, forever ? Infinity : clip.loop ? o.rounds! : 1);
    }
    const lid = root.querySelector<HTMLElement>('[data-lid]');
    const blink = lid && buildLidFrames(frames, Number(lid.getAttribute('data-lid')));
    if (lid && blink) { try { anims.push(lid.animate(blink as unknown as Keyframe[], { duration: total, iterations: forever ? Infinity : clip.loop ? o.rounds! : 1, easing: 'linear' })); } catch { /* it just does not blink */ } }
    if (held) {
      // taken out a moment before the clip needs it, and put away as the clip ends
      const shown = frames.filter(f => (f.pose.prop?.o ?? 0) > 0), first = shown[0]?.at ?? 0;
      const gone = frames.find(f => f.at > (shown[shown.length - 1]?.at ?? 1) && f.pose.prop?.o === 0)?.at ?? 1;
      const on = Math.max(0, first * total - DRAW_MS), off = Math.max(on + DRAW_MS, gone * total - STOW_MS);
      if (on < 30) root.setAttribute('data-prop', held); else clocks.push(window.setTimeout(() => root.setAttribute('data-prop', held), on));
      clocks.push(window.setTimeout(putAway, off));
    }
  }

  let settleOut: (v: 'done' | 'cancelled') => void = () => {};
  const finished = new Promise<'done' | 'cancelled'>(resolve => {
    settleOut = resolve;
    if (!anims.length) { resolve('done'); return; }
    const last = anims.reduce((a, b) => ((a.effect?.getComputedTiming().endTime as number) ?? 0) >= ((b.effect?.getComputedTiming().endTime as number) ?? 0) ? a : b);
    const settle = () => {
      if (cancelled) { resolve('cancelled'); return; }
      if (travelPx && !o.reduced) { try { o.onTravel?.(travelPx); } catch { /* ignore */ } }
      // commit first (the caller moved the creature), then release the held end pose so there is no snap-back frame
      // (a clip that ends off-stage keeps its last pose until release())
      if (!clip.holdEnd) for (const a of anims) { try { a.cancel(); } catch { /* ignore */ } }
      fxOff();
      resolve('done');
    };
    if (forever && !o.reduced) return; // loops end only by cancel()
    last.finished.then(settle, () => resolve('cancelled'));
  });

  return {
    get cancelled() { return cancelled; },
    release() { for (const a of anims) { try { a.cancel(); } catch { /* ignore */ } } },
    cancel() {
      if (cancelled) return;
      cancelled = true;
      for (const a of anims) { try { a.cancel(); } catch { /* ignore */ } }
      fxOff();
      settleOut('cancelled');
    },
    finished,
  };
}
