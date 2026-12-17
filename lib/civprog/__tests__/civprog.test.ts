import { buildProgressionData, techView, researchable, prerequisiteChain, progressionState, civilizationIndex, validUnlocked, OPEN_THRESHOLD, MAJOR_WEIGHT } from '../index';
import { staticProgressionData } from '../static';
import type { ProgressionData, TechNode } from '../types';

const node = (id: string, era: string, recipes: string[][], extra: Partial<TechNode> = {}): TechNode =>
  ({ id, era, cat: 'technology', depth: 0, itemClass: 'real_world', weight: 1, recipes, ...extra });

/** e0: stone, wood -> axe(key) -> hut(key); filler items f0..f9 made from stone+wood (ordinary).
 *  e1: wheel(key, from wood+axe or hut+stone) -> cart(key). e2: fusion(future), moa(nature). */
function tiny(): ProgressionData {
  const list: TechNode[] = [
    node('stone', 'e0', []), node('wood', 'e0', []),
    node('axe', 'e0', [['stone', 'wood']], { depth: 1, weight: 10 }),
    node('hut', 'e0', [['wood', 'axe']], { depth: 2, weight: 10 }),
    node('wheel', 'e1', [['wood', 'axe'], ['hut', 'stone']], { depth: 3, weight: 10 }),
    node('cart', 'e1', [['wheel', 'wood']], { depth: 4, weight: 10 }),
    node('fusion', 'e2', [['cart', 'cart']], { itemClass: 'future', depth: 5 }),
    node('moa', 'e2', [], { itemClass: 'non_civilization', cat: 'biology' }),
    ...Array.from({ length: 10 }, (_, i) => node(`f${i}`, 'e1', [['stone', 'wood']])),
  ];
  return {
    nodes: new Map(list.map(n => [n.id, n])),
    eras: [{ id: 'e0', index: 0, name: 'Zero' }, { id: 'e1', index: 1, name: 'One' }, { id: 'e2', index: 2, name: 'Two' }],
    anchors: new Map([['e0', ['axe', 'hut']], ['e1', ['wheel', 'cart']], ['e2', []]]),
    keyTechs: new Map([['e0', ['axe', 'hut']], ['e1', ['wheel', 'cart']], ['e2', []]]),
  };
}
const set = (...a: string[]) => new Set(a);

describe('prerequisites', () => {
  const d = tiny();
  it('reports status by what is missing from the cheapest recipe', () => {
    expect(techView(d, 'stone', set()).status).toBe('researchable');
    expect(techView(d, 'axe', set())).toMatchObject({ status: 'locked', missing: ['stone', 'wood'] });
    expect(techView(d, 'axe', set('stone'))).toMatchObject({ status: 'near', missing: ['wood'] });
    expect(techView(d, 'axe', set('stone', 'wood')).status).toBe('researchable');
    expect(techView(d, 'axe', set('axe')).status).toBe('unlocked');
  });
  it('any one alternative recipe is enough; unknown ids are locked, never a crash', () => {
    expect(techView(d, 'wheel', set('hut', 'stone')).status).toBe('researchable');
    expect(techView(d, 'wheel', set('wood', 'axe')).status).toBe('researchable');
    expect(techView(d, 'nope', set()).status).toBe('locked');
  });
  it('lists what can be made now, optionally filtered', () => {
    expect(researchable(d, set('stone', 'wood'), n => n.era === 'e0' || n.id === 'moa').sort()).toEqual(['axe', 'moa']);
  });
  it('builds a prerequisite chain in dependency order, cycle-safe', () => {
    const chain = prerequisiteChain(d, 'cart');
    expect(chain.indexOf('axe')).toBeLessThan(chain.indexOf('wheel'));
    const cyc: ProgressionData = { ...d, nodes: new Map([['a', node('a', 'e0', [['b', 'b']])], ['b', node('b', 'e0', [['a', 'a']])]]) };
    expect(prerequisiteChain(cyc, 'a').length).toBeLessThan(5);
  });
});

describe('Model C rule: only items with their whole chain count', () => {
  const d = tiny();
  it('an item held without its chain is not valid', () => {
    expect([...validUnlocked(d, set('stone', 'wood', 'axe'))].sort()).toEqual(['axe', 'stone', 'wood']);
    expect([...validUnlocked(d, set('cart'))]).toEqual([]);                          // no wheel, no wood
    expect([...validUnlocked(d, set('stone', 'wood', 'cart'))]).toEqual(['stone', 'wood']);
  });
  it('the index reports held-without-chain and gives it nothing', () => {
    const real = civilizationIndex(d, set('cart'));
    expect(real.score).toBe(0);
    expect(real.heldWithoutChain).toBe(1);
    expect(civilizationIndex(d, set('stone', 'wood', 'axe')).heldWithoutChain).toBe(0);
  });
});

describe('Model C rule: a major advance needs the chain, not a shortcut', () => {
  const d = tiny();
  it('the next era opens only when the previous era is open AND its key technologies reach the threshold', () => {
    expect(OPEN_THRESHOLD).toBeLessThan(1);
    expect(progressionState(d, set('stone', 'wood', 'axe')).eras[1].open).toBe(false);          // 10 of 20 = 0.5 < 0.6
    expect(progressionState(d, set('stone', 'wood', 'axe', 'hut')).eras[1].open).toBe(true);
    expect(progressionState(d, set('stone', 'wood', 'axe', 'hut')).eras[0].complete).toBe(true);
  });
  it('holding something of a later era does not open it (no shortcut)', () => {
    const s = progressionState(d, set('stone', 'wood', 'f0', 'f1', 'wheel'));
    expect(s.eras[1].open).toBe(false);
    expect(s.currentEra.id).toBe('e0');
  });
  it('a future era stays closed until the one before it has its key technologies', () => {
    const s = progressionState(d, set('stone', 'wood', 'axe', 'hut'));
    expect(s.eras[2].open).toBe(false);
    const s2 = progressionState(d, set('stone', 'wood', 'axe', 'hut', 'wheel', 'cart'));
    expect(s2.eras[2].open).toBe(true);
    expect(s2.currentEra.id).toBe('e2');
  });
  it('future items never move the era by themselves', () => {
    expect(progressionState(d, set('stone', 'wood', 'fusion')).currentEra.id).toBe('e0');
  });
  it('researchable ignores raw nature and closed eras', () => {
    const s = progressionState(d, set('stone', 'wood'));
    expect(s.focusEra?.id).toBe('e0');
    expect(s.researchableCount).toBe(1); // axe only; f0..f9 are in the closed era e1
  });
});

describe('Model C rule: quantity cannot replace key technologies; key technologies weigh more', () => {
  const d = tiny();
  it('every ordinary item of an era, with no key technology, adds nothing for that era', () => {
    const base = civilizationIndex(d, set('stone', 'wood'));
    const many = civilizationIndex(d, set('stone', 'wood', ...Array.from({ length: 10 }, (_, i) => `f${i}`)));
    expect(many.score).toBe(base.score);
    expect(many.parts.progress).toBe(base.parts.progress);
  });
  it('one key technology outweighs a large pile of ordinary items', () => {
    const pile = civilizationIndex(d, set('stone', 'wood', ...Array.from({ length: 10 }, (_, i) => `f${i}`)));
    const one = civilizationIndex(d, set('stone', 'wood', 'axe'));
    expect(one.score).toBeGreaterThan(pile.score);
  });
  it('ordinary items add at most the minor share on top of the key technologies', () => {
    const keysOnly = civilizationIndex(d, set('stone', 'wood', 'axe', 'hut', 'wheel', 'cart'));
    const plusAll = civilizationIndex(d, set('stone', 'wood', 'axe', 'hut', 'wheel', 'cart', ...Array.from({ length: 10 }, (_, i) => `f${i}`)));
    expect(plusAll.score).toBeGreaterThan(keysOnly.score);
    expect(plusAll.score - keysOnly.score).toBeLessThan(keysOnly.score * 0.45);
  });
  it('discovering items feeds the index: it rises step by step and stays within 0..100', () => {
    const steps = [set(), set('stone', 'wood'), set('stone', 'wood', 'axe'), set('stone', 'wood', 'axe', 'hut'), set('stone', 'wood', 'axe', 'hut', 'wheel', 'cart')].map(s => civilizationIndex(d, s).score);
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeGreaterThanOrEqual(steps[i - 1]);
    expect(steps[4]).toBeGreaterThan(steps[1]);
    expect(Math.max(...steps)).toBeLessThanOrEqual(100);
    expect(steps[0]).toBe(0);
  });
  it('weights: required key tech 10, optional 6, tier B 4, ordinary 1', () => {
    expect(MAJOR_WEIGHT).toEqual({ requiredA: 10, optionalA: 6, tierB: 4 });
  });
  it('future items show as frontier and never change the score; so do runtime AI items; raw nature does not count', () => {
    const base = civilizationIndex(d, set('stone', 'wood', 'axe'));
    expect(civilizationIndex(d, set('stone', 'wood', 'axe', 'fusion')).score).toBe(base.score);
    expect(civilizationIndex(d, set('stone', 'wood', 'axe', 'fusion')).frontier).toBe(1);
    expect(civilizationIndex(d, set('stone', 'wood', 'axe', 'moa')).score).toBe(base.score);
    const ai = civilizationIndex(d, set('stone', 'wood', 'axe', 'ai-aaa', 'ai-bbb'), [{ id: 'ai-aaa', itemClass: 'speculative' }, { id: 'ai-bbb', itemClass: 'real_world' }]);
    expect(ai.score).toBe(base.score);
    expect(ai.frontier).toBe(1);
  });
});

describe('static game data', () => {
  const data = staticProgressionData();
  it('covers every static item; every era has anchors and key technologies; majors carry weights', () => {
    expect(data.nodes.size).toBeGreaterThanOrEqual(2998);
    expect(data.eras.length).toBe(14);
    expect([...data.anchors.values()].reduce((n, a) => n + a.length, 0)).toBe(83);
    expect([...data.keyTechs.values()].every(a => a.length > 0)).toBe(true);
    expect([...data.keyTechs.values()].flat().length).toBe(111);
    expect(data.nodes.get('sharp_stone')!.weight).toBe(MAJOR_WEIGHT.requiredA);
    expect(data.nodes.get('stone')!.weight).toBe(1);
  });
  it('starts with the first era only and things on offer', () => {
    const s = progressionState(data, set('stone', 'wood', 'bone', 'fiber'));
    expect(s.eras.filter(e => e.open).map(e => e.id)).toEqual(['origins']);
    expect(s.researchableCount).toBeGreaterThan(0);
    expect(civilizationIndex(data, set('stone', 'wood', 'bone', 'fiber')).score).toBe(0);
  });
  it('holding hundreds of ordinary items without key technologies cannot open a new era', () => {
    const ordinary = [...data.nodes.values()].filter(n => n.weight === 1 && n.era === 'origins' && n.itemClass === 'real_world').map(n => n.id);
    expect(ordinary.length).toBeGreaterThan(300);
    const s = progressionState(data, new Set([...ordinary, 'stone', 'wood', 'bone', 'fiber']));
    const keys = (data.keyTechs.get('origins') ?? []).filter(k => new Set(ordinary).has(k));
    expect(keys).toEqual([]);                      // the key technologies are not in that pile
    expect(s.eras[1].open).toBe(false);
  });
  it('unlocking everything gives a high index, no more than 100, and every era complete', () => {
    const all = new Set(data.nodes.keys());
    const idx = civilizationIndex(data, all);
    expect(idx.score).toBeGreaterThan(85);
    expect(idx.score).toBeLessThanOrEqual(100);
    expect(progressionState(data, all).eras.every(e => e.complete)).toBe(true);
  });
  it('builds from a minimal db too', () => {
    const d = buildProgressionData({ nodes: [{ id: 'a', era: 'x', cat: 'material', rec: [] } as never], eras: [{ id: 'x', name: 'X', blurb: '' }] as never }, () => undefined, []);
    expect(d.nodes.get('a')?.itemClass).toBe('real_world');
    expect(d.nodes.get('a')?.weight).toBe(1);
  });
});
