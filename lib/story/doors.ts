import { useEffect } from 'react';
import type { GameId } from './games/list';
import { stageUi } from './live';
import { STORY_SHOWN } from './worlds';

/* WHICH SMALL GAMES BELONG TO WHAT IS ON THE SCREEN. A view says so, components/story/Doors.tsx draws the square buttons in its corner. */
const list = new Map<object, readonly GameId[]>(), seen = new Set<() => void>(); let shown: readonly GameId[] = []; const NONE: readonly GameId[] = [];
const remake = () => { shown = [...new Set([...list.values()].flat())]; for (const f of [...seen]) f(); };
export const doors = { get: () => shown, server: () => NONE, subscribe: (f: () => void) => { seen.add(f); return () => { seen.delete(f); }; }, add: (ids: readonly GameId[]) => { const k = {}; list.set(k, ids); remake(); return () => { list.delete(k); remake(); }; } };
export function useDoors(ids: string, on = true) { useEffect(() => (on && STORY_SHOWN ? doors.add(ids.split(' ') as GameId[]) : undefined), [ids, on]); }

// a game opened from a view lies over it: Escape leaves the game, not the view. This listener is older than those of the views, so it comes first.
if (typeof window !== 'undefined') window.addEventListener('keydown', e => { if (e.key === 'Escape' && stageUi.get()?.k === 'game' && doors.get().length) { e.preventDefault(); e.stopImmediatePropagation(); stageUi.close(); } }, true);
