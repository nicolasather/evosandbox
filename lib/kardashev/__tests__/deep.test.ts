import model from '@/data/kardashev/config.json';
import { ageAt, AGES, agoText, deepAnimalsAt, DEEP_END, DEEP_START, deepFactsAt, deepPlace, deepRows, deepYear, eventNow, EVENTS, eventsAt } from '../deep';
import { scaleAt, yearAt } from '../index';
import { kardashevModel } from '../static';

const YEARS = [-4.54e9, -4e9, -3e9, -2e9, -1e9, -6.5e8, -5.2e8, -4.2e8, -3e8, -2.52e8, -1.5e8, -6.6e7, -4e7, -1.5e7, -5e6];
describe('before people', () => {
  it('the bar runs over all of it, both ways, without a jump', () => {
    expect(deepYear(0)).toBe(DEEP_START); expect(deepYear(1)).toBe(DEEP_END); let last = -Infinity;
    for (let v = 0; v <= 1; v += 0.01) { const y = deepYear(v); expect(y).toBeGreaterThanOrEqual(last); last = y; expect(deepPlace(y)).toBeCloseTo(v, 6); }
  });
  it('has figures, facts and animals in every age, and never a broken one', () => {
    for (const y of YEARS) {
      for (const r of deepRows(y)) expect(`${r.value} ${r.note ?? ''} ${r.vs?.text ?? ''}`).not.toMatch(/NaN|undefined|null|Infinity/);
      expect(deepFactsAt(y).length).toBeGreaterThan(0); for (const f of deepFactsAt(y)) expect(f.place).toBeDefined();
      if (y > -5.5e8) { const z = deepAnimalsAt(y); expect({ y, n: z.alive.length + z.lost.length > 0 }).toEqual({ y, n: true }); }
      expect(ageAt(y).year).toBeLessThanOrEqual(y);
    }
    expect(AGES[0].look).toBe('lava'); expect(ageAt(-6.5e8).look).toBe('snowball');
  });
  it('says the time as one would', () => { expect([agoText(-66e6), agoText(-4.54e9), agoText(-3.5e9), agoText(-5.3e6)]).toEqual(['66 million years ago', '4.54 billion years ago', '3.5 billion years ago', '5.3 million years ago']); });
  it('shows an event when the bar stands on it, and nothing that lies ahead of the player', () => {
    expect(eventNow(-66e6)?.n).toMatch(/comet/i); expect(eventNow(-9e7)).toBeNull(); expect(eventNow(79)?.n).toBe('Vesuvius');
    expect(eventsAt(1800, 1800).every(e => e.y <= 1800)).toBe(true); expect(new Set(EVENTS.map(e => e.id)).size).toBe(EVENTS.length);
  });
  it('finds the place of a year on the scale', () => {
    const m = kardashevModel(); expect(model.ceiling).toBe(2);
    for (const y of [-2000000, -70000, -3000, 500, 1950]) expect(Math.abs(yearAt(m, scaleAt(m, y, 0.73)).year - y)).toBeLessThan(Math.abs(y) * 0.001 + 0.5);
    expect(scaleAt(m, 1990, 0.3)).toBe(0.3);
  });
});
