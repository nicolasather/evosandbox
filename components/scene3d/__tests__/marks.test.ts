import { readFileSync } from 'fs';
import { join } from 'path';
import { MARKS, PLOTS, marksOf } from '../marks';
import { PLACES } from '../places';
import { World } from '../world';

const ids = new Set((JSON.parse(readFileSync(join(__dirname, '../../../data/db.json'), 'utf8')).nodes as { id: string }[]).map(n => n.id));

describe('what the player has made stands in the land', () => {
  it('every mark belongs to at least one find that exists', () => {
    for (const m of MARKS) expect([m.id, m.by.some(id => ids.has(id))]).toEqual([m.id, true]);
    expect(new Set(MARKS.map(m => m.id)).size).toBe(MARKS.length);
  });
  it('plots are for marks and places that exist, and stay off the ground where the pieces lie', () => {
    const places = new Set(PLACES.map(p => p.id)), marks = new Set(MARKS.map(m => m.id));
    for (const [place, plots] of Object.entries(PLOTS)) {
      expect(places.has(place)).toBe(true);
      for (const [mark, [x, y]] of Object.entries(plots)) { expect(marks.has(mark)).toBe(true); if (mark !== 'balloon') expect([place, mark, y >= 23 || Math.abs(x) > 8]).toEqual([place, mark, true]); }
    }
  });
  it('shows nothing before anything is made, and each thing once it is', () => {
    expect(marksOf('savanna', new Set(['stone', 'wood']))).toEqual([]);
    expect(marksOf('savanna', new Set(['shelter', 'spear'])).map(m => m.id)).toEqual(['spears', 'shelter']);
    expect(marksOf('digital', new Set(['shelter']))).toEqual([]);
  });
  it('is built before the player’s eyes and comes to rest at its full size', () => {
    const p = PLACES.find(x => x.id === 'savanna')!, w = new World({} as never, p.air, p.land, true), n = w.scene.children.length;
    MARKS.find(m => m.id === 'shelter')!.make(w, PLOTS.savanna.shelter, true);
    const made = w.scene.children.slice(n); expect(made.length).toBeGreaterThan(0);
    const size = () => Math.max(...made.map(m => (m as unknown as { geometry: { attributes: { iPlace: { array: Float32Array } } } }).geometry.attributes.iPlace.array[3]));
    w.step(0.02, 0.02); expect(size()).toBeLessThan(0.4);
    for (let t = 0.1; t < 2; t += 0.05) w.step(t, 0.05);
    expect(size()).toBeCloseTo(1.45, 2);
  });
});
