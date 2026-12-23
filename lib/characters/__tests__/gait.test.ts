import { gaitFor, legPose, ride } from '../physics';

describe('walking and running', () => {
  it('a foot on the ground stays where it is: the leg goes back as far as the body goes forward', () => {
    for (const speed of [80, 160, 200]) {
      const size = 84, leg = 0.34, g = gaitFor(speed, size, leg); expect(g.run).toBeLessThan(0.1);
      // the foot is down for the half of the cycle in which the leg swings from front to back
      const back = 2 * leg * size * Math.sin((g.swing * Math.PI) / 180), body = (g.stride * size) / 2;
      expect(Math.abs(back - body) / body).toBeLessThan(0.08);
    }
  });
  it('faster means longer strides, and at a run both feet leave the ground', () => {
    const slow = gaitFor(100, 84, 0.34), fast = gaitFor(420, 84, 0.34);
    expect(fast.stride).toBeGreaterThan(slow.stride * 1.6); expect(slow.run).toBe(0); expect(fast.run).toBe(1);
  });
  it('the body is up over the standing leg when walking and between two steps when running, and still when it stands', () => {
    expect(ride(0, 1, 0).y).toBeLessThan(ride(0.25, 1, 0).y); expect(ride(0, 1, 1).y).toBeGreaterThan(ride(0.25, 1, 1).y);
    expect(Math.abs(ride(0.3, 0, 0).y)).toBe(0); expect(legPose(0.3, 0, 0, 30, 9).r).toBe(0);
  });
});
