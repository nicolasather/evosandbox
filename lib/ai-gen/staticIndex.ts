import { canonicalPair } from './pair';

/* Index of the 2.998 static recipes, built once from the game's own data (data/db.json `nodes[].rec`).
   Read-only: the static data is never written by this system (decision D8). */

export interface StaticNode {
  id: string;
  rec?: ReadonlyArray<readonly string[]>;
}

export type StaticIndex = ReadonlyMap<string, string>; // canonical pair key -> result item id

export function buildStaticIndex(nodes: readonly StaticNode[]): StaticIndex {
  const index = new Map<string, string>();
  for (const node of nodes) {
    for (const pair of node.rec ?? []) {
      if (pair.length !== 2) continue;
      let key: string;
      try {
        key = canonicalPair(pair[0], pair[1]).key;
      } catch {
        continue; // ignore malformed static rows rather than failing the whole game
      }
      if (!index.has(key)) index.set(key, node.id); // first recipe wins, as in the static data order
    }
  }
  return index;
}
