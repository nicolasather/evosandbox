/* What is on the screen of the Online tab, for the rest of the game to leave alone. `onlineStage`: the tab is open, so none of the crew walks over its
   buttons (Game). `raceStage`: this player is racing, from "Get ready" until they are done, so there is no news band either (Sandbox). Only OnlineView
   says so; while the tab is still locked both stay false. Kept tiny: the main page reads it on every visit. */
function stage() {
  let on = false;
  const ears = new Set<() => void>();
  return {
    get: (): boolean => on,
    server: (): boolean => false,
    set(next: boolean): void { if (next === on) return; on = next; for (const f of ears) f(); },
    subscribe(f: () => void): () => void { ears.add(f); return () => { ears.delete(f); }; },
  };
}
export const onlineStage = stage(), raceStage = stage();
