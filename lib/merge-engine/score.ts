import type { ScoreParts, Verdict } from './types';

/* Scoring (spec 11). Runs only after the hard gates. rA and rB come from the VERIFIER (not from the generator marking its own work),
   and the weaker input counts more than the average, so a strong input cannot hide a weak one. */

export interface Thresholds { strong: number; acceptable: number }
/** Starting values from the spec (80 / 70). Spec 11.4: calibrate with labelled tests, and never lower them just to merge more. */
export const DEFAULT_THRESHOLDS: Thresholds = { strong: 80, acceptable: 70 };

export function scoreVerdict(v: Verdict): ScoreParts {
  const rA = v.contributions.A.strength, rB = v.contributions.B.strength;
  const bilateral = 0.7 * Math.min(rA, rB) + 0.3 * ((rA + rB) / 2);
  const { bridgeIntegrity: bridge, conceptUnity: unity, interpretationFit: fit, identityClarity: identity } = v.scores;
  const q5 = 0.30 * bilateral + 0.25 * bridge + 0.20 * unity + 0.15 * fit + 0.10 * identity;
  return { bilateral, bridge, unity, fit, identity, quality: Math.round((q5 / 5) * 1000) / 10 };
}

/** Acceptable (70-79) needs the verifier's agreement, which is already required by the gates; below 70 is rejected. */
export function accepts(q: number, t: Thresholds = DEFAULT_THRESHOLDS): boolean {
  return q >= t.acceptable;
}

/** Near the line, or hard to judge: worth the costlier strong verification (spec 10.4). */
export function needsStrongVerification(q: number | null, mode: string, hops: number, t: Thresholds = DEFAULT_THRESHOLDS): boolean {
  if (mode === 'established' || hops >= 2) return true;
  return q !== null && Math.abs(q - t.acceptable) <= 5;
}
