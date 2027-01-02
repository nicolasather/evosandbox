'use client';
import { useSight } from '@/lib/story/live';
import { useDoors } from '@/lib/story/doors';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Engine } from '@/lib/engine';
import { useNewsFeed } from '@/lib/news/useNewsFeed';
import type { NewsEvent, NewsKind } from '@/lib/news/types';
import { isHuman } from '@/lib/news/people';
import { yearText } from '@/lib/kardashev';
import { liveK } from '@/lib/kardashev/live';
import { yearAt } from '@/lib/kardashev';
import { newsYear, SURE_NAME } from '@/lib/news/chronicle';
import { EVENTS, eventsAt } from '@/lib/kardashev/deep';
import { benchLine, between, freshJoke, lookAtBench, freshAlarm, watchBench, type AlarmNews, type BenchWatch } from '@/lib/news/funny';
import { askEarth } from '@/lib/earth/goto';
import type { RoomInfo } from './NewsRoom';
import { MajorNews } from './MajorNews';
import { Alarm } from './Alarm';
import { RunningLine, type Passing } from './RunningLine';
import { plain } from '@/lib/words/plain';
import css from './NewsTicker.module.css';

/* The whole paper, behind the label: loaded when it is opened for the first time. */
const NewsRoom = dynamic(() => import('./NewsRoom').then(m => m.NewsRoom), { ssr: false });

/* The World News line: a band along the bottom of the game with headlines that never stop running by, right to left, the way a news
   channel does it (owner, 30/12/2026; RunningLine). It shows what the single News/Event engine recorded: discoveries, what people do with them, stories of
   humanity with the Kardashev scale of their time, era changes and world events, and now and then a joke that fits the year. A headline that has just
   happened goes to the front. When the Earth erupts, shakes or freezes while one plays, the band turns red and tells only that (Alarm). Nothing until there
   is news. With reduced motion the headlines change in place, one at a time. */

const KIND_LABEL: Record<NewsKind, string> = {
  milestone: 'Milestone', discovery: 'Discovery', era_open: 'New era', era_complete: 'Era complete', index_milestone: 'Index',
  frontier_first: 'Frontier', ai_item: 'New', world: 'World', humanity: 'Humanity', canon: 'Major news', chronicle: 'World',
};
/** Reduced motion: how long one headline stays. */
export const ROTATE_MS = 7000;
/** How many of the newest headlines run in the line. */
export const ROTATE_OVER = 16;
/** After so many headlines comes a joke. */
export const JOKE_EVERY = 2;
/** At least this long between two alarms, and how long the Earth stays quiet when the years do not move on. */
const ALARM_APART_MS = 45_000, RESTLESS_MS = 105_000;
/** the first one comes this long after one has begun to play */
const FIRST_MS = 50_000;
/** What there is to say about the player's own bench: it is quiet, nothing works, everything works. */
const useBench = (engine: Engine, version: number, active: boolean): string | null => {
  const [line, setLine] = useState<string | null>(null), w = useRef<BenchWatch | null>(null), n = useRef(0);
  const look = useCallback(() => { const now = Date.now(); w.current ??= watchBench(engine.made, engine.stats().failed, now); const r = lookAtBench(w.current, engine.made, engine.stats().failed, now); w.current = r.w; if (r.gag) setLine(benchLine(r.gag, n.current++)); }, [engine]);
  useEffect(() => { if (active) look(); }, [active, version, look]);
  useEffect(() => { if (!active) return; const t = window.setInterval(() => { if (!document.hidden) look(); }, 15_000); return () => window.clearInterval(t); }, [active, look]);
  return line;
};
/** What the Earth is doing right now, if it is doing anything: something from the years that have just gone by, or, after a long quiet time, from the years round about. */
function useAlarm(year: number, active: boolean): { event: AlarmNews | null; turn: number; done: () => void } {
  const [now, setNow] = useState<{ event: AlarmNews | null; turn: number }>({ event: null, turn: 0 }), last = useRef<number | null>(null), at = useRef(0), told = useRef(new Set<string>()), queue = useRef<AlarmNews[]>([]), seed = useRef(0);
  useEffect(() => { seed.current = Date.now() % 9973; }, []);
  useEffect(() => {
    if (!active) return; at.current ||= Date.now() - RESTLESS_MS + FIRST_MS;
    if (last.current !== null && year > last.current) queue.current = [...between(EVENTS, last.current, year).slice(0, 2), ...queue.current].slice(0, 2);
    last.current = year;
  }, [year, active]);
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => {
      if (document.hidden || last.current === null || Date.now() - at.current < ALARM_APART_MS) return;
      let e: AlarmNews | null | undefined = queue.current.shift();
      if (!e && Date.now() - at.current > RESTLESS_MS) e = eventsAt(last.current, last.current).find(q => !told.current.has(q.id)) ?? freshAlarm(last.current, told.current, seed.current);
      if (!e || told.current.has(e.id)) return; told.current.add(e.id); at.current = Date.now() + 25_000; const event = e; setNow(o => ({ event, turn: o.turn + 1 }));
    }, 1500);
    return () => window.clearInterval(t);
  }, [active]);
  const done = useCallback(() => setNow(o => ({ ...o, event: null })), []);
  return { ...now, done };
}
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
  const live = liveK(engine), year = yearAt(live.model, live.state.k).year, alarm = useAlarm(year, active && shown), bench = useBench(engine, version, active && shown);
  return <><NewsTickerView events={events} active={active && shown} room={room} year={year} bench={bench} alarm={alarm.event} alarmTurn={alarm.turn} onAlarmDone={alarm.done}
    onWatch={onEarth ? e => { alarm.done(); askEarth({ kind: 'event', id: e.id }); onEarth(); } : undefined} /><MajorNews events={events} active={active && shown} engine={engine} /></>;
}

const ahead = (e: NewsEvent, k: number): boolean => { const m = /^scale:([\d.]+)$/.exec(e.id); return !!m && Number(m[1]) > k + 0.002; };

function Headline({ e }: { e: NewsEvent }) {
  return (
    <>
      <span className={css.kind} data-kind={e.kind} data-can={e.can || undefined}>{e.kind === 'chronicle' && e.y !== undefined ? newsYear(e.y) : e.kind === 'humanity' && e.y !== undefined ? yearText(e.y) : e.can ? 'New for people' : KIND_LABEL[e.kind]}</span>
      {e.sure && SURE_NAME[e.sure] && <span className={css.topic}><i data-sure={e.sure}>{SURE_NAME[e.sure]}</i></span>}
      <span className={css.head}>{plain(e.headline)}</span>
    </>
  );
}

/** Where nothing may move: one headline at a time. It stands still long enough to be read, then the next takes its place. A new one comes first. */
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

const byKeyboard = (el: Element): boolean => { try { return el.matches(':focus-visible'); } catch { return true; } };
const calmNow = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const Quip = ({ label, text }: { label: string; text: string }) => <><span className={css.kind} data-kind="joke">{label}</span><span className={css.head}>{text}</span></>;

/** The band itself, driven by a list of events (also used directly by tests). */
export function NewsTickerView({ events, active, room, year = 0, bench = null, alarm = null, alarmTurn = 0, onAlarmDone, onWatch }: {
  events: readonly NewsEvent[]; active: boolean; /** what the whole paper needs to know, asked for when it is opened */ room?: () => RoomInfo;
  /** the year of the player's world, for jokes that fit it */ year?: number; /** a line about the player's own bench */ bench?: string | null;
  /** what the Earth is doing right now: nothing else is told meanwhile */ alarm?: AlarmNews | null; alarmTurn?: number; onAlarmDone?: () => void; onWatch?: (e: AlarmNews) => void;
}) {
  const recent = useMemo(() => mix(events.slice(-ROTATE_OVER).reverse()), [events]);
  const newest = events[events.length - 1];
  const on = active && recent.length > 0;
  /* the line stands still while the hand is on it, while the keyboard is on it, and while the paper is open; never longer. A button that was only clicked
     still has the focus, and one that has gone (the paper was shut) never says that it lost it: neither may hold the line. */
  const [over, setOver] = useState(false), [keys, setKeys] = useState(false), paused = over || keys;
  const [open, setOpen] = useState(false), [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) { setWasOpen(open); setKeys(false); }
  const [from, setFrom] = useState<NewsEvent | undefined>();
  const [calm] = useState(calmNow);

  /* the belt asks for one after the other: the newest first, then the rest by turns, and every fourth place is for a joke */
  const at = useRef({ i: 0, since: 0, jokes: 0, seed: 0, told: new Set<string>() });
  useEffect(() => { at.current.seed = Date.now() % 9973; at.current.jokes = at.current.seed; }, []);
  const pick = useCallback((e: NewsEvent) => { setFrom(e); setOpen(true); }, []);
  const passing = useCallback((e: NewsEvent, fresh = false): Passing => ({ key: e.id, fresh, title: e.headline, onPick: () => pick(e), node: <Headline e={e} /> }), [pick]);
  const next = useCallback((): Passing | null => {
    const q = at.current; if (!recent.length) return null;
    if (year && q.since >= JOKE_EVERY) { const j = freshJoke(year, q.told, q.seed); if (j) { q.jokes++; q.since = 0; return { key: `j:${q.jokes}`, node: <Quip label={j.c} text={j.t} /> }; } }
    q.since++; return passing(recent[q.i++ % recent.length]);
  }, [recent, year, passing]);
  /** what was already known on arrival is not "just in"; the big ones have the middle of the screen */
  const [known, setKnown] = useState(newest?.id), [urgent, setUrgent] = useState<{ e?: NewsEvent; bench?: string } | null>(null), [said, setSaid] = useState(bench);
  if (on && newest && known !== newest.id) { setKnown(newest.id); if (known !== undefined && newest.kind !== 'canon') setUrgent({ e: newest }); }
  if (bench !== said) { setSaid(bench); if (bench && on) setUrgent({ bench }); }
  const rush = useMemo((): Passing | null => (urgent?.e ? passing(urgent.e, true) : urgent?.bench ? { key: `b:${urgent.bench}`, node: <Quip label="From your bench" text={urgent.bench} /> } : null), [urgent, passing]);
  useEffect(() => { if (urgent?.e) at.current.i = 1; }, [urgent]);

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

  useDoors('joke', open);
  useSight('ticker', on && !alarm && !open);
  if (!on) return null;
  return (
    <div className={css.ticker} data-open={open || undefined} data-alarm={alarm?.k} role="region" aria-label="World news" data-testid="news-ticker" data-wb-avoid="off"
      onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} onFocusCapture={e => setKeys(byKeyboard(e.target))} onBlurCapture={() => setKeys(false)}>
      <button type="button" className={css.label} data-alarm={alarm ? '' : undefined} aria-expanded={open} title="Read the news, one by one" onClick={() => { setFrom(undefined); setOpen(o => !o); }}>
        <i aria-hidden="true" />{alarm ? 'Breaking news' : 'World news'}
      </button>
      {alarm ? <Alarm key={`${alarm.id}${alarmTurn}`} event={alarm} turn={alarmTurn} paused={paused || open} onDone={() => onAlarmDone?.()} onWatch={onWatch && !alarm.guess ? () => onWatch(alarm) : undefined} />
        : calm ? <One events={recent} paused={paused || open} onPick={pick} />
          : <RunningLine next={next} urgent={rush} paused={paused || open} />}
      {open && room && <NewsRoom key={from?.id ?? 'all'} first={from} info={room} onClose={() => setOpen(false)} />}
      {open && !room && (
        <div className={css.past} role="dialog" aria-label="World news so far">
          <ol>{[...events].reverse().slice(0, 60).map(e => <li key={e.id}><Headline e={e} /></li>)}</ol>
        </div>
      )}
    </div>
  );
}
