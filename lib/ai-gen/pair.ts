/* Canonical key for a combination of two items (plus optional action).
   Sorting uses JavaScript string order (UTF-16 code units). For the ASCII ids used here this is the same
   as the "C" collation that the SQL CHECK constraints use, so TS and Postgres agree on the order. */

export const ITEM_ID_RE = /^[a-z0-9][a-z0-9_-]{0,80}$/;
export const ACTION_RE = /^[a-z0-9_]{0,64}$/;

export class PairError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PairError';
  }
}

export interface CanonicalPair {
  readonly itemA: string;  // always <= itemB
  readonly itemB: string;
  readonly action: string; // '' when there is no action
  readonly key: string;    // stable string for maps and locks
}

export function canonicalPair(a: string, b: string, action = ''): CanonicalPair {
  if (typeof a !== 'string' || typeof b !== 'string') throw new PairError('item ids must be strings');
  if (!ITEM_ID_RE.test(a) || !ITEM_ID_RE.test(b)) throw new PairError('invalid item id');
  if (typeof action !== 'string' || !ACTION_RE.test(action)) throw new PairError('invalid action');
  const [itemA, itemB] = a <= b ? [a, b] : [b, a];
  return { itemA, itemB, action, key: `${itemA}\u001f${itemB}\u001f${action}` };
}

/** The same key the game uses for its recipe index (lib/processing/overlay.ts `multiKey`):
   sorted ids joined by one space. Used to check static recipes of any size (2 to 5 pieces). */
export const multisetKey = (ids: readonly string[]): string => [...ids].sort().join(' ');
