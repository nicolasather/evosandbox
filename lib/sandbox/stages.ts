/* ============================================================================
   BENCH STAGES — a new player starts with an empty screen: four materials, the
   ground, and one line of guidance. Everything else the workspace can show
   arrives one piece at a time, each after its own discovery, so there is never
   more than one new thing to look at.

   Pure data + two pure functions. Like the doors in lib/unlocks/registry.ts a
   stage is DERIVED from the discoveries made: nothing is stored, a loaded save
   shows exactly what it has earned, and "Start over" empties the screen again.
   The big doors (tabs, corner buttons) stay in lib/unlocks/registry.ts; no
   number here is the same as one there.
   ========================================================================== */

export type StageId =
  | 'scenery' | 'crew' | 'hands' | 'inspect' | 'topbar' | 'news' | 'emotes'
  | 'trail' | 'filters' | 'voice' | 'instant' | 'scenes' | 'reach';

/** Discoveries made before each part of the workspace appears. Listed in the order they arrive. */
export const STAGE_AT: Record<StageId, number> = {
  scenery: 1,   // the land draws itself in around the first find
  crew: 2,      // Kip walks on and introduces himself
  hands: 3,     // techniques: working one thing
  inspect: 4,   // the "i" on every item
  topbar: 5,    // arrives with the Earth tab
  news: 6,      // the world news line
  emotes: 7,    // expressions
  trail: 9,     // "Your path"
  filters: 11,  // search and eras in the inventory
  voice: 13,    // the narrator of the era speaks up
  instant: 16,  // skip the hands-on part
  scenes: 18,   // choose another landscape
  reach: 24,    // how many finds are one step away
};

export const STAGE_ORDER = Object.keys(STAGE_AT) as StageId[];

export type Stages = ReadonlySet<StageId>;

/** Everything on screen: used by tests, by the developer override and by any caller outside the stage system. */
export const ALL_STAGES: Stages = new Set(STAGE_ORDER);

/** The parts of the workspace a player with this many discoveries sees. */
export function stagesFor(made: number): Stages {
  return new Set(STAGE_ORDER.filter(id => made >= STAGE_AT[id]));
}
