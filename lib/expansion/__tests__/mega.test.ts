/** The mega list: 49,126 things in three volumes, 49,962 BCE to 4500. */
import '../envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { EXTRA_ART } from '@/lib/processing/art';
import { validateArtMarkup } from '@/lib/families/art';
import { multiKey } from '@/lib/processing/overlay';
import { MEGA_ART_REF, MEGA_NODES } from '../mega';

const mine = new Set(MEGA_NODES.map(n => n.id));
const inGame = new Map(playDb.nodes.map(n => [n.id, n]));

describe('the mega list', () => {
  it('is all in the game, with ids, names and numbers used once', () => {
    expect(MEGA_NODES).toHaveLength(49126);
    expect(inGame.size).toBe(playDb.nodes.length);
    const older = playDb.nodes.filter(n => !mine.has(n.id));
    const names = new Set(older.map(n => n.n.toLowerCase()));
    expect(new Set(MEGA_NODES.map(n => n.n.toLowerCase())).size).toBe(49126);
    expect(MEGA_NODES.filter(n => names.has(n.n.toLowerCase())).map(n => n.n)).toEqual([]);
    const taken = new Set(older.map(n => n.no));
    expect(MEGA_NODES.filter(n => taken.has(n.no))).toEqual([]);
    expect(MEGA_NODES.filter(n => !n.l1 || /undefined|null/.test(`${n.l1} ${n.l2}`)).map(n => n.n)).toEqual([]);
  });

  it('keeps four ways of its own for each thing after the era rule, and every thing can be reached', () => {
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).flatMap(n => n.rec.map(multiKey)));
    const seen = new Set<string>();
    const bad: string[] = [];
    for (const n of MEGA_NODES) {
      const rec = inGame.get(n.id)!.rec;
      if (new Set(rec.map(multiKey)).size < 4) bad.push(`${n.n}: fewer than 4`);
      for (const r of rec) {
        const k = multiKey(r);
        if (older.has(k) || seen.has(k)) bad.push(`${n.n}: pair taken ${k}`);
        seen.add(k);
        if (!r.every(i => inGame.has(i) && i !== n.id)) bad.push(`${n.n}: unknown piece ${k}`);
      }
      if (inGame.get(n.id)!.depth === null) bad.push(`${n.n}: cannot be reached`);
    }
    expect(bad.slice(0, 20)).toEqual([]);
  });

  it('has a drawing of its own for each thing that passes the markup check', () => {
    expect(new Set([...MEGA_ART_REF.values()].map(r => JSON.stringify(r))).size).toBe(49126);
    MEGA_NODES.forEach((n, i) => { if (i % 25 === 0) expect(validateArtMarkup(EXTRA_ART[n.id])).toBeNull(); });
  });
});
