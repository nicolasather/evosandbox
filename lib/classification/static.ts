import { playDb } from '@/lib/processing';
import overridesFile from '@/data/classification/overrides.json';
import { classifyNode, isItemClass, type ClassOverrides, type ClassifiableNode, type ItemClass } from './index';

/* Class of every static item as played (playDb = data/db.json + processing overlay). Built lazily, once. */

const overrides: ClassOverrides = Object.fromEntries(
  Object.entries((overridesFile as { overrides: Record<string, unknown> }).overrides).filter(([, v]) => isItemClass(v)),
) as ClassOverrides;

let table: Map<string, ItemClass> | null = null;

export function staticClassTable(): ReadonlyMap<string, ItemClass> {
  if (table) return table;
  const m = new Map<string, ItemClass>();
  for (const n of [...playDb.nodes, ...(playDb.states ?? [])] as unknown as ClassifiableNode[]) m.set(n.id, classifyNode(n, overrides).itemClass);
  table = m;
  return m;
}

/** Class of any item id. Static ids come from the table; AI ids carry their class on the payload; unknown => real_world. */
export function classOfStatic(id: string): ItemClass | undefined { return staticClassTable().get(id); }
