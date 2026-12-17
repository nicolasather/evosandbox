import { normalizeName } from './keys';

/* Existing-concept matching (spec 13). Only layer 1 is automatic here: an exact normalised name or a CONFIRMED alias.
   Embedding similarity, parent/child and "related" never merge two concepts (spec 13.3, 14.1).
   Layers 2 and 3 (synonyms, definition equivalence) need a model or a curated synonym list and are not done: an ambiguous
   match is simply kept as a new concept. */

export interface CatalogEntry { id: string; name: string; aliases?: readonly string[]; origin: 'static' | 'ai' }
export interface CatalogMatch { id: string; matchedBy: 'name' | 'alias'; origin: 'static' | 'ai' }

/** Builds a name index over the items the player may use. Pass static entries first: on a tie the earlier entry wins (stable). */
export function createCatalogIndex(entries: Iterable<CatalogEntry>) {
  const byName = new Map<string, CatalogMatch>();
  const byAlias = new Map<string, CatalogMatch>();
  for (const e of entries) {
    const n = normalizeName(e.name);
    if (n && !byName.has(n)) byName.set(n, { id: e.id, matchedBy: 'name', origin: e.origin });
    for (const a of e.aliases ?? []) {
      const k = normalizeName(a);
      if (k && !byAlias.has(k)) byAlias.set(k, { id: e.id, matchedBy: 'alias', origin: e.origin });
    }
  }
  return {
    find(name: string): CatalogMatch | null {
      const k = normalizeName(name);
      return byName.get(k) ?? byAlias.get(k) ?? null;
    },
    /** Names that share a word with `words`: input for candidate retrieval (spec 14). Retrieval hints only, never proof. */
    nearNames(words: readonly string[], limit = 30): string[] {
      const wanted = new Set(words.flatMap(w => normalizeName(w).split(' ')).filter(w => w.length > 3));
      const out: string[] = [];
      for (const [n] of byName) {
        if (out.length >= limit) break;
        if (n.split(' ').some(w => wanted.has(w))) out.push(n);
      }
      return out.sort();
    },
  };
}

export type CatalogIndex = ReturnType<typeof createCatalogIndex>;
