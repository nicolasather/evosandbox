import { applyNameFix, fixThing } from '..';
import type { Db, Discovery } from '../../types';

const item = (id: string, n: string, ds = 2000): Discovery => ({ id, n, ds, rec: [] } as unknown as Discovery);
const names = (nodes: Discovery[]) => applyNameFix({ nodes } as unknown as Db).nodes.map(n => n.n);

describe('cut-off names', () => {
  it('drops a stray last letter and writes cut words out', () => {
    expect(fixThing('lease k')).toBe('lease');
    expect(fixThing('anemom')).toBe('anemometer');
    expect(fixThing('cradle sc')).toBe('cradle scythe');
    expect(fixThing('check in')).toBe('check in');
  });

  it('changes list items only, and keeps their ids', () => {
    const out = applyNameFix({ nodes: [item('spree_a_lease_k', 'Diorite lease k'), item('hand_x', 'Plan b')] } as unknown as Db).nodes;
    expect(out.map(n => [n.id, n.n])).toEqual([['spree_a_lease_k', 'Diorite lease'], ['hand_x', 'Plan b']]);
  });

  it('numbers a repaired name that is already taken', () => {
    expect(names([item('spree_1', 'Ivory cadence m', 10), item('spree_2', 'Ivory cadence'), item('spree_3', 'Ivory cadence s', 20)]))
      .toEqual(['Ivory cadence II', 'Ivory cadence', 'Ivory cadence III']);
  });
});
