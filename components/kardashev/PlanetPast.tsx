'use client';
import { useState } from 'react';
import { ageOf, momentText, NOW, placeOf, planet, PLANET_NAME, PLANETS, pointAt, SURE_WORDS, type Planet, type PlanetEvent } from '@/lib/planets';
import { Fold } from './Fold';
import css from './PlanetPast.module.css';

/* Beside a planet: what happened to it, from the birth of the Sun to its end, and how sure anybody can be. The bar at the bottom (TimeBar) and
   the model itself follow the same moment. Only what stands at the chosen point of the bar is told (owner, 31/12/2026); at Today it is what is true now. "Side by side"
   lays the worlds that one picks under one another. */

const MARK: Record<PlanetEvent['s'], string> = { known: 'known', debated: 'debated', forecast: 'forecast', guess: 'guess' };
export function Badge({ s }: { s: PlanetEvent['s'] }) { return !SURE_WORDS[s] ? null : <span className={css.badge} data-sure={s}><i aria-hidden="true" data-sure={s} />{SURE_WORDS[s]}</span>; }

/** The large words on the left: which world, when, and what it was like. */
export function PlanetRead({ p, at }: { p: Planet; at: number }) {
  const a = ageOf(p, at), text = momentText(at), [big, ...rest] = text.split(' ');
  return (
    <div className={css.read} data-testid="planet-read">
      <h2>{PLANET_NAME[p.id]}</h2>
      <p className={css.big}>{/^\d|^In|^Today/.test(text) ? (at > 0 ? text.replace(/^In /, 'In ').split(' ').slice(0, 2).join(' ') : big) : text}</p>
      {rest.length > 0 && <p className={css.unit}>{at > 0 ? text.split(' ').slice(2).join(' ') : rest.join(' ')}</p>}
      <p className={css.age}>{at === 0 ? 'As it is today' : a.n}</p>
      <p className={css.line}>{a.t}</p>
      <dl><div><dt>Air</dt><dd>{a.air}</dd></div><div><dt>Temperature</dt><dd>{a.temp}</dd></div></dl>
      {at > 0 && <p className={css.note}>Nobody has seen this. It is worked out from what is known today.</p>}
      {p.id === 'earth' && at >= 100 && <p className={css.note}>The coasts are those of today. Where they will lie, nobody can say for certain.</p>}
    </div>
  );
}

/** The worlds one has picked under one another, on one line of time. */
function Lanes({ now, at, onGo }: { now: string; at: number; onGo: (id: string, at: number) => void }) {
  const [tip, setTip] = useState<{ id: string; e: PlanetEvent } | null>(null), [with_, setWith] = useState<readonly string[]>([now === 'earth' ? 'mars' : 'earth']), rows = PLANETS.filter(p => p.id === now || with_.includes(p.id));
  return (
    <div className={css.lanes} data-testid="planet-lanes">
      <div className={css.axis} aria-hidden="true">{([[-4568, 'Birth'], [-4000, '4 billion'], [-2500, '2.5 billion'], [-300, '300 million'], [0, 'Today'], [1500, '+1.5 billion'], [8000, 'End']] as const).map(([m, t]) => <span key={t} style={{ left: `${placeOf(m) * 100}%` }}>{t}</span>)}</div>
      <ul>{rows.map(p => (
        <li key={p.id} data-on={p.id === now || undefined}>
          <button type="button" className={css.name} onClick={() => onGo(p.id, 0)}>{PLANET_NAME[p.id]}</button>
          <div className={css.lane}><i style={{ left: `${placeOf(at) * 100}%` }} aria-hidden="true" /><u style={{ left: `${NOW * 100}%` }} aria-hidden="true" />
            {p.events.map(e => <button key={`${e.at}${e.n}`} type="button" className={css.dot} data-sure={MARK[e.s]} style={{ left: `${placeOf(e.at) * 100}%` }} aria-label={`${PLANET_NAME[p.id]}, ${momentText(e.at)}: ${e.n}`} onPointerEnter={() => setTip({ id: p.id, e })} onFocus={() => setTip({ id: p.id, e })} onClick={() => setTip({ id: p.id, e })} />)}</div>
        </li>))}</ul>
      <p className={css.tip} aria-live="polite">{tip ? <><b>{PLANET_NAME[tip.id]}, {momentText(tip.e.at).toLowerCase()}: {tip.e.n}.</b> {tip.e.t}</> : null}</p>
      <Fold label="Add or take away a world" keep flow><div className={css.pickWorlds}>{PLANETS.filter(p => p.id !== now).map(p => <button key={p.id} type="button" aria-pressed={with_.includes(p.id)} onClick={() => setWith(w => (w.includes(p.id) ? w.filter(q => q !== p.id) : [...w, p.id]))}>{PLANET_NAME[p.id]}</button>)}</div></Fold>
    </div>
  );
}

export function PlanetPast({ id, at, year, held, playing, onGo, onPlay, onClose }: {
  id: string; /** millions of years from today */ at: number; /** the year the player's world has come to, and what it holds: later looks through a telescope are not told */ year: number; held: ReadonlySet<string>;
  playing: boolean; onGo: (id: string, at?: number) => void; onPlay: () => void; onClose: () => void;
}) {
  const p = planet(id)!, here = pointAt(p, at), [side, setSide] = useState(false), [open, setOpen] = useState(false), [told, setTold] = useState<string | null>(null);
  const one = (e: PlanetEvent) => <article className={css.event} key={e.n}><span>{momentText(e.at)}</span><h3>{e.n}</h3><Badge s={e.s} /><p>{e.t}</p></article>, many = (l: readonly PlanetEvent[]) => <ul className={css.few}>{l.map(e => <li key={e.n}><button type="button" aria-expanded={told === e.n} onClick={() => setTold(t => (t === e.n ? null : e.n))}><span>{momentText(e.at)}</span><b>{e.n}</b></button>{told === e.n && <p>{e.t}</p>}</li>)}</ul>;
  const seen = p.seen.filter(s => s.y <= year && s.needs.every(n => held.has(n))), later = p.seen.length - seen.length;
  return (
    <aside className={css.side} data-wide={side || undefined} data-open={open || undefined} data-testid="planet-past" aria-label={`The past and the future of ${PLANET_NAME[id]}`}>
      <button type="button" className={css.pull} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Back to the planet' : `What happened to ${PLANET_NAME[id]}`}</button>
      <div className={css.in}>
        <nav className={css.worlds} aria-label="Worlds">{PLANETS.map(q => <button key={q.id} type="button" aria-current={q.id === id || undefined} onClick={() => onGo(q.id)}>{PLANET_NAME[q.id]}</button>)}</nav>
        <div className={css.acts}><button type="button" className={css.go} aria-pressed={playing} onClick={onPlay}>{playing ? 'Stop' : 'Play its whole life'}</button><button type="button" aria-pressed={side} onClick={() => setSide(s => !s)}>{side ? 'Only this one' : 'Side by side'}</button><button type="button" onClick={onClose}>Back to the Earth</button></div>
        <div className={css.scroll}>{side ? <Lanes now={id} at={at} onGo={onGo} /> : <>
          {at === 0 ? <><h3>{p.line}</h3><ul className={css.facts}>{p.facts.map(f => <li key={f}>{f}</li>)}</ul>{here.length > 0 && <><h4>Lately, and soon</h4>{many(here)}</>}</>
            : here.length === 1 ? one(here[0]) : here.length ? many(here) : <h3>{p.line}</h3>}
          {at === 0 && <><details className={css.rest}><summary>What nobody knows</summary><p>{p.open}</p></details>
          <details className={css.rest}><summary>Seen by people</summary>
            {seen.length ? <ol>{seen.map(s => <li key={s.y}><b>{s.y}</b>{s.t}</li>)}</ol> : <p>{id === 'earth' ? 'Nobody in your world has seen it from outside yet.' : 'A light in the sky, and nothing else. Nobody in your world has looked at it through a telescope yet.'}</p>}
            {later > 0 && seen.length > 0 && <p>{later === 1 ? 'One more look' : `${later} more looks`} will come with your world&rsquo;s telescopes and probes.</p>}
          </details></>}
          <p className={css.src}>From: {p.src.replace(/\.$/, '')}. The colours of other ages are a drawing.</p>
        </>}</div>
      </div>
    </aside>
  );
}
