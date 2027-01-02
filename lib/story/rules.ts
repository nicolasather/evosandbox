import { BEATS, CLUES, GATES, stretchOf, type Beat, type Clue, type Stretch } from './script';
import type { StorySave, WorldId } from './store';
import { MERCY, STARS } from './worlds';

/* WHEN WHAT HAPPENS. Pure: what the story does next follows from what it remembers, how much has been made and the time. */
export interface Where { finds: number; now: number; /** who of the crew is there */ crew: readonly string[]; /** the free play: nothing has to be made or waited for */ free?: boolean }
/** a dark scene and the next thing at the bench lie this far apart, and two beats at least so many finds */
export const DARK_GAP = 90_000, FINDS_GAP = 20, VISIT_GAP = 50;
/** the game counted this many finds before the story began: the two first beats, for beginners, are left out */
export const OLD_HAND = 60;
const HOME: Record<number, WorldId> = { 6: 'kip', 9: 'vex', 12: 'orra' };
/** a beat that only makes sense on the way to a home is not played once that home was visited */
const BEFORE: Record<number, WorldId> = { 5: 'kip', 8: 'vex', 11: 'orra' };

export const has = (s: Pick<StorySave, 'beats'>, n: number): boolean => s.beats.includes(n);
/** the beat that is next in line, whether or not its time has come */
export function upcoming(s: StorySave): Beat | null {
  for (const b of BEATS) {
    if (has(s, b.n) || (HOME[b.n] && s.visited.includes(HOME[b.n])) || (BEFORE[b.n] && s.visited.includes(BEFORE[b.n]))) continue;
    return b;
  }
  return null;
}
/** its time has come? The homes (6, 9, 12) never come by themselves: one flies there. */
export function dueBeat(s: StorySave, w: Where): Beat | null {
  const b = upcoming(s); if (!b || HOME[b.n]) return null;
  // the two who walk on by themselves (components/characters): the story only takes note
  if (b.n === 2) return w.free || w.crew.includes('vex') ? b : null;
  if (b.n === 3) return w.free || w.crew.includes('orra') ? b : null;
  const dark = w.now - s.lastDark >= (w.free ? 4000 : DARK_GAP);
  // the table knocks right after Kip has asked
  if (!dark && b.n !== 4.5) return null;
  if (w.free) return b;
  if (w.finds < b.finds) return null;
  const visit = b.n === 7 || b.n === 10 || b.n === 13, gap = visit ? VISIT_GAP : b.n === 1 || b.n === 3.5 || b.n === 4.5 ? 0 : FINDS_GAP;
  if (w.finds < s.lastFinds + gap) return null;
  return b.n !== 16 || lastRoad(s, w) ? b : null;
}

/** clues of a stretch that were found */
export const found = (s: Pick<StorySave, 'clues'>, k: Stretch): number => s.clues.filter(c => stretchOf(c) === k).length;
/** what counts towards the last meeting: clues of the last stretch and the stars of the three worlds */
export const traces = (s: Pick<StorySave, 'clues' | 'places'>): number => found(s, 'creator') + STARS.filter(p => s.places.includes(p)).length;
/** the road to the other side of the table */
export function lastRoad(s: StorySave, w: Where): boolean {
  if (w.free) return true;
  return w.finds >= GATES.creator.finds && (traces(s) >= GATES.creator.traces || w.finds >= GATES.creator.finds + MERCY);
}
export type Road = 'far' | 'short' | 'open' | 'seen';
/** the road to a home: `short` = enough was made, but not enough was found yet */
export function road(s: StorySave, w: Where, k: WorldId): Road {
  if (s.visited.includes(k)) return 'seen';
  if (w.free) return 'open';
  if (s.quest[k] === undefined) return 'far';
  const g = GATES[k], from = Math.max(g.finds, s.quest[k]);
  if (w.finds < g.finds) return 'far';
  return found(s, k) >= g.clues || w.finds >= from + MERCY ? 'open' : 'short';
}

/** can it be found now? Everything whose time has come, whatever stretch is being played. */
export const isDue = (c: Clue, s: Pick<StorySave, 'clues'>, w: Pick<Where, 'finds' | 'free'>): boolean => !s.clues.includes(c.id) && (!!w.free || w.finds >= c.finds);
/** of the clues that lie in one place, the earliest that is still to be found */
export function dueAt(what: string, s: StorySave, w: Pick<Where, 'finds' | 'free'>): Clue | null { return CLUES.find(c => c.what === what && isDue(c, s, w)) ?? null; }
/** Is it the first clue of its game? Then a run from before its time counts as well. */
export const firstOf = (c: Clue): boolean => CLUES.find(x => x.what === c.what)!.id === c.id;

/** the clue one is helped with: of those whose time has come, the earliest */
export const hinted = (s: StorySave, w: Pick<Where, 'finds' | 'free'>): Clue | null => (has(s, 4) ? CLUES.find(c => isDue(c, s, w)) ?? null : null);
/** minutes of play after which each step of help comes */
export const STEPS: readonly number[] = [0, 4, 8, 14, 20];
export const stepAt = (min: number): number => STEPS.reduce((n, m, i) => (min >= m ? i : n), 0);
/** which kind of help stands in the Journal */
export const stretchNow = (s: StorySave): Stretch | null => (has(s, 13) ? 'creator' : has(s, 10) ? 'orra' : has(s, 7) ? 'vex' : has(s, 4) ? 'kip' : null);
/** the next road, for the line that counts finds: how many more, or null */
export function toNextRoad(s: StorySave, finds: number): number | null {
  for (const k of ['kip', 'vex', 'orra'] as const) if (!s.visited.includes(k)) return s.quest[k] !== undefined && finds < GATES[k].finds ? GATES[k].finds - finds : null;
  return has(s, 13) && !s.ending && finds < GATES.creator.finds ? GATES.creator.finds - finds : null;
}
/** night, by the clock of the computer: the crew is at home */
export const isNight = (d: Date): boolean => d.getHours() >= 22 || d.getHours() < 6;
/** who is away now, after the end of the story */
export function awayNow(s: Pick<StorySave, 'ending'>, d: Date): readonly ('kip' | 'vex' | 'orra')[] {
  if (s.ending === 'home') return isNight(d) ? ['kip', 'vex', 'orra'] : [];
  if (s.ending !== 'choose') return [];
  return [...(isNight(d) ? ['kip' as const] : []), ...((d.getDate() * 7 + Math.floor(d.getHours() / 3)) % 3 === 0 ? ['orra' as const] : [])];
}
