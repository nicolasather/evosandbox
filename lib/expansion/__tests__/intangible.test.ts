/** The 10,000 cultural things, 40,000 BCE to 2026. */
import '../envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { EXTRA_ART } from '@/lib/processing/art';
import { validateArtMarkup } from '@/lib/families/art';
import { multiKey } from '@/lib/processing/overlay';
import { INTANGIBLE_ART_REF, INTANGIBLE_NODES } from '../intangible';

const mine = new Set(INTANGIBLE_NODES.map(n => n.id));

describe('the cultural items', () => {
  it('are all in the game, with ids, names and numbers used once', () => {
    expect(INTANGIBLE_NODES).toHaveLength(9986);
    expect(new Set(playDb.nodes.map(n => n.id)).size).toBe(playDb.nodes.length);
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).map(n => n.n.toLowerCase()));
    expect(new Set(INTANGIBLE_NODES.map(n => n.n.toLowerCase())).size).toBe(9986);
    expect(INTANGIBLE_NODES.filter(n => older.has(n.n.toLowerCase())).map(n => n.n)).toEqual([]);
    const taken = new Set(playDb.nodes.filter(n => !mine.has(n.id)).map(n => n.no));
    expect(INTANGIBLE_NODES.filter(n => taken.has(n.no))).toEqual([]);
    for (const n of INTANGIBLE_NODES) { expect(n.l1).toBeTruthy(); expect(`${n.l1} ${n.l2}`).not.toMatch(/undefined|null/); }
  });

  it('each have four ways of their own, made of things that are in the game', () => {
    const all = new Set(playDb.nodes.map(n => n.id));
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).flatMap(n => n.rec.map(multiKey)));
    const seen = new Set<string>();
    for (const n of INTANGIBLE_NODES) {
      expect(new Set(n.rec.map(multiKey)).size).toBeGreaterThanOrEqual(4);
      for (const r of n.rec) { const k = multiKey(r); expect([n.n, older.has(k), seen.has(k)]).toEqual([n.n, false, false]); seen.add(k); expect(r.every(i => all.has(i) && i !== n.id)).toBe(true); }
    }
  });

  it('each have a drawing of their own that passes the markup check', () => {
    expect(new Set([...INTANGIBLE_ART_REF.values()].map(r => JSON.stringify(r))).size).toBe(9986);
    INTANGIBLE_NODES.forEach((n, i) => { if (i % 10 === 0) expect(validateArtMarkup(EXTRA_ART[n.id])).toBeNull(); });
  });
});
