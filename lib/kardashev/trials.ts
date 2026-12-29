import file from '@/data/kardashev/trials.json';

/* THE TEENAGE YEARS (owner, 29/12/2026): four dangers that a civilization outgrows between today and Type I. The scale waits at each
   until enough of its safeguards are held. Nothing is lost, and what was found meanwhile counts as soon as the way is free. */
export interface Trial { id: string; /** where the scale waits */ k: number; name: string; line: string; /** how many of `items` it takes */ need: number; items: readonly string[] }
export const TRIALS: readonly Trial[] = file.trials;
export interface TrialState extends Trial { held: readonly string[]; done: boolean }

export const trialsOf = (found: { has(id: string): boolean }): TrialState[] => TRIALS.map(t => { const held = t.items.filter(i => found.has(i)); return { ...t, held, done: held.length >= t.need }; });
/** The first danger that is still open, for a game whose items are all there; null when the way is free. */
export const waitingAt = (found: { has(id: string): boolean }): Trial | null => TRIALS.find(t => { let n = 0; for (const i of t.items) if (found.has(i)) n++; return n < t.need; }) ?? null;
/** The scale as it may stand: it waits at the first open danger. A game that began beyond one has outgrown it. */
export function held(k: number, startK: number, found: { has(id: string): boolean }): number {
  if (k <= TRIALS[0].k || startK >= 1) return k;
  const t = waitingAt(found);
  return t && k > t.k ? Math.max(startK, t.k) : k;
}
