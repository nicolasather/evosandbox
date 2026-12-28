import renamedJson from '@/data/name-fix/renamed.json';
import type { Db } from '../types';

/* Items whose name was no thing ("Medieval lob") and whose text spoke of a later time (anh Tuấn, 28/12/2026). They get a name,
   a line of text that holds in their own year, and the drawing of an existing item that is no later than they are. Ids, ways and
   saved games stay as they were. NEXT_PUBLIC_RENAMED=off gives the old names, texts and drawings back. */

const ON = process.env.NEXT_PUBLIC_RENAMED !== 'off' && process.env.NEXT_PUBLIC_ERA_RULE !== 'off';
const { things, items } = renamedJson as unknown as { things: Record<string, string>; items: Record<string, [name: string, thing: string, drawing: string]> };

export function applyRenamed(db: Db): Db {
  if (!ON) return db;
  return { ...db, nodes: db.nodes.map(n => {
    const r = Object.prototype.hasOwnProperty.call(items, n.id) ? items[n.id] : undefined;
    return r ? { ...n, n: r[0], l1: things[r[1]] } : n;
  }) };
}

/** Item id -> the item whose drawing it shows. */
export const SAME_ART: ReadonlyMap<string, string> = new Map(ON ? Object.entries(items).map(([id, r]) => [id, r[2]]) : []);
