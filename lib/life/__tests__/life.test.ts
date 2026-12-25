import { hasShape } from '@/components/kardashev/silhouettes';
import { playDb } from '@/lib/processing';
import fs from 'node:fs';
import { BEASTS } from '../animals';
import { breed, FINCH, finches, herd, heirs, hunt, mean, moths, rng, TUSK, winnow } from '../change';
import { blend, draw, LIMBS } from '../limbs';
import { across, ANIMALS_TO_STUDY, back, branch, BRANCHES, kids, layout, line, shared } from '../tree';
import { modelOf, settle, WEBS, pushOf } from '../webs';

const ids = new Set(playDb.nodes.map(i => i.id));
describe('the tree of life', () => {
  it('hangs together: one root, nobody older than the branch it grew from, no loose ends', () => {
    expect(BRANCHES.filter(b => !b.up).map(b => b.id)).toEqual(['life']);
    for (const b of BRANCHES) { expect({ b: b.id, end: line(b.id).at(-1)?.id }).toEqual({ b: b.id, end: 'life' }); if (b.up) expect({ b: b.id, ok: b.from <= branch(b.up)!.from }).toEqual({ b: b.id, ok: true }); expect(b.to).toBeLessThan(b.from); if (b.shape) expect({ b: b.id, ok: hasShape(b.shape) }).toEqual({ b: b.id, ok: true }); }
    expect(BRANCHES.flatMap(b => b.items ?? []).filter(id => !ids.has(id))).toEqual([]);
  });
  it('every animal to study tells where it lives, what it eats and does, and what drives its change', () => { expect(ANIMALS_TO_STUDY.length).toBeGreaterThan(50); for (const b of ANIMALS_TO_STUDY) for (const v of [b.home, b.eats, b.does, b.trick, b.role, b.drive]) expect({ b: b.id, ok: (v ?? '').length > 3 }).toEqual({ b: b.id, ok: true }); });
  it('finds where two parted, and nobody parts later than either was there', () => {
    expect(shared('mammoth', 'africanelephant')!.at.id).toBe('elephants');
    for (const a of ANIMALS_TO_STUDY.slice(0, 20)) for (const b of ANIMALS_TO_STUDY.slice(20, 30)) { const s = shared(a.id, b.id)!; expect(s.mya).toBeGreaterThanOrEqual(Math.max(a.from, b.from) - 1e-9); }
  });
  it('lays every crown out inside the page, no two leaves on one line', () => {
    for (const b of BRANCHES.filter(q => kids(q.id).length)) { const v = layout(b.id), ys = v.spots.filter(s => s.leaf).map(s => s.y); expect(new Set(ys).size).toBe(ys.length); for (const s of v.spots) { expect(s.x0).toBeGreaterThanOrEqual(0); expect(s.x1).toBeLessThanOrEqual(1); expect(s.y).toBeLessThanOrEqual(v.rows); } }
    for (const m of [0, 1, 66, 252]) expect(back(across(m, 540), 540)).toBeCloseTo(m, 6);
  });
});
describe('bodies', () => {
  it('blends one arm into another without breaking a bone', () => { for (const a of LIMBS) for (const b of LIMBS) for (const t of [0, 0.5, 1]) for (const s of draw(blend(a, b, t)).sticks) expect([s.x0, s.y0, s.x1, s.y1, s.w].every(Number.isFinite)).toBe(true); });
});
describe('the animals in 3D', () => {
  it('each has its model, its picture, a licence that lets us use it, and an animal in the tree', () => {
    for (const b of BEASTS) { expect({ b: b.id, ok: fs.existsSync(`public/animals/${b.id}.glb`) && fs.existsSync(`public/animals/${b.id}.webp`) }).toEqual({ b: b.id, ok: true }); expect(fs.statSync(`public/animals/${b.id}.glb`).size).toBeLessThan(3.2e6); expect(b.credit.by.length).toBeGreaterThan(3); if (b.credit.licence === 'own') expect(fs.existsSync(`tools/animals/sculpt/${b.id}.c`)).toBe(true); else { expect(b.credit.from).toMatch(/^https:/); expect(['CC0', 'CC BY 4.0']).toContain(b.credit.licence); } if (b.life) expect({ b: b.id, ok: !!branch(b.life) }).toEqual({ b: b.id, ok: true }); }
  });
  it('an animated one names only clips that are in its file', () => { for (const b of BEASTS) { const d = fs.readFileSync(`public/animals/${b.id}.glb`), j = JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()) as { animations?: { name: string }[] }, names = (j.animations ?? []).map(a => a.name); for (const c of [...(b.clips ?? []).map(x => x[0]), ...(b.rest ? [b.rest] : [])]) expect(names).toContain(c); } });
  it('its skins are files of their own and all there: the security policy allows no unpacked pictures', () => { for (const b of BEASTS) { const d = fs.readFileSync(`public/animals/${b.id}.glb`), j = JSON.parse(d.subarray(20, 20 + d.readUInt32LE(12)).toString()) as { images?: { uri?: string }[] }; for (const im of j.images ?? []) { expect(im.uri).toMatch(/^[a-z]+-\d\.(webp|png|jpg)$/); expect(fs.existsSync(`public/animals/${im.uri}`)).toBe(true); } } });
  it('its points lie inside its box and say something', () => { for (const b of BEASTS) { expect(b.points.length).toBeGreaterThanOrEqual(4); expect(b.points.length).toBeLessThanOrEqual(5); for (const p of b.points) { for (const v of [p.u, p.v]) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(1); } expect(p.t.length).toBeGreaterThan(30); expect(p.t.length).toBeLessThan(230); } } });
});
describe('food webs', () => {
  it('left alone they stay as they are', () => { for (const w of WEBS) for (const [k, v] of Object.entries(settle(w, {}))) expect({ w: w.id, k, v: Math.round(v * 100) / 100 }).toEqual({ w: w.id, k, v: 1 }); });
  it('names only its own kinds', () => { for (const w of WEBS) { const k = new Set(modelOf(w).ids); for (const b of w.bites) { expect(k.has(b[0])).toBe(true); expect(k.has(b[1])).toBe(true); } for (const q of w.kinds) { expect({ q: q.id, ok: hasShape(q.shape) }).toEqual({ q: q.id, ok: true }); if (q.life) expect({ q: q.id, ok: !!branch(q.life) }).toEqual({ q: q.id, ok: true }); } } });
  it('goes the way it was seen to go: no otters, many urchins, hardly any kelp', () => { const w = WEBS.find(q => q.kinds.some(k => k.id === 'kelp'))!, x = settle(w, { gone: new Set(['otter']) }); expect(x.urchin).toBeGreaterThan(1.3); expect(x.kelp).toBeLessThan(0.4); });
  it('no change blows a web up', () => { for (const w of WEBS) for (const c of w.changes) for (const v of Object.values(settle(w, { push: pushOf(w, new Set([c.id])) }))) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(4); } });
});
describe('selection', () => {
  it('a drought leaves few finches, with deeper beaks, and so have their young', () => { const r = rng(7), was = finches(r), left = winnow(was, 'dry', r), young = breed(left, FINCH.size, r); expect(left.length / was.length).toBeLessThan(0.3); expect(mean(young) - mean(was)).toBeGreaterThan(0.3); expect(mean(young) - mean(was)).toBeLessThan(0.9); });
  it('birds find the moth that does not match the bark', () => { const r = rng(3); let dark = 0.1; for (let i = 0; i < 14; i++) { const m = moths(dark, r), got = hunt(m, 14, 1, r); dark = heirs(m.filter(q => !got.has(q.id))); } expect(dark).toBeGreaterThan(0.7); });
  it('ivory hunters leave the females without tusks', () => { const h = herd(TUSK.before, 1); expect(h.share).toBeCloseTo(TUSK.after, 1); expect(h.left).toBeLessThan(0.2); expect(herd(TUSK.before, 0).left).toBe(1); });
});
