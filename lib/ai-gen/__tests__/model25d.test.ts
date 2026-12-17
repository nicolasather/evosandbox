/** @jest-environment node */
import { FAMILY_TO_ARCHETYPE, FALLBACK_LOOK, buildModel25d, parseModel25d, meshIsUsable } from '../model25d';
import { ARCHETYPES } from '@/lib/visual3d/types';
import { lookFor, MATERIAL_LOOK, themedLook, tintedLook } from '@/lib/visual3d/materials';
import { planFor } from '@/lib/visual3d/plan';
import fam from '@/data/visual-families.json';

const FAMILY_IDS = (fam as { families: { id: string }[] }).families.map(f => f.id);

describe('M4: 40 visual families → 16 archetypes', () => {
  test('every one of the 40 families is mapped, and nothing else', () => {
    expect(FAMILY_IDS).toHaveLength(40);
    expect(Object.keys(FAMILY_TO_ARCHETYPE).sort()).toEqual([...FAMILY_IDS].sort());
  });
  test('every target is one of the existing 16 archetypes and a material lookFor() knows', () => {
    for (const look of Object.values(FAMILY_TO_ARCHETYPE)) {
      expect(ARCHETYPES).toContain(look.archetype);
      expect(lookFor(look.family)).not.toBe(undefined);
      // lookFor falls back to stone for unknown keys; make sure that is never an accident
      if (look.family !== 'stone') expect(lookFor(look.family)).not.toBe('stone');
    }
  });
  test('all 16 archetypes are used (no archetype is left out of the mapping)', () => {
    expect(new Set(Object.values(FAMILY_TO_ARCHETYPE).map(l => l.archetype)).size).toBe(ARCHETYPES.length);
  });
  test.each(FAMILY_IDS)('family %s builds a valid model through parseSpec and buildMesh', id => {
    const r = buildModel25d({ itemId: `ai-test${id}`, familyId: id, tint: '#AA5533' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.fallback).toBe(false);
    expect(r.model.archetype).toBe(FAMILY_TO_ARCHETYPE[id].archetype);
    expect(meshIsUsable(r.model.spec)).toBe(true);
    expect(parseModel25d(JSON.parse(JSON.stringify(r.model)), `ai-test${id}`)).toEqual(r.model);
  });
});

describe('M4: determinism, tint and fallback', () => {
  test('same seed (item id) gives the same model; another id changes the knobs, not the archetype', () => {
    const a = buildModel25d({ itemId: 'ai-aaaa', familyId: '10', tint: null });
    const b = buildModel25d({ itemId: 'ai-aaaa', familyId: '10', tint: null });
    const c = buildModel25d({ itemId: 'ai-bbbb', familyId: '10', tint: null });
    expect(a).toEqual(b);
    if (!a.ok || !c.ok) throw new Error('setup');
    expect(c.model.archetype).toBe(a.model.archetype);
    expect(c.model.spec.params).not.toEqual(a.model.spec.params);
  });
  test('the stored spec is exactly what the existing planner (Reconstruction3D) draws', () => {
    const r = buildModel25d({ itemId: 'ai-cccc', familyId: '21', tint: '#123456' });
    if (!r.ok) throw new Error('setup');
    expect(r.model.spec).toEqual(planFor({ itemId: 'ai-cccc', archetype: r.model.archetype, family: r.model.family }));
  });
  test('real-world colour is kept as tint (upper-cased); none gives null', () => {
    const t = buildModel25d({ itemId: 'ai-dddd', familyId: '01', tint: '#abcdef' });
    const n = buildModel25d({ itemId: 'ai-dddd', familyId: '01', tint: null });
    expect(t.ok && t.model.tint).toBe('#ABCDEF');
    expect(n.ok && n.model.tint).toBeNull();
  });
  test('a bad tint is refused; an unknown family falls back to the safe archetype', () => {
    expect(buildModel25d({ itemId: 'ai-eeee', familyId: '01', tint: 'red' }).ok).toBe(false);
    const f = buildModel25d({ itemId: 'ai-eeee', familyId: '99', tint: null });
    expect(f.ok && f.fallback).toBe(true);
    expect(f.ok && f.model.archetype).toBe(FALLBACK_LOOK.archetype);
  });
  test('parseModel25d refuses tampered or foreign data', () => {
    const r = buildModel25d({ itemId: 'ai-ffff', familyId: '05', tint: '#112233' });
    if (!r.ok) throw new Error('setup');
    const m = JSON.parse(JSON.stringify(r.model));
    expect(parseModel25d({ ...m, extra: 1 }, 'ai-ffff')).toBeNull();
    expect(parseModel25d({ ...m, tint: 'javascript:x' }, 'ai-ffff')).toBeNull();
    expect(parseModel25d({ ...m, archetype: 'blade' }, 'ai-ffff')).toBeNull();
    expect(parseModel25d({ ...m, spec: { ...m.spec, params: { ...m.spec.params, length: 7 } } }, 'ai-ffff')).toBeNull();
    expect(parseModel25d(m, 'ai-other')).toBeNull(); // spec does not belong to this item id
    expect(parseModel25d('nope', 'ai-ffff')).toBeNull();
  });
});

describe('M4: renderer tint (minimal extension)', () => {
  test('no tint leaves every material look unchanged (existing items render as before)', () => {
    for (const id of Object.keys(MATERIAL_LOOK) as (keyof typeof MATERIAL_LOOK)[]) {
      const look = themedLook(id, null);
      expect(tintedLook(look, null)).toBe(look);
      expect(tintedLook(look, undefined)).toBe(look);
      expect(tintedLook(look, 'not-a-colour')).toBe(look);
    }
  });
  test('a tint changes only the three colours, base = tint, shadow darker, rim lighter', () => {
    const base = MATERIAL_LOOK.metal;
    const t = tintedLook(base, '#808080');
    expect(t.colors[0]).toBe('#808080');
    expect(parseInt(t.colors[1].slice(1, 3), 16)).toBeLessThan(0x80);
    expect(parseInt(t.colors[2].slice(1, 3), 16)).toBeGreaterThan(0x80);
    expect({ ...t, colors: base.colors }).toEqual(base);
  });
});
