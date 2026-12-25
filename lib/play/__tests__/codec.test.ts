/* eslint-disable @typescript-eslint/no-require-imports, @typescript-eslint/no-unused-vars -- the modules are loaded per setting, and some fields are taken out only to leave them out */
/**
 * @jest-environment node
 */
/* The browser plays the packed copy of the database (lib/play). It has to be the same database: every item, every way of making
   it, in the same order, with the same ids a save refers to. */
import { isDeepStrictEqual } from 'node:util';
import type { Db } from '@/lib/types';

const plain = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

describe.each([['the 2,998 base', 'off'], ['the game as shipped', 'on']])('packed database, %s', (_, expansion) => {
  let db: Db, back: Db, ids: ReadonlySet<string>, backIds: string[];
  beforeAll(() => {
    process.env.NEXT_PUBLIC_EXPANSION_3255 = expansion;
    jest.isolateModules(() => {
      db = require('@/lib/processing/assemble').playDb;
      ids = require('@/lib/expansion/assemble').EXPANSION_IDS;
      const { packDb, unpackDb } = require('@/lib/play/codec');
      const out = unpackDb(JSON.parse(JSON.stringify(packDb(db, ids))));
      back = out.db; backIds = out.expansionIds;
    });
  }, 600_000);
  afterAll(() => { delete process.env.NEXT_PUBLIC_EXPANSION_3255; });

  it('gives back every item unchanged, in order', () => {
    expect(back.nodes.length).toBe(db.nodes.length);
    const differ = db.nodes.filter((n, i) => !isDeepStrictEqual(plain(back.nodes[i]), plain(n))).map(n => n.id);
    expect(differ.slice(0, 5)).toEqual([]);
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
    const have = new Set(db.nodes.map(n => n.id));
    expect(new Set(backIds)).toEqual(new Set([...ids].filter(i => have.has(i))));
  });
});

it('names every field the items have, so none is added the slow way', () => {
  const { readFileSync } = require('node:fs');
  const source: string = readFileSync('lib/play/codec.ts', 'utf8');
  process.env.NEXT_PUBLIC_EXPANSION_3255 = 'on';
  const keys = new Set<string>();
  jest.isolateModules(() => {
    for (const n of require('@/lib/processing/assemble').playDb.nodes) for (const k in n) if (n[k] !== undefined) keys.add(k);
  });
  delete process.env.NEXT_PUBLIC_EXPANSION_3255;
  expect([...keys].filter(k => !['id', 'rec', 'uses', 'via'].includes(k) && !source.includes(`case '${k}':`))).toEqual([]);
}, 600_000);
