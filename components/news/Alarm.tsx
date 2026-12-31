'use client';
import { useEffect, useRef } from 'react';
import { newsYear } from '@/lib/news/chronicle';
import { ALARM, remarkOn, type AlarmNews } from '@/lib/news/funny';
import { sound } from '@/lib/sound';
import { plain } from '@/lib/words/plain';
import css from './NewsTicker.module.css';

/* THE ALARM: the Earth does something while the player is at the bench. The whole band turns red and tells of nothing else until it has been read. Each
   kind has a manner of its own: ash falls, the letters shake, water stands in the band, ice slows the words down, a lost compass makes them run backwards.
   The red comes and goes once a second, never faster (three flashes a second can harm people). */

const PACE: Partial<Record<AlarmNews['k'], number>> = { freeze: 105, drought: 120 };
/** px a second, and how long it lasts at most */
const FAST = 165, MOST_MS = 30_000;
const SHAKES: ReadonlySet<AlarmNews['k']> = new Set(['eruption', 'impact', 'quake', 'herd']);

export function Alarm({ event, turn, paused, onDone, onWatch }: { event: AlarmNews; turn: number; paused: boolean; onDone: () => void; /** go and look at it on the Earth */ onWatch?: () => void }) {
  const box = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null), run = useRef<Animation | null>(null), done = useRef(onDone);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const remark = remarkOn(event, turn), back = event.k === 'field';
  useEffect(() => {
    const el = words.current, w = box.current?.clientWidth ?? 0, calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    sound.sfx('era', 0.5);
    const quake = SHAKES.has(event.k) && !calm; if (quake) document.documentElement.dataset.quake = '';
    const still = window.setTimeout(() => { delete document.documentElement.dataset.quake; }, 1000);
    const end = window.setTimeout(() => done.current(), calm ? 14_000 : MOST_MS + 15_000);
    if (el && w && !calm && typeof el.animate === 'function') {
      const long = el.offsetWidth, ms = Math.min(MOST_MS, ((w + long) / (PACE[event.k] ?? FAST)) * 1000), a = `translate3d(${w}px,0,0)`, b = `translate3d(${-long}px,0,0)`;
      run.current = el.animate([{ transform: back ? b : a }, { transform: back ? a : b }], { duration: ms, fill: 'both' }); run.current.onfinish = () => done.current();
    } else if (el) el.style.transform = 'none';
    return () => { window.clearTimeout(still); window.clearTimeout(end); delete document.documentElement.dataset.quake; run.current?.cancel(); };
  }, [event, back]);
  useEffect(() => { if (paused) run.current?.pause(); else if (run.current?.playState === 'paused') run.current.play(); }, [paused]);
  return (
    <div ref={box} className={css.alarm} data-kind={event.k} role="alert" data-testid="news-alarm">
      <span className={css.bits} aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--i': i, left: `${(i * 37 + 9) % 100}%` } as React.CSSProperties} />)}</span>
      <div className={css.lane}>
        <div ref={words} className={css.shout}>
          <b>{ALARM[event.k]}</b><em>{event.guess ? 'Just now' : newsYear(event.y)}</em><strong>{event.n}, {event.at}.</strong><span>{plain(event.t)}</span>{remark && <span className={css.quip}>{remark}</span>}
        </div>
      </div>
      {onWatch && <button type="button" className={css.watch} onClick={onWatch}>Watch it from space</button>}
    </div>
  );
}
