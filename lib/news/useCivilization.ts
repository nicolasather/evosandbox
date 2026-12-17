'use client';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Engine } from '@/lib/engine';
import { playDb } from '@/lib/processing';
import { createAiRuntime } from '@/lib/ai-gen/client/runtime';
import { emptyFeed, type NewsFeed } from './feed';
import { syncNews } from './sync';
import { aiItemInfos } from './useNewsFeed';
import { civilizationIndex, progressionState, researchable, type CivilizationIndex, type ProgressionState } from '@/lib/civprog';
import { staticNewsDeps } from './static';

import type { ItemInfo } from './types';

/* READ-ONLY view of the player's civilization for pages outside the game (the Earth page).
   It builds its own Engine from the same save, so it never changes the game. It writes only two keys of its own:
   the news feed and the list of items it last saw ("news since you were last here"). */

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

export function useCivilization(): CivilizationView {
  const [engine] = useState(() => new Engine(playDb));
  const version = useSyncExternalStore(engine.subscribe, engine.getVersion, SERVER_VERSION);
  const [st, setSt] = useState<{ loaded: boolean; feed: NewsFeed; aiItems: ItemInfo[] }>({ loaded: false, feed: emptyFeed(), aiItems: [] });
  const deps = useMemo(() => staticNewsDeps('evo-news'), []);
  const { loaded, feed, aiItems } = st;

  useEffect(() => {
    createAiRuntime().restore(engine);
    engine.load();
    const found = new Set(engine.found);
    const ai = aiItemInfos(found);
    // the same engine of news as the in-game ticker: one syncNews, one feed, one seen-list
    const merged = syncNews(found, deps, (() => { try { return window.localStorage; } catch { return null; } })(), ai);
    queueMicrotask(() => setSt({ loaded: true, feed: merged, aiItems: ai }));
  }, [engine, deps]);

  return useMemo(() => {
    const unlocked = new Set(engine.found);
    const progression = progressionState(deps.data, unlocked);
    const index = civilizationIndex(deps.data, unlocked, aiItems.filter(i => unlocked.has(i.id)));
    const focus = progression.focusEra?.id;
    const steps = researchable(deps.data, unlocked, n => n.era === focus && n.itemClass === 'real_world').slice(0, 6).map(id => deps.nameOf(id) ?? id);
    return { ready: loaded, progression, index, feed, nextSteps: steps, aiItems: aiItems.length };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, version, loaded, feed, aiItems, deps]);
}
