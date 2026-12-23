import { damp, Rig, wrap } from '../rig';
import { fromRuler, rulerTop, toRuler } from '../ruler';
import { BY_ID, orbitAt, realKm, spanText, viewKm, WORLDS } from '../worlds';

const earth = { id: 'earth', r: 1, min: 0.0046, max: 1500 }, jupiter = { id: 'jupiter', r: 6, min: 0.03, max: 250 };
const run = (rig: Rig, s: number, dt = 1 / 60, each?: () => void) => { for (let t = 0; t < s; t += dt) { rig.step(dt); each?.(); } };

describe('the camera', () => {
  test('the spring never overshoots and does not depend on the frame rate', () => {
    const go = (dt: number) => { let x = 0, v = 0, top = 0; for (let t = 0; t < 1 - 1e-9; t += dt) { [x, v] = damp(x, v, 1, 0.3, dt); top = Math.max(top, x); } return [x, top]; };
    expect(go(1 / 60)[1]).toBeLessThanOrEqual(1); expect(go(1 / 20)[0]).toBeCloseTo(go(1 / 120)[0], 3);
  });
  test('zoom glides to its target and stops at the ground and at the edge', () => {
    const r = new Rig(earth); r.snap(); const h0 = r.height; r.zoom(4); r.step(1 / 60);
    expect(r.height).toBeGreaterThan(h0 * 0.8); run(r, 3); expect(r.height).toBeCloseTo(h0 / 4, 3); expect(r.still).toBe(true);
    r.zoom(1e9); run(r, 4); expect(r.height).toBeCloseTo(earth.min, 5); r.zoom(1e-9); run(r, 5); expect(r.height).toBeCloseTo(1500, 0);
  });
  test('a flick keeps turning and dies away', () => {
    const r = new Rig(earth); r.snap(); const a = r.az; r.grab(); r.release(2, 0); run(r, 0.5); expect(r.az).toBeGreaterThan(a + 0.4); run(r, 6); const b = r.az; run(r, 1); expect(r.az).toBeCloseTo(b, 4);
  });
  test('flying to another world starts where it was, never jumps, and arrives', () => {
    const r = new Rig(earth); r.snap(); const d = r.seen; r.go(jupiter, 3.4, 260);
    expect(r.seen).toBeCloseTo(d, 6);
    let last = Math.log(r.seen), worst = 0; run(r, 5, 1 / 60, () => { const l = Math.log(r.seen); worst = Math.max(worst, Math.abs(l - last)); last = l; });
    expect(worst).toBeLessThan(0.15); expect(r.seen).toBeCloseTo(6 * 4.4, 1);
  });
  test('coming in on something else keeps the distance', () => { const r = new Rig(earth); r.zoomTo(400); r.snap(); const d = r.seen; r.swap(jupiter); expect(r.seen).toBeCloseTo(d, 6); run(r, 3); expect(r.seen).toBeCloseTo(d, 3); });
  test('angles wrap the short way', () => { expect(wrap(Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2, 9); });
});

describe('the ruler', () => {
  test('always reaches Type II, grows with the game, and can be read both ways', () => {
    expect(rulerTop(0.96)).toBe(2); expect(rulerTop(2.4)).toBe(3);
    for (const top of [2, 3]) for (const k of [0, 0.3, 0.73, 1, 1.5, top]) expect(fromRuler(toRuler(k, top), top)).toBeCloseTo(k, 9);
  });
});

describe('the solar system', () => {
  test('planets in their real order, moons clear of their planets and of each other\'s parents', () => {
    const planets = WORLDS.filter(w => w.parent === 'sun').map(w => w.id);
    expect(planets).toEqual(['mercury', 'venus', 'earth', 'mars', 'ceres', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']);
    const sun = WORLDS.filter(w => w.parent === 'sun'); sun.slice(1).forEach((w, i) => { expect(w.d).toBeGreaterThan(sun[i].d); expect(w.period).toBeGreaterThan(sun[i].period); });
    for (const w of WORLDS) if (w.parent && w.parent !== 'sun') { const p = BY_ID.get(w.parent)!; expect(w.d).toBeGreaterThan(p.r * (p.id === 'saturn' ? 2.3 : 1.1) + w.r); }
    expect(BY_ID.get('triton')!.period).toBeLessThan(0); expect(BY_ID.get('venus')!.spin).toBeLessThan(0);
  });
  test('an orbit closes and keeps its distance', () => {
    const w = BY_ID.get('pluto')!; const a = orbitAt(w, 0), b = orbitAt(w, w.period), c = orbitAt(w, w.period / 3);
    a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 6)); expect(Math.hypot(...c)).toBeCloseTo(w.d, 6);
  });
  test('says how wide the view really is', () => {
    expect(realKm(130)).toBeCloseTo(149.6e6, -3); expect(viewKm(BY_ID.get('jupiter')!, 6)).toBeCloseTo(2 * 69911, 0);
    expect([spanText(0.4), spanText(49), spanText(12742), spanText(3.1e6), spanText(9.2e9)]).toEqual(['400 m', '49 km', '12,740 km', '3.1 million km', '9.2 billion km']);
    let last = 0; for (let h = 0.01; h < 1400; h *= 1.2) { const x = viewKm(BY_ID.get('earth')!, h); expect(x).toBeGreaterThan(last); last = x; }
  });
});
