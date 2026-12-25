import { finely, FINISH, finishOf, Kit, M } from '../shapes';
import { SCENERY } from '../scenery';
import { somebody, SUITED, WARDROBE, wornIn } from '../folk';
import { covered, plinth, solidOf, stuffOf } from '../shows';
import { EACH, HAND, SHOTS, shotAt } from '../camera';
import type { Model } from '@/lib/plate3d';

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

const sound = (k: Kit) => [k.p.length > 0, k.p.every(Number.isFinite), k.p.length === k.n.length, k.m.length === k.p.length, normals(k).every(n => Math.abs(Math.hypot(...n) - 1) < 1e-3)];
const GOOD = [true, true, true, true, true];
describe('the traveller', () => {
  it('has clothes for every age, whole and with feet on the ground', () => {
    WARDROBE.slice(1).forEach((w, i) => expect(w.from).toBeGreaterThan(WARDROBE[i].from));
    for (const w of [...WARDROBE, { look: SUITED }]) { const k = finely(() => somebody({ ...w.look, close: true })), z = k.p.filter((_, i) => i % 3 === 2); expect([w.look.wears, ...sound(k)]).toEqual([w.look.wears, ...GOOD]); expect(Math.abs(Math.min(...z))).toBeLessThan(0.06); expect(tris(k)).toBeLessThan(16000); }
    expect(WARDROBE[wornIn(-3e6)].look.wears).toBe('hide'); expect(WARDROBE[wornIn(100)].look.wears).toBe('robe'); expect(WARDROBE[wornIn(1900)].look.wears).toBe('topcoat'); expect(WARDROBE[wornIn(5000)].look.wears).toBe('light');
  });
  it('is filmed without jumps, and never from inside', () => {
    let last = shotAt({ t: 0 }); for (let t = 0; t < EACH * SHOTS.length * 2; t += 0.05) { const s = shotAt({ t }); for (let i = 0; i < 3; i++) expect(Math.abs(s.eye[i] - last.eye[i])).toBeLessThan(0.45); expect(Math.hypot(s.eye[0], s.eye[2])).toBeGreaterThan(1.4); expect(s.look[2]).toBeGreaterThan(s.eye[2]); last = s; }
    const s = shotAt({ t: 4, find: { r: 4, u: 1.75, f: 5 } }); expect(s.look[0]).toBeCloseTo(3.2, 1); expect(HAND.eye[2]).toBeLessThan(0);
  });
});
describe('finds as things', () => {
  const ring = (r: number, n = 40) => { const p = new Float32Array((n + 1) * 2); for (let i = 0; i <= n; i++) { p[i * 2] = Math.cos((i / n) * 6.28319) * r; p[i * 2 + 1] = Math.sin((i / n) * 6.28319) * r; } return p; };
  const m: Model = { lines: [{ p: Float32Array.from({ length: 63 }, (_, i) => [Math.cos(((i - (i % 3)) / 60) * 6.28319) * 24, Math.sin(((i - (i % 3)) / 60) * 6.28319) * 24, 6][i % 3]), a: 1, w: 1 }], dots: [{ x: 0, y: 0, z: 6, r: 2, a: 1 }], plates: [{ p: ring(30), front: 5, back: -5, main: true }], drums: [], radius: 32, verts: 0 };
  const round: Model = { ...m, plates: [], drums: [false, true].map(flip => ({ flip, y0: -20, y1: 20, z: 0, mid: Array(25).fill(0), half: Array.from({ length: 25 }, (_, i) => 4 + 10 * Math.sin((i / 24) * Math.PI)) })) };
  it('have a body whose faces look outwards', () => {
    for (const q of [m, round]) { const k = solidOf(q, stuffOf({ n: 'Clay Pot', ds: -6000 })); expect(sound(k)).toEqual(GOOD);
      // the way a face is wound has to agree with its light, or it would be lit from behind
      let wrong = 0; for (let i = 0; i < k.p.length; i += 9) { const [ax, ay, az, bx, by, bz, cx, cy, cz] = k.p.slice(i, i + 9), u = [bx - ax, by - ay, bz - az], v = [cx - ax, cy - ay, cz - az], w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...w) > 1e-7 && w[0] * k.n[i] + w[1] * k.n[i + 1] + w[2] * k.n[i + 2] < -1e-9) wrong++; }
      expect(wrong).toBe(0); }
  });
  it('are made of what their name says, or of what their age used', () => {
    expect(stuffOf({ n: 'Gold Coin', ds: -600 }).fa).toBe('gold'); expect(stuffOf({ n: 'Telescope', ds: 1608 }).clear).toBe(true); expect(stuffOf({ n: 'Something', ds: -20000 }).fa).toBe('stone'); expect(stuffOf({ n: 'Something', ds: 3900 }).fa).toBe('porcelain');
  });
  it('stand on a plinth, or wait under a cloth', () => { for (const k of [plinth('stone'), plinth('white'), covered(1), covered(2.7)]) expect(sound(k)).toEqual(GOOD); });
});
