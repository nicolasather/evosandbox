'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { createAiRuntime } from '@/lib/ai-gen/client/runtime';
import { emptyFeed, type NewsFeed } from './feed';
import { staticNewsDeps } from './static';
import { syncNews } from './sync';
import type { ItemInfo } from './types';

/* Keeps the news feed in step with a running Engine (the in-game ticker). It never writes to the engine; it only reads
   `engine.found` and records the news through syncNews. Recomputes only when the number of held items changes, not on every
   engine tick (dragging items around bumps the engine version constantly). */

let aiRt: ReturnType<typeof createAiRuntime> | null = null;
export function aiItemInfos(found: ReadonlySet<string>): ItemInfo[] {
  let any = false;
  for (const id of found) if (id.startsWith('ai-')) { any = true; break; }
  if (!any) return [];
  aiRt ??= createAiRuntime();
  return aiRt.mirroredItems().filter(i => found.has(i.id)).map(i => ({ id: i.id, name: i.name, itemClass: i.itemClass, ai: true }));
}

function storageOrNull() { try { return window.localStorage; } catch { return null; } }

export function useNewsFeed(engine: Engine, version: number, active: boolean): NewsFeed {
  const deps = useMemo(() => staticNewsDeps('evo-news'), []);
  const [feed, setFeed] = useState<NewsFeed>(emptyFeed);
  const last = useRef(-1);
  useEffect(() => {
    if (!active) { last.current = -1; return; }
    const size = engine.found.size;
    if (size === last.current) return;
    last.current = size;
    const found = new Set(engine.found);
    const next = syncNews(found, deps, storageOrNull(), aiItemInfos(found));
    queueMicrotask(() => setFeed(next));
  }, [engine, version, active, deps]);
  return feed;
}
