import { bend, LEGS, LegRig, restOf, solveLeg, type Ground, type P } from '../legs';

const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/** a creature of 100 px whose box starts at `x`; its body can be pushed down */
const on = (x: number, vx = 0, down = 0, air = false): Ground => ({ home: p => ({ x: x + p.x, y: p.y }), toRig: p => ({ x: p.x - x, y: p.y }), hip: p => ({ x: p.x, y: p.y + down }), unit: 1, vx, vy: 0, air, hang: 0 });

describe('legs', () => {
  it('the bones keep their length wherever the foot is, and at rest the leg is as it was drawn', () => {
    for (const d of Object.values(LEGS).flatMap(l => l!)) {
      const r = restOf(d), q = solveLeg(d, r, r.hip, r.tip); for (const k of ['a', 'b', 'tip'] as const) expect(far(q[k], r[k])).toBeLessThan(0.2);
      for (const [dx, dy, down] of [[9, 0, 0], [-9, -6, 0], [40, 0, 0], [0, 0, 8], [3, -12, -3]]) {
        const s = solveLeg(d, r, { x: r.hip.x, y: r.hip.y + down }, { x: r.tip.x + dx, y: r.tip.y + dy });
        expect(far(s.hip, s.a)).toBeCloseTo(far(r.hip, r.a), 1); expect(far(s.a, s.b)).toBeCloseTo(far(r.a, r.b), 1); expect(far(s.b, s.tip)).toBeCloseTo(far(r.b, r.tip), 1);
      }
    }
    expect(bend({ x: 0, y: 0 }, { x: 6, y: 0 }, 5, 5, 1)).toEqual({ x: 3, y: 4 });
  });
  it('a foot on the ground does not move while the body walks on, never are all feet up, and it ends under the body', () => {
    for (const who of ['kip', 'vex']) for (const speed of [60, 130, 200]) {
      const rig = new LegRig(LEGS[who]!), dt = 1 / 60; let x = 0, steps = 0; rig.onDown = () => { steps++; }; rig.step(on(0), dt);
      for (let t = 0; t < 2; t += dt) { const was = rig.feet.map(f => ({ ...f.at, up: !!f.from })); const v = speed * Math.min(1, t * 5); /* it sets off, it is not shot off */ x += v * dt; const r = rig.step(on(x, v), dt); rig.feet.forEach((f, i) => { if (!was[i].up && !f.from) expect(far(f.at, was[i])).toBe(0); }); expect(rig.feet.some(f => !f.from)).toBe(true); expect(Math.max(...r.pose.map(p => p.off))).toBeLessThan(3); }
      expect(steps).toBeGreaterThan(4); for (let t = 0; t < 2; t += dt) rig.step(on(x), dt);
      rig.feet.forEach(f => expect(far(f.at, { x: x + f.rest.tip.x, y: f.rest.tip.y })).toBeLessThan(2));
    }
  });
  it('when the body goes down the knees bend and the feet stay', () => {
    const rig = new LegRig(LEGS.kip!); rig.step(on(0), 0.016); const a = rig.step(on(0), 0.016).pose, b = rig.step(on(0, 0, 6), 0.016).pose;
    a.forEach((p, i) => { expect(far(p.tip, b[i].tip)).toBeLessThan(0.6); expect(far(p.a, b[i].a)).toBeGreaterThan(1); });
  });
});
