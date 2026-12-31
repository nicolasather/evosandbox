import { Engine } from '@/lib/engine';
import type { Db } from '@/lib/types';

/* The race's own game: the real engine on the real catalogue, every age open, nothing given for free but what both players are handed,
   nothing written to the solo save. The merge bench runs on it exactly as it runs on the solo game. */
class RaceEngine extends Engine {
  override save() {}
  override load() { return false; }
  override reset() {}
}

/** `kit`: what lies ready besides the four pieces. `moves`: what was made before a reload, piece names first, then the thing. */
export function raceEngine(db: Db, kit: readonly string[] = [], moves: readonly (readonly string[])[] = []): Engine {
  const e = new RaceEngine({ ...db, states: [], proc: db.proc && { ...db.proc, unlocks: [] } }, { reactions: false, hands: false, dev: { enabled: () => true, chronology: () => true } });
  if (kit.length) e.devGrant(kit);
  for (const m of moves) e.combineMany(m.slice(0, -1));
  e.resumed = true; // the bench may bring back what lay on it
  return e;
}
