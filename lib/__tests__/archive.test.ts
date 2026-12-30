import { archiveList, cardYear, eraTotals } from '@/lib/archive';
import { catalogueInOrder, compareChronological, sortDiscoveries } from '@/lib/chronology';
import type { Engine } from '@/lib/engine';
import type { Discovery } from '@/lib/types';

const entry = (id: string, ds: number, depth: number | null, no: number, more: Partial<Discovery> = {}) =>
  ({ id, ds, depth, no, n: id, era: ds < 0 ? 'origins' : 'industry', rar: 'common', src: [], ...more }) as unknown as Discovery;

/** A catalogue with everything the order has to settle: same year, same depth, a number used twice, deep time and the far future. */
const catalogue = () => {
  let seed = 7; const rnd = (n: number) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed % n; };
  const years = [-13_800_000_000, -3_300_000, -3_300_000, -12_000, -500, 1, 1957, 1957, 2371, 765_118];
  return Array.from({ length: 3000 }, (_, i) => entry(`e${(i * 7919) % 3000}`, years[rnd(years.length)], rnd(6), rnd(900)));
};
const engineOf = (nodes: Discovery[], found: string[], routes: Record<string, { found: number; total: number }> = {}) => {
  const have = new Set(found);
  return { db: { nodes }, has: (id: string) => have.has(id), routeCount: jest.fn((id: string) => routes[id] ?? { found: 1, total: 1 }) } as unknown as Engine;
};

describe('the order of the catalogue', () => {
  it('is the comparator’s order, entry for entry', () => {
    const nodes = catalogue();
    expect(catalogueInOrder(nodes).map(n => n.id)).toEqual(sortDiscoveries(nodes).map(n => n.id));
  });
  it('falls back to the comparator when an entry has no depth', () => {
    const nodes = [entry('c', 5, null, 1), entry('a', 5, 2, 9), entry('b', -5, 0, 3)];
    expect(catalogueInOrder(nodes).map(n => n.id)).toEqual(['b', 'a', 'c']);
  });
});

describe('what the Archive lists', () => {
  it('looks through the whole catalogue and never changes the order', () => {
    const nodes = catalogue(), found = nodes.filter((_, i) => i % 11 === 0).map(n => n.id), engine = engineOf(nodes, found);
    for (const filter of ['all', 'found', 'missing'] as const) for (const era of [null, 'origins']) {
      const list = archiveList(engine, filter, era, new Set());
      const want = nodes.filter(n => (!era || n.era === era) && (filter === 'all' || engine.has(n.id) === (filter === 'found')));
      expect(list).toHaveLength(want.length);
      for (let i = 1; i < list.length; i++) expect(compareChronological(list[i - 1], list[i])).toBeLessThan(0);
    }
  });
  it('asks about ways in only for what is found', () => {
    const nodes = catalogue(), [a, b] = nodes, engine = engineOf(nodes, [a.id, b.id], { [a.id]: { found: 1, total: 4 }, [b.id]: { found: 2, total: 2 } });
    expect(archiveList(engine, 'routes', null, new Set())).toEqual([a]);
    expect(engine.routeCount).toHaveBeenCalledTimes(2);
  });
  it('counts each era once, hidden finds left out', () => {
    const nodes = [entry('a', -5, 0, 1), entry('b', -4, 0, 2, { hidden: true }), entry('c', 1900, 0, 3)];
    expect([...eraTotals(nodes)]).toEqual([['origins', 1], ['industry', 1]]);
    expect(eraTotals(nodes)).toBe(eraTotals(nodes));
  });
  it('writes the year a card stands at', () => {
    expect([-3_300_000, -12_000, -500, 44, 1957, 765_118].map(cardYear)).toEqual(['≈ 3.3 million BCE', '≈ 12,000 BCE', '≈ 500 BCE', '≈ 44 CE', '1957', '765,118']);
  });
});
