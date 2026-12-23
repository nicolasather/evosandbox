/* Secondary motion: damped springs (F = -k·x - c·v) on the parts nobody animates by hand — antennae, tail, tentacles, ring —
   plus a squash-and-stretch on the whole body. One requestAnimationFrame loop for every creature on screen, at the monitor's
   own rate, with a fixed 1/120 s step so 30, 60 and 144 Hz screens all move the same. Transforms only. */

import { stepHand } from './hands';

export interface SpringState { x: number; v: number }
export const STEP = 1 / 120;
export const MAX_DT = 0.05;

/** Advance one damped spring by `dt` seconds under an external `force`. Pure. */
export function stepSpring(s: SpringState, k: number, c: number, force: number, dt: number): SpringState {
  let { x, v } = s;
  let left = Math.min(MAX_DT, Math.max(0, dt));
  while (left > 1e-6) {
    const h = Math.min(STEP, left);
    v += (-k * x - c * v + force) * h;
    x += v * h;
    left -= h;
  }
  return { x, v };
}

interface Kind { k: number; c: number; gx: number; gy: number; max: number; idle: number; hz: number }
/** gx/gy: how hard sideways / vertical acceleration (px/s²) kicks it; idle: resting sway in degrees at `hz` */
export const KINDS: Record<string, Kind> = {
  antenna: { k: 140, c: 6, gx: 0.34, gy: 0.14, max: 38, idle: 4, hz: 0.7 },
  coil: { k: 190, c: 5, gx: 0.4, gy: 0.2, max: 34, idle: 3, hz: 1.1 },
  tail: { k: 90, c: 7, gx: 0.28, gy: 0.12, max: 32, idle: 7, hz: 0.55 },
  tentacle: { k: 60, c: 5, gx: 0.3, gy: 0.05, max: 34, idle: 7, hz: 0.5 },
  crown: { k: 220, c: 11, gx: 0.12, gy: 0.05, max: 14, idle: 0, hz: 1 },
  ring: { k: 70, c: 6, gx: 0.1, gy: 0.08, max: 16, idle: 5, hz: 0.3 },
  tablet: { k: 50, c: 6, gx: 0.14, gy: 0.2, max: 18, idle: 5, hz: 0.4 },
  squash: { k: 300, c: 19, gx: 0, gy: 0, max: 0.3, idle: 0, hz: 1 },
};

/** Where one leg is in its step. `cycle` is steps walked, `phase` the leg's place in it, `gait` 0 (standing) … 1 (walking).
 *  Half the time the foot is on the ground and goes back as fast as the body goes forward; then it is lifted and swung ahead. Pure. */
export function legPose(cycle: number, phase: number, gait: number): { r: number; y: number } {
  const a = (cycle + phase) * Math.PI * 2;
  return { r: 13 * gait * Math.sin(a), y: -4.5 * gait * Math.max(0, -Math.cos(a)) };
}
/** one full step covers this much of the creature's size */
export const STRIDE = 0.5;

/** How the body meets a landing: the push (per second) given to the squash spring by a fall of `vy` px/s. Pure. */
export const landingPush = (vy: number): number => -Math.min(5.2, Math.max(0, vy - 120) * 0.0036);
/** How a leg hangs in the air: together and trailing on the way up, spread and reaching for the ground on the way down (degrees outwards). Pure. */
export const airLeg = (vy: number): number => Math.max(-20, Math.min(24, vy * 0.026));

interface Walk { x: number; y: number; cycle: number; gait: number; air: number; aloft: boolean; vy: number; hang: number }

interface Body { walk?: Walk; x: number; y: number; vx: number; vy: number; springs: Map<Element, SpringState> }

/** Run the springs for every `.crew-rig` under `scope()`. Returns a stop function. */
export function startSprings(scope: () => readonly Element[], onFrame?: (dt: number) => void): () => void {
  if (typeof window === 'undefined' || !window.requestAnimationFrame) return () => {};
  const bodies = new WeakMap<Element, Body>();
  let raf = 0, last = performance.now();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(MAX_DT, Math.max(0, (now - last) / 1000));
    last = now;
    if (!dt) return;
    onFrame?.(dt);
    const rigs = scope();
    // read every position first, then write: no layout thrashing
    const boxes = rigs.map(r => r.getBoundingClientRect());
    const actors = rigs.map(r => r.closest<HTMLElement>('.crew-actor'));
    const grounds = actors.map(a => a?.getBoundingClientRect());
    rigs.forEach((rig, i) => {
      const r = boxes[i];
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let b = bodies.get(rig);
      if (!b) { b = { x: cx, y: cy, vx: 0, vy: 0, springs: new Map() }; bodies.set(rig, b); }
      const vx = (cx - b.x) / dt, vy = (cy - b.y) / dt;
      const jumped = Math.abs(cx - b.x) > 140 || Math.abs(cy - b.y) > 140; // a resize or a reposition is not motion
      const ax = jumped ? 0 : Math.max(-4000, Math.min(4000, (vx - b.vx) / dt));
      const ay = jumped ? 0 : Math.max(-4000, Math.min(4000, (vy - b.vy) / dt));
      b.x = cx; b.y = cy; b.vx = jumped ? 0 : vx; b.vy = jumped ? 0 : vy;
      // the legs walk only as fast as the ground really goes by, so the feet never slide or run on the spot
      const at = grounds[i], air = !actors[i] || actors[i]!.hasAttribute('data-air') || actors[i]!.hasAttribute('data-hover');
      const gx = at ? at.left + at.width / 2 : cx, gy = at ? at.top + at.height / 2 : cy;
      const w = (b.walk ??= { x: gx, y: gy, cycle: 0, gait: 0, air: 0, aloft: false, vy: 0, hang: 0 });
      const vUp = jumped || !at ? 0 : (gy - w.y) / dt; // screen px/s, down is positive
      const went = Math.hypot(gx - w.x, gy - w.y); w.x = gx; w.y = gy;
      const extra = Number(actors[i]?.dataset.treadmill ?? 0); // ground that moves under it (a turning globe), px/s
      const speed = air || jumped ? 0 : went / dt + Math.abs(extra);
      if (!air && !jumped) w.cycle += (went + Math.abs(extra) * dt) / (STRIDE * Math.max(40, at?.width ?? 84));
      const ease = 1 - Math.exp(-dt * 12);
      w.gait += (Math.min(1, speed / 90) - w.gait) * ease;
      w.air += ((air ? 1 : 0) - w.air) * ease;
      // the moment of take-off stretches it, the moment of landing squashes it, as hard as it really came down
      const squash = rig.querySelector('[data-spring="squash"]');
      if (squash && actors[i]) {
        const q = b.springs.get(squash) ?? { x: 0, v: 0 };
        if (w.aloft && !air) b.springs.set(squash, { x: q.x, v: q.v + landingPush(w.vy) });
        else if (!w.aloft && air && vUp < -60) b.springs.set(squash, { x: q.x, v: q.v + Math.min(2.2, -vUp * 0.0024) });
      }
      w.aloft = air; if (air) w.vy += (Math.max(-2000, Math.min(2000, vUp)) - w.vy) * Math.min(1, dt * 30); else w.vy = 0;
      w.hang += ((air ? airLeg(w.vy) : 0) - w.hang) * Math.min(1, dt * 13);
      rig.querySelectorAll('[data-leg]').forEach(el => {
        const ph = Number(el.getAttribute('data-leg')), p = legPose(w.cycle, ph, w.gait);
        const [hx, hy] = el.getAttribute('data-pivot')!.split(' ').map(Number);
        // off the ground they follow the jump, with a slow paddle while it floats
        const hang = (hx < 50 ? 1 : -1) * w.hang + w.air * 4 * Math.sin(now / 240 + ph * 6.28) * Math.max(0, 1 - Math.abs(w.vy) / 260);
        el.setAttribute('transform', `translate(0 ${p.y.toFixed(2)}) rotate(${(p.r + hang).toFixed(2)} ${hx} ${hy})`);
      });
      stepHand(rig, dt * 1000);
      const mirror = rig.closest('[data-facing="left"]') ? -1 : 1;
      rig.querySelectorAll('[data-spring]').forEach(el => {
        const name = el.getAttribute('data-spring')!;
        const k = KINDS[name]; if (!k) return;
        const force = name === 'squash' ? k.k * Math.min(0.13, (b!.walk?.aloft ? Math.abs(b!.walk.vy) : 0) / 9000) : -(ax * mirror * k.gx - ay * k.gy);
        const s = stepSpring(b!.springs.get(el) ?? { x: 0, v: 0 }, k.k, k.c, force, dt);
        s.x = Math.max(-k.max, Math.min(k.max, s.x));
        b!.springs.set(el, s);
        const [px, py] = (el.getAttribute('data-pivot') ?? '50 50').split(' ').map(Number);
        if (name === 'squash') {
          const sy = 1 + s.x, sx = 1 / sy;
          el.setAttribute('transform', `translate(${px} ${py}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-px} ${-py})`);
          return;
        }
        const sway = k.idle * Math.sin((now / 1000) * k.hz * Math.PI * 2 + Number(el.getAttribute('data-phase') ?? 0) * 1.3);
        el.setAttribute('transform', `rotate(${(s.x + sway).toFixed(2)} ${px} ${py})`);
      });
    });
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
