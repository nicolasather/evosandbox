import { Engine } from '@/lib/engine';
import { changed } from '@/lib/play/codec';
import { itemOf } from '@/lib/recipe-index';
import type { Db } from '@/lib/types';
import { ARENA_IDS, waysTo, type Move } from './arena';

/* The race's own game: the real engine on the arena's few items and recipes, every age open, nothing given for free,
   nothing written to the solo save. The merge bench runs on it exactly as it runs on the solo game. */
class RaceEngine extends Engine {
  override save() {}
  override load() { return false; }
  override reset() {}
}

export function raceEngine(db: Db, moves: readonly Move[] = []): Engine {
  const by = { get: (id: string) => { const n = itemOf(db, id); return n?.state ? undefined : n; } };
  const nodes = ARENA_IDS.flatMap(id => { const n = by.get(id); return n ? [changed(n, { rec: waysTo(id), via: undefined })] : []; });
  const e = new RaceEngine({ ...db, nodes, states: [], proc: db.proc && { ...db.proc, unlocks: [] } },
    { reactions: false, hands: false, dev: { enabled: () => true, chronology: () => true } });
  for (const [a, b] of moves) e.combineMany([a, b]);
  e.resumed = true; // the bench may bring back what lay on it
  return e;
}
