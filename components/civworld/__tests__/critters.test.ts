import { createSim } from '@/lib/civ/sim';
import { critterList, lanternSpots } from '../critters';

describe('ambient critters', () => {
  const sim = createSim(7); const s = sim.s; const map = sim.map;
  s.revealed = '1'.repeat(map.w * map.h);

  it('sends a deer across grass: walk, then alert, then run, only on grass', () => {
    const seen = new Set<string>();
    for (let t = 0; t < 80000; t += 500) for (const c of critterList(map, s, t, true, 'high')) {
      seen.add(c.key);
      if (c.key.startsWith('critter_deer')) expect(map.terrain[Math.floor(c.y) * map.w + Math.floor(c.x)]).toBe('grass');
    }
    expect(seen.has('critter_deer_walk')).toBe(true);
    expect(seen.has('critter_deer_alert')).toBe(true);
    expect(seen.has('critter_deer_run')).toBe(true);
    expect(seen.has('critter_perch')).toBe(true);
  });

  it('shows nothing when animation is off or quality is low', () => {
    expect(critterList(map, s, 1000, false, 'high')).toEqual([]);
    expect(critterList(map, s, 1000, true, 'low')).toEqual([]);
  });

  it('puts lantern posts only at finished gathering places', () => {
    const b = { id: 'm', kind: 'market' as const, x: 10, y: 10, w: 2, h: 2, state: 'site' as const, progress: 0.2, paid: {}, workers: 0 };
    s.buildings = [...s.buildings, b];
    expect(lanternSpots(s, map.w).some(l => l.x > 11 && l.x < 12)).toBe(false);
    b.state = 'done' as never;
    expect(lanternSpots(s, map.w).some(l => Math.abs(l.x - 11.7) < 0.01)).toBe(true);
  });
});
