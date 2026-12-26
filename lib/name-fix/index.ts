import { isFormulaItem, splitName } from '../source-rule';
import { fixThing } from './fixThing';
import type { Db } from '../types';

export { fixThing };

/* ============================================================================
   CUT-OFF NAMES (anh Tuấn, 26/12/2026). Some names in the source lists lost the
   end of a word ("anemom") or carry a stray last letter ("lease k"). Only the
   name shown changes: ids, ways and saved games stay as they were.
   NEXT_PUBLIC_NAME_FIX=off gives the old names back.
   ========================================================================== */

const ENABLED = process.env.NEXT_PUBLIC_NAME_FIX !== 'off';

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
