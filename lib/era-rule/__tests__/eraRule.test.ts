/** The era rule: no way of making a thing may jump across time. */
import '@/lib/expansion/envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import { eraWindow, fitsInTime } from '..';

const year = new Map([...playDb.nodes, ...(playDb.states ?? [])].map(n => [n.id, n.ds]));

/** Nothing closer in time exists for these yet (see the list of items to add). The list may only get shorter. */
const STILL_JUMPING = 6;

describe('the era rule', () => {
  it('narrows as the result gets younger, and widens again for far guesses', () => {
    expect(fitsInTime(-290_000, 'x', -300_000)).toBe(true);
    expect(fitsInTime(2020, 'x', 1890)).toBe(false);
    expect(fitsInTime(2020, 'x', 1985)).toBe(true);
    expect(fitsInTime(-20_000, 'stone', -4_000_000)).toBe(true);
    expect(fitsInTime(-3_000, 'stone', -4_000_000)).toBe(false);
    expect(fitsInTime(1900, 'x', 2000)).toBe(false);
    expect(eraWindow(2000)).toBeLessThan(eraWindow(1000));
    expect(eraWindow(3000)).toBeGreaterThan(eraWindow(2000));
  });

  it('holds for every way in the game, but for a short known list', () => {
    const jumping = playDb.nodes.filter(n => n.rec.some(r => !r.every(i => fitsInTime(n.ds, i, year.get(i)!))));
    expect(jumping.length).toBeLessThanOrEqual(STILL_JUMPING);
  });

  it('leaves every item four ways, one result to a pair', () => {
    const seen = new Map<string, string>();
    const short: string[] = [], twice: string[] = [];
    for (const n of playDb.nodes) {
      const keys = new Set(n.rec.map(multiKey));
      if (keys.size < 4 && !playDb.primitives.includes(n.id)) short.push(n.id);
      for (const k of keys) { if (seen.has(k)) twice.push(k); else seen.set(k, n.id); }
    }
    expect(short).toEqual([]);
    expect(twice).toEqual([]);
  });
});
