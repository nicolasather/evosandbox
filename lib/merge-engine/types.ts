/* Universal Merge Engine: shared types (spec V2, sections 3, 8, 17).
   The engine decides WHICH CONCEPT A + B make. It never decides pictures, colours or models: that is Item Generation (spec 2.2). */

export const MERGE_ENGINE_VERSION = 'merge-1';
/** Every item today is global (no owner column exists yet). The scope id is still part of every key so private scopes can be added later. */
export const GLOBAL_SCOPE = 'global';

export type SourceType = 'static' | 'ai_generated' | 'user_created' | 'imported';

/** One way of looking at an item (spec 3.3). `type` is a free string: unknown facet types are allowed (the "Other" rule). */
export interface Facet { type: string; value: string; confidence: number; provenance: string }

/** Semantic Item Profile: the one input contract for static, AI-made, user-made and imported items (spec 3.2). */
export interface SemanticProfile {
  itemId: string;
  scopeId: string;
  sourceType: SourceType;
  name: string;
  aliases: string[];
  /** The player's own definition. When present it wins over every other sense of the name (spec 3.4, gate 5). */
  userDefinition?: string;
  shortIdentity: string;
  facets: Facet[];
  related: string[];
  /** Raised when the MEANING changes. Cosmetic changes (name shown, colour, art) never raise it (spec 4.5). */
  revision: number;
  status: 'complete' | 'partial' | 'provisional';
}

export type InterpretationMode = 'established' | 'compositional' | 'speculative' | 'fiction' | 'playful';
export const INTERPRETATION_MODES: readonly InterpretationMode[] = ['established', 'compositional', 'speculative', 'fiction', 'playful'];

export interface BridgeEdge { from: string; to: string; relation: string; why?: string }
export interface BridgeGraph { nodes: string[]; edges: BridgeEdge[] }

export interface Contribution { contribution: string; facetRefs: string[]; /** 0..5 */ strength: number }

/** A proposed result, before validation. Everything a provider returns is untrusted until parsed (schema.ts). */
export interface Candidate {
  id: string;
  canonicalName: string;
  definition: string;
  mode: InterpretationMode;
  kinds: string[];
  lenses: string[];
  sweep: 'A' | 'B' | 'C';
  contributions: { A: Contribution; B: Contribution };
  bridge: BridgeGraph;
  explanation: string;
  known: 'known' | 'invented' | 'unsure';
  /** 0..1 */
  confidence: number;
}

/** The verifier's independent answer for one candidate (spec 10). It rebuilds the paths WITHOUT seeing the generator's bridge. */
export interface Verdict {
  candidateId: string;
  contributions: { A: Contribution; B: Contribution };
  bridge: BridgeGraph;
  ablation: { withoutA: 'changes' | 'unchanged'; withoutB: 'changes' | 'unchanged' };
  /** true: the verifier confirms the named reference exists. false: it could not. null: not a reference claim. */
  referenceVerified: boolean | null;
  /** true when the candidate silently uses another sense of an input than the one defined (gate 5) */
  inputSenseChanged: boolean;
  /** true when an edge or a reference looks invented */
  fabricated: boolean;
  /** scores 0..5 (spec 11.2) */
  scores: { bridgeIntegrity: number; conceptUnity: number; interpretationFit: number; identityClarity: number };
  /** the verifier's one-line reason, kept for the trace */
  note: string;
}

export interface LensEntry { lens: string; sweep: 'A' | 'B' | 'C'; depth: 'deep' | 'light' }
export interface LensPlan { attempted: LensEntry[]; skipped: { lens: string; reason: string }[] }

export interface ScoreParts { bilateral: number; bridge: number; unity: number; fit: number; identity: number; quality: number /* 0..100 */ }

export type GateName = 'schema' | 'bilateral' | 'bridge' | 'unity' | 'interpretation' | 'definition' | 'identity' | 'authority' | 'verification';
export interface GateFailure { gate: GateName; reason: string }

export interface EvaluatedCandidate {
  candidate: Candidate;
  verdict: Verdict | null;
  failures: GateFailure[];
  score: ScoreParts | null;
  hops: number;
}

/** What the merge decided. `existing_item` means the concept is already an item the player may use. */
export type MergeOutcome =
  | { status: 'existing_item'; itemId: string; matchedBy: 'name' | 'alias'; origin: 'static' | 'ai'; selected: SelectedConcept; trace: MergeTrace }
  | { status: 'new_concept'; handoff: ConceptHandoff; selected: SelectedConcept; trace: MergeTrace }
  | { status: 'no_valid_merge'; trace: MergeTrace }
  /** infrastructure or provider failure: NEVER reported as no_valid_merge (spec 17) */
  | { status: 'unavailable'; reason: 'provider_error' | 'invalid_output' | 'timeout'; trace: MergeTrace };

/** The only thing handed to Item Generation (spec 2.3, 17.1). No colours, no image prompts. */
export interface ConceptHandoff {
  conceptName: string;
  conceptIdentity: string;
  conceptMode: InterpretationMode;
  conceptKind: string[];
  inputContributions: { A: string; B: string };
  bridgeSummary: string;
  reasoningPaths: string[];
  mergeConfidence: number;
}

export interface SelectedConcept {
  canonicalName: string;
  definition: string;
  mode: InterpretationMode;
  lenses: string[];
  quality: number;
  independentVerification: 'passed';
}

/** Structured trace (spec 21): enough to audit a decision, no model chain-of-thought. */
export interface MergeTrace {
  engineVersion: string;
  pairKey: string;
  inputs: { A: { id: string; revision: number }; B: { id: string; revision: number } };
  attemptedLenses: string[];
  skippedLenses: { lens: string; reason: string }[];
  passes: number;
  candidates: { name: string; accepted: boolean; quality: number | null; failures: GateFailure[]; hops: number }[];
  chosen: string | null;
  chosenReason: string | null;
  provider: string;
  durationMs: number;
}
