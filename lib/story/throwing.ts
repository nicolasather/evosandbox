/* A ball in a city that turns. Seen by those who stand in it, a straight throw bends; the city's radius is 1 and its floor lies outside. */
export interface Ball { x: number; y: number; vx: number; vy: number; t: number }
export const THROW = { /** how fast it turns, per second */ turn: 0.55, from: [0, 0.72] as const, goal: [-0.5, -0.52] as const, /** how near is caught */ reach: 0.2, most: 2.1, /** a throw that is caught */ sure: [0.2366, -1.6834] as readonly [number, number] };
export function throwStep(b: Ball, dt: number, goal: readonly [number, number] = THROW.goal, reach: number = THROW.reach, turn: number = THROW.turn): 'flies' | 'caught' | 'out' {
  // small steps, so that a slow machine throws as straight as a fast one
  for (let left = dt; left > 1e-6; left -= 0.005) { const h = Math.min(0.005, left), w = 2 * turn * 1.15, ax = w * b.vy, ay = -w * b.vx; b.vx += ax * h; b.vy += ay * h; b.x += b.vx * h; b.y += b.vy * h; b.t += h; if (Math.hypot(b.x - goal[0], b.y - goal[1]) < reach) return 'caught'; if (Math.hypot(b.x, b.y) > 1) return 'out'; }
  return b.t > 6 ? 'out' : 'flies';
}
/** a throw that is caught in the middle, looked for by trying: speed and direction from `from` to `goal` */
export function solve(from: readonly [number, number], goal: readonly [number, number], turn: number, speed: number): [number, number] | null {
  let best: [number, number] | null = null, near = 1;
  for (let a = 0; a < 720; a++) { const d = (a / 360) * Math.PI, b: Ball = { x: from[0], y: from[1], vx: Math.cos(d) * speed, vy: Math.sin(d) * speed, t: 0 }; let m = 9; for (let i = 0; i < 400; i++) { const r = throwStep(b, 0.01, goal, 0.001, turn); m = Math.min(m, Math.hypot(b.x - goal[0], b.y - goal[1])); if (r !== 'flies') break; } if (m < near) { near = m; best = [Math.cos(d) * speed, Math.sin(d) * speed]; } }
  return near < 0.05 ? best : null;
}
/** Throw and catch: five balls; he stands somewhere else after each catch and his reach gets smaller */
export const CATCHES: readonly { goal: readonly [number, number]; reach: number }[] = [{ goal: [-0.5, -0.52], reach: 0.22 }, { goal: [0.6, -0.42], reach: 0.17 }, { goal: [-0.74, 0.12], reach: 0.125 }];
export const BALLS = 5;
