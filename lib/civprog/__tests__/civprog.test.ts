import { buildProgressionData, techView, researchable, prerequisiteChain, progressionState, civilizationIndex, OPEN_THRESHOLD } from '../index';
import { staticProgressionData } from '../static';
import type { ProgressionData, TechNode } from '../types';

const node = (id: string, era: string, recipes: string[][], extra: Partial<TechNode> = {}): TechNode =>
  ({ id, era, cat: 'technology', depth: 0, itemClass: 'real_world', recipes, ...extra });

function tiny(): ProgressionData {
  const list: TechNode[] = [
    node('stone', 'e0', []), node('wood', 'e0', []),
    node('axe', 'e0', [['stone', 'wood']], { depth: 1 }),
    node('hut', 'e0', [['wood', 'axe']], { depth: 2 }),
    node('wheel', 'e1', [['wood', 'axe'], ['hut', 'stone']], { depth: 3 }),
    node('cart', 'e1', [['wheel', 'wood']], { depth: 4 }),
    node('fusion', 'e2', [['cart', 'cart']], { itemClass: 'future', depth: 5 }),
    node('moa', 'e2', [], { itemClass: 'non_civilization', cat: 'biology' }),
  ];
  return {
    nodes: new Map(list.map(n => [n.id, n])),
    eras: [{ id: 'e0', index: 0, name: 'Zero' }, { id: 'e1', index: 1, name: 'One' }, { id: 'e2', index: 2, name: 'Two' }],
    anchors: new Map([['e0', ['axe', 'hut']], ['e1', ['wheel', 'cart']], ['e2', []]]),
  };
}

describe('prerequisites', () => {
  const d = tiny();
  it('reports status by what is missing from the cheapest recipe', () => {
    const none = new Set<string>();
    expect(techView(d, 'stone', none).status).toBe('researchable');
    expect(techView(d, 'axe', none)).toMatchObject({ status: 'locked', missing: ['stone', 'wood'] });
    expect(techView(d, 'axe', new Set(['stone']))).toMatchObject({ status: 'near', missing: ['wood'] });
    expect(techView(d, 'axe', new Set(['stone', 'wood'])).status).toBe('researchable');
    expect(techView(d, 'axe', new Set(['axe'])).status).toBe('unlocked');
  });
  it('any one alternative recipe is enough', () => {
    expect(techView(d, 'wheel', new Set(['hut', 'stone'])).status).toBe('researchable');
    expect(techView(d, 'wheel', new Set(['wood', 'axe'])).status).toBe('researchable');
  });
  it('unknown ids are locked with nothing to wait for, never a crash', () => {
    expect(techView(d, 'nope', new Set()).status).toBe('locked');
  });
  it('lists what can be made now, optionally filtered', () => {
    expect(researchable(d, new Set(['stone', 'wood'])).sort()).toEqual(['axe', 'moa']);
    expect(researchable(d, new Set(['stone', 'wood']), n => n.itemClass !== 'non_civilization')).toEqual(['axe']);
  });
  it('builds a prerequisite chain in dependency order, cycle-safe', () => {
    const chain = prerequisiteChain(d, 'cart');
    expect(chain.indexOf('axe')).toBeLessThan(chain.indexOf('wheel'));
    expect(chain).toContain('stone');
    const cyc: ProgressionData = { ...d, nodes: new Map([['a', node('a', 'e0', [['b', 'b']])], ['b', node('b', 'e0', [['a', 'a']])]]) };
    expect(prerequisiteChain(cyc, 'a').length).toBeLessThan(5);
  });
});

describe('model C era state', () => {
  const d = tiny();
  it('opens the next era when anchor coverage reaches the threshold, not only at 100%', () => {
    expect(OPEN_THRESHOLD).toBeLessThan(1);
    const s1 = progressionState(d, new Set(['stone', 'wood', 'axe'])); // 1 of 2 anchors = 0.5 < 0.6
    expect(s1.eras[1].open).toBe(false);
    const s2 = progressionState(d, new Set(['stone', 'wood', 'axe', 'hut']), 0.5);
    expect(s2.eras[1].open).toBe(true);
    expect(progressionState(d, new Set(['stone', 'wood', 'axe', 'hut'])).eras[0].complete).toBe(true);
  });
  it('an alternative path into an era opens it even when the earlier era is incomplete', () => {
    const s = progressionState(d, new Set(['stone', 'wood', 'wheel']));
    expect(s.eras[1].open).toBe(true);
    expect(s.currentEra.id).toBe('e1');
  });
  it('future items never move the current era', () => {
    const s = progressionState(d, new Set(['stone', 'wood', 'fusion']));
    expect(s.currentEra.id).toBe('e0');
  });
  it('focus era is the first open, unfinished one; researchable ignores raw nature and closed eras', () => {
    const s = progressionState(d, new Set(['stone', 'wood']));
    expect(s.focusEra?.id).toBe('e0');
    expect(s.researchableCount).toBe(1); // axe only
  });
});

describe('civilization index', () => {
  const d = tiny();
  it('is 0 with nothing and rises with progress, within 0..100', () => {
    const zero = civilizationIndex(d, new Set(), 0);
    expect(zero.score).toBe(0);
    const some = civilizationIndex(d, new Set(['stone', 'wood', 'axe', 'hut']), 0);
    const more = civilizationIndex(d, new Set(['stone', 'wood', 'axe', 'hut', 'wheel', 'cart']), 1);
    expect(some.score).toBeGreaterThan(0);
    expect(more.score).toBeGreaterThan(some.score);
    expect(more.score).toBeLessThanOrEqual(100);
  });
  it('future items show as frontier and never change the score', () => {
    const base = civilizationIndex(d, new Set(['stone', 'wood', 'axe']), 0);
    const withFuture = civilizationIndex(d, new Set(['stone', 'wood', 'axe', 'fusion']), 0);
    expect(withFuture.score).toBe(base.score);
    expect(withFuture.frontier).toBe(1);
    expect(withFuture.byClass.future).toEqual({ unlocked: 1, total: 1 });
  });
  it('runtime AI items show by class but never change the score', () => {
    const held = new Set(['stone', 'wood', 'axe', 'ai-aaa', 'ai-bbb']);
    const base = civilizationIndex(d, held, 0);
    const withAi = civilizationIndex(d, held, 0, [{ id: 'ai-aaa', itemClass: 'speculative' }, { id: 'ai-bbb', itemClass: 'real_world' }]);
    expect(withAi.score).toBe(base.score);
    expect(withAi.frontier).toBe(1);
    expect(withAi.byClass.real_world.unlocked).toBe(base.byClass.real_world.unlocked + 1);
  });
  it('raw nature does not count', () => {
    const a = civilizationIndex(d, new Set(['stone', 'wood']), 0);
    const b = civilizationIndex(d, new Set(['stone', 'wood', 'moa']), 0);
    expect(b.score).toBe(a.score);
  });
});

describe('static game data', () => {
  const data = staticProgressionData();
  it('covers every static item and every era has anchors', () => {
    expect(data.nodes.size).toBeGreaterThanOrEqual(2998);
    expect(data.eras.length).toBe(14);
    expect([...data.anchors.values()].reduce((n, a) => n + a.length, 0)).toBe(83);
    expect([...data.anchors.values()].every(a => a.length > 0)).toBe(true);
  });
  it('starts with only raw resources on offer and nothing researchable beyond them', () => {
    const start = new Set<string>(['stone', 'wood', 'bone', 'fibre', 'fiber']);
    const s = progressionState(data, start);
    expect(s.eras[0].open).toBe(true);
    expect(s.researchableCount).toBeGreaterThan(0);
    expect(s.currentEra.index).toBe(0);
  });
  it('unlocking everything gives a high index, no more than 100', () => {
    const all = new Set(data.nodes.keys());
    const idx = civilizationIndex(data, all, data.eras.length - 1);
    expect(idx.score).toBeGreaterThan(90);
    expect(idx.score).toBeLessThanOrEqual(100);
    expect(progressionState(data, all).eras.every(e => e.complete || e.anchorsTotal === 0)).toBe(true);
  });
  it('builds from a minimal db too', () => {
    const d = buildProgressionData({ nodes: [{ id: 'a', era: 'x', cat: 'material', rec: [] } as never], eras: [{ id: 'x', name: 'X', blurb: '' }] as never }, () => undefined, []);
    expect(d.nodes.get('a')?.itemClass).toBe('real_world');
  });
});
