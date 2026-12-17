import type { LensEntry, LensPlan, SemanticProfile } from './types';

/* Adaptive Lens Planner (spec 6.2-6.4). The lenses are an OPEN list: nothing here is a gate. The planner only decides how
   much effort each lens gets. It never declares a lens impossible, and never picks lenses from a category (spec 6.3). */

export const LENSES: ReadonlyArray<{ id: string; sweep: 'A' | 'B' | 'C'; label: string }> = [
  { id: 'physical_chemical', sweep: 'A', label: 'Physical / chemical interaction' },
  { id: 'transformation', sweep: 'A', label: 'Transformation / state change' },
  { id: 'composition', sweep: 'A', label: 'Composition / assembly' },
  { id: 'function_goal', sweep: 'A', label: 'Function / goal / task' },
  { id: 'tool_agent', sweep: 'A', label: 'Tool / agent / user relationship' },
  { id: 'causal', sweep: 'A', label: 'Causal / mechanistic' },
  { id: 'shared_context', sweep: 'A', label: 'Shared context / environment / system' },
  { id: 'scientific_formal', sweep: 'B', label: 'Scientific / mathematical / formal' },
  { id: 'structural_analogy', sweep: 'B', label: 'Structural / analogical mapping' },
  { id: 'symbolic', sweep: 'B', label: 'Symbolic / metaphorical / emotional' },
  { id: 'cultural_historical', sweep: 'B', label: 'Cultural / historical / mythological' },
  { id: 'artistic_named_work', sweep: 'B', label: 'Artistic / media / named work' },
  { id: 'linguistic', sweep: 'C', label: 'Linguistic / morphological / wordplay' },
  { id: 'fiction_fantasy', sweep: 'C', label: 'Fiction / fantasy / worldbuilding' },
  { id: 'speculative_future', sweep: 'C', label: 'Futuristic / speculative extrapolation' },
  { id: 'playful', sweep: 'C', label: 'Playful / silly / comedic' },
  { id: 'cross_lens', sweep: 'C', label: 'Cross-lens synthesis' },
];

/** Facet types that make a lens worth a deeper pass. A hint for effort only. */
const HINTS: Readonly<Record<string, readonly string[]>> = {
  physical_chemical: ['material', 'substance', 'property', 'properties'],
  transformation: ['material', 'substance', 'behavior', 'behaviors'],
  composition: ['form', 'structure', 'part'],
  function_goal: ['function', 'functions', 'affordance', 'affordances'],
  tool_agent: ['function', 'action', 'actions'],
  causal: ['causal', 'behavior', 'behaviors'],
  shared_context: ['environment', 'context', 'domain'],
  scientific_formal: ['scientific', 'formal', 'scale'],
  symbolic: ['symbolism', 'emotion'],
  cultural_historical: ['culture', 'history', 'time'],
  artistic_named_work: ['art', 'media'],
  linguistic: ['linguistic'],
  fiction_fantasy: ['fictional', 'fiction'],
  speculative_future: ['time'],
};

export interface PlanOptions {
  /** how many lenses may run in one pass (default: all, so nothing is skipped by default) */
  budget?: number;
  /** lenses already tried in an earlier pass: the expansion pass runs the others (spec 6.3 point 7) */
  alreadyTried?: readonly string[];
}

export function planLenses(a: SemanticProfile, b: SemanticProfile, opts: PlanOptions = {}): LensPlan {
  const tried = new Set(opts.alreadyTried ?? []);
  const types = new Set([...a.facets, ...b.facets].map(f => f.type.toLowerCase()));
  // Thin profiles widen the search instead of narrowing it (spec 6.3 point 5).
  const thin = a.status !== 'complete' || b.status !== 'complete';
  const entries: LensEntry[] = [];
  const skipped: LensPlan['skipped'] = [];
  const pool = LENSES.filter(l => !tried.has(l.id));
  for (const l of LENSES) if (tried.has(l.id)) skipped.push({ lens: l.id, reason: 'already_tried_in_earlier_pass' });
  const ranked = pool
    .map(l => ({ l, hinted: (HINTS[l.id] ?? []).some(h => types.has(h)) }))
    // cross-domain, symbolic and playful lenses are never ranked below the rest because of a category: only a stable order is used
    .sort((x, y) => Number(y.hinted) - Number(x.hinted) || LENSES.indexOf(x.l) - LENSES.indexOf(y.l));
  const budget = Math.max(3, Math.floor(opts.budget ?? LENSES.length));
  ranked.forEach(({ l, hinted }, i) => {
    if (i < budget) entries.push({ lens: l.id, sweep: l.sweep, depth: hinted || thin ? 'deep' : 'light' });
    else skipped.push({ lens: l.id, reason: 'budget' });
  });
  // coverage of all three sweeps is mandatory (spec 6.4): if the budget cut a sweep out, bring its first lens back
  for (const sw of ['A', 'B', 'C'] as const) {
    if (entries.some(e => e.sweep === sw) || !pool.some(l => l.sweep === sw)) continue;
    const back = pool.find(l => l.sweep === sw)!;
    const at = skipped.findIndex(s => s.lens === back.id);
    if (at >= 0) skipped.splice(at, 1);
    entries.push({ lens: back.id, sweep: sw, depth: thin || (HINTS[back.id] ?? []).some(h => types.has(h)) ? 'deep' : 'light' });
  }
  return { attempted: entries, skipped };
}
