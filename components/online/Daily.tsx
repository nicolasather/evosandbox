'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { RArt } from '../retention/RArt';
import { Dial } from './Duel';
import type { Engine } from '@/lib/engine';
import { LIMIT_MS, nextDayIn, scoreOf, type Daily, type DailyRun } from '@/lib/online/daily';
import { stageUi } from '@/lib/story/live';
import { GAMES } from '@/lib/story/games/list';
import { STORY_SHOWN } from '@/lib/story/worlds';
import s from './daily.module.css';

/* THE DAILY ITEM of the Online tab: a strip at the top of the first screen, a page of its own behind it, and the strip over the bench while it is
   being made. The run itself: lib/online/daily.ts. */
const num = (n: number) => n.toLocaleString('en-US');
const clock = (ms: number) => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const took = (ms: number) => { const t = Math.floor(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function useNow(every: number): number { const [n, setN] = useState(() => Date.now()); useEffect(() => { const t = window.setInterval(() => setN(Date.now()), every); return () => window.clearInterval(t); }, [every]); return n; }

/** Five marks: a tale is told when they are full. */
function Days({ n }: { n: number }) { const in5 = n % 5; return <span className={s.days} role="img" aria-label={`${in5} of 5 days to the next tale`}>{[0, 1, 2, 3, 4].map(i => <i key={i} data-on={i < in5 || undefined} />)}</span>; }

export function DailyStrip({ d, days, item, name, onOpen }: { d: Daily; days: number; item: (id: string) => ReactNode; name: (id: string) => string; onOpen: () => void }) {
  if (!d.target || d.phase === 'closed') return null;
  return (
    <button type="button" className={s.strip} onClick={onOpen} data-testid="daily-strip">
      <span className={s.art}>{item(d.target)}</span>
      <span className={s.what}><small>Item of the day</small><b>{name(d.target)}</b></span>
      <Days n={days} />
      <span className={s.go}>{d.phase === 'done' ? (d.score ? <><b className="num">{num(d.score)}</b> points</> : 'Played') : 'Play'}</span>
    </button>
  );
}

/** Over the bench while it is being made. */
export function DailyHud({ run, d, item, name }: { run: DailyRun; d: Daily; item: (id: string) => ReactNode; name: (id: string) => string }) {
  const now = useNow(250), past = now - d.startAt, left = LIMIT_MS - past;
  useEffect(() => { if (left <= 0) run.stop(); }, [left, run]);
  return (
    <header className="on-hud" data-wb-avoid>
      <div className="on-hud-side"><div className="on-hud-who"><b>Item of the day</b></div><div className="on-hud-who"><span><b className="num">{num(scoreOf(Math.max(0, past), d.made + (d.left ?? 0) - d.path) ?? 0)}</b> points</span><span className="num">{d.made} {d.made === 1 ? 'craft' : 'crafts'}</span></div></div>
      <div className="on-hud-mid">
        <div className="on-hud-goal"><div><h2 data-long={name(d.target!).length > 22 || undefined}>{name(d.target!)}</h2></div><div className="on-hud-art">{item(d.target!)}</div></div>
        <p className="on-hud-left"><b className="num" key={d.left}>{d.left ?? '?'}</b><span>{d.left === 1 ? 'step left' : 'steps left'}</span></p>
        <p className="on-hud-time num" role="timer" data-last={left <= 10_000 ? 'final' : left <= 60_000 || undefined}>{clock(left)}</p>
      </div>
      <div className="on-hud-side" data-side="right"><div className="on-hud-do"><button type="button" className="on-btn quiet" onClick={run.stop}>Give up</button></div></div>
    </header>
  );
}

export function DailyPage({ engine, run, d, days, made, item, name, onBack }: { engine: Engine; run: DailyRun; d: Daily; days: number; /** finds of the player's own game */ made: number; item: (id: string) => ReactNode; name: (id: string) => string; onBack: () => void }) {
  const now = useNow(1000), wait = nextDayIn(now), over = d.phase === 'done', [asked, setAsked] = useState<'no' | 'going' | 'gone' | 'failed'>('no'), v = d.view;
  const open = GAMES.filter(g => made >= g.from), game = STORY_SHOWN && open.length ? open[Math.floor(Date.parse(`${d.day}T00:00:00Z`) / 86_400_000) % open.length] : null;
  return (
    <div className="on-page" data-phase="daily">
      <header className="on-top" role={over ? 'status' : undefined}>
        <h2>{!over ? 'Item of the day' : d.won ? <><span className="num">{d.score ? num(d.score) : 0}</span> points</> : 'Not today'}</h2>
        {over && <p className="on-lead">{d.won ? <>{name(d.target!)}, in <span className="num">{took(d.took)}</span> and <span className="num">{d.made}</span> {d.made === 1 ? 'craft' : 'crafts'}{d.made > d.path && <>. <span className="num">{d.path}</span> are enough</>}.</> : <>{name(d.target!)} can be made in <span className="num">{d.path}</span> steps.</>}</p>}
      </header>
      <Dial engine={engine} target={d.target} turn="still"><h3 className="on-goal">{name(d.target!)}</h3><p className="on-rung"><span className="num">{d.path} steps</span><span className="num">{LIMIT_MS / 60_000} minutes</span></p></Dial>
      <Days n={days} />
      <div className="on-start">
        {!over ? <button type="button" className="on-btn main" disabled={d.phase === 'asking'} onClick={() => void run.play()}>{d.phase === 'asking' ? 'One moment…' : 'Play'}</button>
          : <p className={s.next}>Next item in <b className="num">{Math.floor(wait / 3_600_000)}:{String(Math.floor(wait / 60_000) % 60).padStart(2, '0')}:{String(Math.floor(wait / 1000) % 60).padStart(2, '0')}</b></p>}
        {over && <button type="button" className="on-btn" onClick={() => void run.play()}>Play it again, unranked</button>}
        {game && <button type="button" className="on-btn" onClick={() => stageUi.open({ k: 'game', id: game.id })}>Game of the day: {game.n}</button>}
        <button type="button" className="on-btn quiet" onClick={onBack}>Back</button>
      </div>
      {!over && <p className={s.small}>Your first try goes on today&rsquo;s board, with no name. <a href="/privacy">What is kept</a></p>}
      {over && v && v.top.length > 0 && (
        <section className="board" aria-label="Today's board">
          <h3>Today</h3>
          {v.place && <p>You are <b className="num">#{num(v.place)}</b> of <b className="num">{num(v.players)}</b></p>}
          <div className="board-scroll"><table>
            <thead><tr><th scope="col">#</th><th scope="col">Player</th><th scope="col">Points</th><th scope="col">Time</th><th scope="col">Crafts</th></tr></thead>
            <tbody>{v.top.map((r, i) => <tr key={i} data-me={r.me || undefined}><td className="num">{r.place}</td><td><span className={s.face}>{r.face && <RArt kind="avatars" id={r.face} size={22} />}</span>Player {r.tag}{r.me && ' (you)'}</td><td className="num">{num(r.score)}</td><td className="num">{took(r.took)}</td><td className="num">{r.made}</td></tr>)}</tbody>
          </table></div>
          {asked !== 'gone' && <button type="button" className="board-link" disabled={asked === 'going'} onClick={() => { setAsked('going'); run.forget().then(() => setAsked('gone'), () => setAsked('failed')); }}>{asked === 'failed' ? 'That did not work. Try again' : 'Remove my daily results'}</button>}
        </section>
      )}
      {over && d.ranked && !v && asked !== 'gone' && <p role="alert">Today&rsquo;s board did not answer. <button type="button" className="board-link" onClick={() => void run.board()}>Try again</button></p>}
      {over && d.way.length > 0 && (
        <details className="on-way" open={!d.won || undefined}>
          <summary>One way to make it, in {d.way.length} steps</summary>
          <ol>{d.way.map(w => <li key={w.made}>{item(w.made)}<span><b>{name(w.made)}</b>{w.pieces.map(name).join(' + ')}</span></li>)}</ol>
        </details>
      )}
    </div>
  );
}
