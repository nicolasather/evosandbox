/* ============================================================================
   UNLOCKS — nothing but the workbench is there when a new visitor arrives.
   Everything else (the views, the corner buttons, the quiz, the puzzles and
   every other mode) opens up as the player moves through history, in the
   order humanity reached it.

   The rules are pure data + one pure function, so they are easy to test and
   to tune: change a number here and the whole site follows. Nothing in this
   file touches a save: an unlock is DERIVED from how far the engine has got
   (discoveries made, furthest era reached), so it can never drift from the
   real progress and a "Start over" relocks everything by itself.
   ========================================================================== */

import { ALL_ERAS } from '../ages';

export type FeatureId =
  | 'earth' | 'archive' | 'graph' | 'quiz' | 'journal' | 'timeline'
  | 'museum' | 'world' | 'trade' | 'minpath'
  | 'companion' | 'collection' | 'visitors' | 'eggs' | 'events' | 'goals' | 'explore' | 'online';

/** What the player has done so far — the only input to the rules. */
export interface Progress {
  /** Discoveries made by the player (the four raw materials do not count). */
  made: number;
  /** Index (in db.eras) of the furthest era reached. 0 = the first era. */
  eraIndex: number;
}

export interface Rule {
  /** Discoveries made. */
  made?: number;
  /** Furthest era reached, as an id from data/db.json `eras`. */
  era?: string;
}

export interface Feature {
  id: FeatureId;
  /** Shown in the "unlocked" notice and in the Hub. */
  label: string;
  /** One line, what it is for. */
  line: string;
  /** Where to look for it (the glowing control). */
  where: string;
  rule: Rule;
}

/** Era ids in the order of data/db.json. Kept here (not read from the db) so the rules stay pure. */
export const ERA_IDS: readonly string[] = ALL_ERAS;

const eraRank = (id: string) => ERA_IDS.indexOf(id);

/**
 * THE ORDER. First the player's own bench fills up, one door at a time: no two open on the same discovery,
 * and none on a discovery that already brings a new part of the workspace (lib/sandbox/stages.ts). After that
 * each door opens with an era of history.
 */
export const ALL_FEATURES: Feature[] = [
  { id: 'earth',    label: 'Earth',    line: 'Your own planet. It grows with everything you make.', where: 'the Earth tab, top bar', rule: { made: 5 } },
  { id: 'archive',  label: 'Archive',  line: 'Everything you have kept, in one place.',                where: 'the Archive tab, top bar',   rule: { made: 8 } },
  { id: 'graph',    label: 'Graph',    line: 'See how your finds lead to one another.',                   where: 'the Graph tab, top bar',     rule: { made: 12 } },
  { id: 'quiz',     label: 'Questions', line: 'Now and then a small question comes up. A right answer can teach your hands something new.', where: 'the corner of the workspace', rule: { made: 10 } },
  // the small secrets of the bench (owner, 02/01/2027: from the first minutes, they used to wait for the Trade era)
  { id: 'eggs',     label: 'Secrets',  line: 'Some things on the bench respond to curiosity.',         where: 'the bench',                  rule: { made: 10 } },
  { id: 'journal',  label: 'Journal',  line: 'The story of your journey so far.',                 where: 'the Journal button, top bar', rule: { made: 14 } },
  { id: 'companion', label: 'Crew tricks', line: 'The crew now lends a hand, and sometimes gets in the way.', where: 'the bench', rule: { made: 17 } },
  { id: 'collection', label: 'Collection', line: 'Your coins, cosmetics and reactions, kept in one drawer.', where: 'the Collection button, top bar', rule: { made: 22 } },
  { id: 'goals', label: 'Goals', line: 'Three small daily goals and a long list of achievements, for when you want them.', where: 'the Goals tab, Collection drawer', rule: { made: 27 } },
  { id: 'timeline', label: 'Timeline', line: 'A road through time. Your finds stand beside it.',       where: 'the Timeline tab, top bar',  rule: { made: 32 } },
  // The Explore button of the Earth tab: the Earth itself (and the stars behind it) can be watched from 5 on, the other places come later.
  { id: 'explore',  label: 'Explore',  line: 'The animals, the languages, other worlds and more, from the Earth tab.', where: 'the Explore button in the Earth tab', rule: { made: 40 } },
  { id: 'online',   label: 'Online',   line: 'Race somebody else to make one item.',          where: 'the Online tab, top bar',    rule: { made: 50 } },
  { id: 'visitors', label: 'Visitors', line: 'People from history drop by the bench to talk about what they made.', where: 'the bench', rule: { era: 'settlement' } },
  { id: 'museum',   label: 'Museum',   line: 'Everything humanity learned, gathered in one building.', where: 'the Museum button, top bar', rule: { era: 'agriculture' } },
  { id: 'world',    label: 'World',    line: 'The map of where each invention happened.',              where: 'the World chip, top bar',    rule: { era: 'agriculture' } },
  { id: 'trade',    label: 'Trade',    line: 'Ideas travel further than people ever did.',             where: 'the Trade button, top bar',  rule: { era: 'trade' } },
  { id: 'events',   label: 'Scenarios', line: 'Occasional fictional scenarios drift past the bench. They never interrupt your work.', where: 'the bench', rule: { made: 50, era: 'science' } },
  { id: 'minpath',  label: 'Minimum Path', line: 'Find the shortest road through the recipes.',         where: 'the Minimum Path button, top bar', rule: { era: 'electric' } },
];

/**
 * SWITCHED OFF (23/12/2026, asked for by the owner: they caused trouble in play; `quiz`, the question that popped up in the corner, 25/12/2026; `minpath` because no button leads to it any more, yet it was announced and set as a daily goal). A feature listed here never opens, is never announced
 * and has no button, tab, signal or background work anywhere. Its code and its saved data are untouched: take the id out to bring it back.
 */
export const SWITCHED_OFF: ReadonlySet<FeatureId> = new Set<FeatureId>(['museum', 'trade', 'events', 'visitors', 'minpath', 'quiz']);

/** The features the game has now, in the order they open. */
export const FEATURES: Feature[] = ALL_FEATURES.filter(f => !SWITCHED_OFF.has(f.id));

const BY_ID: Record<string, Feature> = Object.fromEntries(ALL_FEATURES.map(f => [f.id, f]));
export const featureOf = (id: FeatureId): Feature => BY_ID[id];

/** Does a rule hold for this progress? An empty rule is always true. */
export function ruleHolds(rule: Rule, p: Progress): boolean {
  if (rule.made !== undefined && p.made < rule.made) return false;
  if (rule.era !== undefined) {
    const need = eraRank(rule.era);
    if (need < 0 || p.eraIndex < need) return false;
  }
  return true;
}

/** Every feature unlocked by this progress. */
export function unlockedFor(p: Progress): Set<FeatureId> {
  const out = new Set<FeatureId>();
  for (const f of FEATURES) if (ruleHolds(f.rule, p)) out.add(f.id);
  return out;
}

/** A short, human sentence for what is still needed ("Make 6 discoveries", "Reach Agriculture"). */
export function requirementText(f: Feature, eraName: (id: string) => string): string {
  const parts: string[] = [];
  if (f.rule.made !== undefined) parts.push(`make ${f.rule.made} discoveries`);
  if (f.rule.era !== undefined) parts.push(`reach ${eraName(f.rule.era)}`);
  const s = parts.join(' and ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Everything open: used by tests and by any caller that does not take part in the unlock system. */
export const ALL_UNLOCKED: ReadonlySet<FeatureId> = new Set(FEATURES.map(f => f.id));
