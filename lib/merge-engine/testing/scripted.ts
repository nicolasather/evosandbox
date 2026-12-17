import type { GenerateRequest, MergeReasoningProvider, VerifyRequest } from '../provider';
import type { Candidate, Verdict } from '../types';

/* A provider whose answers a test writes by hand. It tests the ENGINE (gates, score, selection, persistence), not model quality:
   no model was called anywhere in these tests. */

type Strength = number;
export const cand = (over: Partial<Candidate> & { name: string; a: string; b: string }): Candidate => ({
  id: over.id ?? over.name.toLowerCase().replace(/\W+/g, '-').slice(0, 30),
  canonicalName: over.name,
  definition: over.definition ?? `${over.name} is a specific concept that combines the two inputs.`,
  mode: over.mode ?? 'compositional', kinds: over.kinds ?? ['concept'], lenses: over.lenses ?? ['composition'], sweep: over.sweep ?? 'A',
  contributions: over.contributions ?? { A: { contribution: `${over.a} supplies one part of ${over.name}`, facetRefs: [], strength: 4 }, B: { contribution: `${over.b} supplies the other part of ${over.name}`, facetRefs: [], strength: 4 } },
  bridge: over.bridge ?? { nodes: [over.a, over.b, over.name], edges: [{ from: over.a, to: over.name, relation: 'component' }, { from: over.b, to: over.name, relation: 'component' }] },
  explanation: over.explanation ?? 'Both inputs are parts of it.', known: over.known ?? 'invented', confidence: over.confidence ?? 0.8,
});

export const verdict = (c: Candidate, a: string, b: string, over: Partial<Verdict> & { strengthA?: Strength; strengthB?: Strength; s?: number } = {}): Verdict => ({
  candidateId: c.id,
  contributions: over.contributions ?? { A: { contribution: `${a} part`, facetRefs: [], strength: over.strengthA ?? 4 }, B: { contribution: `${b} part`, facetRefs: [], strength: over.strengthB ?? 4 } },
  bridge: over.bridge ?? { nodes: [a, b, c.canonicalName], edges: [{ from: a, to: c.canonicalName, relation: 'component' }, { from: b, to: c.canonicalName, relation: 'component' }] },
  ablation: over.ablation ?? { withoutA: 'changes', withoutB: 'changes' },
  referenceVerified: over.referenceVerified ?? null, inputSenseChanged: over.inputSenseChanged ?? false, fabricated: over.fabricated ?? false,
  scores: over.scores ?? { bridgeIntegrity: over.s ?? 4, conceptUnity: over.s ?? 4, interpretationFit: over.s ?? 4, identityClarity: over.s ?? 4 },
  note: 'scripted',
});

export class ScriptedProvider implements MergeReasoningProvider {
  readonly name = 'scripted';
  generateCalls = 0;
  verifyCalls = 0;
  lastVerify: VerifyRequest | null = null;
  lastGenerate: GenerateRequest | null = null;
  constructor(
    private gen: (req: GenerateRequest) => unknown | Promise<unknown>,
    private ver: (req: VerifyRequest) => unknown | Promise<unknown> = req => req.candidates.map(c => ({ candidateId: c.id })),
  ) {}
  async generateCandidates(req: GenerateRequest) { this.generateCalls++; this.lastGenerate = req; return this.gen(req); }
  async verifyCandidates(req: VerifyRequest) { this.verifyCalls++; this.lastVerify = req; return this.ver(req); }
}
