import { applySourceRule, SOURCES } from '..';
import type { Discovery } from '../../types';

const node = (id: string, n: string, ds: number, rec: string[][] = []) => ({ id, n, ds, era: 'industry', rec }) as unknown as Discovery;

describe('source rule', () => {
  const list = (id: string, n: string, ds: number) => node(id, n, ds, [['spree_x_a', 'spree_x_b']]);
  const nodes = [
    node('ship', 'Clipper ship', 1845),
    node('roast', 'Roast', 1800),
    list('spree_loom_roast', 'Loom roast', 1846),
    list('spree_steam_roast', 'Steam roast', 1847),
    list('spree_dynamo_roast', 'Dynamo roast', 1848),
    list('spree_clipper_roast', 'Clipper roast', 1850),
    node('hand', 'Clipper toast', 1850, [['ship', 'stone']]),
  ];
  const out = new Map(applySourceRule(nodes, ['industry']).map(n => [n.id, n]));

  it('makes a list item from an earlier thing of the same kind and the real source of its word', () => {
    expect(SOURCES.Clipper).toContain('Clipper ship');
    const ways = out.get('spree_clipper_roast')!.rec;
    expect(ways).toHaveLength(4);
    for (const [from, source] of ways) {
      expect(source).toBe('ship');
      expect(['roast', 'spree_loom_roast', 'spree_steam_roast', 'spree_dynamo_roast']).toContain(from);
    }
  });

  it('leaves hand written items alone', () => {
    expect(out.get('hand')!.rec).toEqual([['ship', 'stone']]);
  });

  it('never uses a source that jumps across time', () => {
    const late = applySourceRule([node('ship', 'Clipper ship', 1845), node('roast', 'Roast', 2000), list('spree_clipper_roast', 'Clipper roast', 2020)], ['industry']);
    expect(late[2].rec).toEqual([['spree_x_a', 'spree_x_b']]);
  });
});
