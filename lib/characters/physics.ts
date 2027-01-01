/* Secondary motion: damped springs (F = -k·x - c·v) on the parts nobody animates by hand — antennae, tail, tentacles, ring —
   plus a squash-and-stretch on the whole body. One requestAnimationFrame loop for every creature on screen, at the monitor's
   own rate, with a fixed 1/120 s step so 30, 60 and 144 Hz screens all move the same. Transforms only. */

import { stepHand } from './hands';
import { soilNow } from './soil';
import { LEGS, LegRig, place, restOf, type P } from './legs';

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

interface Kind { k: number; c: number; gx: number; gy: number; max: number; idle: number; hz: number; /** how hard the air holds it back at a steady speed */ drag?: number }
/** gx/gy: how hard sideways / vertical acceleration (px/s²) kicks it; drag: how far it trails behind at speed; idle: resting sway in degrees at `hz` */
export const KINDS: Record<string, Kind> = {
  antenna: { k: 140, c: 6, gx: 0.34, gy: 0.14, max: 38, idle: 4, hz: 0.7, drag: 5 },
  coil: { k: 190, c: 5, gx: 0.4, gy: 0.2, max: 34, idle: 3, hz: 1.1, drag: 5.5 },
  tail: { k: 90, c: 7, gx: 0.28, gy: 0.12, max: 32, idle: 7, hz: 0.55, drag: 4 },
  tentacle: { k: 60, c: 5, gx: 0.3, gy: 0.05, max: 40, idle: 7, hz: 0.5, drag: 4.4 },
  crown: { k: 220, c: 11, gx: 0.12, gy: 0.05, max: 14, idle: 0, hz: 1 },
  ring: { k: 70, c: 6, gx: 0.1, gy: 0.08, max: 16, idle: 5, hz: 0.3 },
  tablet: { k: 50, c: 6, gx: 0.14, gy: 0.2, max: 18, idle: 5, hz: 0.4 },
  squash: { k: 300, c: 19, gx: 0, gy: 0, max: 0.3, idle: 0, hz: 1 },
};

/** Where one leg is in its step. `cycle` is steps walked, `phase` the leg's place in it, `gait` 0 (standing) … 1 (walking).
 *  Half the time the foot is on the ground and goes back as fast as the body goes forward; then it is lifted and swung ahead. Pure. */
export function legPose(cycle: number, phase: number, gait: number, swing = 13, lift = 4.5): { r: number; y: number } {
  const a = (cycle + phase) * Math.PI * 2;
  return { r: swing * gait * Math.sin(a), y: -lift * gait * Math.max(0, -Math.cos(a)) };
}
/** How the body meets a landing: the push (per second) given to the squash spring by a fall of `vy` px/s. Pure. */
export const landingPush = (vy: number): number => -Math.min(5.2, Math.max(0, vy - 120) * 0.0036);
/** How a leg hangs in the air: together and trailing on the way up, spread and reaching for the ground on the way down (degrees outwards). Pure. */
export const airLeg = (vy: number): number => Math.max(-20, Math.min(24, vy * 0.026));

interface Walk { x: number; y: number; /** 0 standing … 1 walking */ gait: number; /** how fast it goes over the ground, smoothed, px/s */ vx: number; vy: number; lean: SpringState; air: number; aloft: boolean; fall: number; hang: number; legs: LegRig | null; way: number }
interface Body { walk?: Walk; x: number; y: number; vx: number; vy: number; springs: Map<Element, SpringState> }

const through = (m: DOMMatrix, p: P): P => ({ x: m.a * p.x + m.c * p.y + m.e, y: m.b * p.x + m.d * p.y + m.f });

/** What becomes of each of them when it is full of air: the ball it turns into (middle, half its width and height), how its shell stretches
 *  (about a point, by how much), where the arms, the face and what stands on the head are pushed to. In the units of the picture (100 × 100). */
interface Puffed { ball: [x: number, y: number, rx: number, ry: number]; skin: [x: number, y: number, sx: number, sy: number]; head: [dy: number, size: number, about: number]; arm: [dx: number, dy: number]; top: number }
export const PUFFED: Readonly<Record<string, Puffed>> = {
  kip: { ball: [50, 42, 43, 38], skin: [50, 72, 0.24, 0.72], head: [-15, 0.22, 60], arm: [8, -3], top: -27 },
  vex: { ball: [50, 53, 37, 32], skin: [50, 62, 1.1, 0.35], head: [-15, 0.1, 40], arm: [23, 5], top: 0 },
  orra: { ball: [50, 38, 42, 38], skin: [50, 58, 0.36, 0.42], head: [-10, 0.16, 44], arm: [11, -2], top: 0 },
};
function blowUp(rig: Element, who: string, p: number, now: number): void {
  const parts = rig.querySelectorAll('[data-blow]'), ball = rig.querySelector<SVGGElement>('[data-bulge]'), P = PUFFED[who]; if (!ball || !P) return;
  if (!p) { if (!ball.hasAttribute('transform')) return; ball.removeAttribute('transform'); parts.forEach(e => e.removeAttribute('transform')); return; }
  const k = Math.max(0, p), q = 1 + 0.018 * Math.sin(now / 190) * k, z = Math.min(1, k * 1.6), [bx, by, rx, ry] = P.ball, y0 = 60, f = (v: number) => v.toFixed(3);
  ball.setAttribute('transform', `translate(${bx} ${f(y0 + (by - y0) * k)}) scale(${f(rx * (0.35 * z + 0.65 * k) * q)} ${f(ry * (0.3 * z + 0.7 * k) / q)})`);
  parts.forEach(e => {
    const as = e.getAttribute('data-blow'), [sx0, sy0, sx, sy] = P.skin;
    e.setAttribute('transform', as === 'skin' ? `translate(${sx0} ${sy0}) scale(${f((1 + sx * k) * q)} ${f((1 + sy * k) / q)}) translate(${-sx0} ${-sy0})` : as === 'head' ? `translate(50 ${f(P.head[2] + P.head[0] * k)}) scale(${f(1 + P.head[1] * k)}) translate(-50 ${-P.head[2]})` : as === 'top' ? `translate(0 ${f(P.top * k)})` : `translate(${f((as === 'armL' ? -1 : 1) * P.arm[0] * k)} ${f(P.arm[1] * k)})`);
  });
}

/** A creature that is standing, breathing or floating is redrawn this often: redrawing it at the monitor's rate cost half the frames. */
export const IDLE_STEP = 1 / 30;
/** One that has moved this far since it was last drawn (walking briskly, a leap) is drawn at once. */
const MOVED_PX = 3;
/** Where an actor stands, read off the style the stage wrote: no measuring. */
const spotOf = (actor: Element | null): [number, number, boolean] => {
  const m = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec((actor as HTMLElement | null)?.style.transform ?? '');
  return [m ? Number(m[1]) : 0, m ? Number(m[2]) : 0, !!actor?.hasAttribute('data-air')];
};

/** Run the springs for every `.crew-rig` under `scope()`. Returns a stop function. */
export function startSprings(scope: () => readonly Element[], onFrame?: (dt: number) => void, /** a foot has come down */ onDown?: (actor: HTMLElement, p: P, hard: number) => void): () => void {
  if (typeof window === 'undefined' || !window.requestAnimationFrame) return () => {};
  const bodies = new WeakMap<Element, Body>();
  let raf = 0, last = performance.now(), owed = 0;
  const drawnAt = new WeakMap<Element, [number, number]>();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const passed = Math.max(0, (now - last) / 1000);
    last = now;
    if (!passed) return;
    onFrame?.(Math.min(MAX_DT, passed));
    const rigs = scope();
    owed += passed;
    // a caller that moves things along in `onFrame` is drawn every frame
    const hurry = !!onFrame || rigs.some(r => { const [x, y, air] = spotOf(r.closest('.crew-actor')), was = drawnAt.get(r); return air || (!!was && Math.hypot(x - was[0], y - was[1]) > MOVED_PX); });
    if (!hurry && owed < IDLE_STEP - 0.002) return;
    const dt = Math.min(MAX_DT, owed);
    owed = 0;
    for (const r of rigs) { const [x, y] = spotOf(r.closest('.crew-actor')); drawnAt.set(r, [x, y]); }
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
      const actor = actors[i], who = rig.getAttribute('data-char') ?? '', at = grounds[i], wide = Math.max(40, at?.width ?? 84);
      const gx = at ? at.left + at.width / 2 : cx, gy = at ? at.top + at.height / 2 : cy;
      const w = (b.walk ??= { x: gx, y: gy, gait: 0, vx: 0, vy: 0, lean: { x: 0, v: 0 }, air: 0, aloft: false, fall: 0, hang: 0, legs: LEGS[who] ? new LegRig(LEGS[who]) : null, way: 1 });
      const legsG = w.legs ? rig.querySelector<SVGGElement>('[data-joint="legs"]') : null, bodyG = legsG ? rig.querySelector<SVGGElement>('[data-body] > [data-joint="body"]') : null, L = legsG?.getScreenCTM?.() ?? null, B = bodyG?.getScreenCTM?.() ?? null;
      const flip = rig.parentElement, zoom = Number(flip?.style.scale || 1) || 1, way = flip?.dataset.facing === 'left' ? -1 : 1, u = (wide / 100) * zoom, tilt = (parseFloat(/rotate\((-?[\d.]+)deg/.exec(flip?.parentElement?.style.transform ?? '')?.[1] ?? '0') * Math.PI) / 180, tc = Math.cos(tilt), ts = Math.sin(tilt);
      /** a point of the resting picture, on the ground it stands on */
      const home = (p: P): P => { const x = (p.x - 50) * u * way, y = (p.y - 50) * u; return { x: gx + x * tc - y * ts, y: gy + x * ts + y * tc }; };
      // a clip that takes the whole creature off the floor is a jump too; a short hop on tiptoe is not
      const hop = L && at ? (home({ x: 50, y: 98 }).y - through(L, { x: 50, y: 98 }).y) / u : 0;
      const air = !actor || actor.hasAttribute('data-air') || actor.hasAttribute('data-hover') || (hop > 9 && Math.abs(tilt) < 0.2);
      const vUp = jumped || !at ? 0 : (gy - w.y) / dt, dx = gx - w.x, dy = gy - w.y; w.x = gx; w.y = gy;
      const extra = Number(actor?.dataset.treadmill ?? 0); // ground that moves under it (a turning globe), px/s
      const ease = 1 - Math.exp(-dt * 14), still = air || jumped;
      w.vx += ((still ? 0 : dx / dt + extra) - w.vx) * ease; w.vy += ((still ? 0 : dy / dt) - w.vy) * ease;
      const speed = Math.hypot(w.vx, w.vy); w.gait += (Math.min(1, speed / 90) - w.gait) * ease; w.air += ((air ? 1 : 0) - w.air) * ease;
      // the moment of take-off stretches it, the moment of landing squashes it, as hard as it really came down
      const squash = rig.querySelector('[data-spring="squash"]');
      if (squash && actor) {
        const q = b.springs.get(squash) ?? { x: 0, v: 0 };
        if (w.aloft && !air) b.springs.set(squash, { x: q.x, v: q.v + landingPush(w.fall) });
        else if (!w.aloft && air && vUp < -60) b.springs.set(squash, { x: q.x, v: q.v + Math.min(2.2, -vUp * 0.0024) });
      }
      w.aloft = air; if (air) w.fall += (Math.max(-2000, Math.min(2000, vUp || b.vy)) - w.fall) * Math.min(1, dt * 30); else w.fall = 0;
      w.hang += ((air ? airLeg(w.fall) : 0) - w.hang) * Math.min(1, dt * 13);
      let bob = 0, roll = 0, stride = 0;
      if (w.legs && L && B && at) {
        const det = L.a * L.d - L.b * L.c, whole = Math.abs(det) > u * u * 0.55; // while it turns round it has no width to stand on
        if (jumped || w.way !== way || !whole) { w.legs.lift(); w.way = way; }
        if (whole) {
          const I = L.inverse(); w.legs.onDown = onDown && actor ? (p, hard) => onDown(actor, p, hard) : null;
          if (extra) for (const f of w.legs.feet) if (!f.from) f.at.x -= extra * dt;
          const soil = soilNow(), flat = !!soil && !air && !actor!.hasAttribute('data-below') && Math.abs(home({ x: 50, y: 100 }).y - soil.floor) < 7 && Math.abs(tilt) < 0.2;
          const r = w.legs.step({ home, relief: flat ? x => soil!.at(x) : undefined, toRig: p => through(I, p), hip: p => through(I, through(B, p)), unit: u, vx: w.vx, vy: w.vy, air, hang: w.hang + (Math.abs(w.fall) < 260 ? 4 * Math.sin(now / 240) : 0) }, dt);
          bob = r.bob; roll = r.roll; stride = (r.pose[0].tip.x - r.pose[0].hip.x - (restOf(w.legs.defs[0]).tip.x - restOf(w.legs.defs[0]).hip.x)) / 14;
          const legs = rig.querySelectorAll('[data-bones]');
          w.legs.feet.forEach((f, k) => {
            const q = r.pose[k], z = f.rest, el = Array.from(legs).find(e => e.getAttribute('data-bones') === f.d.id); if (!el) return; const bone = el.children;
            bone[0].setAttribute('transform', place(z.hip, z.a, q.hip, q.a)); bone[1].setAttribute('transform', place(z.a, z.b, q.a, q.b));
            // a flat foot tips onto its toe on the way up and comes down on its heel
            if (f.d.flat) { const t = f.from ? Math.sin((f.t / f.T) * 6.283) * 16 * Math.sign(w.vx || 1) * way * w.gait : air ? 14 * (f.rest.tip.x < 50 ? -1 : 1) : 0; bone[2].setAttribute('transform', `translate(${q.b.x.toFixed(2)} ${q.b.y.toFixed(2)}) rotate(${t.toFixed(1)}) translate(${(-z.b.x).toFixed(2)} ${(-z.b.y).toFixed(2)})`); }
            else bone[2].setAttribute('transform', place(z.b, z.tip, q.b, q.tip));
          });
        }
      }
      stepHand(rig, dt * 1000);
      const mirror = way;
      // The body rides on the steps, leans into its speed, is late when it sets off and swings past when it stops.
      const go = still ? 0 : Math.max(-420, Math.min(420, Math.abs(tilt) < 0.2 ? w.vx * way : speed)), floats = !w.legs;
      w.lean = stepSpring(w.lean, 110, 11, 110 * (go / 420) * (floats ? 17 : 12), dt);
      const q0 = floats ? { y: -1.4 * Math.sin(now / 620) - 1.2 * w.gait * Math.sin(now / 210), roll: 1.6 * Math.sin(now / 900) } : { y: bob + 0.55 * Math.sin(now / 760) * (1 - w.gait), roll }, sigh = 0.7 * (1 - w.gait) * Math.sin(now / 1450);
      rig.querySelectorAll('[data-body]').forEach(el => {
        const beat = floats ? 1 + (0.012 + 0.03 * w.gait) * Math.sin(now / 210) : 1;
        el.setAttribute('transform', `translate(0 ${(q0.y * (1 - w.air)).toFixed(2)}) rotate(${(w.lean.x + (q0.roll + sigh) * (1 - w.air)).toFixed(2)} 50 74) translate(50 74) scale(${(1 / beat).toFixed(4)} ${beat.toFixed(4)}) translate(-50 -74)`);
      });
      blowUp(rig, who, Number(actor?.dataset.puff ?? 0), now);
      // arms go against the legs
      rig.querySelectorAll('[data-swing]').forEach(el => {
        const [px, py] = el.getAttribute('data-pivot')!.split(' ').map(Number), far = who === 'vex' ? 1 : 0.35;
        el.setAttribute('transform', `rotate(${(Math.max(-1, Math.min(1, stride)) * 17 * (el.getAttribute('data-swing') === 'L' ? 1 : -1) * w.gait * far * (1 - w.air)).toFixed(2)} ${px} ${py})`);
      });
      rig.querySelectorAll('[data-spring]').forEach(el => {
        const name = el.getAttribute('data-spring')!;
        const k = KINDS[name]; if (!k) return;
        const force = name === 'squash' ? k.k * Math.min(0.13, (b!.walk?.aloft ? Math.abs(b!.walk.fall) : 0) / 9000) : -(ax * mirror * k.gx - ay * k.gy) - Math.max(-520, Math.min(520, b!.vx)) * mirror * (k.drag ?? 0);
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
