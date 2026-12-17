import { conceptKey, normalizeName } from './keys';
import type { BridgeGraph, Candidate, GateFailure, SemanticProfile, Verdict } from './types';

/* Hard gates (spec 9). Plain code, no model: a high score can never rescue a failed gate (spec 11.1).
   The cheap checks (schema-level, names, bridge shape) run BEFORE the verifier is called (spec 10.4). */

/** Same character set the item generator accepts for a name (lib/ai-gen/validate.ts). A concept that could not become an item is refused here. */
const NAME_RE = /^[\p{L}\p{N} '\-]+$/u;
export const MAX_HOPS = 2;

/** Number of concept-to-concept steps from `from` to `to` in the graph, counting intermediate concepts only (spec 7.3). -1 = no path. */
export function hopsBetween(g: BridgeGraph, from: string, to: string): number {
  const f = normalizeName(from), t = normalizeName(to);
  if (f === t) return 0;
  const adj = new Map<string, Set<string>>();
  for (const e of g.edges) {
    const x = normalizeName(e.from), y = normalizeName(e.to);
    if (x === y) continue;
    if (!adj.has(x)) adj.set(x, new Set());
    adj.get(x)!.add(y);
  }
  let frontier = [f];
  const seen = new Set([f]);
  for (let steps = 1; frontier.length && steps <= 16; steps++) {
    const next: string[] = [];
    for (const n of frontier) for (const m of adj.get(n) ?? []) {
      if (m === t) return steps - 1;   // steps counts edges; intermediate concepts = edges - 1
      if (!seen.has(m)) { seen.add(m); next.push(m); }
    }
    frontier = next;
  }
  return -1;
}

/** Names an input can be called by. A candidate that is only one of these is not a merge (spec 7.5, 18.7). */
const namesOf = (p: SemanticProfile) => [p.name, ...p.aliases].map(normalizeName);

export interface GateInput {
  a: SemanticProfile;
  b: SemanticProfile;
  candidate: Candidate;
}

/** Gates that need no verifier. Returns every failure, so the trace explains the whole rejection. */
export function deterministicGates({ a, b, candidate: c }: GateInput): { failures: GateFailure[]; hops: number } {
  const failures: GateFailure[] = [];
  const fail = (gate: GateFailure['gate'], reason: string) => failures.push({ gate, reason });
  const nameKey = normalizeName(c.canonicalName);

  // identity / unity: a name the item generator can use, that is not just an input
  if (!NAME_RE.test(c.canonicalName) || c.canonicalName.length > 80) fail('identity', 'name has characters or length the item system cannot store');
  const aNames = namesOf(a), bNames = namesOf(b);
  if (aNames.includes(nameKey) || bNames.includes(nameKey)) fail('bilateral', 'the result is only one of the inputs, so the other input adds nothing');
  if (c.definition.trim().length < 12) fail('unity', 'no real definition of the concept');
  if (/,| and | \+ | & /i.test(c.canonicalName)) fail('unity', 'the name is a list of things, not one concept');

  // Gate 1: both inputs must contribute something concrete
  if (c.contributions.A.strength < 2) fail('bilateral', 'input A contributes too little');
  if (c.contributions.B.strength < 2) fail('bilateral', 'input B contributes too little');
  if (normalizeName(c.contributions.A.contribution) === normalizeName(c.contributions.B.contribution)) fail('bilateral', 'both inputs are given the same contribution');

  // Gate 2: bridge integrity. Edges need a relation; both branches must reach the SAME candidate node.
  const g = c.bridge;
  const hopA = hopsBetween(g, a.name, c.canonicalName);
  const hopB = hopsBetween(g, b.name, c.canonicalName);
  if (g.edges.some(e => !e.relation.trim() || normalizeName(e.from) === normalizeName(e.to))) fail('bridge', 'an edge has no relation or points at itself');
  if (hopA < 0) fail('bridge', 'no path from input A to the concept');
  if (hopB < 0) fail('bridge', 'no path from input B to the concept');
  const hops = Math.max(hopA, hopB, 0);
  if (hops > MAX_HOPS) {
    // spec 7.3 exception: a known named reference may need a longer chain, but then every step must be explained
    const explained = c.known === 'known' && g.edges.every(e => (e.why ?? '').trim().length >= 8);
    if (!explained) fail('bridge', `more than ${MAX_HOPS} hops and the chain is not fully explained`);
  }

  // Gate 4 (part): a claim of "known" must not be on an invented concept
  if (c.mode === 'established' && c.known !== 'known') fail('authority', 'presented as an established concept but not marked as known');
  return { failures, hops: Math.max(hops, 0) };
}

/** A name made only of the inputs' own words is not automatically a concept (spec 6.6): it needs the verifier's strong approval. */
export function isPureJuxtaposition(a: SemanticProfile, b: SemanticProfile, c: Candidate): boolean {
  const words = new Set([...normalizeName(a.name).split(' '), ...normalizeName(b.name).split(' ')]);
  const own = normalizeName(c.canonicalName).split(' ');
  return own.length > 0 && own.every(w => words.has(w));
}

/** Gates that need the verifier's independent answer (spec 10). */
export function verifierGates({ a, b, candidate: c }: GateInput, v: Verdict): GateFailure[] {
  const failures: GateFailure[] = [];
  const fail = (gate: GateFailure['gate'], reason: string) => failures.push({ gate, reason });
  // blind reconstruction: the verifier must find a contribution and a path for BOTH inputs on its own
  if (v.contributions.A.strength < 2) fail('bilateral', 'the verifier found no real contribution from input A');
  if (v.contributions.B.strength < 2) fail('bilateral', 'the verifier found no real contribution from input B');
  if (hopsBetween(v.bridge, a.name, c.canonicalName) < 0) fail('bridge', 'the verifier could not rebuild a path from input A');
  if (hopsBetween(v.bridge, b.name, c.canonicalName) < 0) fail('bridge', 'the verifier could not rebuild a path from input B');
  if (v.ablation.withoutA === 'unchanged') fail('bilateral', 'removing input A leaves the concept unchanged');
  if (v.ablation.withoutB === 'unchanged') fail('bilateral', 'removing input B leaves the concept unchanged');
  if (v.inputSenseChanged) fail('definition', 'the concept uses another sense of an input than the one defined');
  if (v.fabricated) fail('authority', 'an edge or reference looks invented');
  if (v.scores.conceptUnity < 2) fail('unity', 'not one unified concept');
  if (v.scores.interpretationFit < 2) fail('interpretation', 'does not fit the kind of concept it claims to be');
  if (v.scores.identityClarity < 2) fail('identity', 'the concept is not clear enough to tell apart from others');
  if (isPureJuxtaposition(a, b, c) && v.scores.conceptUnity < 4) fail('unity', 'a name made only of the inputs\' words needs a clearly unified concept');
  return failures;
}

/** Spec 9.8: "established" needs a verified reference. Without one, the candidate is judged as what it really is (compositional). */
export function reclassify(c: Candidate, v: Verdict): Candidate {
  if (c.mode === 'established' && v.referenceVerified !== true) return { ...c, mode: 'compositional', known: 'unsure' };
  return c;
}

export { conceptKey };
