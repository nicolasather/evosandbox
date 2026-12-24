import type { NewsEvent, NewsKind } from './types';

/* The feed: an ordered, de-duplicated, capped list, plus a strict save/load. The saved copy lives under its own key, so a
   damaged or old value can never harm the game saves; it is simply dropped. */

export const NEWS_KEY = 'evo.news.v1';
export const NEWS_CAP = 200;

const KINDS: readonly NewsKind[] = ['era_open', 'era_complete', 'milestone', 'discovery', 'index_milestone', 'frontier_first', 'ai_item', 'world', 'humanity', 'canon'];
const CLASSES = ['real_world', 'future', 'speculative', 'non_civilization'];

export interface NewsFeed { events: NewsEvent[]; nextSeq: number; worldCount: number }
export const emptyFeed = (): NewsFeed => ({ events: [], nextSeq: 0, worldCount: 0 });

/** Adds events whose id is new; the oldest fall off past the cap. Returns a new feed (never mutates). */
export function addEvents(feed: NewsFeed, events: readonly NewsEvent[]): NewsFeed {
  const have = new Set(feed.events.map(e => e.id));
  const fresh = events.filter(e => { if (have.has(e.id)) return false; have.add(e.id); return true; });
  if (!fresh.length) return feed;
  const all = [...feed.events, ...fresh].slice(-NEWS_CAP);
  const worldCount = feed.worldCount + fresh.filter(e => e.kind === 'world').length;
  return { events: all, nextSeq: Math.max(feed.nextSeq, ...fresh.map(e => e.seq + 1)), worldCount };
}

function parseEvent(raw: unknown): NewsEvent | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== 'string' || o.id.length > 120 || typeof o.headline !== 'string' || o.headline.length > 300) return null;
  if (!KINDS.includes(o.kind as NewsKind) || !Number.isInteger(o.seq) || (o.seq as number) < 0) return null;
  if (o.source !== 'template' && o.source !== 'ai') return null;
  const e: NewsEvent = { id: o.id, kind: o.kind as NewsKind, seq: o.seq as number, headline: o.headline, source: o.source };
  if (typeof o.detail === 'string' && o.detail.length <= 400) e.detail = o.detail;
  if (typeof o.more === 'string' && o.more.length <= 400) e.more = o.more;
  if (typeof o.y === 'number' && Number.isFinite(o.y)) e.y = o.y;
  if (typeof o.k === 'number' && Number.isFinite(o.k)) e.k = o.k;
  if (o.can === true) e.can = true;
  if (typeof o.itemId === 'string') e.itemId = o.itemId;
  if (typeof o.eraId === 'string') e.eraId = o.eraId;
  if (typeof o.itemClass === 'string' && CLASSES.includes(o.itemClass)) e.itemClass = o.itemClass as NewsEvent['itemClass'];
  const g = o.geo as Record<string, unknown> | undefined;
  if (g && typeof g.lat === 'number' && typeof g.lon === 'number' && Math.abs(g.lat) <= 90 && Math.abs(g.lon) <= 180) {
    e.geo = { lat: g.lat, lon: g.lon, ...(typeof g.region === 'string' ? { region: g.region.slice(0, 120) } : {}) };
  }
  return e;
}

export function serializeFeed(feed: NewsFeed): string { return JSON.stringify({ v: 1, ...feed }); }

/** Garbage in, empty feed out. Bad entries are skipped, never repaired. */
export function parseFeed(text: string | null | undefined): NewsFeed {
  if (!text) return emptyFeed();
  try {
    const o = JSON.parse(text) as { v?: unknown; events?: unknown; worldCount?: unknown };
    if (o?.v !== 1 || !Array.isArray(o.events)) return emptyFeed();
    const events = addEvents(emptyFeed(), o.events.map(parseEvent).filter((e): e is NewsEvent => !!e)).events;
    return { events, nextSeq: events.reduce((m, e) => Math.max(m, e.seq + 1), 0), worldCount: Number.isInteger(o.worldCount) && (o.worldCount as number) >= 0 ? (o.worldCount as number) : 0 };
  } catch { return emptyFeed(); }
}
