'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { useNewsFeed } from '@/lib/news/useNewsFeed';
import type { NewsEvent, NewsKind } from '@/lib/news/types';
import { isHuman } from '@/lib/news/people';
import { yearText } from '@/lib/kardashev';
import { MajorNews } from './MajorNews';
import css from './NewsTicker.module.css';

/* The World News line: a band along the bottom of the game with headlines that never stop running by, right to left, the way a news
   channel does it. It shows what the single News/Event engine recorded: discoveries, what people do with them, stories of humanity with the
   Kardashev scale of their time, era changes and world events. Nothing until there is news. A headline that has just happened is held up in front for a few seconds
   ("Just in") and then joins the line. The line slows to a stop under the pointer. With reduced motion the headlines change in place. */

const KIND_LABEL: Record<NewsKind, string> = {
  milestone: 'Milestone', discovery: 'Discovery', era_open: 'New era', era_complete: 'Era complete', index_milestone: 'Index',
  frontier_first: 'Frontier', ai_item: 'New', world: 'World', humanity: 'Humanity', canon: 'Major news',
};
/** Reduced motion: how long one headline stays. */
export const ROTATE_MS = 7000;
/** How many of the newest headlines run in the line. */
export const ROTATE_OVER = 16;
/** How long a headline that just happened is held up. */
export const JUST_IN_MS = 5200;
/** Speed of the line, px per second: quick enough to be alive, slow enough to be read by a ten-year-old. */
export const SPEED = 78;

export function NewsTicker({ engine, version, active, shown = true }: {
  engine: Engine; version: number; active: boolean;
  /** false: the news is already being written down, but the band is not on screen yet (a new player). */
  shown?: boolean;
}) {
  const feed = useNewsFeed(engine, version, active);
  return <><NewsTickerView events={feed.events} active={active && shown} /><MajorNews events={feed.events} active={active && shown} engine={engine} /></>;
}

interface Car { key: number; e: NewsEvent }

function Headline({ e }: { e: NewsEvent }) {
  return (
    <>
      <span className={css.kind} data-kind={e.kind} data-can={e.can || undefined}>{e.kind === 'humanity' && e.y !== undefined ? yearText(e.y) : e.can ? 'New for people' : KIND_LABEL[e.kind]}</span>
      {(e.kind === 'humanity' || e.kind === 'canon') && e.k !== undefined && <span className={css.scale}>Kardashev {e.k.toFixed(2)}</span>}
      <span className={css.head}>{e.headline}</span>
      {e.detail && <span className={css.detail}>{e.detail}</span>}
    </>
  );
}

const reducedNow = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** The running part: headlines hang on behind one another like the cars of a train; one that has left on the left is taken off,
 *  and the next is hung on at the right before it can be missed. A new headline goes to the front of the waiting ones. */
function Train({ events, paused }: { events: readonly NewsEvent[]; paused: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const x = useRef<number | null>(null);
  const seq = useRef(1);
  const at = useRef(1);
  const [cars, setCars] = useState<Car[]>(() => (events[0] ? [{ key: 0, e: events[0] }] : []));
  const list = useRef(events), stop = useRef(paused), run = useRef(1);
  const newest = events[0]?.id;
  useEffect(() => { list.current = events; stop.current = paused; });
  const first = useRef(newest);
  useEffect(() => { if (first.current === newest) return; first.current = newest; at.current = 0; }, [newest]);

  useEffect(() => {
    let raf = 0, last = performance.now(), asked = false;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
      const t = track.current, v = view.current; if (!t || !v) return;
      const W = v.clientWidth; if (!W) return;
      x.current ??= W * 0.35; // the first headline is already on its way in
      run.current += ((stop.current ? 0 : 1) - run.current) * Math.min(1, dt * 5);
      x.current -= SPEED * run.current * dt;
      const first = t.firstElementChild as HTMLElement | null, all = t.scrollWidth;
      t.style.transform = `translate3d(${x.current.toFixed(2)}px,0,0)`;
      if (asked) return;
      if (first && t.childElementCount > 1 && x.current + first.offsetWidth < -4) {
        asked = true; const w = first.offsetWidth;
        setCars(c => { asked = false; x.current = (x.current ?? 0) + w; return c.slice(1); });
      } else if (x.current + all < W + 320 && list.current.length) {
        asked = true;
        setCars(c => { asked = false; const e = list.current[at.current % list.current.length]; at.current = (at.current + 1) % Math.max(1, list.current.length); return [...c, { key: seq.current++, e }]; });
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);
  // a car taken off in front must not be seen as a jump: the shift is written in the same frame React removes it
  useLayoutEffect(() => { if (track.current && x.current !== null) track.current.style.transform = `translate3d(${x.current.toFixed(2)}px,0,0)`; }, [cars]);

  return (
    <div className={css.view} ref={view}>
      <div className={css.track} ref={track}>
        {cars.map(c => <span className={css.car} key={c.key} title={c.e.detail ? `${c.e.headline} ${c.e.detail}` : c.e.headline}><Headline e={c.e} /></span>)}
      </div>
    </div>
  );
}

/** Reduced motion: one headline at a time, standing still. */
function Still({ events, paused }: { events: readonly NewsEvent[]; paused: boolean }) {
  const [pos, setPos] = useState({ i: 0, newest: events[0]?.id });
  if (pos.newest !== events[0]?.id) setPos({ i: 0, newest: events[0]?.id });
  useEffect(() => {
    if (paused || events.length < 2) return;
    const t = window.setInterval(() => setPos(p => ({ ...p, i: (p.i + 1) % events.length })), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [paused, events.length]);
  const e = events[pos.i % events.length];
  return <div className={css.view}><span className={css.car}><Headline e={e} /></span></div>;
}

/** The newest first, then people and things in turn, so that the line never reads like a stock list. */
export function mix(newestFirst: readonly NewsEvent[]): NewsEvent[] {
  const [head, ...rest] = newestFirst; if (!head) return [];
  const people = rest.filter(isHuman), things = rest.filter(e => !isHuman(e)), out = [head]; let last = isHuman(head);
  while (people.length || things.length) { const e = (last ? things.shift() ?? people.shift() : people.shift() ?? things.shift())!; out.push(e); last = isHuman(e); }
  return out;
}

/** The band itself, driven by a list of events (also used directly by tests). */
export function NewsTickerView({ events, active }: { events: readonly NewsEvent[]; active: boolean }) {
  const recent = useMemo(() => mix(events.slice(-ROTATE_OVER).reverse()), [events]);
  const newest = events[events.length - 1];
  const on = active && recent.length > 0;
  const [paused, setPaused] = useState(false);
  const [open, setOpen] = useState(false);
  const [reduced] = useState(reducedNow);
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
    <div className={css.ticker} role="region" aria-label="World news" data-testid="news-ticker" data-wb-avoid="off"
      onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={() => setPaused(false)}>
      <button type="button" className={css.label} data-live={hold.up ? '' : undefined} aria-expanded={open} title="All the news so far" onClick={() => setOpen(o => !o)}>
        <i aria-hidden="true" />World news
      </button>
      {reduced ? <Still events={recent} paused={paused} /> : <Train events={recent} paused={paused || open} />}
      {hold.up && newest && (
        <div className={css.just} key={newest.id} role="status">
          <b>Just in</b><span className={css.car}><Headline e={newest} /></span>
        </div>
      )}
      {open && (
        <div className={css.past} role="dialog" aria-label="World news so far">
          <ol>{[...events].reverse().slice(0, 60).map(e => <li key={e.id}><Headline e={e} /></li>)}</ol>
        </div>
      )}
    </div>
  );
}
