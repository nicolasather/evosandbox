'use client';

import { useMemo, useState } from 'react';
import { Glyph } from './Glyph';
import { StatsCounter } from './vengeance/stats-counter';
import { LineHoverLink } from './vengeance/line-hover-link';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/format';
import { dailyPick } from '@/lib/daily';
import { ARCHIVE_PAGE, archiveList, eraTotals, type ArchiveFilter } from '@/lib/archive';
import { CardGrid } from './archive/CardGrid';
import { WorldOrigins } from './world/WorldOrigins';
import type { Engine } from '@/lib/engine';
import type { StoneAgeTier } from '@/lib/types';
import { emitHere } from '@/lib/characters/bus';

type Filter = ArchiveFilter;
type Tab = 'collection' | 'history' | 'world';
const PAGE = ARCHIVE_PAGE;
const STAGES: StoneAgeTier[] = ['olduvai', 'middle', 'late'];

function Stages({ engine }: { engine: Engine }) {
  const prog = engine.getTierProgress();
  return (
    <div className="stages" aria-label="Stone Age stages">
      {STAGES.map(t => {
        const g = engine.gate(t);
        const p = prog[t];
        const pct = p.total ? Math.round((p.unlocked / p.total) * 100) : 0;
        return (
          <div key={t} className={cn('stage', !g.open && 'closed')}>
            <div className="stage-top mono">
              <span>{g.name}</span>
              <span className="num">{p.unlocked}/{p.total}</span>
            </div>
            <span className="gate-bar"><i style={{ width: `${pct}%` }} /></span>
            <span className="stage-note mono">
              {g.open ? 'Open' : `Opens after ${g.need} ${g.prevName} finds · ${g.have}/${g.need}`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Today({ engine, onOpen }: { engine: Engine; onOpen: (id: string) => void }) {
  const n = dailyPick(engine.db);
  if (!n) return null;
  const have = engine.has(n.id);
  const d = engine.distance(n.id);
  const era = engine.db.eras.find(e => e.id === n.era)?.name;
  return (
    <button className="today" onClick={() => onOpen(n.id)}>
      <span className="today-k mono">Today&rsquo;s find</span>
      <span className="today-g"><Glyph node={n} locked={!have} /></span>
      <span className="today-t">
        {have ? <><b>{n.n}</b> — already in your collection. A new one tomorrow.</>
          : <>“{engine.riddle(n)}”</>}
      </span>
      <span className="today-m mono">
        {era} · {have ? 'found' : d === 0 ? 'within reach' : `${d} piece${d === 1 ? '' : 's'} missing`}
      </span>
    </button>
  );
}

export function ArchiveView({
  engine, version, active, onOpen,
}: { engine: Engine; version: number; active: boolean; onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<Tab>('collection');
  const [filter, setFilter] = useState<Filter>('all');
  const [era, setEra] = useState<string | null>(null);
  // the first entries, then more each time the player asks; the filters always look through the whole catalogue
  const [limit, setLimit] = useState(PAGE);
  const s = engine.stats();
  void version;
  const { counts } = engine.db;
  // derived from the engine only when it changes (`version`), not on every render
  const reach = useMemo(() => { void version; return new Set(engine.withinReach().map(n => n.id)); }, [engine, version]);

  // looked through again only when the engine changes or a filter does; oldest first, whatever the filter
  const list = useMemo(() => { void version; return archiveList(engine, filter, era, reach); }, [engine, version, era, filter, reach]);
  const eraNames = useMemo(() => new Map<string, string>(engine.db.eras.map(e => [e.id, e.name])), [engine]);

  const stats: [string, React.ReactNode][] = [
    ['discoveries', <StatsCounter key="c" value={s.core} />],
    ['hidden finds', <StatsCounter key="h" value={s.hidden} suffix={` / ${s.hiddenTotal}`} />],
    ['routes found', <StatsCounter key="r" value={s.routesFound} suffix={` / ${s.routesTotal}`} />],
    ['within reach', <StatsCounter key="w" value={reach.size} />],
    ['eras reached', <StatsCounter key="e" value={s.eras} suffix={` / ${s.eraTotal}`} />],
  ];

  const filters: [Filter, string][] = [
    ['all', 'Everything'], ['found', 'Found'], ['missing', 'Not found'],
    ['reach', `Within reach · ${reach.size}`], ['routes', 'Routes left to find'],
    ['rare', 'Rare'], ['hidden', 'Hidden'], ['req', 'Source required'],
  ];

  const history = useMemo(() => { void version; return engine.history().slice().reverse(); }, [engine, version]);
  const worldSum = engine.worldSummary();
  const eraProgress = useMemo(() => {
    void version;
    const byEra = new Map<string, { have: number; total: number }>(Array.from(eraTotals(engine.db.nodes), ([e, total]) => [e, { have: 0, total }]));
    for (const id of engine.found) { const n = engine.get(id), t = n && !n.hidden && !n.aiGenerated ? byEra.get(n.era) : undefined; if (t) t.have += 1; }
    return engine.db.eras.map(e => ({ e, have: byEra.get(e.id)?.have ?? 0, total: byEra.get(e.id)?.total ?? 0 }));
  }, [engine, version]);

  const more = (length: number) => (
    <button type="button" className="chip arch-more" onClick={() => setLimit(l => l + PAGE)}>
      Show {Math.min(PAGE, length - limit)} more
    </button>
  );

  return (
    <section className={'view' + (active ? ' on' : '')} id="v-arch" role="tabpanel" aria-label="Archive">
      <div className="arch-head">
        <h2 className="arch-title">Archive</h2>
        <div className="arch-stats">
          {stats.map(([k, v]) => (
            <div className="stat" key={k}><b>{v}</b><span className="mono">{k}</span></div>
          ))}
        </div>
        <div className="arch-row">
          <Today engine={engine} onOpen={onOpen} />
          <Stages engine={engine} />
        </div>
      </div>

      <div className="arch-filters" id="arch-filters">
        <div className="arch-tabs" role="tablist" aria-label="Archive sections">
          <button role="tab" className="chip" aria-selected={tab === 'collection'} onClick={() => { setTab('collection'); setLimit(PAGE); }}>Collection</button>
          <button role="tab" className="chip" aria-selected={tab === 'history'} onClick={() => { setTab('history'); setLimit(PAGE); }}>Your history · {history.length}</button>
          <button role="tab" className="chip" data-tab="world" aria-selected={tab === 'world'} onClick={() => { setTab('world'); setLimit(PAGE); }}>
            World origins · {worldSum.found}/{worldSum.total}
          </button>
        </div>
        {tab === 'collection' && (
          <>
            <div className="chip-row">
              {filters.map(([f, label]) => (
                <button key={f} className="chip" data-af={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setLimit(PAGE); }}>{label}</button>
              ))}
            </div>
            <div className="chip-row">
              <button className="chip" aria-pressed={!era} onClick={() => { emitHere('archive-search', undefined, 'ui'); setEra(null); setLimit(PAGE); }}>Every era</button>
              {eraProgress.map(({ e, have, total }) => (
                <button key={e.id} className="chip" aria-pressed={era === e.id} onClick={() => { emitHere('archive-search', undefined, 'ui'); setEra(e.id); setLimit(PAGE); }}>
                  {e.name} <span className="num" style={{ opacity: 0.7 }}>{have}/{total}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {tab === 'world' ? (
        <WorldOrigins engine={engine} onOpen={onOpen} />
      ) : tab === 'collection' ? (
        <CardGrid engine={engine} version={version} list={list} limit={limit} reach={reach} eras={eraNames} onOpen={onOpen}>
          {list.length === 0 && <p className="arch-note mono">Nothing here yet.</p>}
          {list.length > limit && more(list.length)}
        </CardGrid>
      ) : (
        <ol className="history">
          {history.length === 0 && <li className="arch-note mono">Nothing yet. Your first discovery will appear here.</li>}
          {history.slice(0, limit).map(st => {
            const r = engine.get(st.r)!, a = engine.get(st.a)!, b = engine.get(st.b)!;
            const t = engine.foundAt(st.r);
            return (
              <li key={st.r}>
                <button className="hist" onClick={() => onOpen(st.r)}>
                  <Glyph node={r} />
                  <span className="hist-n">{r.n}</span>
                  <span className="hist-r mono">{a.n} + {b.n}</span>
                  {t && <span className="hist-t mono">{new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</span>}
                </button>
              </li>
            );
          })}
          {history.length > limit && <li>{more(history.length)}</li>}
        </ol>
      )}

      <p className="mono arch-note">
        Undiscovered entries stay closed: no names, no recipes. {counts.sourceRequired} entries are marked
        <b> source required</b> — no subject-level source has been verified for them yet, and none is invented.
        Sources last checked <span id="src-checked">{formatDate(engine.db.sourcesChecked)}</span>.{' '}
        <LineHoverLink href="/method" variant="slide" className="text-ochre">How this was built →</LineHoverLink>
      </p>
    </section>
  );
}
