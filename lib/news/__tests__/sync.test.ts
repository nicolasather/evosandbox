import { syncNews, NEWS_SEEN_KEY, type NewsStorage } from '../sync';
import { NEWS_KEY, parseFeed } from '../feed';
import { staticNewsDeps } from '../static';

const mem = (): NewsStorage & { m: Map<string, string> } => { const m = new Map<string, string>(); return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; };
const deps = staticNewsDeps('seed');
const RAW = ['stone', 'wood', 'bone', 'fiber'];

describe('syncNews: the one news engine', () => {
  it('first visit records nothing; the next unlock becomes news; repeating adds nothing', () => {
    const s = mem();
    expect(syncNews(new Set([...RAW, 'sharp_stone']), deps, s).events).toEqual([]);          // already held = not news
    const f = syncNews(new Set([...RAW, 'sharp_stone', 'stone_flake']), deps, s);
    expect(f.events.map(e => e.id)).toContain('milestone:stone_flake');
    expect(syncNews(new Set([...RAW, 'sharp_stone', 'stone_flake']), deps, s)).toEqual(f);
    expect(parseFeed(s.getItem(NEWS_KEY)).events).toEqual(f.events);
  });
  it('a player who starts over (holds fewer items) loses the old feed and gets a clean start', () => {
    const s = mem();
    syncNews(new Set([...RAW, 'sharp_stone']), deps, s);
    syncNews(new Set([...RAW, 'sharp_stone', 'stone_flake']), deps, s);
    const fresh = syncNews(new Set(RAW), deps, s);
    expect(fresh.events).toEqual([]);
    expect(syncNews(new Set([...RAW, 'sharp_stone']), deps, s).events.map(e => e.id)).toContain('milestone:sharp_stone');
  });
  it('works without storage (blocked or server) and survives garbage values', () => {
    expect(syncNews(new Set(RAW), deps, null).events).toEqual([]);
    const s = mem();
    s.setItem(NEWS_KEY, '{bad'); s.setItem(NEWS_SEEN_KEY, '[[');
    expect(() => syncNews(new Set(RAW), deps, s)).not.toThrow();
  });
  it('a failing storage never throws into the game', () => {
    const bad: NewsStorage = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
    expect(() => syncNews(new Set(RAW), deps, bad)).not.toThrow();
  });
  it('writes only its own two keys', () => {
    const s = mem();
    syncNews(new Set(RAW), deps, s);
    expect([...s.m.keys()].sort()).toEqual([NEWS_KEY, NEWS_SEEN_KEY].sort());
  });
});
