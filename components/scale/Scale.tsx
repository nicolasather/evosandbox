'use client';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { lowDetail } from '@/lib/perf';
import { atRail, howMany, indexOf, KINDS, RAIL, sizeWords, SPANS, STOPS, THINGS, type Kind } from '@/lib/scale/things';
import { nearest } from '@/lib/scale/way';
import { bringAll } from './files';
import { createJourney, type Journey } from './journey';
import css from './Scale.module.css';
import { Store } from './stock';

/* FROM THE PLANCK LENGTH TO WHAT LIES OUTSIDE (owner, 31/12/2026): one thing at a time, with what there is to know beside it. It opens at once: the files have
   come in the background, and each model is built when one comes near it. Words and sizes: tools/scale/things. What is measured and what is only thought: /notice. */
const LAST = THINGS.length - 1, START = indexOf('person');
const named = (l: readonly number[], w: string): number[] => l.filter(n => !w || THINGS[n].n.toLowerCase().includes(w));
const UP: Record<string, string> = { '-': '\u207b', 0: '\u2070', 1: '\u00b9', 2: '\u00b2', 3: '\u00b3', 4: '\u2074', 5: '\u2075', 6: '\u2076', 7: '\u2077', 8: '\u2078', 9: '\u2079' };
/** 10^-3 with small raised figures */
const raised = (s: string) => s.replace(/\^(-?\d+)/g, (_, n: string) => [...n].map(c => UP[c]).join('')), power = (z: number) => raised(`10^${Math.round(z)} m`);
const Arrow = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} /></svg>;

export function Scale({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), trip = useRef<Journey | null>(null), close = useRef<HTMLButtonElement>(null), look = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'wait' | 'go' | 'none'>('wait'), [light, setLight] = useState(() => lowDetail()), [i, setI] = useState(START), [open, setOpen] = useState(false), [word, setWord] = useState(''), [kind, setKind] = useState<Kind | null>(null), here = useRef(START);
  useEffect(() => { bringAll(); close.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    if (!box.current) return; const store = new Store(light); let on = true; const t = createJourney(box.current, store, light, { at: n => { here.current = n; setI(n); }, lost: () => setStep('none'), ready: () => { if (on) setStep('go'); } });
    trip.current = t; const id = window.setTimeout(() => { if (!on) return; if (t) t.begin(here.current); else setStep('none'); }, 0); return () => { on = false; window.clearTimeout(id); trip.current = null; t?.dispose(); store.dispose(); };
  }, [light]);
  const shown = useMemo(() => (kind ? THINGS.map((_, n) => n).filter(n => THINGS[n].kind === kind) : THINGS.map((_, n) => n)), [kind]);
  useEffect(() => { trip.current?.only(kind ? shown : null); }, [kind, shown, light]);
  const by = useCallback((d: number) => { const t = trip.current; if (t) t.to(t.next(d)); }, []);
  const go = useCallback((n: number, free = false) => { if (free) { setKind(null); trip.current?.only(null); } trip.current?.to(Math.min(LAST, Math.max(0, n))); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.stopPropagation(); if (open) { setOpen(false); close.current?.focus({ preventScroll: true }); } else onClose(); return; } if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return; if (e.key === '/') { e.preventDefault(); setOpen(true); return; }
    const d = ({ ArrowRight: 1, ArrowUp: 1, PageUp: 10, ArrowLeft: -1, ArrowDown: -1, PageDown: -10, Home: -9999, End: 9999 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); by(d); } };
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [by, onClose, open]);
  useEffect(() => { if (open) look.current?.focus(); }, [open]);
  const said = useDeferredValue(word.trim().toLowerCase()), found = useMemo(() => { if (!open) return []; const l = named(shown, said); return said && l.length < 6 ? [...l, ...shown.filter(n => !l.includes(n) && THINGS[n].t.toLowerCase().includes(said))] : l; }, [open, said, shown]);
  const t = THINGS[i], at = nearest(shown, i), down = shown[at] < i ? THINGS[shown[at]] : THINGS[shown[at - 1]], next = shown[at] > i ? THINGS[shown[at]] : THINGS[shown[at + 1]];
  return (
    <div className={css.scale} role="dialog" aria-label="From the smallest to the largest" data-testid="scale" data-step={step} data-at={t.id}>
      <div ref={box} className={css.stage} data-on={step === 'go' || undefined} />
      {step === 'wait' && <p className={css.wait} role="status">Building the first ones</p>}
      {step === 'none' && <section className={css.gate}><h2>From the smallest to the largest</h2><p className={css.big}>This browser would not draw it in 3D just now.</p><p>Close other tabs with 3D pictures, or restart the browser, and try again.</p></section>}
      <div className={css.top}>
        {step !== 'none' && <><button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}>{kind ? `Find in ${KINDS.find(k => k.id === kind)!.n.toLowerCase()}` : 'Find'}</button><button type="button" aria-pressed={light} onClick={() => { setStep('wait'); setLight(l => !l); }}>{light ? 'Less detail' : 'Full detail'}</button></>}
        <button ref={close} type="button" onClick={onClose}>Back to the Earth</button>
      </div>
      {open && <section className={css.find} aria-label="Find a thing">
        <input ref={look} type="search" value={word} onChange={e => setWord(e.target.value)} onKeyDown={e => { if (e.key !== 'Enter') return; const f = named(shown, word.trim().toLowerCase())[0] ?? found[0]; if (f !== undefined) { go(f); setOpen(false); } }} placeholder={`One of ${shown.length} things`} aria-label="Name of a thing" />
        <p className={css.kinds}><button type="button" aria-pressed={!kind} onClick={() => setKind(null)}>All</button>{KINDS.map(k => <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(kind === k.id ? null : k.id)}>{k.n}</button>)}</p>
        <ul>{found.map(n => <li key={THINGS[n].id}><button type="button" aria-current={n === i || undefined} onClick={() => { go(n); setOpen(false); }}><span>{THINGS[n].n}</span><em>{raised(sizeWords(THINGS[n].m))}</em></button></li>)}</ul>
        {!found.length && <p>Nothing here has that name.</p>}
      </section>}
      {step !== 'none' && <>
        {!open && <section className={css.card} key={t.id} data-testid="scale-card">
          <h2>{t.n}</h2><p className={css.size}>{raised(t.s)}</p><p className={css.lead}>{t.t}</p>
          <ul>{t.more.map(m => <li key={m}>{raised(m)}</li>)}</ul>
          <dl>{down && <div><dt>{down.n}</dt><dd>{howMany(down.m, t.m) === 'about as large' ? 'about as large' : raised(`${howMany(down.m, t.m)} in a row`)}</dd></div>}{next && <div><dt>{next.n}</dt><dd>{howMany(t.m, next.m) === 'about as large' ? 'about as large' : raised(`${howMany(t.m, next.m)} times as large`)}</dd></div>}</dl>
        </section>}
        <nav className={css.bar} aria-label="Sizes">
          <button type="button" aria-label="Smaller" disabled={!down} onClick={() => by(-1)}><Arrow d="M13 3L6 10l7 7" /></button>
          <div className={css.rail}>
            <p className={css.zones}>{SPANS.map(s => <button key={s.id} type="button" aria-pressed={t.zone === s.id} title={s.n} style={{ left: `${s.from * 100}%`, width: `${(s.end - s.from) * 100}%` }} onClick={() => go(kind ? shown[nearest(shown, s.first)] : s.first)}>{s.n}</button>)}</p>
            <input type="range" min={0} max={1} step={0.0005} value={RAIL[i]} aria-label="Size of the picture" aria-valuetext={`${t.n}, ${sizeWords(t.m)}`} onChange={e => { const n = atRail(Number(e.target.value)); go(kind ? shown[nearest(shown, n)] : n); }} />
            <div className={css.ticks} aria-hidden="true"><b style={{ left: `${Math.min(97, Math.max(3, RAIL[i] * 100))}%` }}>{power(STOPS[i])}</b></div>
          </div>
          <button type="button" aria-label="Larger" disabled={!next} onClick={() => by(1)}><Arrow d="M7 3l7 7-7 7" /></button>
        </nav></>}
    </div>
  );
}
