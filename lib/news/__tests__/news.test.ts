import { diffNews, emptySnapshot, worldEvent, TEMPLATES, INDEX_STEP, MAX_DISCOVERIES_PER_DIFF } from '../engine';
import { addEvents, emptyFeed, parseFeed, serializeFeed, NEWS_CAP } from '../feed';
import type { EraInfo, ItemInfo, NewsContext, NewsSnapshot } from '../types';

const items = {
  axe: { id: 'axe', name: 'Axe', itemClass: 'real_world' as const, eraId: 'e0' },
  fusion: { id: 'fusion', name: 'Fusion Plant', itemClass: 'future' as const, eraId: 'e2' },
  warp: { id: 'warp', name: 'Warp Drive', itemClass: 'speculative' as const },
  'ai-1': { id: 'ai-1', name: 'Amber Cord', itemClass: 'real_world' as const, ai: true },
};
const ctx: NewsContext = {
  item: id => (items as Record<string, ItemInfo>)[id],
  era: id => ({ e0: { id: 'e0', name: 'Origins', index: 0 }, e1: { id: 'e1', name: 'Fire', index: 1 } } as Record<string, EraInfo>)[id],
  geoOf: id => (id === 'axe' ? { lat: 3.6, lon: 35.85, region: 'Lomekwi' } : undefined),
};
const snap = (p: Partial<{ unlocked: string[]; open: string[]; complete: string[]; score: number }> = {}): NewsSnapshot => ({
  unlocked: new Set(p.unlocked ?? []), openEras: new Set(p.open ?? []), completeEras: new Set(p.complete ?? []), indexScore: p.score ?? 0,
});

describe('diffNews', () => {
  it('reports a discovery once, with geo, and nothing when nothing changed', () => {
    const a = snap();
    const b = snap({ unlocked: ['axe'] });
    const ev = diffNews(a, b, ctx, 's', 0);
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ id: 'discovery:axe', kind: 'discovery', itemClass: 'real_world', geo: { lat: 3.6 }, source: 'template' });
    expect(ev[0].headline).toContain('Axe');
    expect(diffNews(b, b, ctx, 's', 1)).toEqual([]);
  });
  it('is deterministic: same inputs, same words', () => {
    const b = snap({ unlocked: ['axe'] });
    expect(diffNews(snap(), b, ctx, 'seed1', 0)).toEqual(diffNews(snap(), b, ctx, 'seed1', 0));
  });
  it('reports era opening (not the first era) and completion', () => {
    const ev = diffNews(snap({ open: ['e0'] }), snap({ open: ['e0', 'e1'], complete: ['e0'] }), ctx, 's', 0);
    expect(ev.map(e => e.id).sort()).toEqual(['era_complete:e0', 'era_open:e1']);
  });
  it('first frontier item gets its own headline, later ones are ordinary', () => {
    const first = diffNews(snap(), snap({ unlocked: ['fusion'] }), ctx, 's', 0);
    expect(first[0].kind).toBe('frontier_first');
    const later = diffNews(snap({ unlocked: ['fusion'] }), snap({ unlocked: ['fusion', 'warp'] }), ctx, 's', 1);
    expect(later[0]).toMatchObject({ kind: 'discovery', itemClass: 'speculative' });
  });
  it('AI items are marked as ai_item kind (source stays template)', () => {
    const ev = diffNews(snap(), snap({ unlocked: ['ai-1'] }), ctx, 's', 0);
    expect(ev[0]).toMatchObject({ kind: 'ai_item', source: 'template' });
  });
  it('index milestones fire on crossing a step, once', () => {
    expect(diffNews(snap({ score: 9.9 }), snap({ score: 10.1 }), ctx, 's', 0)[0].id).toBe(`index:${INDEX_STEP}`);
    expect(diffNews(snap({ score: 10.1 }), snap({ score: 19.9 }), ctx, 's', 0)).toEqual([]);
    expect(diffNews(snap({ score: 5 }), snap({ score: 31 }), ctx, 's', 0).filter(e => e.kind === 'index_milestone')).toHaveLength(1);
  });
  it('a burst of unlocks is capped and summarised', () => {
    const many: Record<string, unknown> = {};
    const ids: string[] = [];
    for (let i = 0; i < 20; i++) { ids.push(`x${i}`); many[`x${i}`] = { id: `x${i}`, name: `Thing ${i}`, itemClass: 'real_world' }; }
    const c: NewsContext = { ...ctx, item: id => many[id] as never };
    const ev = diffNews(snap(), snap({ unlocked: ids }), c, 's', 0);
    expect(ev.filter(e => e.id.startsWith('discovery:')).length).toBe(MAX_DISCOVERIES_PER_DIFF);
    expect(ev.some(e => e.id.startsWith('discovery_more'))).toBe(true);
  });
  it('every template placeholder is filled', () => {
    const ev = diffNews(snap(), snap({ unlocked: ['axe', 'fusion'], open: ['e1'], complete: ['e0'], score: 12 }), ctx, 's', 0);
    for (const e of ev) expect(e.headline).not.toMatch(/[{}]/);
    expect(emptySnapshot().indexScore).toBe(0);
  });
});

describe('worldEvent', () => {
  it('only uses events the era allows and is deterministic', () => {
    for (let n = 0; n < 30; n++) {
      const e = worldEvent('s', n, 0, n);
      expect(e).toBeNull(); // nothing in era 0
    }
    const e = worldEvent('s', 3, 11, 9)!;
    expect(e.kind).toBe('world');
    expect(worldEvent('s', 3, 11, 9)).toEqual(e);
    const allowed = TEMPLATES.world.filter(w => w.minEra <= 2).map(w => w.text);
    for (let n = 0; n < 40; n++) expect(allowed).toContain(worldEvent('s', n, 2, n)!.headline);
  });
});

describe('feed', () => {
  it('de-duplicates by id and caps the length', () => {
    let f = emptyFeed();
    const ev = (i: number) => ({ id: `e${i}`, kind: 'discovery' as const, seq: i, headline: `H${i}`, source: 'template' as const });
    f = addEvents(f, [ev(1), ev(1), ev(2)]);
    expect(f.events).toHaveLength(2);
    expect(addEvents(f, [ev(2)])).toBe(f);
    for (let i = 3; i < NEWS_CAP + 20; i++) f = addEvents(f, [ev(i)]);
    expect(f.events).toHaveLength(NEWS_CAP);
    expect(f.events[f.events.length - 1].id).toBe(`e${NEWS_CAP + 19}`);
  });
  it('round-trips through save/load and rejects garbage without throwing', () => {
    const f = addEvents(emptyFeed(), [{ id: 'a', kind: 'world', seq: 0, headline: 'x', source: 'template', geo: { lat: 1, lon: 2, region: 'R' } }]);
    expect(parseFeed(serializeFeed(f)).events).toEqual(f.events);
    for (const bad of [null, '', 'not json', '{"v":2}', '{"v":1,"events":"x"}', '[]']) expect(parseFeed(bad).events).toEqual([]);
    const mixed = JSON.stringify({ v: 1, events: [{ id: 'ok', kind: 'world', seq: 0, headline: 'y', source: 'template' }, { id: 'bad', kind: 'nope', seq: 0, headline: 'z', source: 'template' }, { id: 'geo', kind: 'world', seq: 1, headline: 'g', source: 'template', geo: { lat: 99, lon: 0 } }] });
    const p = parseFeed(mixed).events;
    expect(p.map(e => e.id)).toEqual(['ok', 'geo']);
    expect(p[1].geo).toBeUndefined();
  });
});

import { advanceNews, baseline } from '../tracker';
import { staticNewsDeps } from '../static';

describe('tracker on the real game data', () => {
  it('a loaded save is not news; new unlocks afterwards are, with a place for majors', () => {
    const deps = staticNewsDeps('seed');
    const held = new Set(['stone', 'wood']);
    const snap = baseline(deps.data, held);
    const r0 = advanceNews(emptyFeed(), snap, held, deps);
    expect(r0.feed.events).toEqual([]);
    const held2 = new Set([...held, 'sharp_stone']);
    const r1 = advanceNews(r0.feed, r0.snapshot, held2, deps);
    const e = r1.feed.events.find(x => x.id === 'discovery:sharp_stone');
    expect(e).toBeDefined();
    expect(e!.geo?.region).toMatch(/Lomekwi/);
    expect(advanceNews(r1.feed, r1.snapshot, held2, deps).feed).toBe(r1.feed);
  });
  it('no world event in the first era', () => {
    const deps = staticNewsDeps('seed');
    const early = new Set(['stone', 'wood', 'bone', 'fibre', 'sharp_stone', 'stone_flake', 'handaxe', 'x1']);
    const r = advanceNews(emptyFeed(), baseline(deps.data, new Set()), early, deps, 8);
    expect(r.feed.events.some(e => e.kind === 'world')).toBe(false);
  });
});
