import '../envOn';   // must be the first import: the layer reads the flag when it loads
import { playDb } from '@/lib/processing';
import { validateArtMarkup } from '@/lib/families/art';
import { ERAFILL_ART_REF, ERAFILL_NODES } from '../erafill';
import { drawMaster } from '../master/art';

const mine = new Set(ERAFILL_NODES.map(n => n.id));

describe('era fill items', () => {
  it('have names and numbers nothing else has', () => {
    expect(ERAFILL_NODES).toHaveLength(138);
    const older = playDb.nodes.filter(n => !mine.has(n.id));
    const names = new Set(older.map(n => n.n.toLowerCase())), nos = new Set(older.map(n => n.no));
    expect(ERAFILL_NODES.filter(n => names.has(n.n.toLowerCase()) || nos.has(n.no)).map(n => n.n)).toEqual([]);
    expect(new Set(ERAFILL_NODES.map(n => n.n.toLowerCase())).size).toBe(138);
  });

  it('have four ways each, made of things the game has', () => {
    const ids = new Set(playDb.nodes.map(n => n.id));
    for (const n of ERAFILL_NODES) {
      expect(n.rec).toHaveLength(4);
      for (const r of n.rec) for (const i of r) { expect(ids.has(i)).toBe(true); expect(i).not.toBe(n.id); }
    }
  });

  it('each have their own drawing that passes the art check', () => {
    const drawn = ERAFILL_NODES.map(n => drawMaster(n.id, ERAFILL_ART_REF.get(n.id)!));
    expect(new Set(drawn).size).toBe(138);
    for (const svg of drawn) expect(validateArtMarkup(svg)).toBeNull();
  });
});
