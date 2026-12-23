import { finely, FINISH, finishOf, Kit, M } from '../shapes';
import { SCENERY } from '../scenery';

const tris = (k: Kit) => k.p.length / 9;
const normals = (k: Kit) => Array.from({ length: k.n.length / 3 }, (_, i) => k.n.slice(i * 3, i * 3 + 3));

describe('things seen from close by', () => {
  it('a block gets rounded edges, inside the same outline', () => {
    const plain = new Kit().box(0, 0, 0, 2, 2, 2, '#ffffff'), fine = finely(() => new Kit().box(0, 0, 0, 2, 2, 2, '#ffffff'));
    expect(tris(fine)).toBeGreaterThan(tris(plain));
    for (const k of [0, 1, 2]) { const of = (q: Kit) => q.p.filter((_, i) => i % 3 === k); expect(Math.max(...of(fine))).toBeCloseTo(Math.max(...of(plain)), 5); expect(Math.min(...of(fine))).toBeCloseTo(Math.min(...of(plain)), 5); }
    // no corner is left at the full width and the full height at once
    for (let i = 0; i < fine.p.length; i += 3) expect(Math.abs(fine.p[i]) > 0.999 && Math.abs(fine.p[i + 1]) > 0.999).toBe(false);
  });
  it('a drum gets more sides and light that runs round it', () => {
    const plain = new Kit().cyl(0, 0, 0, 1, 1, 2, '#ffffff', 0, 9, false), fine = finely(() => new Kit().cyl(0, 0, 0, 1, 1, 2, '#ffffff', 0, 9, false));
    expect(tris(fine)).toBeGreaterThan(tris(plain));
    fine.p.forEach((_, i) => { if (i % 3 === 0) { expect(fine.n[i]).toBeCloseTo(fine.p[i], 4); expect(fine.n[i + 1]).toBeCloseTo(fine.p[i + 1], 4); } });
  });
  it('fine work ends with the call, also after an error', () => {
    expect(() => finely(() => { throw new Error('x'); })).toThrow('x');
    expect(tris(new Kit().box(0, 0, 0, 1, 1, 1, '#ffffff'))).toBe(10);
  });
  it('every thing can be built finely, with sound normals and not too many faces', () => {
    for (const t of SCENERY) {
      const k = finely(t.build); expect([t.id, k.p.every(Number.isFinite), k.p.length === k.n.length, k.m.length === k.p.length]).toEqual([t.id, true, true, true]);
      expect(normals(k).filter(n => Math.abs(Math.hypot(...n) - 1) > 1e-3 && Math.hypot(...n) > 1e-9)).toEqual([]);
      expect([t.id, tris(k) < 9000]).toEqual([t.id, true]);
    }
  });
});

describe('what things are made of', () => {
  it('comes from the colour, or is said', () => {
    expect(finishOf('#a5512f', M.plain)).toBe(FINISH.tile); expect(finishOf('#8d949b', M.plain)).toBe(FINISH.metal); expect(finishOf('#123456', M.plain)).toBe(FINISH.plain); expect(finishOf('#123456', M.house)).toBe(FINISH.plaster);
    expect(new Kit().as('paint').box(0, 0, 0, 1, 1, 1, '#a5512f').m[2]).toBe(FINISH.paint);
  });
  it('cars and glass houses have panes one can see through', () => {
    for (const id of ['fincar', 'newcar', 'pod', 'glasshall', 'bigdome', 'podhouse']) { const k = SCENERY.find(t => t.id === id)!.build(); expect([id, k.m.some((x, i) => i % 3 === 0 && x === M.clear)]).toEqual([id, true]); }
  });
});
