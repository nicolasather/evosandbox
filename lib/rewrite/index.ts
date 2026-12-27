/* Ways rewritten from closer pieces (anh Tuấn, 27/12/2026): an earlier thing of the same kind, the source of a name's
   first word, or a thing the description names. The list is data/rewrite/recipes.json (item id -> its full list of ways).
   lib/era-rule applies it after the source rule, before depth and uses are worked out; the list was made from that data,
   so with either rule switched off nothing is rewritten. The base game (data/db.json) is not on the list. */
import recipes from '@/data/rewrite/recipes.json';
import type { Discovery } from '../types';

const REWRITTEN = recipes as unknown as Record<string, string[][]>;

export function applyRewrite(nodes: Discovery[]): Discovery[] {
  // a way whose piece has since been taken out of the game is left out (data/expansion/absurd.json, waiting.json)
  const here = new Set(nodes.map(n => n.id));
  return nodes.map(n => {
    if (!Object.prototype.hasOwnProperty.call(REWRITTEN, n.id)) return n;
    const ways = REWRITTEN[n.id].filter(r => r.every(i => here.has(i) || i === 'water' || i.startsWith('rx_')));
    // too little left of the rewrite: the ways it had before are better than none
    return ways.length === REWRITTEN[n.id].length || ways.length > n.rec.length ? { ...n, rec: ways } : n;
  });
}
