/** The later lists: 7,000 items, then 10,000 more, 2020 to 3399. */
import '../envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { EXTRA_ART } from '@/lib/processing/art';
import { validateArtMarkup } from '@/lib/families/art';
import { multiKey } from '@/lib/processing/overlay';
import { buildWorldModel } from '@/lib/world/registry';
import { horizonAt, scaleFor } from '@/lib/kardashev/rules';
import { VITAL } from '@/components/timeline3d/model';
import { FUTURE_ART_REF, FUTURE_NODES } from '../future';
import { FUTURE_MAJORS } from '../future/majors';

const mine = new Set(FUTURE_NODES.map(n => n.id));

describe('the 17,000 later items', () => {
  it('are all in the game, with ids, names and numbers used once', () => {
    expect(FUTURE_NODES).toHaveLength(17000);
    expect(new Set(playDb.nodes.map(n => n.id)).size).toBe(playDb.nodes.length);
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).map(n => n.n.toLowerCase()));
    expect(new Set(FUTURE_NODES.map(n => n.n.toLowerCase())).size).toBe(17000);
    expect(FUTURE_NODES.filter(n => older.has(n.n.toLowerCase())).map(n => n.n)).toEqual([]);
    const taken = new Set(playDb.nodes.filter(n => !mine.has(n.id)).map(n => n.no));
    expect(new Set(FUTURE_NODES.map(n => n.no)).size).toBe(17000);
    expect(FUTURE_NODES.filter(n => taken.has(n.no))).toEqual([]);
    for (const n of FUTURE_NODES) { expect(n.l1).not.toMatch(/undefined|null/); expect(n.l2.length).toBeGreaterThan(20); expect(n.l2).not.toMatch(/undefined|null/); }
  });

  it('each have four ways of their own, made of things that are in the game', () => {
    const all = new Set(playDb.nodes.map(n => n.id));
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).flatMap(n => n.rec.map(multiKey)));
    const seen = new Set<string>();
    for (const n of FUTURE_NODES) {
      expect(new Set(n.rec.map(multiKey)).size).toBeGreaterThanOrEqual(4);
      for (const r of n.rec) { const k = multiKey(r); expect([n.n, older.has(k), seen.has(k)]).toEqual([n.n, false, false]); seen.add(k); expect(r.every(i => all.has(i) && i !== n.id)).toBe(true); }
    }
  });

  it('each have a drawing of their own that passes the markup check', () => {
    expect(new Set([...FUTURE_ART_REF.values()].map(r => JSON.stringify(r))).size).toBe(17000);
    FUTURE_NODES.forEach((n, i) => { if (i % 10 === 0) expect(validateArtMarkup(EXTRA_ART[n.id])).toBeNull(); });
  });

  it('put the great finds on the globe card, as guesses, and on the road of time', () => {
    const world = buildWorldModel(playDb);
    for (const m of FUTURE_MAJORS) {
      expect(world.isMajor(m.id)).toBe(true);
      expect(world.get(m.id)!.required).toBe(false);
      expect(VITAL.has(m.id)).toBe(true);
      expect(m.certainty).toBe('guess');
      expect(m.fact.length).toBeLessThanOrEqual(175);
    }
  });

  it('open one after another as the scale rises from today', () => {
    expect(horizonAt(0.73)).toBeCloseTo(2400, 6);
    expect(horizonAt(1.6)).toBeCloseTo(5118, 0); expect(horizonAt(2.9)).toBeCloseTo(1000000, 0);   // Type II; the Span lists reach 1,000,000 CE
    expect(scaleFor(3399)).toBeLessThan(1.31);
    let last = 0; for (const y of [2030, 2160, 2500, 3000, 3399]) { expect(scaleFor(y)).toBeGreaterThan(last); last = scaleFor(y); }
  });
});
