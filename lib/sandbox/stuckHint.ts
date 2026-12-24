/* ============================================================================
   WHEN IS A PLAYER STUCK? Pure rules, no timers, no React.

   Nobody has to ask for help: when nothing new has come for a while, or when
   several tries in a row came to nothing, the recipe that moves the story on
   (lib/sandbox/nextStep.ts) appears by itself.
   ========================================================================== */

/** Nothing new for this long counts as stuck. */
export const STUCK_HINT_MS = 22_000;
/** The very first finds: a newcomer who has not got going yet is helped sooner. */
export const STUCK_HINT_FIRST_MS = 12_000;
/** This many tries in a row that gave nothing also counts as stuck, */
export const STUCK_AFTER_MISSES = 3;
/** after a short breath, so the bench's own answer is read first. */
export const STUCK_MISS_MS = 2_600;
/** Sent away by the player: quiet for this long, then something else is offered. */
export const STUCK_AGAIN_MS = 50_000;

export interface Quiet {
  /** Discoveries made so far. */
  made: number;
  /** Tries that gave nothing since the last new thing. */
  misses: number;
  /** The player closed the last one. */
  dismissed: boolean;
}

/** How long to wait from now before the recipe appears. */
export function stuckDelay({ made, misses, dismissed }: Quiet): number {
  if (dismissed) return STUCK_AGAIN_MS;
  if (misses >= STUCK_AFTER_MISSES) return STUCK_MISS_MS;
  return made < 3 ? STUCK_HINT_FIRST_MS : STUCK_HINT_MS;
}
