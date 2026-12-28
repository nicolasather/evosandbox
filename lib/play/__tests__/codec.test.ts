/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-unused-vars -- the modules are loaded per setting, and some fields are taken out only to leave them out */
/**
 * @jest-environment node
 */
/* The browser plays the packed copy of the database (lib/play). It has to be the same database: every item, every way of making
   it, in the same order, with the same ids a save refers to. */
import { isDeepStrictEqual } from 'node:util';
import type { RecipeIndex } from '@/lib/recipe-index';
import type { Db } from '@/lib/types';

const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

describe.each([['the 2,998 base', 'off'], ['the game as shipped', 'on']])('packed database, %s', (_, expansion) => {
  let db: Db, back: Db, ids: ReadonlySet<string>, isExtra: (id: string) => boolean, index: RecipeIndex, plainIndex: RecipeIndex;
  beforeAll(() => {
    process.env.NEXT_PUBLIC_EXPANSION_3255 = expansion;
    jest.isolateModules(() => {
      db = require('@/lib/processing/assemble').playDb;
      ids = require('@/lib/expansion/assemble').EXPANSION_IDS;
      const { packDb, unpackDb } = require('@/lib/play/codec');
      const { recipeArrays, RecipeIndex } = require('@/lib/recipe-index');
      const { core, text } = packDb(db, ids), out = unpackDb(core, text);
      back = out.db; isExtra = out.isExtra; index = out.index; plainIndex = new RecipeIndex(recipeArrays(db)).link();
    });
  }, 600_000);
  afterAll(() => { delete process.env.NEXT_PUBLIC_EXPANSION_3255; });

  it('gives back every item unchanged, in order', () => {
    expect(back.nodes.length).toBe(db.nodes.length);
    // an opened item looks its fields up, so they are asked for one by one
    const keys = new Set<string>(db.nodes.flatMap((n, i) => (i % 500 ? [] : Object.keys(n)))); for (const n of db.nodes) for (const k in n) keys.add(k);
    const differ = db.nodes.filter((n, i) => [...keys].some(k => !isDeepStrictEqual((back.nodes[i] as unknown as Record<string, unknown>)[k], (n as unknown as Record<string, unknown>)[k]))).map(n => n.id);
    expect(differ.slice(0, 5)).toEqual([]);
    expect([...function* () { for (const k in back.nodes[0]) if (k !== 'k' && !keys.has(k)) yield k; }()]).toEqual([]);
  });

  it('gives back the states, the processing layer and everything else', () => {
    expect(plain(back.states)).toEqual(plain(db.states));
    const { nodes: a, states: b, proc: p, ...rest } = db;
    const { nodes: c, states: d, proc: q, ...restBack } = back;
    expect(plain(restBack)).toEqual(plain(rest));
    const lookups = (x: Db['proc']) => ({ from: [...x!.byFrom], out: [...x!.byOut], cap: Object.entries(x!.capSet).map(([k, v]) => [k, [...v]]), states: [...x!.stateIds] });
    expect(lookups(q)).toEqual(lookups(p));
    expect(plain({ ...q, recipes: null, byFrom: null, byOut: null, capSet: null, stateIds: null })).toEqual(plain({ ...p, recipes: null, byFrom: null, byOut: null, capSet: null, stateIds: null }));
  });

  it('knows which items the expansion added', () => {
    expect(db.nodes.filter(n => isExtra(n.id) !== ids.has(n.id)).length).toBe(0);
  });

  it('brings the same recipe index as the plain database gives', () => {
    for (const k of ['first', 'start', 'piece', 'makes', 'inAt', 'inRow'] as const) expect(Buffer.compare(Buffer.from(index[k].buffer), Buffer.from(plainIndex[k].buffer))).toBe(0);
    expect(index.ids).toEqual(plainIndex.ids);
  });

  it('makes a changed copy of an item without losing the rest', () => {
    const { changed } = require('@/lib/play/codec') as typeof import('../codec');
    const n = db.nodes[5], c = changed(n, { rec: [], via: undefined });
    expect([c.id, c.n, c.rec, c.l1]).toEqual([n.id, n.n, [], n.l1]); expect(n.rec).not.toBe(c.rec);
  });
});
