import catalogue from '@/data/expansion/items_3255.json';
import { diffNews, emptySnapshot, worldEvent, TEMPLATES, INDEX_STEP, MAX_DISCOVERIES_PER_DIFF } from '../engine';
import { addEvents, emptyFeed, parseFeed, serializeFeed, NEWS_CAP } from '../feed';
import type { EraInfo, ItemInfo, NewsContext, NewsEvent, NewsSnapshot } from '../types';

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
  it('a key technology is a milestone with its plain fact; an ordinary item is a discovery', () => {
    const c: NewsContext = { ...ctx, majorOf: id => (id === 'axe' ? { detail: 'A fact.' } : undefined) };
    const ev = diffNews(snap(), snap({ unlocked: ['axe', 'warp'] }), c, 's', 0);
    expect(ev.find(e => e.itemId === 'axe')).toMatchObject({ id: 'milestone:axe', kind: 'milestone', detail: 'A fact.' });
    expect(ev.find(e => e.itemId === 'warp')?.kind).not.toBe('milestone');
  });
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

describe('worldEvent (Model C: follows unlocked technologies, never the Index)', () => {
  const all = new Set(TEMPLATES.world.flatMap(w => w.requires));
  it('nothing fits when no required technology is unlocked', () => {
    for (let n = 0; n < 30; n++) expect(worldEvent('s', n, new Set(['stone', 'wood']), n)).toBeNull();
  });
  it('every event needs at least one technology and only unlocked ones are used', () => {
    for (const w of TEMPLATES.world) expect(w.requires.length).toBeGreaterThan(0);
    const have = new Set(['agriculture']);
    const texts = new Set(TEMPLATES.world.filter(w => w.requires.every(r => have.has(r))).map(w => w.text));
    expect(texts.size).toBeGreaterThan(0);
    for (let n = 0; n < 40; n++) expect(texts).toContain(worldEvent('s', n, have, n)!.headline);
  });
  it('an event with two requirements needs both', () => {
    const grid = TEMPLATES.world.find(w => w.id === 'grid_flicker')!;
    expect(grid.requires.length).toBe(2);
    for (let n = 0; n < 40; n++) expect(worldEvent('s', n, new Set([grid.requires[0]]), n)).toBeNull();
    const both = new Set(grid.requires);
    expect(worldEvent('s', 3, both, 9)!.headline).toBe(grid.text);
  });
  it('is deterministic, and the required ids exist in the game data', () => {
    expect(worldEvent('s', 3, all, 9)).toEqual(worldEvent('s', 3, all, 9));
    const data = staticNewsDeps('s').data;
    for (const id of all) expect(data.nodes.has(id)).toBe(true);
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
    expect(e).toBeUndefined(); // sharp_stone is a key technology: it is reported as a milestone
    const m = r1.feed.events.find(x => x.id === 'milestone:sharp_stone');
    expect(m).toMatchObject({ kind: 'milestone' });
    expect(m!.detail).toMatch(/3\.3 million/);
    expect(m!.geo?.region).toMatch(/Lomekwi/);
    expect(advanceNews(r1.feed, r1.snapshot, held2, deps).feed).toBe(r1.feed);
  });
  it('no world event while no required technology is unlocked', () => {
    const deps = staticNewsDeps('seed');
    const early = new Set(['stone', 'wood', 'bone', 'fiber', 'sharp_stone', 'stone_flake', 'handaxe', 'x1']);
    const r = advanceNews(emptyFeed(), baseline(deps.data, new Set()), early, deps, 8);
    expect(r.feed.events.some(e => e.kind === 'world')).toBe(false);
  });
});

import { prerequisiteChain } from '@/lib/civprog';
describe('world events on the real data follow unlocked technologies', () => {
  it('agriculture with its whole chain brings an agriculture-related event; the bare resources never do', () => {
    const deps = staticNewsDeps('seed');
    const chain = [...prerequisiteChain(deps.data, 'agriculture'), 'agriculture', 'stone', 'wood', 'bone', 'fiber'];
    expect(chain.length).toBeGreaterThanOrEqual(8);
    const r = advanceNews(emptyFeed(), baseline(deps.data, new Set()), new Set(chain), deps, 8);
    const w = r.feed.events.find(e => e.kind === 'world');
    expect(w).toBeDefined();
    expect(TEMPLATES.world.filter(x => x.requires.every(q => new Set(chain).has(q))).map(x => x.text)).toContain(w!.headline);
  });
  it('the same count of items WITHOUT the technology gives no event (quantity is not enough)', () => {
    const deps = staticNewsDeps('seed');
    const ord = [...deps.data.nodes.values()].filter(n => n.weight === 1 && n.era === 'origins' && n.recipes.length === 0).map(n => n.id);
    const many = new Set([...ord, 'stone', 'wood', 'bone', 'fiber']);
    const r = advanceNews(emptyFeed(), baseline(deps.data, new Set()), many, deps, 1);
    expect(r.feed.events.some(e => e.kind === 'world')).toBe(false);
  });
});

import { CAN, CANON, HUMANITY, SCALE, isHuman, nextStories } from '../people';
describe('news about people', () => {
  const deps = staticNewsDeps('evo-news');
  it('more than half of a long game is about people, not about things, and every story has its year and its place on the scale', () => {
    const order = [...deps.data.nodes.values()].filter(n => n.itemClass === 'real_world').map(n => n.id).slice(0, 1200); const held = new Set(['stone', 'wood', 'bone', 'fiber']); let snap = baseline(deps.data, held), feed = emptyFeed(); const all: NewsEvent[] = [];
    for (const id of order.filter((_, i) => i % 4 === 0)) { held.add(id); const r = advanceNews(feed, snap, held, deps), n = r.feed.events.filter(e => !feed.events.some(x => x.id === e.id)); all.push(...n); feed = r.feed; snap = r.snapshot; }
    for (const from of [0, 60, 200]) { const some = all.slice(from, from + 60), share = some.filter(isHuman).length / some.length; expect(share).toBeGreaterThanOrEqual(0.5); expect(share).toBeLessThanOrEqual(0.72); }
    for (const e of all.filter(x => x.kind === 'humanity')) { expect(typeof e.y).toBe('number'); expect(e.k).toBeGreaterThanOrEqual(0); }
    expect(new Set(all.slice(-200).map(e => e.id)).size).toBe(Math.min(200, all.length)); expect(all.every((e, i) => !i || e.seq > all[i - 1].seq)).toBe(true); expect(parseFeed(serializeFeed(feed)).events).toEqual(feed.events);
  });
  it('nothing is told before its time, and guesses only when the world is past today', () => {
    expect(nextStories(new Set(), -1e6, 5).every(s => s.y <= -1e6)).toBe(true); expect(nextStories(new Set(), 2025, 500).some(s => s.y > 2025)).toBe(false); expect(nextStories(new Set(), 800000, 500)).toHaveLength(HUMANITY.length);
    expect(HUMANITY.filter(s => s.y > 2100).every(s => s.guess || /study|certain|worked out/.test(s.d))).toBe(true);
  });
  it('the big ones come once, with the thing or with a line of the scale', () => {
    const held = new Set(['stone', 'wood', 'bone', 'fiber']), s0 = baseline(deps.data, held), r = advanceNews(emptyFeed(), s0, new Set([...held, 'controlled_fire']), deps);
    expect(r.feed.events.filter(e => e.kind === 'canon').map(e => e.id)).toEqual(['canon:controlled_fire']); expect(r.feed.events.some(e => e.id === 'milestone:controlled_fire')).toBe(false);
    const many = new Set([...held, ...[...deps.data.nodes.values()].filter(n => n.era === 'origins').map(n => n.id)]), big = advanceNews(emptyFeed(), s0, many, deps).feed.events.filter(e => e.id.startsWith('scale:')); expect(big).toHaveLength(1);
  });
  it('the files hold together', () => {
    const layer = new Set((JSON.stringify(catalogue).match(/"id":"[^"]+"/g) ?? []).map(x => x.slice(6, -1))); // the added catalogue is switched off under test
    for (const id of [...Object.keys(CAN), ...CANON.keys()]) expect({ id, there: deps.data.nodes.has(id) || layer.has(id) }).toEqual({ id, there: true });
    expect(HUMANITY.every((s, i) => !i || s.y > HUMANITY[i - 1].y)).toBe(true); expect(SCALE.every((s, i) => !i || s.k > SCALE[i - 1].k)).toBe(true); expect(HUMANITY.length).toBeGreaterThan(140);
    for (const [cat, l] of Object.entries(TEMPLATES.people)) for (const t of l) expect({ cat, t, ok: t.includes('{item}') || cat === '' }).toEqual({ cat, t, ok: true });
  });
});
