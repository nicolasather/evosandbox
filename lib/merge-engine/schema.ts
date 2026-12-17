import { z } from 'zod';
import { INTERPRETATION_MODES, type Candidate, type Verdict } from './types';

/* Provider output is untrusted text. These schemas are the only door into the engine (spec 20.3).
   A malformed answer is refused, never repaired by guessing missing fields. Unknown keys are ignored, not trusted. */

const text = (max: number) => z.string().trim().min(1).max(max);
const strength = z.number().min(0).max(5);

const contribution = z.object({ contribution: text(300), facetRefs: z.array(text(60)).max(8).default([]), strength });
const edge = z.object({ from: text(80), to: text(80), relation: text(60), why: text(200).optional() });
const bridge = z.object({ nodes: z.array(text(80)).min(2).max(12), edges: z.array(edge).min(1).max(16) });

const candidateSchema = z.object({
  id: text(40),
  canonicalName: text(120),
  definition: text(400),
  mode: z.enum(INTERPRETATION_MODES as unknown as [string, ...string[]]),
  kinds: z.array(text(40)).max(6).default([]),
  lenses: z.array(text(40)).min(1).max(6),
  sweep: z.enum(['A', 'B', 'C']),
  contributions: z.object({ A: contribution, B: contribution }),
  bridge,
  explanation: text(500),
  known: z.enum(['known', 'invented', 'unsure']),
  confidence: z.number().min(0).max(1),
});

const verdictSchema = z.object({
  candidateId: text(40),
  contributions: z.object({ A: contribution, B: contribution }),
  bridge,
  ablation: z.object({ withoutA: z.enum(['changes', 'unchanged']), withoutB: z.enum(['changes', 'unchanged']) }),
  referenceVerified: z.boolean().nullable(),
  inputSenseChanged: z.boolean(),
  fabricated: z.boolean(),
  scores: z.object({ bridgeIntegrity: strength, conceptUnity: strength, interpretationFit: strength, identityClarity: strength }),
  note: text(300),
});

/** Parses a provider's candidate list. Candidates that fail the schema are dropped and counted; they are never patched. */
export function parseCandidates(raw: unknown): { candidates: Candidate[]; rejected: number } {
  const list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' && Array.isArray((raw as { candidates?: unknown }).candidates) ? (raw as { candidates: unknown[] }).candidates : null);
  if (!list) return { candidates: [], rejected: -1 };
  const out: Candidate[] = [];
  let rejected = 0;
  const seen = new Set<string>();
  for (const item of list) {
    const p = candidateSchema.safeParse(item);
    if (!p.success || seen.has(p.data.id)) { rejected++; continue; }
    seen.add(p.data.id);
    out.push(p.data as Candidate);
  }
  return { candidates: out, rejected };
}

export function parseVerdicts(raw: unknown): Map<string, Verdict> {
  const list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' && Array.isArray((raw as { verdicts?: unknown }).verdicts) ? (raw as { verdicts: unknown[] }).verdicts : []);
  const out = new Map<string, Verdict>();
  for (const item of list) {
    const p = verdictSchema.safeParse(item);
    if (p.success && !out.has(p.data.candidateId)) out.set(p.data.candidateId, p.data as Verdict);
  }
  return out;
}
