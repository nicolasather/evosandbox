import { Engine } from '@/lib/engine';
import type { Db } from '@/lib/types';

/* The race's own game: the real engine on the real catalogue, every age open, nothing given for free but what both players are handed,
   nothing written to the solo save. The merge bench runs on it exactly as it runs on the solo game. */
class RaceEngine extends Engine {
  override save() {}
  override load() { return false; }
  override reset() {}
  /** The shelf of the race says what is held: whatever is not on it goes, whatever is new on it comes. Returns what went. */
  hold(ids: readonly string[]): string[] {
    const now = new Set(ids), gone = this.order.filter(id => !now.has(id));
    if (gone.length) {
      this.found = new Set(ids.filter(id => this.found.has(id))); this.order = this.order.filter(id => now.has(id)); this.bag = this.bag.filter(id => now.has(id));
    }
    if (!this.devGrant(ids) && gone.length) this.refreshGates();
    return gone;
  }
}

/** `have`: everything on the shelf, the four pieces first. */
export function raceEngine(db: Db, have: readonly string[] = db.primitives): RaceEngine {
  const e = new RaceEngine({ ...db, states: [], proc: db.proc && { ...db.proc, unlocks: [] } }, { reactions: false, hands: false, dev: { enabled: () => true, chronology: () => true } });
  e.devGrant(have);
  e.resumed = true; // the bench may bring back what lay on it
  return e;
}
export type { RaceEngine };
