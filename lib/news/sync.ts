import { inChapter } from '../chapters';
import { addEvents, emptyFeed, NEWS_KEY, parseFeed, serializeFeed, type NewsFeed } from './feed';
import { advanceNews, baseline, type NewsDeps } from './tracker';
import type { ItemInfo } from './types';

/* THE one place where news is produced and kept. The in-game ticker and the /earth page both call this; there is no second engine.
   It compares what the player holds now with what was held the last time (key evo.news.seen.v1) and records what is new in the feed
   (key evo.news.v1). Both keys are its own: the game saves are never touched. */

export const NEWS_SEEN_KEY = 'evo.news.seen.v1';

export interface NewsStorage { getItem(key: string): string | null; setItem(key: string, value: string): void }

function readSeen(storage: NewsStorage): ReadonlySet<string> | null {
  try {
    const o = JSON.parse(storage.getItem(inChapter(NEWS_SEEN_KEY)) ?? 'null') as { v?: unknown; ids?: unknown } | null;
    if (o?.v === 1 && Array.isArray(o.ids)) return new Set(o.ids.filter((x): x is string => typeof x === 'string'));
  } catch { /* unreadable: treated as first visit */ }
  return null;
}
function save(storage: NewsStorage, feed: NewsFeed, found: ReadonlySet<string>) {
  try {
    storage.setItem(inChapter(NEWS_KEY), serializeFeed(feed));
    storage.setItem(inChapter(NEWS_SEEN_KEY), JSON.stringify({ v: 1, ids: [...found] }));
  } catch { /* storage full or blocked: the news simply is not kept */ }
}

/** Returns the feed after recording what is new. First visit: what the player already holds is not news. A player who holds FEWER
 *  items than last time has started over: the old feed is dropped. */
export function syncNews(found: ReadonlySet<string>, deps: NewsDeps, storage: NewsStorage | null, aiItems: readonly ItemInfo[] = []): NewsFeed {
  const extra = new Map(aiItems.map(i => [i.id, i]));
  if (!storage) return advanceNews(emptyFeed(), baseline(deps.data, found), found, { ...deps, extra }).feed;
  const stored = parseFeed(storage.getItem(inChapter(NEWS_KEY)));
  const seen = readSeen(storage);
  if (seen && found.size < seen.size) { const fresh = emptyFeed(); save(storage, fresh, found); return fresh; }
  const prev = baseline(deps.data, seen ?? found);
  const r = advanceNews(stored, prev, found, { ...deps, extra });
  const merged = addEvents(stored, r.feed.events);
  save(storage, merged, found);
  return merged;
}
