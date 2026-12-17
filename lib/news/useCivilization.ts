'use client';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { createAiRuntime } from '@/lib/ai-gen/client/runtime';
import { civilizationIndex, progressionState, researchable, type CivilizationIndex, type ProgressionState } from '@/lib/civprog';
import { staticNewsDeps } from './static';
import { addEvents, emptyFeed, NEWS_KEY, parseFeed, serializeFeed, type NewsFeed } from './feed';
import { advanceNews, baseline } from './tracker';
import type { ItemInfo } from './types';

/* READ-ONLY view of the player's civilization for pages outside the game (the Earth page).
   It builds its own Engine from the same save, so it never changes the game. It writes only two keys of its own:
   the news feed and the list of items it last saw ("news since you were last here"). */

export const NEWS_SEEN_KEY = 'evo.news.seen.v1';
const SERVER_VERSION = () => 0;

export interface CivilizationView {
  ready: boolean;
  progression: ProgressionState;
  index: CivilizationIndex;
  feed: NewsFeed;
  /** names of a few things the player can make right now in the current focus era */
  nextSteps: string[];
  aiItems: number;
}

function readJson<T>(key: string): T | null {
  try { const r = window.localStorage.getItem(key); return r ? JSON.parse(r) as T : null; } catch { return null; }
}
function write(key: string, value: string) { try { window.localStorage.setItem(key, value); } catch { /* storage blocked: the page still works, news just is not kept */ } }

export function useCivilization(): CivilizationView {
  const [engine] = useState(() => new Engine(playDb));
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion, SERVER_VERSION);
  const [st, setSt] = useState<{ loaded: boolean; feed: NewsFeed; aiItems: ItemInfo[] }>({ loaded: false, feed: emptyFeed(), aiItems: [] });
  const deps = useMemo(() => staticNewsDeps('evo-news'), []);
  const { loaded, feed, aiItems } = st;

  useEffect(() => {
    const rt = createAiRuntime();
    rt.restore(engine);
    engine.load();
    const ai: ItemInfo[] = rt.mirroredItems().map(i => ({ id: i.id, name: i.name, itemClass: i.itemClass, ai: true }));
    const extra = new Map(ai.map(i => [i.id, i]));
    const unlocked = new Set(engine.found);
    const stored = parseFeed(window.localStorage.getItem(NEWS_KEY));
    const seen = readJson<{ v: 1; ids: string[] }>(NEWS_SEEN_KEY);
    const prev = baseline(deps.data, seen?.v === 1 && Array.isArray(seen.ids) ? new Set(seen.ids.filter(x => typeof x === 'string')) : unlocked);
    const r = advanceNews(stored, prev, unlocked, { ...deps, extra });
    const merged = addEvents(stored, r.feed.events);
    write(NEWS_KEY, serializeFeed(merged));
    write(NEWS_SEEN_KEY, JSON.stringify({ v: 1, ids: [...unlocked] }));
    queueMicrotask(() => setSt({ loaded: true, feed: merged, aiItems: ai }));
  }, [engine, deps]);

  return useMemo(() => {
    const unlocked = new Set(engine.found);
    const progression = progressionState(deps.data, unlocked);
    const index = civilizationIndex(deps.data, unlocked, progression.currentEra.index, aiItems.filter(i => unlocked.has(i.id)));
    const focus = progression.focusEra?.id;
    const steps = researchable(deps.data, unlocked, n => n.era === focus && n.itemClass === 'real_world').slice(0, 6).map(id => deps.nameOf(id) ?? id);
    return { ready: loaded, progression, index, feed, nextSteps: steps, aiItems: aiItems.length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, version, loaded, feed, aiItems, deps]);
}
