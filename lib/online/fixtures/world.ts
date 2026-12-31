/* A catalogue small enough to know by heart, for the tests of the race. Every item is named by a letter; the first four are the pieces everybody has. */
import { TextDecoder, TextEncoder } from 'node:util';
import type { Db } from '@/lib/types';
import { recipeIndex } from '@/lib/recipe-index';
import { guideOf, type Guide } from '../guide';
import { Book, packPaths, packReferee, type Paths } from '../table';

Object.assign(globalThis, { TextDecoder, TextEncoder }); // the page the tests pretend to be in has none

export const RECIPES: Record<string, string[]> = {
  stone: [], wood: [], bone: [], fiber: [],
  // a shared part (rope) counts once: raft = rope, plank, deck, raft
  rope: ['fiber fiber'], plank: ['wood stone'], deck: ['plank rope'], raft: ['deck rope', 'sail plank'], sail: ['rope cloth'], cloth: ['fiber rope'],
  knife: ['stone bone'], tent: ['cloth plank', 'knife bone wood'], boat: ['raft sail'],
  ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`junk${i}`, [i ? `junk${i - 1} bone` : 'bone bone']])),
  // a long way: far1 … far70, each from the one before
  ...Object.fromEntries(Array.from({ length: 70 }, (_, i) => [`far${i + 1}`, [i ? `far${i} wood` : 'wood wood']])),
};
export const ids = Object.keys(RECIPES);
export const db = { primitives: ['stone', 'wood', 'bone', 'fiber'], nodes: ids.map(id => ({ id, n: id, rec: RECIPES[id].map(r => r.split(' ')) })) } as unknown as Db;
export const at = (id: string) => ids.indexOf(id);
export const V = '0123456789ab';

/** Twenty things that lead nowhere: more than fits on a shelf. */
export const JUNK = Array.from({ length: 20 }, (_, i) => `junk${i}`);
/** The best way to each, by hand: which recipe, and how many crafts. */
const NUM: Record<string, number> = { rope: 1, plank: 1, knife: 1, deck: 3, cloth: 2, sail: 3, raft: 4, tent: 2, boat: 6 };
export const paths: Paths = {
  way: Uint8Array.from(ids, id => (RECIPES[id].length ? (id === 'tent' ? 1 : 0) : 255)),
  num: Uint16Array.from(ids, id => NUM[id] ?? (id.startsWith('far') ? Number(id.slice(3)) : id.startsWith('junk') ? Number(id.slice(4)) + 1 : 0)),
  plans: new Map([[at('boat'), ['rope', 'plank', 'cloth', 'sail', 'raft', 'boat'].map(at)]]),
  left: Uint8Array.from(ids, id => ((id.startsWith('far') && Number(id.slice(3)) >= 15) || (id.startsWith('junk') && Number(id.slice(4)) >= 14) ? 12 : 0)),
  strong: new Uint32Array(ids.length),
  gifts: new Map([[at('boat'), [{ item: at('rope'), saves: 1 }, { item: at('plank'), saves: 1 }, { item: at('cloth'), saves: 1 }, { item: at('sail'), saves: 2 }, { item: at('raft'), saves: 5 }]]]),
};
export const guide = (): Guide => guideOf(db, V, packPaths(paths));
export const book = (): Book => new Book(packReferee(recipeIndex(db), db.primitives, paths));
/** A whole way to an item from what one has, as moves. */
export function wayTo(g: Guide, target: number, kit: readonly number[] = []): number[][] {
  return g.plan(target, new Set([...g.start, ...kit]))!.map(s => [...g.pieces(s.row), s.item]);
}
