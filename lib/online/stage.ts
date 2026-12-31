/* Is a race on, and on the screen? Then the rest of the game leaves it alone: no news band, none of the crew (Sandbox, Game). Only the Online tab says so
   (OnlineView), from "Get ready" until this player is done. Without ?online=1 it is never true. Kept tiny: the main page reads it on every visit. */
let on = false;
const ears = new Set<() => void>();
export const raceStage = {
  get: (): boolean => on,
  server: (): boolean => false,
  set(next: boolean): void { if (next === on) return; on = next; for (const f of ears) f(); },
  subscribe(f: () => void): () => void { ears.add(f); return () => { ears.delete(f); }; },
};
