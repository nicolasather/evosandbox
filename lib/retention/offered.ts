/* What the optional layer may still ask for. A part of the game that is switched off (lib/unlocks/registry.ts, SWITCHED_OFF) takes its
   goals, secrets and daily tasks with it: nothing on any list is ever impossible. Switched on again, they are back. */
import { SWITCHED_OFF } from '../unlocks/registry';
import type { AchievementDef, DailyKind } from './catalog';
import type { EggDef } from './eggs';

export const offersAchievement = (a: Pick<AchievementDef, 'trigger'>): boolean =>
  !(a.trigger === 'museum_unique_exhibits' && SWITCHED_OFF.has('museum')) && !(a.trigger === 'npc_unique_encounters' && SWITCHED_OFF.has('visitors'));
/** the voice that spoke for each era is gone (24/12/2026), and with it the secrets that needed its portrait */
const GONE = new Set(['e31', 'e32']);
export const offersEgg = (e: Pick<EggDef, 'area' | 'id'>): boolean => !GONE.has(e.id) && !(e.area === 'museum' && SWITCHED_OFF.has('museum')) && !(e.id === 'e50' && SWITCHED_OFF.has('minpath'));
export const offersDaily = (k: DailyKind): boolean => !(k === 'visit-museum' && SWITCHED_OFF.has('museum')) && !(k === 'inspect-npc' && SWITCHED_OFF.has('visitors'));
