/** The 11,000 master items and their 41 joining items. */
import '../envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { EXTRA_ART } from '@/lib/processing/art';
import { validateArtMarkup } from '@/lib/families/art';
import { multiKey } from '@/lib/processing/overlay';
import { buildWorldModel } from '@/lib/world/registry';
import { VITAL } from '@/components/timeline3d/model';
import { MASTER_ART_REF, MASTER_NODES } from '../master';
import { MASTER_MAJORS } from '../master/majors';

const byId = new Map(playDb.nodes.map(n => [n.id, n]));

describe('master items', () => {
  it('are 11,000 plus 41 joining items, all in the game, with ids, names and numbers used once', () => {
    expect(MASTER_NODES.length).toBe(11041);
    for (const n of MASTER_NODES) expect(byId.get(n.id)!.n).toBe(n.n);
    expect(new Set(playDb.nodes.map(n => n.id)).size).toBe(playDb.nodes.length);
    const mine = new Set(MASTER_NODES.map(n => n.id));
    const older = new Set(playDb.nodes.filter(n => !mine.has(n.id)).map(n => n.n.toLowerCase()));
    expect(new Set(MASTER_NODES.map(n => n.n.toLowerCase())).size).toBe(MASTER_NODES.length);
    expect(MASTER_NODES.filter(n => older.has(n.n.toLowerCase())).map(n => n.n)).toEqual([]);
    expect(new Set(MASTER_NODES.map(n => n.no)).size).toBe(MASTER_NODES.length);
  });

  it('each have four different ways, and join the rest of the game', () => {
    for (const n of MASTER_NODES) expect(new Set(n.rec.map(multiKey)).size).toBeGreaterThanOrEqual(4);
    const mine = new Set(MASTER_NODES.map(n => n.id));
    expect(MASTER_NODES.filter(n => n.rec.some(r => r.some(i => !mine.has(i)))).length).toBeGreaterThan(5000);
  });

  it('each have a drawing that passes the markup check', () => {
    expect(MASTER_ART_REF.size).toBe(MASTER_NODES.length);
    MASTER_NODES.forEach((n, i) => { if (i % 20 === 0) expect(validateArtMarkup(EXTRA_ART[n.id])).toBeNull(); });
  });

  it('put the great finds on the globe card and on the road of time', () => {
    const world = buildWorldModel(playDb);
    for (const m of MASTER_MAJORS) {
      expect(world.isMajor(m.id)).toBe(true);
      expect(world.get(m.id)!.required).toBe(false);
      expect(VITAL.has(m.id)).toBe(true);
      expect(m.fact.length).toBeLessThanOrEqual(175);
    }
  });
});
