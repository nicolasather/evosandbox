'use client';
import { useSight } from '@/lib/story/live';
import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { CAMPS, DIALS, drake, ENDS, IDEAS, nearest, readPick, SEARCHES, starsWithin, VIEWS, VOICE, writePick, type Dials } from '@/lib/kardashev/quiet';
import { KNOBS, knobValue, type Play } from './quietsky/plays';
import { Sky3 } from './quietsky/Sky3';
import css from './quietsky/Quiet.module.css';

/* WHY IS IT SO QUIET? (owner, 31/12/2026: "improve it by a lot".) Four pages under one galaxy: the answers people have thought of, each played with lights;
   Drake's equation to turn oneself; how far our own voice has got; and what has really been heard. Words and figures: lib/kardashev/quiet. */
type Page = 'answers' | 'count' | 'voice' | 'heard';
const PAGES: readonly [Page, string][] = [['answers', 'Fifteen answers'], ['count', 'How many are there?'], ['voice', 'Who can hear us?'], ['heard', 'What we have heard']];
const round = (n: number): string => { const e = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, n))) - 1); return (Math.round(n / e) * e).toLocaleString('en-US'); };
const show = (v: number, pct: boolean): string => { const q = pct ? v * 100 : v; return `${q >= 1e9 ? '1 billion' : q >= 1e6 ? `${+(q / 1e6).toPrecision(2)} million` : q >= 1000 ? round(q) : q >= 10 ? Math.round(q) : q >= 0.001 ? +q.toPrecision(2) : q.toFixed(6).replace(/0+$/, '')}${pct ? '%' : ''}`; };

export function Quiet({ engine, onOpen, onClose }: { engine: Engine; onOpen?: (id: string) => void; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null), [page, setPage] = useState<Page>('answers'), [pick, setPick] = useState(readPick), [on, setOn] = useState(() => readPick() ?? 'kd_great_filter'), [d, setD] = useState<Dials>(VIEWS[0].d), [year, setYear] = useState(2026), [open, setOpen] = useState(4);
  useEffect(() => { close.current?.focus({ preventScroll: true }); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  const idea = IDEAS.find(q => q.id === on)!, n = drake(d), far = nearest(n), ly = Math.max(0, year - 1895), said = [...VOICE].reverse().find(v => v.y <= year)!;
  useSight('quiet', page === 'answers' && on === 'oceans');
  const show_ = page === 'heard' ? 'deaf' as const : idea.show, play: Play = page === 'count' ? { kind: 'count', n } : page === 'voice' ? { kind: 'voice', ly } : { kind: 'idea', show: show_ }, knob = KNOBS[show_], [turned, setTurned] = useState<Readonly<Record<string, number>>>({}), at = turned[show_] ?? knob.v, value = knobValue(knob, at), [told, setTold] = useState(''), [side, setSide] = useState<'why' | 'list' | null>(null), [touched, setTouched] = useState<string | null>(null), turnedOn = touched === on && !!told, go = (d: number) => setOn(IDEAS[(IDEAS.indexOf(idea) + d + IDEAS.length) % IDEAS.length].id);
  const more = (id?: string) => id && engine.has(id) && onOpen && <button type="button" onClick={() => onOpen(id)}>Read more</button>;
  return (
    <div className={css.quiet} role="dialog" aria-label="Why is it so quiet?" data-testid="quiet" data-page={page} data-side={side ?? undefined}>
      <Sky3 play={play} knob={value} onSay={setTold} onTouch={() => setTouched(on)} className={css.sky} />
      <header className={css.top}><h2>Why is it so quiet?</h2><nav aria-label="Pages">{PAGES.map(([id, t]) => <button key={id} type="button" aria-current={page === id ? 'page' : undefined} onClick={() => setPage(id)}>{t}</button>)}</nav><button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button></header>
      {page === 'answers' && <section className={css.turn} data-testid="quiet-turn">
        <div className={css.which}><button type="button" aria-label="The answer before" onClick={() => go(-1)}>&lsaquo;</button><h3>{idea.n}</h3><button type="button" aria-label="The next answer" onClick={() => go(1)}>&rsaquo;</button></div>
        <p aria-live="polite">{turnedOn ? told : idea.t}</p>
        <label><span>{knob.n}<b>{knob.say(value)}</b></span><input type="range" min={knob.lo} max={knob.hi} step={knob.step ?? 0.01} value={at} onChange={e => { const v = Number(e.target.value); setTouched(on); setTurned(o => ({ ...o, [show_]: v })); }} /></label>
        <p className={css.acts}><button type="button" aria-expanded={side === 'why'} onClick={() => setSide(o => (o === 'why' ? null : 'why'))}>For and against</button><button type="button" aria-expanded={side === 'list'} onClick={() => setSide(o => (o === 'list' ? null : 'list'))}>All fifteen answers</button></p>
      </section>}
      {page === 'answers' && side === 'list' && <nav className={css.list} aria-label="Answers">{CAMPS.map(c => <div key={c.id}><b>{c.n}</b>{IDEAS.filter(q => q.camp === c.id).map(q => <button key={q.id} type="button" aria-pressed={q.id === on} data-pick={pick === q.id || undefined} onClick={() => { setOn(q.id); setSide(null); }}>{q.n}</button>)}</div>)}</nav>}
      {page === 'answers' && side === 'why' && <section className={css.card} key={idea.id} data-testid="quiet-card">
          <small>{idea.by}</small>
          <dl><div data-for=""><dt>For it</dt><dd>{idea.pro}</dd></div><div data-against=""><dt>Against it</dt><dd>{idea.con}</dd></div><div><dt>How one could find out</dt><dd>{idea.test}</dd></div></dl>
          <p className={css.acts}><button type="button" className={css.main} aria-pressed={pick === idea.id} onClick={() => { setPick(idea.id); writePick(idea.id); }}>{pick === idea.id ? 'I believe this one' : 'Believe this one'}</button>{more(idea.item)}</p>
        </section>}
      {page === 'count' && <>
        <section className={css.result} aria-live="polite"><p><b>{n >= 1 ? round(n) : 'Nobody'}</b>{n >= 1 ? (Math.round(n) === 1 ? 'civilization in our galaxy could be heard now' : 'civilizations in our galaxy could be heard now') : n > 0 ? `One in ${round(1 / n)} galaxies has somebody` : ''}</p>{n >= 2 && <p><b>{round(far)}</b>light years to the nearest one, so {round(far * 2)} years from a question to its answer</p>}</section>
        <section className={css.card} data-testid="quiet-drake"><h3>Seven numbers, multiplied</h3><small>Frank Drake wrote them on a blackboard in 1961, for ten guests.</small>
          <p className={css.views}>{VIEWS.map(v => <button key={v.id} type="button" aria-pressed={v.d === d} onClick={() => setD(v.d)}>{v.n}</button>)}</p>
          <details className={css.rest}><summary>Turn them yourself</summary>{DIALS.map(q => <label key={q.id} className={css.dial}><span>{q.n}<b>{show(d[q.id], q.unit === '%')}</b></span><input type="range" min={q.lo} max={q.hi} step={0.01} value={Math.log10(d[q.id])} onChange={e => setD(o => ({ ...o, [q.id]: 10 ** Number(e.target.value) }))} /><small>{q.say}</small></label>)}</details>
        </section></>}
      {page === 'voice' && <>
        <section className={css.result} aria-live="polite"><p><b>{ly.toLocaleString('en-US')}</b>light years is how far the first signals have got by {year}</p><p><b>{round(starsWithin(ly))}</b>stars have been reached, of some 200 billion</p></section>
        <section className={css.card}><h3>{year}</h3><p className={css.lead}>{said.t}</p>
          <label className={css.dial}><span>Year</span><input type="range" min={1895} max={2026} value={year} aria-label="Year" onChange={e => setYear(Number(e.target.value))} /></label>
          <details className={css.rest}><summary>More about our voice</summary><ul className={css.told}><li>The bubble is 260 light years wide. The galaxy is 100,000 wide: on a picture of it as large as this page, our voice would be a dot of less than a millimetre.</li><li>Beyond a few light years our television is weaker than the hiss of the sky. With dishes like ours nobody could follow it.</li><li>The great dish at Arecibo could be heard half way across the galaxy, but only if both looked at each other at the right moment.</li><li>What shows us best is no message at all: oxygen and methane together in the air. That has been to be seen for two billion years, by anybody with a good telescope.</li><li>Some thousand stars near us lie so that from there one sees the Earth pass before the Sun. That is how we find planets ourselves.</li></ul></details>
        </section></>}
      {page === 'heard' && <ol className={css.heard} data-testid="quiet-heard">{SEARCHES.map((s, i) => <li key={s.n} data-end={s.end} data-open={open === i || undefined}><button type="button" aria-expanded={open === i} onClick={() => setOpen(o => (o === i ? -1 : i))}><i>{s.y}</i><b>{s.n}</b><em>{ENDS[s.end]}</em></button>{open === i && <div><p>{s.t}</p>{more(s.item)}</div>}</li>)}</ol>}
    </div>
  );
}
