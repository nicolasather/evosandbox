import fixes from '@/data/name-fix/words.json';
import { isFormulaItem, splitName } from '../source-rule';
import type { Db } from '../types';

/* ============================================================================
   CUT-OFF NAMES (anh Tuấn, 26/12/2026). Some names in the source lists lost the
   end of a word ("anemom") or carry a stray last letter ("lease k"). Only the
   name shown changes: ids, ways and saved games stay as they were.
   NEXT_PUBLIC_NAME_FIX=off gives the old names back.
   ========================================================================== */

const { phrases, words } = fixes as { phrases: Record<string, string>; words: Record<string, string> };
const ENABLED = process.env.NEXT_PUBLIC_NAME_FIX !== 'off';

/** The thing part of a list item's name (all but the first word), written out. */
export function fixThing(thing: string): string {
  const whole = phrases[thing] ?? phrases[thing.replace(/(?<=\S) [a-z]$/, '')] ?? thing.replace(/(?<=\S) [a-z]$/, '');
  return whole.split(' ').map(w => words[w] ?? w).join(' ');
}

export function applyNameFix(db: Db): Db {
  if (!ENABLED) return db;
  const changed = new Map<string, string>();
  for (const n of db.nodes) {
    if (!isFormulaItem(n)) continue;
    const first = n.n.slice(0, n.n.indexOf(' '));
    const thing = n.n.slice(first.length + 1);
    const fixed = fixThing(thing);
    if (fixed !== thing && splitName(n.n)) changed.set(n.id, `${first} ${fixed}`);
  }
  if (!changed.size) return db;
  // a name that stands already keeps it; of two repaired ones the older item does
  const taken = new Set(db.nodes.filter(n => !changed.has(n.id)).map(n => n.n.toLowerCase()));
  for (const n of db.nodes.filter(x => changed.has(x.id)).sort((a, b) => a.ds - b.ds || (a.id < b.id ? -1 : 1))) {
    const base = changed.get(n.id)!;
    let name = base;
    for (let k = 2; taken.has(name.toLowerCase()); k++) name = `${base} ${roman(k)}`;
    taken.add(name.toLowerCase());
    changed.set(n.id, name);
  }
  return { ...db, nodes: db.nodes.map(n => (changed.has(n.id) ? { ...n, n: changed.get(n.id)! } : n)) };
}

function roman(k: number): string {
  return ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][k - 2] ?? String(k);
}
