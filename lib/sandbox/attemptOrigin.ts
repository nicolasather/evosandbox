/* ============================================================================
   WHO MADE THE MEETING — pure rules for the bench. Pieces on the bench touch for
   many reasons: the player carries one onto another, or they drift, get shoved
   apart, or travel on momentum after a throw. Only the first is an attempt the
   player made, and only that may count toward STUCK_AFTER.
   ========================================================================== */

/** A piece let go this recently, in place, still counts as the player's own drop. */
export const DROP_GRACE_MS = 1_500;
/** Let go faster than this (px/s) and it is a throw: what it hits afterwards is momentum, not an attempt. */
export const THROW_SPEED = 320;

/** At release: was the piece set down (true) or thrown (false)? `fresh` is false when the pointer had already stopped. */
export function isDrop(vx: number, vy: number, fresh: boolean): boolean {
  return !fresh || Math.hypot(vx, vy) < THROW_SPEED;
}

/** A meeting of `pieces` is a player attempt when the player holds one of them now, or set one down just now. */
export function isPlayerAttempt<B>(
  pieces: readonly B[], held: B | null | undefined, droppedAt: { get(b: B): number | undefined }, now: number,
): boolean {
  return pieces.some(b => b === held || now - (droppedAt.get(b) ?? -Infinity) < DROP_GRACE_MS);
}
