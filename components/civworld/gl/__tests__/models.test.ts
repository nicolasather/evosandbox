import * as THREE from 'three';
import { makeBuilding, makeDeer, makeMule, makePerson, rockGeo, treeCanopy, treeTrunk, bushGeo } from '../models';
import { hash01 } from '../palette';

const KINDS = ['campfire', 'shelter', 'storage', 'workshop', 'farm', 'granary', 'forge', 'road', 'market', 'assembly', 'house', 'pottery_kiln', 'drying_rack', 'well', 'records_hall', 'animal_pen', 'loom'];
const tris = (o: THREE.Object3D) => { let n = 0; o.traverse(m => { const g = (m as THREE.Mesh).geometry as THREE.BufferGeometry | undefined; if (g) n += (g.index ? g.index.count : g.attributes.position.count) / 3; }); return n; };

describe('3D models', () => {
  it.each(KINDS)('%s builds finished and as a building site, within a sane triangle budget', kind => {
    const w = kind === 'shelter' || kind === 'farm' || kind === 'assembly' ? 3 : kind === 'road' || kind === 'well' || kind === 'loom' || kind === 'drying_rack' || kind === 'pottery_kiln' ? 1 : 2;
    const done = makeBuilding(kind, w, kind === 'road' ? 1 : 2, { site: false, progress: 1, ratio: 0.8 });
    expect(tris(done.group)).toBeGreaterThan(0); expect(tris(done.group)).toBeLessThan(6000);
    const site = makeBuilding(kind, w, 2, { site: true, progress: 0.5, ratio: 0 });
    expect(tris(site.group)).toBeGreaterThan(0);
  });
  it('trees, rocks and bushes exist for every season and carry vertex colours', () => {
    for (const season of ['Spring', 'Summer', 'Autumn', 'Winter'] as const) for (const k of ['con', 'br'] as const) { const g = treeCanopy(k, season); expect(g.attributes.color.count).toBe(g.attributes.position.count); }
    for (const g of [treeTrunk('con'), treeTrunk('br'), rockGeo(), bushGeo()]) expect(g.attributes.position.count).toBeGreaterThan(0);
  });
  it('winter canopies carry snow: lighter than the summer ones', () => {
    const avg = (g: THREE.BufferGeometry) => { const c = g.attributes.color; let s = 0; for (let i = 0; i < c.count; i++) s += c.getX(i) + c.getY(i) + c.getZ(i); return s / c.count; };
    expect(avg(treeCanopy('con', 'Winter'))).toBeGreaterThan(avg(treeCanopy('con', 'Summer')));
  });
  it('a person has articulated limbs and every tool, and elders carry a staff', () => {
    const p = makePerson('c1', false); const e = makePerson('c2', true);
    for (const k of ['axe', 'pick', 'hammer', 'basket', 'staff', 'logs', 'block', 'sickle', 'bowl'] as const) expect(p.tools[k]).toBeDefined();
    expect(e.tools.staff.visible).toBe(true); expect(p.tools.staff.visible).toBe(false);
    expect(p.armR).not.toBe(p.armL); expect(p.legL).not.toBe(p.legR);
  });
  it('animals build and models are deterministic', () => {
    expect(tris(makeDeer())).toBeGreaterThan(0); expect(tris(makeMule())).toBeGreaterThan(0);
    expect(tris(makePerson('same', false).group)).toBe(tris(makePerson('same', false).group));
    expect(hash01(3, 4, 5)).toBe(hash01(3, 4, 5));
  });
});
