import { hasCapability } from './sim';
import type { Citizen, CivState } from './types';

/* What a villager is known as right now. It is only a reading of what they are doing and what they are best at, so it changes
   nothing in the simulation: the renderers use it to pick the hunter, toolmaker and elder figures, and the inspector shows it. */

export type Role = 'elder' | 'hunter' | 'toolmaker' | 'builder' | 'gatherer';
export const ROLE_LABEL: Record<Role, string> = { elder: 'Elder', hunter: 'Hunter', toolmaker: 'Toolmaker', builder: 'Builder', gatherer: 'Gatherer' };

const MASTERY = 1.5; // skill level at which a person is known for a craft

export function roleOf(c: Citizen, s: CivState): Role {
  if (c.age === 'elder') return 'elder';
  const id = c.task.targetId;
  const game = !!id && s.nodes.some(n => n.id === id && n.kind === 'game');
  const working = c.task.kind === 'gather' || (c.task.kind === 'walk' && c.task.purpose === 'gather');
  if (hasCapability(s, 'hunting') && working && game) return 'hunter';
  if (c.task.kind === 'craft' || (c.task.kind === 'walk' && c.task.purpose === 'craft')) return 'toolmaker';
  if (c.task.kind === 'build' || (c.task.kind === 'walk' && c.task.purpose === 'build')) return 'builder';
  const { gather, build, craft } = c.skill;
  if (craft >= MASTERY && craft >= build && craft >= gather) return 'toolmaker';
  if (build >= MASTERY && build >= gather) return 'builder';
  return 'gatherer';
}

/** Children are kept as a cohort of birth ticks, not as named people; this gives how grown each one looks (0 small .. 1 almost grown). */
export const childGrowth = (born: number, tick: number, growthTicks: number) => Math.max(0, Math.min(1, (tick - born) / growthTicks));
