'use client';

import { useMemo, useState } from 'react';
import { Glyph } from './Glyph';
import { Count } from './Count';
import { LineHoverLink } from './vengeance/line-hover-link';
import { cn } from '@/lib/utils';
import { formatDate } from '@/lib/format';
import { dailyPick } from '@/lib/daily';
import { ARCHIVE_PAGE, archiveList, type ArchiveFilter } from '@/lib/archive';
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
  /** the figures at the top run up from nothing each time the tab is opened */
  const [opens, setOpens] = useState(active ? 1 : 0), [was, setWas] = useState(active);
  if (was !== active) { setWas(active); if (active) setOpens(n => n + 1); }
  /** which of the two lists of filters is unfolded: never both, and none until it is asked for */
  const [unfold, setUnfold] = useState<'type' | 'era' | null>(null);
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

  const n = (v: number) => v.toLocaleString('en-US');
  const stats: [string, string][] = [
    ['discoveries', `${n(s.core)}`],
    ['hidden finds', `${n(s.hidden)} / ${n(s.hiddenTotal)}`],
    ['routes found', `${n(s.routesFound)} / ${n(s.routesTotal)}`],
    ['within reach', `${n(reach.size)}`],
    ['eras reached', `${n(s.eras)} / ${n(s.eraTotal)}`],
  ];

  const filters: [Filter, string][] = [
    ['all', 'Everything'], ['found', 'Found'], ['missing', 'Not found'],
    ['reach', `Within reach · ${reach.size}`], ['routes', 'Routes left to find'],
    ['rare', 'Rare'], ['hidden', 'Hidden'], ['req', 'Source required'],
  ];

  const history = useMemo(() => { void version; return engine.history().slice().reverse(); }, [engine, version]);
  const worldSum = engine.worldSummary();
  // how many of each era are found; how many there are is not told
  const eraFinds = useMemo(() => {
    void version;
    const byEra = new Map<string, number>();
    for (const id of engine.found) { const n = engine.get(id); if (n && !n.hidden && !n.aiGenerated) byEra.set(n.era, (byEra.get(n.era) ?? 0) + 1); }
    return engine.db.eras.map(e => ({ e, have: byEra.get(e.id) ?? 0 }));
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
            <div className="stat" key={k}><b className="num"><Count text={v} run={opens} /></b><span className="mono">{k}</span></div>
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
            <div className="arch-pick">
              {([['type', 'Type', filters.find(f => f[0] === filter)![1], filter !== 'all'], ['era', 'Era', era ? eraNames.get(era) : 'Every era', !!era]] as const).map(([k, name, now, set]) => (
                <button key={k} type="button" className="arch-fold" aria-expanded={unfold === k} aria-controls="arch-choices" data-set={set || undefined} onClick={() => setUnfold(u => (u === k ? null : k))}>
                  <span>{name}</span><b>{now}</b>
                </button>
              ))}
              {(era || filter !== 'all') && <button type="button" className="arch-clear" onClick={() => { setEra(null); setFilter('all'); setLimit(PAGE); }}>Clear</button>}
            </div>
            {unfold && (
              <div className="chip-row" id="arch-choices" key={unfold}>
                {unfold === 'type' ? filters.map(([f, label]) => (
                  <button key={f} className="chip" data-af={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setLimit(PAGE); }}>{label}</button>
                )) : <>
                  <button className="chip" aria-pressed={!era} onClick={() => { emitHere('archive-search', undefined, 'ui'); setEra(null); setLimit(PAGE); }}>Every era</button>
                  {eraFinds.map(({ e, have }) => (
                    <button key={e.id} className="chip" aria-pressed={era === e.id} onClick={() => { emitHere('archive-search', undefined, 'ui'); setEra(e.id); setLimit(PAGE); }}>
                      {e.name}{have > 0 && <> <span className="num">{have}</span></>}
                    </button>
                  ))}
                </>}
              </div>
            )}
          </>
        )}
      </div>

      {tab === 'world' ? (
        <WorldOrigins engine={engine} onOpen={onOpen} />
      ) : tab === 'collection' ? (
        <CardGrid engine={engine} version={version} list={list} limit={limit} reach={reach} eras={eraNames} onOpen={onOpen}>
          {list.length === 0 && <p className="arch-note mono">Nothing here yet</p>}
          {list.length > limit && more(list.length)}
        </CardGrid>
      ) : (
        <ol className="history">
          {history.length === 0 && <li className="arch-note mono">Nothing yet</li>}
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
        {counts.sourceRequired} entries are marked
        <b> source required</b> — no subject-level source has been verified for them yet, and none is invented.
        Sources last checked <span id="src-checked">{formatDate(engine.db.sourcesChecked)}</span>.{' '}
        <LineHoverLink href="/method" variant="slide" className="text-ochre">How this was built →</LineHoverLink>
      </p>
    </section>
  );
}
