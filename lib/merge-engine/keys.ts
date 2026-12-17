import { GLOBAL_SCOPE, type SemanticProfile } from './types';

/* Identity and pair keys (spec 4). Names are never keys: ids are, plus the semantic revision (a changed MEANING is a new input). */

export const inputKey = (p: Pick<SemanticProfile, 'itemId' | 'revision'>): string => `${p.itemId}@${p.revision}`;

/** `scope:min:max` for symmetric pairs (the default); `scope:A:B` when directional (spec 4.3, 4.4). */
export function buildPairKey(a: Pick<SemanticProfile, 'itemId' | 'revision'>, b: Pick<SemanticProfile, 'itemId' | 'revision'>, scopeId = GLOBAL_SCOPE, directional = false): string {
  const ka = inputKey(a), kb = inputKey(b);
  const [x, y] = directional || ka <= kb ? [ka, kb] : [kb, ka];
  return `${scopeId}:${x}:${y}`;
}

/** Comparable form of a name: case, accents, punctuation and spacing removed. Used for exact identity only, never for fuzzy matching. */
export function normalizeName(s: string): string {
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const STOP = new Set(['the', 'of', 'a', 'an', 'and', 'in', 'on', 'for', 'to']);
/** Word-order- and filler-insensitive key, so "Sonata of the Moonlight" and "Moonlight Sonata" meet in the same candidate group.
 *  Name-level only: it does NOT know that "Moonlit" means "Moonlight" (that needs a model; see README). */
export function conceptKey(name: string): string {
  return normalizeName(name).split(' ').filter(t => t && !STOP.has(t)).sort().join(' ');
}
