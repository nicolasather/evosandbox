import { civilizationIndex, progressionState, validUnlocked, type ProgressionData } from '@/lib/civprog';
import { diffNews, worldEvent, TEMPLATES } from './engine';
import { withPeople, type PeopleDeps } from './people';
import { addEvents, toldIn, type NewsFeed } from './feed';
import type { ItemInfo, NewsContext, NewsGeo, NewsSnapshot } from './types';

/* Glue between the game's unlocked set and the news engine. Pure: the caller owns storage (feed.ts) and the clock. */

export interface NewsDeps {
  data: ProgressionData;
  /** display name by item id (static names; AI items come through `extra`) */
  nameOf: (id: string) => string | undefined;
  geoOf?: (id: string) => NewsGeo | undefined;
  /** one line on what the thing is */
  aboutOf?: (id: string) => string | undefined;
  /** plain fact for a key technology (data/majors.json); presence marks the item as a milestone */
  majorOf?: (id: string) => { detail?: string } | undefined;
  /** runtime AI items the player holds, by id */
  extra?: ReadonlyMap<string, ItemInfo>;
  /** the scale, for news about people (lib/news/people); without it the news is about things only */
  people?: PeopleDeps;
  seed: string;
}

export function snapshotOf(data: ProgressionData, unlocked: ReadonlySet<string>): NewsSnapshot {
  const st = progressionState(data, unlocked);
  const idx = civilizationIndex(data, unlocked);
  return {
    unlocked: new Set(unlocked),
    openEras: new Set(st.eras.filter(e => e.open).map(e => e.id)),
    completeEras: new Set(st.eras.filter(e => e.complete).map(e => e.id)),
    indexScore: idx.score,
  };
}

function contextOf(d: NewsDeps): NewsContext {
  return {
    item: id => {
      const x = d.extra?.get(id);
      if (x) return x;
      const n = d.data.nodes.get(id);
      const name = d.nameOf(id);
      return n && name ? { id, name, itemClass: n.itemClass, eraId: n.era } : undefined;
    },
    era: id => { const e = d.data.eras.find(x => x.id === id); return e ? { id: e.id, name: e.name, index: e.index } : undefined; },
    geoOf: d.geoOf,
    aboutOf: d.aboutOf,
    majorOf: id => (d.data.nodes.get(id)?.weight ?? 1) > 1 ? (d.majorOf?.(id) ?? {}) : undefined,
  };
}

/** What the player already holds is NOT news. Call once when a save is loaded; later changes are news. */
export const baseline = snapshotOf;

/** Reports what changed since `prev`. Every `worldEveryNDiscoveries` new discoveries, one background world event is added. */
export function advanceNews(feed: NewsFeed, prev: NewsSnapshot, unlocked: ReadonlySet<string>, deps: NewsDeps, worldEveryNDiscoveries = 8): { feed: NewsFeed; snapshot: NewsSnapshot } {
  const next = snapshotOf(deps.data, unlocked);
  const said = feed.events.map(e => e.headline);
  let events = diffNews(prev, next, contextOf(deps), deps.seed, feed.nextSeq, TEMPLATES, said);
  const before = Math.floor(prev.unlocked.size / worldEveryNDiscoveries);
  const after = Math.floor(next.unlocked.size / worldEveryNDiscoveries);
  if (after > before) {
    const w = worldEvent(deps.seed, feed.worldCount, validUnlocked(deps.data, unlocked), feed.nextSeq + events.length, TEMPLATES, deps.people?.at(unlocked).year, said);
    if (w) events = [...events, w];
  }
  if (deps.people) events = withPeople(events, feed.events, prev, unlocked, deps.people, id => deps.extra?.get(id)?.name ?? deps.nameOf(id), deps.seed, feed.nextSeq, toldIn(feed));
  return { feed: addEvents(feed, events), snapshot: next };
}
