/* Going off one side of the screen and coming in at the other, and bouncing off its walls. Pure numbers. */
import type { Box } from './stagecraft';

export const mod = (v: number, m: number) => ((v % m) + m) % m;

/** Where on screen something `S` wide is when it has gone `x` along a screen `W` wide that joins up at the ends, and where its other
 *  half shows while it is half out (null when it is not). */
export function wrapAt(x: number, W: number, S: number): { x: number; twin: number | null; laps: number } {
  const at = mod(x, W);
  return { x: at, twin: at < S / 2 ? at + W : at > W - S / 2 ? at - W : null, laps: Math.floor(x / W) };
}

export interface Ball { x: number; y: number; vx: number; vy: number; r: number }
export interface Hit { wall?: 'left' | 'right' | 'top' | 'bottom'; box?: number; speed: number }
/** One step of a ball in a room with boxes standing in it. It never ends a step inside a wall or a box. */
export function stepBall(b: Ball, dt: number, W: number, H: number, boxes: readonly Box[], g = 900, keep = 0.86): { ball: Ball; hit: Hit | null } {
  let { x, y, vx, vy } = b; const r = b.r; let hit: Hit | null = null;
  const n = Math.max(1, Math.ceil((Math.hypot(vx, vy) * dt) / 8)), h = dt / n;
  for (let i = 0; i < n; i++) {
    vy += g * h; x += vx * h; y += vy * h;
    const v = Math.hypot(vx, vy);
    if (x < r) { x = r; vx = Math.abs(vx) * keep; hit = { wall: 'left', speed: v }; }
    if (x > W - r) { x = W - r; vx = -Math.abs(vx) * keep; hit = { wall: 'right', speed: v }; }
    if (y < r) { y = r; vy = Math.abs(vy) * keep; hit = { wall: 'top', speed: v }; }
    if (y > H - r) { y = H - r; vy = -Math.abs(vy) * keep; hit = { wall: 'bottom', speed: v }; }
    for (let k = 0; k < boxes.length; k++) {
      const q = boxes[k], nx = Math.max(q.x - q.w / 2, Math.min(q.x + q.w / 2, x)), ny = Math.max(q.y - q.h / 2, Math.min(q.y + q.h / 2, y));
      let dx = x - nx, dy = y - ny; let d = Math.hypot(dx, dy);
      if (d >= r) continue;
      if (d < 0.01) { dx = 0; dy = -1; d = 1; y = q.y - q.h / 2; }
      const ux = dx / d, uy = dy / d, into = vx * ux + vy * uy;
      x = (d === 1 && dx === 0 ? x : nx) + ux * r; y = (d === 1 && dx === 0 ? y : ny) + uy * r;
      if (into < 0) { vx -= (1 + keep) * into * ux; vy -= (1 + keep) * into * uy; hit = { box: k, speed: v }; }
    }
  }
  x = Math.max(r, Math.min(W - r, x)); y = Math.max(r, Math.min(H - r, y));
  return { ball: { x, y, vx, vy, r }, hit };
}

/** A swing on a thread: the angle (radians, 0 = straight down) after `t` seconds, let go from `from`. */
export const swingAt = (from: number, len: number, t: number) => from * Math.cos(Math.sqrt(1500 / Math.max(40, len)) * t);
/** seconds until it is at the far end */
export const swingTime = (len: number) => Math.PI / Math.sqrt(1500 / Math.max(40, len));
