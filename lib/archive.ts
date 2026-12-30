/* What the Archive lists. Always the whole catalogue narrowed by a filter, oldest first: a filter never changes the order, and
   the page draws only the first part of the answer (components/archive/CardGrid.tsx). */
import type { Engine } from './engine';
import type { Discovery } from './types';
import { catalogueInOrder } from './chronology';
import { yearText } from './kardashev';

export type ArchiveFilter = 'all' | 'found' | 'missing' | 'reach' | 'routes' | 'rare' | 'hidden' | 'req';
/** Cards shown at first, and added by each "Show more". */
export const ARCHIVE_PAGE = 100;

/** Asked of every entry in the catalogue, so what is cheap and rules out most of them comes first. */
export function archiveList(engine: Engine, filter: ArchiveFilter, era: string | null, reach: ReadonlySet<string>): readonly Discovery[] {
  const all = catalogueInOrder(engine.db.nodes);
  const found = (n: Discovery) => engine.has(n.id);
  const asks: Record<ArchiveFilter, ((n: Discovery) => boolean) | null> = {
    all: null,
    found,
    missing: n => !found(n),
    reach: n => reach.has(n.id),
    routes: n => { if (!found(n)) return false; const r = engine.routeCount(n.id); return r.found < r.total; },
    rare: n => found(n) && n.rar === 'rare',
    hidden: n => found(n) && !!n.hidden,
    req: n => found(n) && n.src.includes('source_required'),
  };
  const ask = asks[filter];
  if (!ask) return era ? all.filter(n => n.era === era) : all;
  return all.filter(era ? n => n.era === era && ask(n) : ask);
}

const totals = new WeakMap<readonly unknown[], { size: number; byEra: ReadonlyMap<string, number> }>();
/** How many entries each era lists (hidden finds left out). Counted once: the catalogue does not change while one plays. */
export function eraTotals(nodes: readonly Discovery[]): ReadonlyMap<string, number> {
  const had = totals.get(nodes);
  if (had && had.size === nodes.length) return had.byEra;
  const byEra = new Map<string, number>();
  for (const n of nodes) if (!n.hidden) byEra.set(n.era, (byEra.get(n.era) ?? 0) + 1);
  totals.set(nodes, { size: nodes.length, byEra });
  return byEra;
}

/** The year on a card, which is also what the cards are ordered by: "≈ 3.3 million BCE", "1957", "765,118". Before the year 1000 it is
 *  the entry's place in the order, told as about; what is known of its date is in the exhibit. */
export const cardYear = (ds: number): string =>
  ds >= 10000 ? ds.toLocaleString('en-US')
    : ds >= 1000 ? String(ds)
      : `≈ ${ds > 0 ? `${ds} CE` : ds > -3000 ? `${Math.max(1, -ds)} BCE` : yearText(ds)}`;
