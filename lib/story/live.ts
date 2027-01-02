import { useEffect, useSyncExternalStore } from 'react';
import type { GameId } from './games/list';
import { dueAt, firstOf } from './rules';
import { storyFree } from './free';
import { story, type WorldId } from './store';
import { STORY_SHOWN } from './worlds';
import type { Clue } from './script';

/* WHAT THE STORY KNOWS ABOUT THE GAME RIGHT NOW, for everybody who has something to show (components/story/StoryLayer.tsx leads; the views of the
   Earth, the Archive and the rest only say "this place can be seen now"). */
const fire = (s: Set<() => void>) => { for (const f of [...s]) f(); };
let finds = 0; const moved = new Set<() => void>();
export const live = { report: (n: number) => { if (n !== finds) { finds = n; fire(moved); } }, finds: () => finds, where: () => ({ finds, free: storyFree() }), subscribe: (f: () => void) => { moved.add(f); return () => { moved.delete(f); }; } };

/* ── a clue was found ── */
const found = new Set<(id: string) => void>();
export const onClue = (f: (id: string) => void) => { found.add(f); return () => { found.delete(f); }; };
export function foundClue(id: string): boolean { if (!story.add('clues', id)) return false; story.set({ hint: { id: '', step: 0, min: 0, asked: 0 } }); for (const f of [...found]) f(id); return true; }

/* ── places where something lies that does not belong there ── */
export type Anchor = () => DOMRect | null | undefined;
export interface Sight { place: string; at?: Anchor; /** the place shows it by itself */ own?: boolean }
const list = new Map<object, Sight>(), seen = new Set<() => void>(); let shown: readonly Sight[] = []; const NONE: readonly Sight[] = [];
const remake = () => { shown = [...list.values()]; fire(seen); };
export const sights = { get: () => shown, server: () => NONE, subscribe: (f: () => void) => { seen.add(f); return () => { seen.delete(f); }; }, add: (s: Sight) => { const k = {}; list.set(k, s); remake(); return () => { list.delete(k); remake(); }; } };
/** "this place can be seen now"; `at` says where in it */
export function useSight(place: string, on: boolean, at?: Anchor, own = false) {
  // the anchor is asked when it is needed, so a new function is no new sight
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => (on && STORY_SHOWN ? sights.add({ place, at, own }) : undefined), [place, on, own]);
}
/** the clue of a place: still to be found, or found already */
export function useClueAt(place: string): { due: Clue | null; had: boolean } {
  const s = useSyncExternalStore(story.subscribe, story.get, story.server), n = useSyncExternalStore(live.subscribe, live.finds, () => 0), due = STORY_SHOWN ? dueAt(place, s, { finds: n, free: storyFree() }) : null;
  return { due, had: STORY_SHOWN && PLACE[place] !== undefined && s.clues.includes(PLACE[place]) };
}
const PLACE: Record<string, string> = { item: 'O3', milestones: 'C6', copy: 'C8', landing: 'C10', journal: 'O19' };

/* ── what has the whole screen ── */
export type Act = { k: 'menu' } | { k: 'game'; id: GameId } | { k: 'beat'; n: number } | { k: 'tale'; i: number } | { k: 'world'; id: WorldId } | { k: 'creator'; again: boolean } | { k: 'reward'; id: string } | { k: 'show'; id: string };
let act: Act | null = null; const acts = new Set<() => void>();
export const stageUi = { get: () => act, server: () => null, subscribe: (f: () => void) => { acts.add(f); return () => { acts.delete(f); }; }, open: (a: Act) => { act = a; fire(acts); }, close: () => { act = null; fire(acts); } };
export const useAct = (): Act | null => useSyncExternalStore(stageUi.subscribe, stageUi.get, stageUi.server);

/* ── results of the small games ── */
/** the clue behind a game: earned just now, or (only the first of each game) some time before its turn came */
export function gameClue(id: GameId, now: boolean): Clue | null {
  const c = dueAt(id, story.get(), live.where()); if (!c) return null; const g = story.game(id);
  return now || (firstOf(c) && (g.best >= 5 || g.wins > 0)) ? c : null;
}
export type Talk = 'first' | 'five' | 'ten' | 'twenty' | 'lost' | 'missed' | 'record' | 'won' | 'again' | 'tale' | 'copy';
/** said by the crew when one is back at the bench; only the last thing counts */
let back: Talk | null = null; export const talkback = { say: (t: Talk) => { back = t; }, take: () => { const t = back; back = null; return t; }, peek: () => back };
