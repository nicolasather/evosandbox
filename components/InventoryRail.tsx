'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Glyph } from './Glyph';
import { Pager } from './Pager';
import { armItemDrag } from '@/lib/dragcraft';
import { sortDiscoveries } from '@/lib/chronology';
import { cn } from '@/lib/utils';
import type { Engine } from '@/lib/engine';
import { emitHere } from '@/lib/characters/bus';
import { ALL_STAGES, type Stages } from '@/lib/sandbox/stages';
import type { Discovery } from '@/lib/types';

const RARITY_LABEL: Record<string, string> = {
  common: 'Common', uncommon: 'Uncommon', rare: 'Rare', hidden: 'Hidden find',
};
/** How many items the rail shows at once when it is not filtered. */
const RAIL_LIMIT = 24;
/** How far back in the path counts as "recently used" for that choice. */
const RAIL_RECENT = 24;
/** A long list (a filter, an era, "Show all") is drawn one page of this many at a time: thousands of tiles at once freeze the page. */
const RAIL_PAGE = 240;
/** Beyond this many held things the used-up ones are not counted. */
const COUNT_MOST = 20_000;
const HIDE_DONE_KEY = 'evo.inv.hideDone';
const HIDE_DONE_EVENT = 'evo:hide-done';

// a per-browser convenience, read through a tiny external store so the server
// render (always "show everything") and the client agree during hydration
const subscribeHideDone = (cb: () => void) => {
  window.addEventListener(HIDE_DONE_EVENT, cb);
  return () => window.removeEventListener(HIDE_DONE_EVENT, cb);
};
const readHideDone = () => { try { return window.localStorage.getItem(HIDE_DONE_KEY) === '1'; } catch { return false; } };
const setHideDoneStored = (v: boolean) => {
  try { window.localStorage.setItem(HIDE_DONE_KEY, v ? '1' : '0'); } catch { /* ignore */ }
  window.dispatchEvent(new Event(HIDE_DONE_EVENT));
};

/* The inventory folds away. First visit it is open — that is where the
   materials are — and after that the player's own choice is remembered. */
const OPEN_KEY = 'evo.inv.open';
const OPEN_EVENT = 'evo:inv-open';
const subscribeOpen = (cb: () => void) => {
  window.addEventListener(OPEN_EVENT, cb);
  return () => window.removeEventListener(OPEN_EVENT, cb);
};
const readOpen = () => { try { return window.localStorage.getItem(OPEN_KEY) !== '0'; } catch { return true; } };
const setOpenStored = (v: boolean) => {
  try { window.localStorage.setItem(OPEN_KEY, v ? '1' : '0'); } catch { /* ignore */ }
  window.dispatchEvent(new Event(OPEN_EVENT));
  // the bench re-measures once the tray has finished moving
  window.setTimeout(() => window.dispatchEvent(new Event('evo:layout')), 340);
};

const NONE: readonly string[] = [];

/** So many held things are looked at for ones that still make something; the rest of the short list is taken as it comes. */
const LOOK_MOST = 2000;
/** The short list: hinted, then new finds, then the last used, then the rest; what is used up goes behind. The same order as
 *  sorting everything, without asking anything of every item. */
function shortList(list: readonly Discovery[], { hinted, fresh, recent, done, limit }: {
  hinted: ReadonlySet<string>; fresh: (id: string) => boolean; recent: readonly string[]; done: (id: string) => boolean; limit: number;
}): Discovery[] {
  const rank = new Map<string, number>();
  recent.forEach((id, i) => { if (!rank.has(id)) rank.set(id, i); });
  const top: Discovery[] = [], news: Discovery[] = [], near: Discovery[] = [], rest: Discovery[] = [], nearDone: Discovery[] = [], restDone: Discovery[] = [];
  let looked = 0;
  for (const n of list) {
    if (hinted.has(n.id)) top.push(n);
    else if (fresh(n.id)) news.push(n);
    else if (rank.has(n.id)) (done(n.id) ? nearDone : near).push(n);
    else if (rest.length < limit && looked < LOOK_MOST) { looked++; if (!done(n.id)) rest.push(n); else if (restDone.length < limit) restDone.push(n); }
  }
  const byRank = (a: Discovery, b: Discovery) => rank.get(a.id)! - rank.get(b.id)!;
  return [...top, ...news, ...near.sort(byRank), ...rest, ...nearDone.sort(byRank), ...restDone].slice(0, limit);
}
const countByEra = (list: readonly Discovery[]) => { const m = new Map<string, number>(); for (const n of list) m.set(n.era, (m.get(n.era) ?? 0) + 1); return m; };

export function InventoryRail({
  engine, slotA, slotB, cap, goes, order, latest, highlightIds = NONE, stages = ALL_STAGES, onPick, onDrop, onBenchDrop, onContextMenu, onInspect,
}: {
  engine: Engine;
  slotA: string | null;
  slotB: string | null;
  /** Items the next step needs (components/sandbox/useNextMove.ts): they glow, and come to the front of the short list. */
  highlightIds?: readonly string[];
  /** So many fit (a race). */
  cap?: number;
  /** What goes next when there is no room left (a race). */
  goes?: string | null;
  /** Every item in its own place, all on one sheet (a race). Left out: by age, the oldest first. */
  order?: readonly string[];
  /** What was made last (a race). */
  latest?: string | null;
  /** Which parts of the inventory are on screen yet. Left out: all of them. */
  stages?: Stages;
  onPick: (id: string) => void;
  onDrop: (which: 'a' | 'b', id: string) => void;
  onBenchDrop: (id: string, clientX: number, clientY: number) => void;
  onContextMenu: (x: number, y: number, id: string) => void;
  /** Read about a discovery — only ever from an explicit press. */
  onInspect: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const [era, setEra] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  /** the buttons that narrow the list stay put away until they are asked for */
  const [unfolded, setUnfolded] = useState(false);
  const slots = useRef({ a: slotA, b: slotB });
  useEffect(() => { slots.current = { a: slotA, b: slotB }; }, [slotA, slotB]);
  const [paged, setPaged] = useState({ key: '', start: 0 });
  const hideDone = useSyncExternalStore(subscribeHideDone, readHideDone, () => false);
  const toggleDone = () => { emitHere('inventory-hide-used-toggle', { on: !hideDone }, 'ui'); setHideDoneStored(!hideDone); };
  const open = useSyncExternalStore(subscribeOpen, readOpen, () => true);
  useEffect(() => { document.documentElement.classList.toggle('rail-open', open); return () => document.documentElement.classList.remove('rail-open'); }, [open]);

  // worked out when the game changes, not each time something else on the page is drawn. Whether a thing is used up is asked
  // one thing at a time and only for those that need it: asked for all of 300,000 it held the page for half a second
  const { version } = engine;
  const { all, done } = useMemo(() => {
    void version;
    const known = new Map<string, boolean>();
    const done = (id: string) => { let d = known.get(id); if (d === undefined) known.set(id, d = engine.potential(id) === 'done'); return d; };
    return { all: engine.inventory(), done };
  }, [engine, version]);
  // the number on "Hide used up" is counted only while the filters are open, and not at all for a very large collection
  const doneCount = useMemo(() => (unfolded && all.length <= COUNT_MOST ? all.reduce((k, n) => k + (done(n.id) ? 1 : 0), 0) : 0), [all, done, unfolded]);

  // Unfiltered, the rail shows only the items most worth a look right now: new finds,
  // then what was touched most recently. Everything else waits behind "Show all".
  const filtering = !!era || !!q.trim();
  const narrowed = useMemo(() => {
    let list = all;
    if (era) list = list.filter(n => n.era === era);
    if (hideDone) list = list.filter(n => !done(n.id));
    const needle = q.trim().toLowerCase();
    // names that match come before items that only match by tag
    if (needle) {
      const named: Discovery[] = [], tagged: Discovery[] = [];
      for (const n of list) { if (n.n.toLowerCase().includes(needle)) named.push(n); else if (n.tags?.some(t => t.includes(needle))) tagged.push(n); }
      list = named.concat(tagged);
    }
    const inEra = new Map<string, number>();
    for (const n of list) inEra.set(n.era, (inEra.get(n.era) ?? 0) + 1);
    return { list, inEra };
  }, [all, done, era, hideDone, q]);
  const capped = !filtering && !showAll && narrowed.list.length > RAIL_LIMIT;
  const hinted = highlightIds.join(' ');
  const short = useMemo(() => (capped ? shortList(narrowed.list, {
    hinted: new Set(hinted.split(' ')), fresh: id => engine.isFresh(id), recent: engine.order.slice(-RAIL_RECENT).reverse(), done, limit: RAIL_LIMIT,
  }) : null), [capped, narrowed, hinted, engine, done]);
  let list = short ?? narrowed.list;
  const hiddenCount = all.length - list.length;
  const eraName = era ? engine.db.eras.find(e => e.id === era)?.name ?? '' : '';
  const listKey = `${era ?? ''}|${q}|${hideDone}|${showAll}`;
  const length = list.length;
  const start = paged.key === listKey && paged.start < length ? paged.start : 0;
  const inEra = short ? countByEra(short) : narrowed.inEra;
  if (length > RAIL_PAGE) list = list.slice(start, start + RAIL_PAGE);

  // era still groups the rail (a useful chapter heading), but within each
  // group items now read oldest to newest instead of the order they were
  // picked up — acquisition order stays available separately via `is-new`.
  const groups = new Map<string, Discovery[]>();
  sortDiscoveries(list).forEach(n => {
    if (!groups.has(n.era)) groups.set(n.era, []);
    groups.get(n.era)!.push(n);
  });

  const tile = (n: Discovery) => {
      const p = done(n.id) ? 'done' : undefined;
      return (
        <div key={n.id} className="item-wrap">
        <button
          data-id={n.id}
          className={cn(
            'item',
            engine.isFresh(n.id) && 'is-new',
            (slotA === n.id || slotB === n.id) && 'picked',
            p === 'done' && 'is-done',
            highlightIds.includes(n.id) && 'hinted',
            goes === n.id && 'goes',
            latest === n.id && 'latest',
          )}
          style={{ touchAction: 'none' }}
          onPointerDown={ev => { emitHere('inventory-drag-item', { itemId: n.id }, 'ui'); armItemDrag(ev, {
            id: n.id,
            originEl: ev.currentTarget,
            engine,
            getSlots: () => slots.current,
            onDrop,
            onBenchDrop,
            onLongPress: (x, y) => { if (stages.has('inspect')) onContextMenu(x, y, n.id); },
          }); }}
          onClick={() => { emitHere('inventory-pick-item', { itemId: n.id }, 'ui'); onPick(n.id); }}
          onContextMenu={ev => { ev.preventDefault(); if (stages.has('inspect')) onContextMenu(ev.clientX, ev.clientY, n.id); }}
          aria-label={`${n.n}. ${RARITY_LABEL[n.rar]}.${p === 'done' ? ' Used up.' : ''}${goes === n.id ? ' Goes next.' : ''} Put on the bench.`}
        >
          <Glyph node={n} />
          <span className="nm">{n.n}</span>
          {stages.has('inspect') && <span className={`dot r-${n.rar}`} aria-hidden="true" />}
        </button>
        {stages.has('inspect') && <button type="button" className="item-i mono" onClick={() => onInspect(n.id)}
          aria-label={`Inspect ${n.n}`} title="Inspect: read about it">i</button>}
        </div>
      );
  };
  const sheet = order?.map(id => engine.get(id)).filter((n): n is Discovery => !!n);

  return (
    <>
    {!open && (
      <button type="button" id="rail-tab" className="mono" aria-expanded="false" aria-controls="rail"
        onClick={() => { emitHere('inventory-open', undefined, 'ui'); setOpenStored(true); }}>
        Inventory · {all.length}
      </button>
    )}
    <aside id="rail" aria-label="Your discoveries" data-open={open ? 'true' : 'false'} data-wb-avoid={open ? '' : 'off'}>
      <div className="rail-head">
        <span className="mono" data-full={(cap !== undefined && all.length >= cap) || undefined}>Inventory · {all.length}{cap !== undefined && ` / ${cap}`}</span>
        {stages.has('undo') && <button type="button" className="rail-hide mono" aria-expanded={open} aria-controls="inv"
          onClick={() => { emitHere('inventory-close', undefined, 'ui'); setOpenStored(false); }}>Hide</button>}
      </div>

      {stages.has('filters') && <div className="rail-tools stage-in">
        <div className="searchbox">
          <svg width="12" height="12" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5" fill="none"
            style={{ color: 'var(--bone-4)', flex: 'none' }} aria-hidden="true">
            <circle cx="7" cy="7" r="5" /><path d="M11 11l4 4" />
          </svg>
          <input
            type="search" value={q} placeholder="Search" aria-label="Filter inventory"
            autoComplete="off" onChange={e => { emitHere('inventory-filter-change', undefined, 'ui'); setQ(e.target.value); }}
          />
        </div>
        {(engine.erasReached().length > 1 || all.some(n => done(n.id))) && (
          <button type="button" className="chip rail-more" aria-expanded={unfolded} aria-controls="rail-filters"
            data-set={era || hideDone ? '' : undefined} onClick={() => setUnfolded(v => !v)}>
            Filters{era ? ` · ${eraName}` : hideDone ? ' · on' : ''}
          </button>
        )}
      </div>}

      {stages.has('filters') && unfolded && <div className="rail-filters stage-in" id="rail-filters">
        {(hideDone || doneCount > 0 || all.length > COUNT_MOST) && (
          <button className="chip rail-done" aria-pressed={hideDone} onClick={toggleDone}
            title="Items that have nothing left to make">
            Hide used up{doneCount > 0 && ` · ${doneCount}`}
          </button>
        )}
        {engine.erasReached().length > 1 && <>
          <button className="chip" aria-pressed={!era} onClick={() => { emitHere('inventory-filter-change', undefined, 'ui'); setEra(null); }}>All</button>
          {engine.erasReached().map(e => (
            <button key={e.id} className="chip" aria-pressed={era === e.id} onClick={() => { emitHere('inventory-filter-change', undefined, 'ui'); setEra(e.id); }}>
              {e.name}
            </button>
          ))}
        </>}
      </div>}

      <div id="inv">
        {groups.size === 0 && <div className="inv-era mono">No match</div>}
        {(capped || showAll) && !filtering && all.length > RAIL_LIMIT && (
          <button type="button" className="inv-more mono" onClick={() => setShowAll(v => !v)} aria-expanded={showAll}>
            {showAll ? `Show fewer` : `Show all ${all.length} · ${hiddenCount} more`}
          </button>
        )}
        {sheet ? <div className="inv-items inv-sheet">{sheet.map(tile)}</div> : engine.db.eras.map(e => {
          const g = groups.get(e.id);
          if (!g?.length) return null;
          return (
            <div key={e.id} className="inv-group">
              {stages.has('filters') && <div className="inv-era mono">{e.name} · {inEra.get(e.id)}</div>}
              <div className="inv-items">
                {g.map(tile)}
              </div>
            </div>
          );
        })}
        <Pager start={start} size={RAIL_PAGE} length={length} className="inv-more mono" onStart={to => { setPaged({ key: listKey, start: to }); document.getElementById('inv')?.scrollTo?.({ top: 0 }); }} />
      </div>
    </aside>
    </>
  );
}
