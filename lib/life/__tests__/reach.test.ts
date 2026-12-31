import { limb, LIMBS } from '../limbs';
import { between, PARTS, plan, reach, UNIT } from '../reach';
describe('one arm in space', () => {
  it('gives every part a place in every animal', () => { for (const l of LIMBS) { const r = reach(plan(l)); for (const p of PARTS) { expect([l.id, p, !!r.bits[p]]).toEqual([l.id, p, true]); for (const v of Object.values(r.bits[p])) expect(Number.isFinite(v)).toBe(true); } } });
  it('leaves the human arm as long as it really is', () => { const r = reach(plan(limb('human'))); expect(r.bits.upper.l).toBeCloseTo(0.289, 2); expect(r.bits.upper.w).toBe(1); expect(r.bits.radius.w).toBe(1); expect(r.box.x1).toBeGreaterThan(0.62); expect(r.box.x1).toBeLessThan(0.78); });
  it('counts the bones of the fingers as they are', () => { const n = (id: string) => reach(plan(limb(id))).bones.length; expect(n('human')).toBe(14); expect(n('horse')).toBe(3); expect(n('whale')).toBeGreaterThan(18); expect(n('tiktaalik')).toBe(0); });
  it('has the thumb above and the little finger below', () => { const r = reach(plan(limb('human'))); expect(r.tips[0].y).toBeGreaterThan(r.tips[4].y); });
  it('goes from one to another without a jump', () => { for (const a of LIMBS) for (const b of LIMBS) { let was = reach(between(plan(a), plan(b), 0)); for (let t = 0.02; t <= 1; t += 0.02) { const now = reach(between(plan(a), plan(b), t)); for (const p of ['upper', 'radius', 'wrist', 'palm2', 'f20'] as const) expect(Math.hypot(now.bits[p].x - was.bits[p].x, now.bits[p].y - was.bits[p].y)).toBeLessThan(6 * UNIT); was = now; } } });
});
