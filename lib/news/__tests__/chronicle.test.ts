import { ofEntry, landAt } from '@/components/kardashev/visit';
import { isScene } from '@/components/kardashev/ground2d';
import craft from '@/data/expansion/merge/craft_nodes.json';
import layer from '@/data/expansion/merge/layer.json';
import { playDb } from '@/lib/processing';
import { CHRONICLE, closedAt, editionOf, archiveOf, nextEntries, relevant, STATES, statesAt, storiesOf, TODAY } from '../chronicle';
import { addEvents, emptyFeed, NEWS_CAP, parseFeed, serializeFeed, toldIn } from '../feed';
import type { NewsEvent } from '../types';

/* the tests run on the base game; the catalogue adds the rest of what the chronicle names */
const ids = new Set([...playDb.nodes, ...(layer as unknown as { nodes: { id: string }[] }).nodes, ...(craft as unknown as { nodes: { id: string }[] }).nodes].map(i => i.id)), all = new Set<string>(CHRONICLE.flatMap(e => [...(e.needs ?? []), ...(e.items ?? [])])), none = new Set<string>();

describe('the chronicle', () => {
  it('names only things that are in the game, places on the globe, and each story once', () => {
    expect([...all, ...STATES.flatMap(s => s.items)].filter(id => !ids.has(id))).toEqual([]);
    expect(new Set(CHRONICLE.map(e => e.id)).size).toBe(CHRONICLE.length); expect(new Set(CHRONICLE.map(e => `${e.y}${e.t}`)).size).toBe(CHRONICLE.length);
    for (const e of CHRONICLE) { expect(Math.abs(e.p[0])).toBeLessThanOrEqual(90); expect(Math.abs(e.p[1])).toBeLessThanOrEqual(180); }
  });
  it('never gives out the future as fact, and marks a guess in its own words', () => {
    for (const e of CHRONICLE) { if (e.y > TODAY + 1) expect({ e: e.id, s: e.s }).toEqual({ e: e.id, s: expect.stringMatching(/forecast|guess/) }); else expect({ e: e.id, s: e.s }).toEqual({ e: e.id, s: expect.stringMatching(/known|debated/) }); }
  });
  it('tells nothing before its time, nothing about things not held, and nothing twice', () => {
    for (const y of [-3e6, -40000, -2500, 1200, 1850, 2020, 2400]) {
      for (const e of [...editionOf(y, all), ...archiveOf(y, all, null)]) expect(e.y).toBeLessThanOrEqual(y);
      for (const e of archiveOf(y, none, null)) expect(e.needs ?? []).toEqual([]); expect(closedAt(y, all, null)).toBe(0);
      const told = new Set<string>(); for (let i = 0; i < 12; i++) for (const e of nextEntries(told, y, all, 1, [])) { expect(told.has(`c:${e.id}`)).toBe(false); if (i < 4) expect(relevant(e, y)).toBe(true); told.add(`c:${e.id}`); }
    }
  });
  it('has a mixed front page in every age', () => { for (const y of [-2.5e6, -300000, -9000, -2500, 100, 1300, 1700, 1900, 2000]) { const e = editionOf(y, all); expect(e.length).toBeGreaterThanOrEqual(4); expect(new Set(e.map(q => q.k)).size).toBeGreaterThanOrEqual(3); } });
  it('knows who ruled', () => {
    const at = (y: number) => statesAt(y).map(s => s.n).join(); expect(at(117)).toMatch(/Rom/); expect(at(117)).toMatch(/Han/); expect(at(-2500)).toMatch(/Egypt/); expect(at(1500)).toMatch(/Aztec/); expect(at(-50000)).toBe(''); expect(at(2400)).toBe('');
  });
  it('an item leads to its stories', () => { expect(storiesOf('nothing-like-this')).toEqual([]); const e = CHRONICLE.find(q => q.items?.length)!; expect(storiesOf(e.items![0])).toContain(e); });
  it('every story has a place one can go to, and no acacia grows in Manchester', () => {
    for (const e of CHRONICLE) expect({ e: e.id, ok: isScene(ofEntry(e).scene) }).toEqual({ e: e.id, ok: true });
    expect(ofEntry(CHRONICLE.find(e => e.at.startsWith('Manchester') && e.k === 'animal')!)).toMatchObject({ scene: 'forest', when: '1848' });
    expect([landAt([-2, 34], 1900), landAt([-3, -60], 1900), landAt([24, 45], 1900), landAt([52, 13], 1900), landAt([52, 13], -20000), landAt([72, -40], 1900)]).toEqual(['savanna', 'jungle', 'desert', 'forest', 'snow', 'ice']);
  });
});
it('a story that has fallen off the end of the feed is still known to have been told', () => {
  const ev = (i: number, kind: NewsEvent['kind']): NewsEvent => ({ id: `${kind[0]}:${i}`, kind, seq: i, headline: `H${i}`, source: 'template' });
  let f = addEvents(emptyFeed(), [ev(0, 'chronicle')]); for (let i = 1; i <= NEWS_CAP + 5; i++) f = addEvents(f, [ev(i, 'discovery')]);
  expect(f.events.length).toBe(NEWS_CAP); expect(f.events.some(e => e.id === 'c:0')).toBe(false); expect(toldIn(f).has('c:0')).toBe(true); expect(toldIn(parseFeed(serializeFeed(f))).has('c:0')).toBe(true);
});
