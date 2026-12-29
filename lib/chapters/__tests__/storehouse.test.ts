import { recipeIndex } from '@/lib/recipe-index';
import type { Discovery } from '@/lib/types';
import { bring, ENOUGH, type Shelf } from '../storehouse';

/* old: a b c d (year 1). new: goal needs step + c, step needs a + b. */
const N = (id: string, ds: number, rec: string[][] = []) => ({ id, ds, rec, n: id, no: 1 }) as unknown as Discovery;
const nodes = [N('a', 1), N('b', 1), N('c', 1), N('d', 1), N('step', 200, [['a', 'b']]), N('goal', 210, [['step', 'c']]), N('other', 205, [['a', 'd']])];
const shelf = (held: string[], over: Partial<Shelf> = {}): Shelf => {
  const r = recipeIndex({ nodes }), has = new Set(held.map(h => r.at.get(h)!));
  const lack = Array.from({ length: r.count }, (_, row) => { const s = new Set<number>(); for (let p = r.start[row]; p < r.start[row + 1]; p++) if (!has.has(r.piece[p])) s.add(r.piece[p]); return s.size; });
  return { recipes: r, year: nodes.map(n => n.ds), start: 100, held: i => has.has(i), open: () => true, lack, goals: [r.at.get('goal')!], supply: ENOUGH, known: () => 1, ...over };
};
const names = (s: Shelf) => bring(s).bring.map(i => s.recipes.ids[i]).sort();

describe('the storehouse of a later chapter', () => {
  it('brings what the next step to a great find waits for, and nothing else while there is enough to try', () => { expect(names(shelf(['a']))).toEqual(['b']); expect(names(shelf([]))).toEqual(['a', 'b']); });
  it('brings nothing while a step is ready', () => { expect(names(shelf(['a', 'b']))).toEqual([]); });
  it('goes on to the next step once the first is made', () => { expect(names(shelf(['a', 'b', 'step']))).toEqual(['c']); });
  it('brings more when little is left to try', () => { expect(names(shelf(['a', 'b'], { supply: 1 }))).toContain('d'); });
  it('never brings something new', () => { for (const h of [[], ['a'], ['a', 'b', 'step']]) for (const n of names(shelf(h, { supply: 0 }))) expect(['a', 'b', 'c', 'd']).toContain(n); });
});
