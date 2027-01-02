/* WHAT A PLAYER'S BROWSER KNOWS ABOUT THE WAY — the game's own recipes (already there) and the table of paths (fetched when somebody first sits down
   to a race). It says what two pieces make, how many things are still to be made, and which one comes next. */
import { recipeIndex } from '../recipe-index';
import type { Db } from '../types';
import { PathFinder, type Step } from './path';
import { openPaths } from './table';

export interface Guide {
  /** which catalogue this is; the referee has to have the same */
  v: string;
  start: readonly number[];
  id: (i: number) => string;
  at: (id: string) => number;
  /** What these pieces make, or -1. */
  make: (pieces: readonly number[]) => number;
  pieces: (row: number) => number[];
  plan: (target: number, have: ReadonlySet<number>, from?: readonly Step[] | null, tries?: number) => Step[] | null;
  /** what of a full shelf is of least use; -1: nothing can go */
  spare: (target: number, shelf: readonly number[], plan: readonly Step[] | null, keep: ReadonlySet<number>) => number;
  /** crafts from the four pieces, as the table has it */
  num: (i: number) => number;
  /** the items of the days, in their order */
  daily: readonly number[];
}

export function guideOf(db: Db, v: string, paths: Uint8Array): Guide {
  const t = recipeIndex(db), { way, num, plans, daily } = openPaths(paths), finder = new PathFinder(t, way, num, plans);
  return {
    v, daily, start: db.primitives.map(id => t.at.get(id)!), id: i => t.ids[i], at: id => t.at.get(id) ?? -1, num: i => num[i],
    make: pieces => { const row = t.find(pieces.map(i => t.ids[i])); return row < 0 ? -1 : t.makes[row]; },
    pieces: row => Array.from(t.piece.subarray(t.start[row], t.start[row + 1])),
    plan: (target, have, from, tries) => finder.plan(target, have, from, tries),
    spare: (target, shelf, plan, keep) => finder.spare(target, shelf, plan, keep),
  };
}
