import { conceptKey } from './keys';
import type { Candidate, EvaluatedCandidate } from './types';

/* Deduplication and the deterministic choice (spec 12, 16). Same inputs and same accepted list always give the same winner. */

/** Merges candidates with the same concept by name (word order and filler words ignored). Keeps the more confident one, remembers every lens used. */
export function dedupeCandidates(list: readonly Candidate[]): Candidate[] {
  const byKey = new Map<string, Candidate>();
  for (const c of list) {
    const k = conceptKey(c.canonicalName);
    const have = byKey.get(k);
    if (!have) { byKey.set(k, c); continue; }
    const keep = c.confidence > have.confidence ? c : have;
    byKey.set(k, { ...keep, lenses: [...new Set([...have.lenses, ...c.lenses])] });
  }
  return [...byKey.values()];
}

/** Order: quality, then bridge integrity, then fewer hops, then identity clarity, then (only when still tied) a lens the pool has used least,
 *  then the name in code-point order. Novelty/surprise is never a criterion (spec 11.3, 12.4). */
export function selectCanonical(accepted: readonly EvaluatedCandidate[]): EvaluatedCandidate | null {
  if (!accepted.length) return null;
  const lensUse = new Map<string, number>();
  for (const e of accepted) for (const l of e.candidate.lenses) lensUse.set(l, (lensUse.get(l) ?? 0) + 1);
  const rarity = (e: EvaluatedCandidate) => Math.min(...e.candidate.lenses.map(l => lensUse.get(l) ?? 0));
  const sorted = [...accepted].sort((x, y) => {
    const sx = x.score!, sy = y.score!;
    return sy.quality - sx.quality
      || sy.bridge - sx.bridge
      || x.hops - y.hops
      || sy.identity - sx.identity
      || rarity(x) - rarity(y)
      || (x.candidate.canonicalName < y.candidate.canonicalName ? -1 : x.candidate.canonicalName > y.candidate.canonicalName ? 1 : 0);
  });
  return sorted[0];
}
