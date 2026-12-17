import { deterministicGates, isPureJuxtaposition, reclassify, verifierGates } from './gates';
import { buildPairKey, conceptKey } from './keys';
import { planLenses, LENSES } from './lens';
import { createCatalogIndex, type CatalogIndex } from './match';
import type { MergeReasoningProvider } from './provider';
import { parseCandidates, parseVerdicts } from './schema';
import { accepts, DEFAULT_THRESHOLDS, needsStrongVerification, scoreVerdict, type Thresholds } from './score';
import { dedupeCandidates, selectCanonical } from './select';
import {
  MERGE_ENGINE_VERSION, type Candidate, type ConceptHandoff, type EvaluatedCandidate, type MergeOutcome, type MergeTrace, type SemanticProfile,
} from './types';

/* The merge pipeline (spec 15). It returns a DECISION and never writes anywhere: persistence, locking and the
   canonical recipe belong to the resolver and the store (spec 20.4). Provider failures come back as `unavailable`, never as
   `no_valid_merge` (spec 17). */

export interface MergeDeps {
  provider: MergeReasoningProvider;
  catalog: CatalogIndex;
  thresholds?: Thresholds;
  /** lenses per first pass; the rest wait for the expansion pass (default 10) */
  firstPassBudget?: number;
  /** at most this many candidates go to the verifier per pass (default 4): cost control, highest generator confidence first */
  maxVerify?: number;
  timeoutMs?: number;
  directional?: boolean;
  now?: () => number;
}

class ProviderTimeout extends Error {}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([p, new Promise<never>((_, rej) => { t = setTimeout(() => rej(new ProviderTimeout()), ms); })]).finally(() => clearTimeout(t));
}

const labelOf = (c: Candidate) => c.canonicalName;

export async function runMerge(a: SemanticProfile, b: SemanticProfile, deps: MergeDeps): Promise<MergeOutcome> {
  const now = deps.now ?? Date.now;
  const started = now();
  const th = deps.thresholds ?? DEFAULT_THRESHOLDS;
  const maxVerify = deps.maxVerify ?? 4;
  const timeoutMs = deps.timeoutMs ?? 20_000;
  const trace: MergeTrace = {
    engineVersion: MERGE_ENGINE_VERSION,
    pairKey: buildPairKey(a, b, a.scopeId, deps.directional),
    inputs: { A: { id: a.itemId, revision: a.revision }, B: { id: b.itemId, revision: b.revision } },
    attemptedLenses: [], skippedLenses: [], passes: 0, candidates: [], chosen: null, chosenReason: null, provider: deps.provider.name, durationMs: 0,
  };
  const finish = <T extends MergeOutcome>(o: T): T => { trace.durationMs = now() - started; return o; };
  const unavailable = (reason: 'provider_error' | 'invalid_output' | 'timeout') => finish({ status: 'unavailable', reason, trace } as const);

  const evaluated: EvaluatedCandidate[] = [];
  const seen = new Set<string>();
  const tried: string[] = [];

  for (let pass = 1; pass <= 2; pass++) {
    const plan = planLenses(a, b, { budget: pass === 1 ? (deps.firstPassBudget ?? 10) : LENSES.length, alreadyTried: tried });
    if (!plan.attempted.length) break;
    trace.passes = pass;
    trace.attemptedLenses.push(...plan.attempted.map(e => e.lens));
    tried.push(...plan.attempted.map(e => e.lens));
    if (pass === 1) trace.skippedLenses = plan.skipped.filter(s => s.reason === 'budget');
    else trace.skippedLenses = [];

    const retrieved = deps.catalog.nearNames([a.name, b.name, ...a.related, ...b.related]);
    let raw: unknown;
    try {
      raw = await withTimeout(deps.provider.generateCandidates({ a, b, plan, retrieved, pass }), timeoutMs);
    } catch (err) {
      return unavailable(err instanceof ProviderTimeout ? 'timeout' : 'provider_error');
    }
    const parsed = parseCandidates(raw);
    if (parsed.rejected === -1) return unavailable('invalid_output');          // not even a list: a provider fault, not a "no merge"
    if (parsed.rejected > 0 && parsed.candidates.length === 0) return unavailable('invalid_output');

    // dedupe inside the pool, and against what earlier passes already judged
    const fresh = dedupeCandidates(parsed.candidates).filter(c => !seen.has(conceptKey(c.canonicalName)));
    fresh.forEach(c => seen.add(conceptKey(c.canonicalName)));

    // cheap deterministic gates first (spec 10.4)
    const survivors: Array<{ c: Candidate; hops: number }> = [];
    for (const c of fresh) {
      const g = deterministicGates({ a, b, candidate: c });
      if (g.failures.length) evaluated.push({ candidate: c, verdict: null, failures: g.failures, score: null, hops: g.hops });
      else survivors.push({ c, hops: g.hops });
    }
    survivors.sort((x, y) => y.c.confidence - x.c.confidence || (x.c.canonicalName < y.c.canonicalName ? -1 : 1));
    const toVerify = survivors.slice(0, maxVerify);
    for (const s of survivors.slice(maxVerify)) evaluated.push({ candidate: s.c, verdict: null, failures: [{ gate: 'verification', reason: 'not verified: over the per-pass verification budget' }], score: null, hops: s.hops });

    if (toVerify.length) {
      const strong = toVerify.some(s => needsStrongVerification(null, s.c.mode, s.hops, th) || isPureJuxtaposition(a, b, s.c));
      let verdicts;
      try {
        verdicts = parseVerdicts(await withTimeout(deps.provider.verifyCandidates({
          a, b, strong,
          candidates: toVerify.map(s => ({ id: s.c.id, canonicalName: s.c.canonicalName, definition: s.c.definition, mode: s.c.mode })),
        }), timeoutMs));
      } catch (err) {
        return unavailable(err instanceof ProviderTimeout ? 'timeout' : 'provider_error');
      }
      for (const { c, hops } of toVerify) {
        const v = verdicts.get(c.id);
        if (!v) { evaluated.push({ candidate: c, verdict: null, failures: [{ gate: 'verification', reason: 'the verifier gave no valid answer for this candidate' }], score: null, hops }); continue; }
        const cand = reclassify(c, v);
        const failures = verifierGates({ a, b, candidate: cand }, v);
        const score = scoreVerdict(v);
        if (!failures.length && !accepts(score.quality, th)) failures.push({ gate: 'verification', reason: `quality ${score.quality} is below ${th.acceptable}` });
        evaluated.push({ candidate: cand, verdict: v, failures, score, hops });
      }
    }

    const good = evaluated.filter(e => !e.failures.length);
    const best = Math.max(0, ...good.map(e => e.score!.quality));
    // expansion (spec 15.3): nothing accepted, or the best sits close to the line. Hard gates are never relaxed.
    const needMore = good.length === 0 || best < th.acceptable + 5;
    if (!needMore) break;
  }

  trace.candidates = evaluated.map(e => ({ name: labelOf(e.candidate), accepted: !e.failures.length, quality: e.score?.quality ?? null, failures: e.failures, hops: e.hops }));
  const accepted = evaluated.filter(e => !e.failures.length);
  const chosen = selectCanonical(accepted);
  if (!chosen) return finish({ status: 'no_valid_merge', trace });

  const c = chosen.candidate;
  trace.chosen = c.canonicalName;
  trace.chosenReason = `quality ${chosen.score!.quality}, ${chosen.hops} hop(s), lenses ${c.lenses.join('+')}`;
  const selected = { canonicalName: c.canonicalName, definition: c.definition, mode: c.mode, lenses: c.lenses, quality: chosen.score!.quality, independentVerification: 'passed' as const };

  const hit = deps.catalog.find(c.canonicalName);
  if (hit && hit.id !== a.itemId && hit.id !== b.itemId) {
    return finish({ status: 'existing_item', itemId: hit.id, matchedBy: hit.matchedBy, origin: hit.origin, selected, trace });
  }
  const handoff: ConceptHandoff = {
    conceptName: c.canonicalName,
    conceptIdentity: c.definition,
    conceptMode: c.mode,
    conceptKind: c.kinds,
    inputContributions: { A: c.contributions.A.contribution, B: c.contributions.B.contribution },
    bridgeSummary: c.explanation,
    reasoningPaths: c.lenses,
    mergeConfidence: Math.round(chosen.score!.quality) / 100,
  };
  return finish({ status: 'new_concept', handoff, selected, trace });
}

export { createCatalogIndex };
