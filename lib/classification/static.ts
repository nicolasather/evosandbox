import { playDb } from '@/lib/processing';
import { ItemMap } from '@/lib/recipe-index';
import { playTables } from '@/lib/play/tables';
import overridesFile from '@/data/classification/overrides.json';
import { classifyNode, isItemClass, type ClassOverrides, type ClassifiableNode, type ItemClass } from './index';

/* Class of every static item as played (playDb = data/db.json + processing overlay). Built lazily, once. */

const overrides: ClassOverrides = Object.fromEntries(
  Object.entries((overridesFile as { overrides: Record<string, unknown> }).overrides).filter(([, v]) => isItemClass(v)),
) as ClassOverrides;

let table: ReadonlyMap<string, ItemClass> | null = null;

export function staticClassTable(): ReadonlyMap<string, ItemClass> {
  if (table) return table;
  const ready = playTables();
  if (ready) return (table = new ItemMap(ready.index, ready.classAt));
  const m = new Map<string, ItemClass>();
  for (const n of [...playDb.nodes, ...(playDb.states ?? [])] as unknown as ClassifiableNode[]) m.set(n.id, classifyNode(n, overrides).itemClass);
  table = m;
  return m;
}

/** Class of any item id. Static ids come from the table; AI ids carry their class on the payload; unknown => real_world. */
export function classOfStatic(id: string): ItemClass | undefined {
  const known = staticClassTable().get(id);
  if (known) return known;
  const state = playDb.states?.find(s => s.id === id); // a worked state is no item: the packed table does not list it
  return state && classifyNode(state as unknown as ClassifiableNode, overrides).itemClass;
}
