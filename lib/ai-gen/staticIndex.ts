import { canonicalPair, multisetKey } from './pair';

/* Index of the 2.998 static recipes, built once from the game's own data (data/db.json `nodes[].rec`).
   Read-only: the static data is never written by this system (decision D8). */

export interface StaticNode {
  id: string;
  n?: string;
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

/** Every static recipe of every size, as game multiset keys (D11). */
export function buildMultisetSet(nodes: readonly StaticNode[]): ReadonlySet<string> {
  const out = new Set<string>();
  for (const node of nodes) for (const r of node.rec ?? []) if (r.length >= 2 && r.length <= 5) out.add(multisetKey(r));
  return out;
}

/** Lower-cased names and ids of all static items: an AI item may not reuse either (result already exists). */
export function buildReservedNames(nodes: ReadonlyArray<{ id: string; n?: string }>): ReadonlySet<string> {
  const out = new Set<string>();
  for (const node of nodes) {
    out.add(node.id.toLowerCase());
    if (node.n) out.add(node.n.trim().toLowerCase());
  }
  return out;
}
