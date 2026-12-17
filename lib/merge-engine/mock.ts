import { createHash } from 'node:crypto';
import type { GenerateRequest, MergeReasoningProvider, VerifyRequest } from './provider';
import type { Candidate, Verdict } from './types';

/* MockMergeProvider: deterministic, needs no key, makes no call. It is a STAND-IN so the pipeline can run end to end without Gemini.
   It does not reason about meaning: it names one made-up result per pair (same naming style as the old MockProvider) and its verifier
   agrees. Real reasoning needs a real provider (Gemini stays off). Do not read quality from what this produces. */

const ADJ = ['Ashen', 'Coarse', 'Dun', 'Pale', 'Red', 'Smooth', 'Hollow', 'Woven', 'Gritty', 'Bright', 'Dry', 'Wet'];
const NOUN = ['Flint', 'Cord', 'Clay', 'Shell', 'Resin', 'Hide', 'Ember', 'Bark', 'Pebble', 'Sinew', 'Reed', 'Kernel'];

export class MockMergeProvider implements MergeReasoningProvider {
  readonly name = 'mock';

  async generateCandidates(req: GenerateRequest): Promise<Candidate[]> {
    if (req.pass > 1) return [];
    const [x, y] = req.a.itemId <= req.b.itemId ? [req.a, req.b] : [req.b, req.a];   // A+B and B+A must give the same result (spec 4.3)
    const h = createHash('sha256').update(`${x.itemId}\u001f${y.itemId}`).digest();
    const name = `${ADJ[h[0] % ADJ.length]} ${NOUN[h[1] % NOUN.length]} ${h.subarray(2, 4).toString('hex')}`;
    return [{
      id: 'm1', canonicalName: name, definition: `A made-up test concept standing in for the merge of ${x.name} and ${y.name}.`,
      mode: 'compositional', kinds: ['test'], lenses: ['composition'], sweep: 'A',
      contributions: { A: { contribution: `${x.name} supplies the first part.`, facetRefs: ['identity'], strength: 4 }, B: { contribution: `${y.name} supplies the second part.`, facetRefs: ['identity'], strength: 4 } },
      bridge: { nodes: [x.name, y.name, name], edges: [{ from: x.name, to: name, relation: 'component' }, { from: y.name, to: name, relation: 'component' }] },
      explanation: 'Deterministic stand-in result.', known: 'invented', confidence: 0.8,
    }];
  }

  async verifyCandidates(req: VerifyRequest): Promise<Verdict[]> {
    return req.candidates.map(c => ({
      candidateId: c.id,
      contributions: { A: { contribution: `${req.a.name} part`, facetRefs: [], strength: 4 }, B: { contribution: `${req.b.name} part`, facetRefs: [], strength: 4 } },
      bridge: { nodes: [req.a.name, req.b.name, c.canonicalName], edges: [{ from: req.a.name, to: c.canonicalName, relation: 'component' }, { from: req.b.name, to: c.canonicalName, relation: 'component' }] },
      ablation: { withoutA: 'changes', withoutB: 'changes' },
      referenceVerified: null, inputSenseChanged: false, fabricated: false,
      scores: { bridgeIntegrity: 4, conceptUnity: 4, interpretationFit: 4, identityClarity: 4 },
      note: 'mock verifier: always agrees',
    }));
  }
}
