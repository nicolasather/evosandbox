import { AGE_AT } from './barrow-items';

/* THE SCALE THAT GOES INWARD (John D. Barrow, 1998): not how much power a civilization has, but how small the things are that it can work on. Read off
   the things that are held, nothing else. Between the steps of the report (things, genes, elementary particles, space and time) stand Barrow's others. */
export interface Step { level: string; works: string; items: readonly string[] }
export const STEPS: readonly Step[] = AGE_AT;

/** `floor`: a game that begins in 2026 or later stands on what the world could do by then. */
export function barrowOf(found: { has(id: string): boolean }, floor = 0): Step {
  for (let i = STEPS.length - 1; i > floor; i--) if (STEPS[i].items.some(id => found.has(id))) return STEPS[i];
  return STEPS[floor];
}
