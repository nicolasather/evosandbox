/* What the optional layer may still ask for. A part of the game that is switched off (lib/unlocks/registry.ts, SWITCHED_OFF) takes its
   goals, secrets and daily tasks with it: nothing on any list is ever impossible. Switched on again, they are back. */
import { SWITCHED_OFF } from '../unlocks/registry';
import type { AchievementDef, DailyKind } from './catalog';
import { EGGS } from './eggs';
import { STORY_SHOWN } from '../story/worlds';

const STORY = new Set(['story', 'streak', 'round', 'tales']);

export const offersAchievement = (a: Pick<AchievementDef, 'trigger' | 'threshold'>): boolean =>
  (STORY_SHOWN || !STORY.has(a.trigger)) && !(a.trigger === 'easter_unique_count' && a.threshold > EGGS.length) && !(a.trigger === 'museum_unique_exhibits' && SWITCHED_OFF.has('museum')) && !(a.trigger === 'npc_unique_encounters' && SWITCHED_OFF.has('visitors'));
export const offersDaily = (k: DailyKind): boolean => !(k === 'visit-museum' && SWITCHED_OFF.has('museum')) && !(k === 'inspect-npc' && SWITCHED_OFF.has('visitors'));
