import { overlap, steer, type Circle } from '../avoid';

const R = 34;
const view = { w: 1440, h: 900 };
/** drive a creature from a to b, one frame at a time, the way the stage does */
function walk(a: { x: number; y: number }, b: { x: number; y: number }, solids: Circle[], frames = 600) {
  let at = { ...a }, worst = 0;
  for (let i = 1; i <= frames; i++) {
    const k = Math.min(1, i / 60);
    at = steer(at, { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, R, solids, 24, view);
    worst = Math.max(worst, overlap(at, R, solids));
  }
  return { at, worst };
}

describe('crew solidity', () => {
  it('goes round a piece that is in the way, never through it', () => {
    const r = walk({ x: 200, y: 450 }, { x: 800, y: 450 }, [{ x: 500, y: 450, r: 34 }]);
    expect(r.worst).toBeLessThan(1);
    expect(r.at.x).toBeCloseTo(800, 0);
    expect(r.at.y).toBeCloseTo(450, 0);
  });
  it('gets past a row of pieces without entering any of them', () => {
    const r = walk({ x: 200, y: 450 }, { x: 900, y: 460 }, [{ x: 450, y: 450, r: 34 }, { x: 530, y: 440, r: 34 }, { x: 600, y: 480, r: 30 }]);
    expect(r.worst).toBeLessThan(1);
    expect(Math.hypot(r.at.x - 900, r.at.y - 460)).toBeLessThan(2);
  });
  it('stops at the surface when it is sent onto a piece, and stays still there', () => {
    const solids = [{ x: 500, y: 450, r: 34 }];
    const r = walk({ x: 200, y: 450 }, { x: 500, y: 450 }, solids);
    expect(r.worst).toBeLessThan(1);
    const next = steer(r.at, { x: 500, y: 450 }, R, solids, 24, view);
    expect(Math.hypot(next.x - r.at.x, next.y - r.at.y)).toBeLessThan(1);
  });
  it('is pushed aside by a piece that lands on it', () => {
    const solids = [{ x: 310, y: 450, r: 34 }];
    const p = steer({ x: 300, y: 450 }, { x: 300, y: 450 }, R, solids, 24, view);
    expect(overlap(p, R, solids)).toBeLessThan(1);
  });
  it('moves freely with nothing about', () => {
    expect(steer({ x: 0, y: 0 }, { x: 10, y: 0 }, R, [], 24, view)).toEqual({ x: 10, y: 0 });
  });
});
