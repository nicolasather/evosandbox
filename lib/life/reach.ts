import { limb, type Limb } from './limbs';

/* ONE ARM IN THREE DIMENSIONS: where each of its parts lies and how thick it is in every animal, so that the bones, muscles, nerves and skin of one real arm
   (tools/life/arm.py) can be stretched into each of them. Lengths come from lib/life/limbs; here they become places in space. The shoulder is at 0, the arm
   points to the right (x), the thumb up (y), the palm to the eye (z). Pure maths. */
export const UNIT = 0.0078; // metres for one hundredth of a limb: with it the human one is as long as the real one
/** the parts that corners hang on, in the order of public/life/arm.bin */
export const PARTS = ['upper', 'radius', 'ulna', 'wrist', 'palm0', 'palm1', 'palm2', 'palm3', 'palm4', ...[0, 1, 2, 3, 4].flatMap(i => [0, 1, 2].map(j => `f${i}${j}`))] as const;
export type Part = (typeof PARTS)[number];
export interface Bit { /** begin */ x: number; y: number; /** direction, radians, up is positive */ a: number; l: number; /** as thick as in a human arm = 1 */ w: number }
const MID = 6;
/** a limb as plain numbers, so that two can be mixed. A finger is a first bone, up to six in the middle, and a last one with the nail */
interface Plan { upper: number[]; lower: number[]; wrist: number[]; fingers: { a: number; palm: number; first: number; mid: number[]; last: number; w: number; here: number }[]; soft: number[] }
const HUMAN = limb('human'), FLAT: Record<string, number> = { whale: 0.5, tiktaalik: 0.7, mole: 0.8, bat: 0.7, bird: 0.75 };
export function plan(l: Limb): Plan {
  return { upper: [l.upper.l, l.upper.a, l.upper.w / HUMAN.upper.w], lower: [l.lower.l, l.lower.a, l.lower.w / HUMAN.lower.w, l.lower.l2, l.lower.w2 / HUMAN.lower.w2], wrist: [l.wrist.l, l.wrist.w],
    fingers: l.fingers.map((f, i) => { const b = f.bones, n = b.length; return { a: f.a, palm: f.palm, first: b[0] ?? 0, mid: Array.from({ length: MID }, (_, k) => (k < n - 2 ? b[k + 1] : 0)), last: n > 1 ? b[n - 1] : 0, w: f.w / HUMAN.fingers[i].w, here: f.palm > 0.05 ? 1 : 0 }; }),
    soft: [l.flesh, l.web, l.feathers, l.rays, l.claw, FLAT[l.id] ?? 1] };
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t, all = (a: readonly number[], b: readonly number[], t: number) => a.map((v, i) => mix(v, b[i], t));
export function between(a: Plan, b: Plan, t: number): Plan { return { upper: all(a.upper, b.upper, t), lower: all(a.lower, b.lower, t), wrist: all(a.wrist, b.wrist, t), soft: all(a.soft, b.soft, t), fingers: a.fingers.map((p, i) => { const q = b.fingers[i], from = p.here ? p : q, to = q.here ? q : p; return { a: mix(from.a, to.a, t), palm: mix(p.palm, q.palm, t), first: mix(p.first, q.first, t), mid: all(p.mid, q.mid, t), last: mix(p.last, q.last, t), w: mix(from.w, to.w, t), here: mix(p.here, q.here, t) }; }) }; }
export interface Reach { bits: Record<string, Bit>; /** every bone of the fingers: finger, which mesh, place */ bones: { i: number; kind: 'first' | 'mid' | 'last'; k: number; bit: Bit }[]; joints: [number, number][]; tips: { x: number; y: number; a: number; w: number; here: number }[]; flesh: number; web: number; feathers: number; rays: number; claw: number; flat: number; box: { x0: number; x1: number; y0: number; y1: number } }
const R = Math.PI / 180;
export function reach(p: Plan): Reach {
  const bits: Record<string, Bit> = {}, bones: Reach['bones'] = [], tips: Reach['tips'] = [], put = (n: string, x: number, y: number, a: number, l: number, w: number): [number, number] => { bits[n] = { x: x * UNIT, y: y * UNIT, a, l: Math.max(1e-4, l * UNIT), w }; return [x + Math.cos(a) * l, y + Math.sin(a) * l]; };
  const [UL, UA, UW] = p.upper, [LL, LA, LW, L2, W2] = p.lower, a1 = -UA * R, a2 = -LA * R, e = put('upper', 0, 0, a1, UL, UW), nx = Math.sin(a2), ny = -Math.cos(a2), gap = 0.55 * (HUMAN.lower.w * LW + HUMAN.lower.w2 * W2) * (0.45 + 0.55 * Math.min(1, L2)); // the second bone lies below the first; where it is only a splinter they have grown together
  const w0 = put('radius', e[0] - nx * gap * 0.3, e[1] - ny * gap * 0.3, a2, LL, LW), over = Math.max(0, L2 - 1); put('ulna', e[0] + nx * gap * 0.7 - Math.cos(a2) * over * LL, e[1] + ny * gap * 0.7 - Math.sin(a2) * over * LL, a2, L2 * LL, Math.max(0.05, W2));
  const m: [number, number] = [w0[0] + nx * gap * 0.5, w0[1] + ny * gap * 0.5], h = put('wrist', m[0], m[1], a2, p.wrist[0] + 1, p.wrist[1] / HUMAN.wrist.w), live = p.fingers.reduce((s, f) => s + f.here, 0); let seen = 0;
  p.fingers.forEach((f, i) => {
    const at = live > 1.01 ? (seen + f.here / 2) / live - 0.5 : 0; seen += f.here; const s = Math.max(0.02, f.here), w = f.w * s, off = at * p.wrist[1] * 1.0; let a = -f.a * R, x = h[0] + nx * off + Math.cos(a) * 0.4, y = h[1] + ny * off + Math.sin(a) * 0.4; if (i === 0) { x -= Math.cos(a2) * p.wrist[0] * 0.7; y -= Math.sin(a2) * p.wrist[0] * 0.7; }
    [x, y] = put(`palm${i}`, x, y, a, f.palm * s, w); const go = (n: string | null, l: number, kind: 'first' | 'mid' | 'last', k: number, thin: number) => { if (l < 0.02 && !n) return; a -= 0.02; const gapp = Math.min(0.4, l * 0.1), x0 = x + Math.cos(a) * gapp, y0 = y + Math.sin(a) * gapp, bit = { x: x0 * UNIT, y: y0 * UNIT, a, l: Math.max(1e-4, l * UNIT), w: w * thin * Math.min(1, l * 2) }; if (n) bits[n] = bit; if (l >= 0.02) bones.push({ i, kind, k, bit }); x = x0 + Math.cos(a) * l; y = y0 + Math.sin(a) * l; };
    go(`f${i}0`, f.first, 'first', 0, 1); const x1 = x, y1 = y, a3 = a, n = f.mid.filter(q => q > 0.02).length; f.mid.forEach((q, k) => go(null, q, 'mid', k, 1 - 0.05 * k)); const ml = Math.hypot(x - x1, y - y1);
    if (i === 0) { go('f01', f.last, 'last', 0, 1); bits.f02 = { ...bits.f01, l: 1e-4 }; } else { bits[`f${i}1`] = { x: x1 * UNIT, y: y1 * UNIT, a: a3 - 0.01 * n, l: Math.max(1e-4, ml * UNIT), w: w * (ml > 0.05 ? 0.95 : 0.3) }; go(`f${i}2`, f.last, 'last', 0, 1 - 0.05 * n); }
    tips.push({ x: x * UNIT, y: y * UNIT, a, w, here: f.here });
  });
  const box = { x0: -0.02, x1: 0, y0: 0, y1: 0 }; for (const b of [...Object.values(bits), ...bones.map(q => q.bit)]) for (const t of [0, 1]) { const x = b.x + Math.cos(b.a) * b.l * t, y = b.y + Math.sin(b.a) * b.l * t; box.x0 = Math.min(box.x0, x); box.x1 = Math.max(box.x1, x); box.y0 = Math.min(box.y0, y); box.y1 = Math.max(box.y1, y); }
  const [flesh, web, feathers, rays, claw, flat] = p.soft; return { bits, bones, joints: [[0, 0], [e[0] * UNIT, e[1] * UNIT], [w0[0] * UNIT, w0[1] * UNIT], [h[0] * UNIT, h[1] * UNIT]], tips, flesh, web, feathers, rays, claw, flat, box };
}
/** how much thicker the soft parts are than in a human arm */
export const plump = (flesh: number): number => 0.46 + 1.08 * flesh;
