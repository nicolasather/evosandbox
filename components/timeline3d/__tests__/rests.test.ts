import { nextRest, READ_FROM, restsOf, Turns } from '../model';

const stop = (s: number) => ({ s }) as never;
test('one stops before every board, in order, and never far from the last place', () => {
  const r = restsOf({ stops: [5, 8.8, 30].map(stop), ahead: [12.6].map(stop), signs: [15].map(stop), gates: [stop(4)], length: 40 });
  for (const s of [8.8, 12.6, 15, 30]) expect(r.some(q => Math.abs(q - (s - READ_FROM)) < 1e-6)).toBe(true);
  for (let i = 1; i < r.length; i++) { expect(r[i] - r[i - 1]).toBeGreaterThanOrEqual(0.9 - 1e-9); expect(r[i] - r[i - 1]).toBeLessThanOrEqual(6.01); }
});
test('the next one that way, and nothing past the ends', () => {
  expect(nextRest([0, 3, 7], 0, 1)).toBe(3); expect(nextRest([0, 3, 7], 3.1, 1)).toBe(7); expect(nextRest([0, 3, 7], 3.1, -1)).toBe(0); expect(nextRest([0, 3, 7], 7, 1)).toBeNull();
});
test('one notch of the wheel is one board, however fast the next comes', () => {
  const w = new Turns(); let n = 0; for (let i = 0; i < 4; i++) n += w.turn(100, i * 60); expect(n).toBe(1);
  expect(w.turn(100, 1000)).toBe(1); expect(w.turn(-100, 1500)).toBe(-1);
});
test('a flick on a touchpad goes on by one board or two, not by ten', () => {
  const w = new Turns(); let n = 0, v = 300; for (let i = 0; i < 70; i++, v *= 0.93) n += w.turn(v, i * 16); expect(n).toBeGreaterThanOrEqual(1); expect(n).toBeLessThanOrEqual(2);
});
test('whoever keeps turning gets on faster after a while', () => {
  const w = new Turns(); const got: number[] = []; for (let t = 0; t < 6000; t += 50) { const n = w.turn(100, t); if (n) got.push(n); } expect(got[0]).toBe(1); expect(got[got.length - 1]).toBe(4);
});
