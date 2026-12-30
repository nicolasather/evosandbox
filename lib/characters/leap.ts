/* Jumps, falls and walks as pure numbers. Up fast and slowing, down quickening: every trip off the ground is thrown and pulled back
   by the same gravity, so a creature is never seen sliding through the air. No DOM, so it can be tested. */
import type { Key } from './perimeter';
import type { Pt } from './acts';

/** px per s², for a creature of 84 px on a screen: a small animal's quick hop */
export const GRAVITY = 1850;
/** the fastest it crosses the screen in the air, px per s */
const MAX_SPEED = 600;

export interface Flight { keys: Key[]; ms: number; /** how far it falls to the landing, px */ drop: number; apex: number }

/** Share of the way across at share `f` of the time: off at a run (`m0` = speed at the start, 1 = the average), and still moving on landing. */
const across = (f: number, m0: number, m1: number) => (m0 + m1 - 2) * f ** 3 + (3 - 2 * m0 - m1) * f * f + m0 * f;

/** A creature that turns over in the air turns about its middle; the feet go round it. `h` = half its height (0: a point, nothing to turn). */
export const middle = (q: Pt, h: number): Pt => { const r = ((q.rot ?? 0) * Math.PI) / 180; return { x: q.x + h * Math.sin(r), y: q.y - h * Math.cos(r), rot: q.rot }; };
const feet = (k: Key, h: number): Key => { const r = (k.rot * Math.PI) / 180; return { ...k, x: k.x - h * Math.sin(r), y: k.y + h * Math.cos(r) }; };

/** Already in the air with a speed: it carries on from there, never stopping to jump again. Down to `b` (or up to it, with a last push). */
export function carryOn(a: Pt, b: Pt, v: { x: number; y: number }, h = 0, n = 48): Flight {
  if (h) { const f = carryOn(middle(a, h), middle(b, h), v, 0, n); return { ...f, keys: f.keys.map(k => feet(k, h)), apex: f.apex + h }; }
  const rise = Math.max(0, a.y - b.y); let vy = rise > 0 ? Math.min(v.y, -Math.sqrt(2 * GRAVITY * (rise + 26))) : Math.max(-1500, Math.min(1500, v.y));
  const T = (-vy + Math.sqrt(vy * vy + 2 * GRAVITY * (b.y - a.y))) / GRAVITY, t0 = Math.max(0.12, T), dx = b.x - a.x;
  if (t0 > T) vy = (b.y - a.y) / t0 - 0.5 * GRAVITY * t0; // nearly down already: it arrives, and not below the floor
  const m0 = Math.abs(dx) < 1 ? 1 : Math.max(-1.5, Math.min(3, (v.x * t0) / dx)), r0 = a.rot ?? 0, r1 = b.rot ?? 0;
  const keys: Key[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, t = f * t0, s = Math.min(1, f / 0.85), u = s * s * (3 - 2 * s);
    const x = Math.abs(dx) < 1 ? a.x + v.x * t0 * f * (1 - f) : a.x + dx * across(f, m0, 0.6);
    keys.push({ offset: f, x, y: i === n ? b.y : a.y + vy * t + 0.5 * GRAVITY * t * t, rot: r0 + (r1 - r0) * u });
  }
  const apex = vy < 0 ? a.y - (vy * vy) / (2 * GRAVITY) : a.y;
  return { keys, ms: t0 * 1000, drop: b.y - apex, apex };
}

/** From `a` to `b` in one jump. `clear` = how far over the higher of the two it goes. */
export function leapPath(a: Pt, b: Pt, clear: number, ceiling: number, h = 0, n = 48): Flight {
  if (h) { const f = leapPath(middle(a, h), middle(b, h), clear, ceiling - h, 0, n); return { ...f, keys: f.keys.map(k => feet(k, h)), apex: f.apex + h }; }
  let apex = Math.max(ceiling, Math.min(a.y, b.y) - clear);
  apex = Math.min(apex, a.y, b.y);
  let up = Math.sqrt((2 * (a.y - apex)) / GRAVITY), down = Math.sqrt((2 * (b.y - apex)) / GRAVITY);
  let T = up + down;
  // a long jump hangs a little longer rather than streaking across
  const need = Math.max(0.24, Math.abs(b.x - a.x) / MAX_SPEED);
  const slow = T < need ? need / Math.max(0.01, T) : 1;
  if (T < 0.01) { up = down = need / 2; T = need; } else { up *= slow; down *= slow; T *= slow; }
  const r0 = a.rot ?? 0, r1 = b.rot ?? 0, lean = Math.max(-16, Math.min(16, (b.x - a.x) / 18));
  const keys: Key[] = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n, t = f * T;
    const y = t <= up ? apex + (a.y - apex) * (1 - t / Math.max(1e-6, up)) ** 2 : apex + (b.y - apex) * ((t - up) / Math.max(1e-6, down)) ** 2;
    const turn = Math.min(1, f / 0.7), s = turn * turn * (3 - 2 * turn);
    keys.push({ offset: f, x: a.x + (b.x - a.x) * across(f, 1.12, 0.72), y, rot: r0 + (r1 - r0) * s + lean * Math.sin(Math.PI * f) });
  }
  return { keys, ms: T * 1000, drop: b.y - apex, apex };
}

/** Where the shadow is, part-way (0..1) through a jump: on the ground between the two, smaller the higher its owner is. */
export function shadowAt(a: Pt, b: Pt, k: { x: number; y: number }, f: number): { x: number; y: number; size: number } {
  const y = a.y + (b.y - a.y) * f;
  return { x: k.x, y, size: Math.max(0.35, 1 - Math.max(0, y - k.y) / 420) };
}

/** Flying: through the points on a smooth line at an even speed, easing in and out, leaning into the way it goes and bobbing a little
 *  on its rotor. `ms` comes out of the length, so a long way takes longer. */
export function flyPath(points: readonly Pt[], speed: number, n = 160, /** px and ms of its bobbing */ bob: readonly [number, number] = [3, 130]): { keys: Key[]; ms: number } {
  const P = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))], segs = points.length - 1, line: { x: number; y: number; d: number }[] = [];
  const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let k = 0; k <= segs * 40; k++) {
    const u = k / 40, i = Math.min(segs - 1, Math.floor(u)), t = u - i, x = cr(P(i - 1).x, P(i).x, P(i + 1).x, P(i + 2).x, t), y = cr(P(i - 1).y, P(i).y, P(i + 1).y, P(i + 2).y, t), q = line[line.length - 1];
    line.push({ x, y, d: q ? q.d + Math.hypot(x - q.x, y - q.y) : 0 });
  }
  const len = Math.max(1, line[line.length - 1].d), ms = Math.max(700, (len / speed) * 1000 * 1.25), ease = cruise(0.25), at: { x: number; y: number }[] = [];
  let j = 0;
  for (let i = 0; i <= n; i++) { const d = ease(i / n) * len; while (j < line.length - 2 && line[j + 1].d < d) j++; const a = line[j], b = line[j + 1], f = b.d > a.d ? Math.min(1, (d - a.d) / (b.d - a.d)) : 0; at.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }); }
  const dt = ms / 1000 / n; let bank = 0;
  const keys = at.map((q, i) => {
    const vx = ((at[Math.min(n, i + 1)].x - at[Math.max(0, i - 1)].x) / (2 * dt)) || 0; bank += (Math.max(-20, Math.min(20, vx * 0.042)) - bank) * 0.14;
    const f = i / n, soft = Math.min(1, f * 6, (1 - f) * 6);
    return { offset: f, x: q.x, y: q.y + Math.sin((f * ms) / bob[1]) * bob[0] * soft, rot: bank * Math.min(1, (1 - f) * 5) };
  });
  return { keys, ms };
}

/** A shake that dies away: starts and ends at nothing, with no corner in it. `t` in seconds, result -1 … 1. Pure. */
export const shiver = (t: number, hz = 5, fade = 6.5) => Math.sin(t * hz * Math.PI * 2) * Math.exp(-t * fade) * Math.min(1, t * 22);

/** Walking pace: gets going, keeps an even speed, slows to a stop. `ramp` = the share of the time spent on each end. */
export function cruise(ramp: number): (t: number) => number {
  const r = Math.max(0.001, Math.min(0.5, ramp)), v = 1 / (1 - r);
  return t => (t < r ? (v * t * t) / (2 * r) : t > 1 - r ? 1 - (v * (1 - t) * (1 - t)) / (2 * r) : v * (t - r / 2));
}
