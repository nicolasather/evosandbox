import fs from 'fs';
import path from 'path';
import { ACHIEVEMENTS } from '../catalog';
import { EGGS } from '../eggs';
import { offersAchievement } from '../offered';

/* Every egg in the catalogue must have a trigger in the detector, not just a definition. A static guard against orphan eggs. */
describe('Easter eggs have triggers', () => {
  it('no goal asks for more secrets than there are', () => {
    expect(EGGS).toHaveLength(42);
    expect(ACHIEVEMENTS.filter(a => a.trigger === 'easter_unique_count' && offersAchievement(a)).every(a => a.threshold <= EGGS.length)).toBe(true);
  });
  const src = fs.readFileSync(path.join(__dirname, '..', 'eggs.ts'), 'utf8');
  it.each(EGGS.map(e => e.id))('%s is referenced by a trigger', id => {
    const mentions = src.split(`'${id}'`).length - 1;
    expect(mentions).toBeGreaterThanOrEqual(2); // its definition, plus at least one trigger
  });
});
