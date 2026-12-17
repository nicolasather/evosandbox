import type { LensPlan, SemanticProfile } from './types';

/* The reasoning provider is an interface of its own (spec 20). It is NOT the item provider: it never names colours or families,
   and it may be a different model, budget and retry policy. Everything it returns is `unknown` until schema.ts has parsed it.
   The model proposes; the CODE decides gates, score, matching, pair key and persistence (spec 20.4). */

export interface GenerateRequest {
  a: SemanticProfile;
  b: SemanticProfile;
  plan: LensPlan;
  /** names of existing items that share words with the inputs: hints, never proof (spec 14.1) */
  retrieved: string[];
  /** 1 = first pass, 2 = expansion pass over lenses not yet tried */
  pass: number;
}

export interface VerifyRequest {
  a: SemanticProfile;
  b: SemanticProfile;
  /** Name, definition and mode only. The generator's bridge is deliberately NOT sent: the verifier rebuilds the paths itself (spec 10.2). */
  candidates: ReadonlyArray<{ id: string; canonicalName: string; definition: string; mode: string }>;
  /** true for hard cases (named references, speculative, 2 hops, near the line): use the stronger and costlier check (spec 10.4) */
  strong: boolean;
}

export interface MergeReasoningProvider {
  readonly name: string;
  generateCandidates(req: GenerateRequest): Promise<unknown>;
  verifyCandidates(req: VerifyRequest): Promise<unknown>;
}
