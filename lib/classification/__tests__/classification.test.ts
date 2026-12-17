import { classifyNode, tallyClasses, isItemClass, ITEM_CLASSES, REFERENCE_YEAR, DEFAULT_AI_ITEM_CLASS } from '../index';
import { staticClassTable, classOfStatic } from '../static';

describe('classifyNode', () => {
  it('real-world is the default', () => {
    expect(classifyNode({ id: 'sword', cat: 'technology', ds: -1200 })).toEqual({ itemClass: 'real_world', reason: 'default' });
  });
  it('primitives and biology are non-civilization', () => {
    expect(classifyNode({ id: 'stone', primitive: true }).itemClass).toBe('non_civilization');
    expect(classifyNode({ id: 'wolf_fur', cat: 'biology' }).itemClass).toBe('non_civilization');
  });
  it('dated after the reference year is future; the reference year itself is not', () => {
    expect(classifyNode({ id: 'x', ds: REFERENCE_YEAR + 1 }).itemClass).toBe('future');
    expect(classifyNode({ id: 'x', ds: REFERENCE_YEAR }).itemClass).toBe('real_world');
  });
  it('tags and artifact types mark speculative and future', () => {
    expect(classifyNode({ id: 'a', tags: ['speculative'] }).itemClass).toBe('speculative');
    expect(classifyNode({ id: 'b', artifactType: 'unbuilt computing design' }).itemClass).toBe('speculative');
    expect(classifyNode({ id: 'c', tags: ['future_technology'] }).itemClass).toBe('future');
  });
  it('owner overrides win over rules; invalid overrides are ignored', () => {
    expect(classifyNode({ id: 'stone', primitive: true }, { stone: 'real_world' })).toEqual({ itemClass: 'real_world', reason: 'override' });
    expect(classifyNode({ id: 'stone', primitive: true }, { stone: 'nonsense' as never }).itemClass).toBe('non_civilization');
  });
  it('validates class names', () => {
    expect(ITEM_CLASSES.every(isItemClass)).toBe(true);
    expect(isItemClass('magic')).toBe(false);
    expect(DEFAULT_AI_ITEM_CLASS).toBe('speculative');
  });
});

describe('static item classes (data/db.json as played)', () => {
  it('classifies every static item exactly once and totals match', () => {
    const t = staticClassTable();
    expect(t.size).toBeGreaterThanOrEqual(2998);
    const tally = tallyClasses(t.values());
    expect(tally.real_world + tally.future + tally.speculative + tally.non_civilization).toBe(t.size);
    expect(tally.non_civilization).toBeGreaterThan(50);
    expect(tally.real_world).toBeGreaterThan(2500);
  });
  it('known items land where expected', () => {
    expect(classOfStatic('stone')).toBe('non_civilization');
    expect(classOfStatic('does-not-exist')).toBeUndefined();
  });
});
