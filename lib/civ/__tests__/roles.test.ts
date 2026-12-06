import { applyDiscoveries } from '../bridge';
import { childGrowth, roleOf } from '../roles';
import { createSim } from '../sim';

describe('villager roles', () => {
  it('a hunter is someone gathering from a game herd, once hunting is known', () => {
    const sim = createSim(1); const c = sim.s.citizens.find(q => q.age === 'adult')!; const game = sim.s.nodes.find(n => n.kind === 'game')!;
    c.task = { kind: 'gather', targetId: game.id, reason: 'x' } as typeof c.task;
    expect(roleOf(c, sim.s)).not.toBe('hunter');
    applyDiscoveries(sim.s, ['hunting']); expect(roleOf(c, sim.s)).toBe('hunter');
  });
  it('crafting makes a toolmaker, building a builder, and elders stay elders', () => {
    const sim = createSim(1); const c = sim.s.citizens.find(q => q.age === 'adult')!;
    c.task = { kind: 'craft', reason: 'x' } as typeof c.task; expect(roleOf(c, sim.s)).toBe('toolmaker');
    c.task = { kind: 'build', reason: 'x' } as typeof c.task; expect(roleOf(c, sim.s)).toBe('builder');
    c.task = { kind: 'idle', reason: 'x' } as typeof c.task; c.skill = { gather: 1, build: 1, craft: 2 }; expect(roleOf(c, sim.s)).toBe('toolmaker');
    c.skill = { gather: 1, build: 1, craft: 1 }; expect(roleOf(c, sim.s)).toBe('gatherer');
    const elder = sim.s.citizens.find(q => q.age === 'elder'); if (elder) expect(roleOf(elder, sim.s)).toBe('elder');
  });
  it('a child grows from 0 to 1 and never leaves that range', () => {
    expect(childGrowth(0, 0, 100)).toBe(0); expect(childGrowth(0, 50, 100)).toBe(0.5); expect(childGrowth(0, 999, 100)).toBe(1); expect(childGrowth(100, 0, 100)).toBe(0);
  });
});
