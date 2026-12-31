import { breadth, THINGS } from './things';

/* A FEW THINGS SIDE BY SIDE (owner, 31/12/2026), all at one scale, on one floor. Where each lies is kept in metres, so nothing changes when the eye comes
   nearer. Numbers reach from 10^-35 to 10^27: whatever is drawn is reckoned from the thing that one looks at, never from a far corner. */
export const MOST = 4;
export interface Lie { i: number; /** the middle, metres */ x: number; /** above the floor, metres */ y: number }
const wide = (i: number): number => breadth(THINGS[i]);
/** those that are chosen now: what lies there stays where it was put, a new one comes to the right end */
export function layOut(was: readonly Lie[], want: readonly number[]): Lie[] {
  const out: Lie[] = was.filter(l => want.includes(l.i)).map(l => ({ ...l }));
  for (const i of want) { if (out.some(l => l.i === i)) continue; if (!out.length) { out.push({ i, x: 0, y: 0 }); continue; } const last = out.reduce((a, l) => (l.x + wide(l.i) / 2 > a.x + wide(a.i) / 2 ? l : a)); out.push({ i, x: last.x + wide(last.i) / 2 + 0.12 * Math.max(wide(last.i), wide(i)) + wide(i) / 2, y: 0 }); }
  return out;
}
/** the picture that holds them all: its size in metres and its middle; `room` = how many pictures wide the screen is */
export function frame(l: readonly Lie[], room = 2.05): { m: number; x: number } { const a = Math.min(...l.map(q => q.x - wide(q.i) / 2)), b = Math.max(...l.map(q => q.x + wide(q.i) / 2)), high = Math.max(...l.map(q => q.y + wide(q.i))); return { m: Math.max((b - a) / room, high / 0.98), x: (a + b) / 2 }; }
export interface Seen { i: number; /** in pictures, from the middle */ x: number; /** its foot, in pictures above the floor */ y: number; big: number }
/** What is in sight, `near` = 0 all of them, 1 = only `to`; in between the eye flies there evenly in size, straight to the place. */
export function look(l: readonly Lie[], to: number, near: number, room = 2.05): { z: number; seen: Seen[] } {
  const all = frame(l, room), f = l.find(q => q.i === to) ?? l[0], z0 = Math.log10(all.m), z1 = Math.log10(wide(f.i)), dz = Math.min(-1e-6, z1 - z0), t = Math.min(1, Math.max(0, near)), z = z0 + dz * t, u = 10 ** -z, still = (10 ** (dz * t) - 10 ** dz) / (1 - 10 ** dz), eye = (all.x - f.x) * still;
  return { z, seen: l.map(q => ({ i: q.i, x: (q.x - f.x - eye) * u, y: q.y * u, big: wide(q.i) * u })) };
}
