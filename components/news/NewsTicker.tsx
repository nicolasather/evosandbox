'use client';
import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Engine } from '@/lib/engine';
import { useNewsFeed } from '@/lib/news/useNewsFeed';
import type { NewsEvent, NewsKind } from '@/lib/news/types';
import { isHuman } from '@/lib/news/people';
import { yearText } from '@/lib/kardashev';
import { liveK } from '@/lib/kardashev/live';
import { yearAt } from '@/lib/kardashev';
import { newsYear, SURE_NAME } from '@/lib/news/chronicle';
import type { RoomInfo } from './NewsRoom';
import { MajorNews } from './MajorNews';
import css from './NewsTicker.module.css';

/* The whole paper, behind the label: loaded when it is opened for the first time. */
const NewsRoom = dynamic(() => import('./NewsRoom').then(m => m.NewsRoom), { ssr: false });

/* The World News line: a band along the bottom of the game with headlines that never stop running by, right to left, the way a news
   channel does it. It shows what the single News/Event engine recorded: discoveries, what people do with them, stories of humanity with the
   Kardashev scale of their time, era changes and world events. Nothing until there is news. A headline that has just happened is held up in front for a few seconds
   ("Just in") and then joins the line. The line slows to a stop under the pointer. With reduced motion the headlines change in place. */

const KIND_LABEL: Record<NewsKind, string> = {
  milestone: 'Milestone', discovery: 'Discovery', era_open: 'New era', era_complete: 'Era complete', index_milestone: 'Index',
  frontier_first: 'Frontier', ai_item: 'New', world: 'World', humanity: 'Humanity', canon: 'Major news', chronicle: 'World',
};
/** Reduced motion: how long one headline stays. */
export const ROTATE_MS = 7000;
/** How many of the newest headlines run in the line. */
export const ROTATE_OVER = 16;
/** How long a headline that just happened is held up. */
export const JUST_IN_MS = 5200;
export function NewsTicker({ engine, version, active, shown = true, onOpen, onEarth }: {
  engine: Engine; version: number; active: boolean;
  /** false: the news is already being written down, but the band is not on screen yet (a new player). */
  shown?: boolean;
  /** open the exhibit of a thing; go to the Earth tab (left out while that is still closed) */
  onOpen?: (id: string) => void; onEarth?: () => void;
}) {
  const feed = useNewsFeed(engine, version, active);
  const room = (): RoomInfo => { const l = liveK(engine), y = yearAt(l.model, l.state.k); return { year: y.year, k: l.state.k, held: l.found, nameOf: id => engine.get(id)?.n, onOpen, onEarth }; };
  // a save from before the scale went slower may hold steps of it that this world has not reached yet
  const k = liveK(engine).state.k, events = feed.events.some(e => ahead(e, k)) ? feed.events.filter(e => !ahead(e, k)) : feed.events;
  return <><NewsTickerView events={events} active={active && shown} room={room} /><MajorNews events={events} active={active && shown} engine={engine} /></>;
}

const ahead = (e: NewsEvent, k: number): boolean => { const m = /^scale:([\d.]+)$/.exec(e.id); return !!m && Number(m[1]) > k + 0.002; };

function Headline({ e }: { e: NewsEvent }) {
  return (
    <>
      <span className={css.kind} data-kind={e.kind} data-can={e.can || undefined}>{e.kind === 'chronicle' && e.y !== undefined ? newsYear(e.y) : e.kind === 'humanity' && e.y !== undefined ? yearText(e.y) : e.can ? 'New for people' : KIND_LABEL[e.kind]}</span>
      {e.sure && SURE_NAME[e.sure] && <span className={css.topic}><i data-sure={e.sure}>{SURE_NAME[e.sure]}</i></span>}
      <span className={css.head}>{e.headline}</span>
    </>
  );
}

/** One headline at a time (owner, 25/12/2026): it stands still long enough to be read, then the next takes its place. A new one comes first. */
function One({ events, paused, onPick }: { events: readonly NewsEvent[]; paused: boolean; onPick?: (e: NewsEvent) => void }) {
  const [pos, setPos] = useState({ i: 0, newest: events[0]?.id });
  if (pos.newest !== events[0]?.id) setPos({ i: 0, newest: events[0]?.id });
  useEffect(() => {
    if (paused || events.length < 2) return;
    const t = window.setInterval(() => setPos(p => ({ ...p, i: (p.i + 1) % events.length })), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [paused, events.length]);
  const e = events[pos.i % events.length];
  return <button type="button" className={css.view} onClick={() => onPick?.(e)} title={e.headline}><span className={css.car} key={e.id}><Headline e={e} /></span></button>;
}

/** The newest first, then people and things in turn, so that the line never reads like a stock list. */
export function mix(newestFirst: readonly NewsEvent[]): NewsEvent[] {
  const [head, ...rest] = newestFirst; if (!head) return [];
  const people = rest.filter(isHuman), things = rest.filter(e => !isHuman(e)), out = [head]; let last = isHuman(head);
  while (people.length || things.length) { const e = (last ? things.shift() ?? people.shift() : people.shift() ?? things.shift())!; out.push(e); last = isHuman(e); }
  return out;
}

/** The band itself, driven by a list of events (also used directly by tests). */
export function NewsTickerView({ events, active, room }: { events: readonly NewsEvent[]; active: boolean; /** what the whole paper needs to know, asked for when it is opened */ room?: () => RoomInfo }) {
  const recent = useMemo(() => mix(events.slice(-ROTATE_OVER).reverse()), [events]);
  const newest = events[events.length - 1];
  const on = active && recent.length > 0;
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState<NewsEvent | undefined>();
  /** the headline held up in front, and the last one that was (what was already known on arrival is not "just in") */
  const [hold, setHold] = useState<{ id: string | undefined; up: boolean }>({ id: newest?.id, up: false });
  if (on && newest && hold.id !== newest.id) setHold({ id: newest.id, up: hold.id !== undefined && newest.kind !== 'canon' }); // the big ones have the middle of the screen
  useEffect(() => {
    if (!hold.up) return;
    const t = window.setTimeout(() => setHold(h => ({ ...h, up: false })), JUST_IN_MS);
    return () => window.clearTimeout(t);
  }, [hold]);

  // the rest of the interface stands on the band (see --news-h in the stylesheets)
  useEffect(() => {
    if (!on) return;
    document.documentElement.style.setProperty('--news-h', window.innerWidth <= 640 ? '34px' : '40px');
    window.dispatchEvent(new Event('evo:layout'));
    return () => { document.documentElement.style.removeProperty('--news-h'); window.dispatchEvent(new Event('evo:layout')); };
  }, [on]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);

  if (!on) return null;
  return (
    <div className={css.ticker} data-open={open || undefined} role="region" aria-label="World news" data-testid="news-ticker" data-wb-avoid="off"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <button type="button" className={css.label} data-live={hold.up ? '' : undefined} aria-expanded={open} title="Read the news, one by one" onClick={() => { setFrom(undefined); setOpen(o => !o); }}>
        <i aria-hidden="true" />World news
      </button>
      <One events={recent} paused={paused || open} onPick={e => { setFrom(e); setOpen(true); }} />
      {hold.up && newest && (
        <div className={css.just} key={newest.id} role="status">
          <b>Just in</b><span className={css.car}><Headline e={newest} /></span>
        </div>
      )}
      {open && room && <NewsRoom key={from?.id ?? 'all'} first={from} info={room} onClose={() => setOpen(false)} />}
      {open && !room && (
        <div className={css.past} role="dialog" aria-label="World news so far">
          <ol>{[...events].reverse().slice(0, 60).map(e => <li key={e.id}><Headline e={e} /></li>)}</ol>
        </div>
      )}
    </div>
  );
}
