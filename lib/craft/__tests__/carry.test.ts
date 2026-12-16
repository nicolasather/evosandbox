/** @jest-environment jsdom */
import { World, type WorldHooks } from '../world';

const hooks = (): WorldHooks & { impacts: number } => {
  const h = {
    impacts: 0,
    resolve: (id: string) => ({ id, n: id, vis: 'stone', cat: 'material', era: 'origins' }),
    onImpact: () => { h.impacts++; }, onWall: () => {}, onLand: () => {}, onZone: () => {},
  };
  return h;
};
const make = () => {
  const h = hooks();
  const w = new World(document.createElement('div'), h);
  w.resize(1200, 700);
  return { w, h };
};
const run = (w: World, n = 60) => { for (let i = 0; i < n; i++) w.step(1 / 60); };

describe('a creature carrying a piece', () => {
  it('takes it where it goes without bumping or combining with what it passes over', () => {
    const { w, h } = make();
    const a = w.spawn('a', 300, 350, { pop: false })!, b = w.spawn('b', 600, 350, { pop: false })!;
    expect(w.lift(a)).toBe(true);
    w.carryTo(a, 600, 350); run(w);
    expect(a.x).toBeCloseTo(600, 0);
    expect(b.x).toBeCloseTo(600, 0);
    expect(w.touching()).toHaveLength(0);
    expect(h.impacts).toBe(0);
  });
  it('is put down beside, not on top of, another piece', () => {
    const { w, h } = make();
    const a = w.spawn('a', 300, 350, { pop: false })!, b = w.spawn('b', 600, 350, { pop: false })!;
    w.lift(a); w.carryTo(a, 600, 350); run(w);
    w.setDown(a); run(w);
    expect(a.carried).toBe(false);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.r + b.r) * 0.86);
    expect(h.impacts).toBe(0);
  });
  it('gives it up as soon as the player takes hold of it', () => {
    const { w } = make();
    const a = w.spawn('a', 300, 350, { pop: false })!;
    w.lift(a); w.grab(a, 300, 350);
    expect(a.carried).toBe(false);
    expect(a.held).toBe(true);
  });
  it('is not thrown out of scale by a frame clock that runs backwards', () => {
    const { w } = make();
    const a = w.spawn('a', 300, 350, { pop: false })!;
    w.lift(a); w.carryTo(a, 500, 350); run(w, 10);
    const { x, z } = a;
    for (let i = 0; i < 20; i++) w.step(-0.05);
    expect(a.x).toBe(x);
    expect(a.z).toBe(z);
  });
  it('cannot lift a piece the player is holding', () => {
    const { w } = make();
    const a = w.spawn('a', 300, 350, { pop: false })!;
    w.grab(a, 300, 350);
    expect(w.lift(a)).toBe(false);
  });
});
