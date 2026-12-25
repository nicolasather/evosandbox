/* WHERE ONE LOOKS FROM while the traveller walks. Each shot is a place for the eye and a point to look at, measured from the traveller:
   r to the right, u up from the ground, f ahead. One shot runs slowly into the next; when a find comes near, the camera turns to it.
   Pure numbers, no 3D library: scene.ts asks in every frame. */

export type P3 = [r: number, u: number, f: number];
export interface Shot { eye: P3; look: P3; /** opening of the lens, degrees more or less than usual */ lens: number }
export interface Around { /** seconds walked */ t: number; /** the find ahead, from the traveller */ find?: { r: number; u: number; f: number } | null }

/** by hand: over the traveller's shoulder, the road ahead in the middle */
export const HAND: Shot = { eye: [-0.9, 2.95, -8], look: [-0.3, 2.35, 16], lens: 0 };
export const SHOTS: readonly { name: string; from: Shot; to: Shot }[] = [
  { name: 'behind', from: { eye: [-0.8, 2.1, -5.6], look: [0.1, 1.7, 8], lens: 0 }, to: { eye: [0.7, 1.9, -4.6], look: [0, 1.6, 8], lens: -4 } },
  { name: 'low, from the left', from: { eye: [-3.6, 0.75, -3.4], look: [0.6, 1.5, 3], lens: -6 }, to: { eye: [-2.7, 0.95, -1.7], look: [1.2, 1.5, 3.4], lens: -6 } },
  { name: 'from above', from: { eye: [0.6, 5.5, -8.5], look: [0.4, 1.2, 9], lens: 0 }, to: { eye: [1.6, 11, -11], look: [0.8, 0, 14], lens: 2 } },
  { name: 'across, to the water', from: { eye: [-3.4, 1.9, -3.2], look: [7, 1, 6.5], lens: -2 }, to: { eye: [-3.9, 2.3, -1.6], look: [9, 0.9, 7], lens: -2 } },
  { name: 'close', from: { eye: [1.25, 1.75, -2.5], look: [0.9, 1.6, 6], lens: -6 }, to: { eye: [0.85, 1.7, -2.1], look: [1.5, 1.56, 6], lens: -6 } },
  { name: 'wide', from: { eye: [2.6, 3.4, -9], look: [-1.5, 2.4, 14], lens: 4 }, to: { eye: [-1.8, 3, -8.4], look: [1.4, 2.4, 14], lens: 4 } },
];
export const EACH = 11, OVER = 3.2;
const ease = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * t * (t * (t * 6 - 15) + 10); };
const mix3 = (a: P3, b: P3, k: number): P3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const mix = (a: Shot, b: Shot, k: number): Shot => ({ eye: mix3(a.eye, b.eye, k), look: mix3(a.look, b.look, k), lens: a.lens + (b.lens - a.lens) * k });
const during = (i: number, t: number): Shot => { const s = SHOTS[((i % SHOTS.length) + SHOTS.length) % SHOTS.length]; return mix(s.from, s.to, Math.min(1, Math.max(0, t / (EACH + OVER)))); };

/** The shot at a moment of the walk. Without a find near it only depends on the time. */
export function shotAt({ t, find }: Around): Shot {
  const i = Math.floor(t / EACH), u = t - i * EACH; let s = during(i, u); if (i > 0 && u < OVER) s = mix(during(i - 1, u + EACH), s, ease(u / OVER));
  if (find) { // it comes near: past the traveller's shoulder, towards the plinth
    const side = Math.sign(find.r) || 1, near = ease((13 - find.f) / 6) * ease((find.f + 0.5) / 3); if (near > 0) s = mix(s, { eye: [side * 0.35, 1.9, Math.min(-1.2, find.f - 9.2)], look: [find.r * 0.8, find.u + 0.15, find.f], lens: -9 }, near);
  }
  return s;
}
/** a hand that holds the camera is never quite still */
export const sway = (t: number, k = 1): P3 => [(Math.sin(t * 0.61) * 0.05 + Math.sin(t * 1.37 + 1) * 0.02) * k, (Math.sin(t * 0.83 + 2) * 0.035 + Math.sin(t * 1.9) * 0.012) * k, 0];
