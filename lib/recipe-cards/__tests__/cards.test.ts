import '../../expansion/envOn';
import { applyRecipeCards, cardFits, CARDS, MADE, oldInModeration, wayFits } from '..';
import { CARDNEW_NODES } from '../../expansion/cardnew';
import table from './rule.table.json';
import { playDb } from '../../processing/assemble';

const all = new Map([...playDb.nodes, ...(playDb.states ?? [])].map(n => [n.id, n]));
const eras = new Map(playDb.eras.map((e, i) => [e.id as string, i]));
const key = (r: string[]) => [...r].sort().join(' ');

describe('recipe cards', () => {
  it('has four ways or more for every card, each with a reason and known pieces', () => {
    const bad = Object.entries(CARDS).filter(([id, ways]) => !all.has(id) || ways.length < 4 || ways.some(([ids, why]) => !why || ids.includes(id) || ids.some(i => !all.has(i))));
    expect(bad).toEqual([]);
  });
  it('uses old things in moderation on every card', () => {
    const at = (i: string) => [i, all.get(i)!.ds] as const;
    const bad = Object.entries(CARDS).flatMap(([id, ways]) => {
      const year = all.get(id)!.ds, pieces = ways.map(([ids]) => ids.map(at));
      return [...pieces.filter(w => !wayFits(id, year, w)).map(w => `${id} = ${w.map(p => p[0]).join(' + ')}`), ...(oldInModeration(id, year, pieces) ? [] : [`${id}: one old thing too often`])];
    });
    expect(bad).toEqual([]);
  });
  it('lets one old thing meet a modern one, and nothing more', () => {
    const fire = ['fire', all.get('fire')!.ds] as const, hammer = ['hammer', all.get('hammer')!.ds] as const, modern = ['x_modern', 1990] as const;
    expect(wayFits('r', 2000, [fire, modern])).toBe(true);
    expect(wayFits('r', 2000, [fire, hammer])).toBe(false);          // nothing of its own time
    const seed = ['x_seed', 1400] as const, old = [fire, hammer] as const;
    expect(wayFits('r', 1600, old)).toBe(true);                      // slow times: allowed, but only twice
    expect(oldInModeration('r', 1600, [old, [fire, seed], [hammer, seed]])).toBe(true);
    expect(oldInModeration('r', 1600, [old, old, old])).toBe(false);
    expect(wayFits('r', 2000, [['x_old', 1200], modern])).toBe(false); // old and not in use
    expect(cardFits('r', -35_000, 'x_resistor', 1900)).toBe(false);  // the stone age takes nothing from today
    expect(cardFits('r', 1800, 'spinning_wheel', 1000)).toBe(true);
    expect(cardFits('r', 2000, 'spinning_wheel', 1000)).toBe(false); // gone by then
    expect(oldInModeration('r', 2000, [[fire, modern], [fire, ['m2', 1990]]])).toBe(true);
    expect(oldInModeration('r', 2000, [[fire, modern], [fire, ['m2', 1990]], [fire, ['m3', 1990]]])).toBe(false);
  });
  it('answers exactly as the checking tool does (tools/recipe-cards/rule.py)', () => {
    const bad = (table as [number, string, number, string, number, number][]).filter(([y, a, ay, b, by, want]) => wayFits('r', y, [[a, ay], [b, by]]) !== !!want);
    expect(bad).toEqual([]);
  });
  it('can be made by at least two ways without a piece of a later stage', () => {
    const bad = Object.entries(CARDS).filter(([id, ways]) => ways.filter(([ids]) => ids.every(i => all.get(i)!.state || eras.get(all.get(i)!.era)! <= eras.get(all.get(id)!.era)!)).length < 2).map(([id]) => id);
    expect(bad).toEqual([]);
  });
  it('gives every pair one answer in the whole game', () => {
    const owner = new Map<string, string>(), twice: string[] = [];
    for (const n of playDb.nodes) for (const r of n.rec) { const k = key(r); if (owner.has(k) && owner.get(k) !== n.id) twice.push(k); owner.set(k, n.id); }
    expect(twice).toEqual([]);
  });
  it('leaves a thing without a card alone, except for pairs a card owns', () => {
    const [id, ways] = Object.entries(CARDS)[0];
    const base = { ...all.get(id)!, rec: [] }, other = { ...all.get(id)!, id: 'other', rec: [ways[0][0], ['a', 'b']] };
    expect(applyRecipeCards([base, other])[1].rec).toEqual([['a', 'b']]);
  });
});

describe('ways the formula made', () => {
  const at = (i: string) => [i, all.get(i)!.ds] as const;
  it('uses known pieces, and old things in moderation', () => {
    const bad = Object.entries(MADE).filter(([id]) => all.has(id)).flatMap(([id, ways]) => ways.filter(w => w.every(i => all.has(i))).filter(w => w.includes(id) || !wayFits(id, all.get(id)!.ds, w.map(at))).map(w => `${id} = ${w.join(' + ')}`));
    expect(bad).toEqual([]);
  });
  it('never makes a later thing of two starting pieces', () => {
    const start = new Set(playDb.primitives);
    const bad = Object.entries(MADE).filter(([id, ways]) => all.has(id) && all.get(id)!.ds > -10_000 && ways.some(w => w.every(i => start.has(i)))).map(([id]) => id);
    expect(bad).toEqual([]);
  });
  it('gives every new thing four ways', () => {
    expect(CARDNEW_NODES.filter(n => all.get(n.id)!.rec.length < 4).map(n => n.n)).toEqual([]);
  });
  it('leaves nothing in the game that cannot be made', () => {
    expect(playDb.nodes.filter(n => n.depth === null).map(n => n.id)).toEqual([]);
  });
});
