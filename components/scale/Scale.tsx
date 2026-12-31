'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { lowDetail } from '@/lib/perf';
import { howMany, sizeWords, STOPS, THINGS, ZONES } from '@/lib/scale/things';
import { createJourney, type Journey } from './journey';
import { bytesOf, fetchStock, haveAll, megabytes, PACKS, type Pack } from './packs';
import css from './Scale.module.css';

/* FROM THE PLANCK LENGTH TO WHAT LIES OUTSIDE (owner, 31/12/2026). First a page that says what will be loaded and how far it is; then the journey, one thing
   at a time, with what there is to know beside it. Words and sizes: lib/scale/things. What is measured and what is only thought: /notice. */
const LAST = THINGS.length - 1, LOW = STOPS[0], HIGH = STOPS[LAST], START = THINGS.findIndex(t => t.id === 'person'), at = (z: number) => ((z - LOW) / (HIGH - LOW)) * 100;
const SPANS = ZONES.map(z => { const l = THINGS.map((t, i) => (t.zone === z.id ? i : -1)).filter(i => i >= 0), a = l[0], b = l[l.length - 1]; return { ...z, first: a, from: a ? (STOPS[a - 1] + STOPS[a]) / 2 : LOW, to: b < LAST ? (STOPS[b] + STOPS[b + 1]) / 2 : HIGH }; });
const TOTAL = PACKS.reduce((s, p) => s + bytesOf(p), 0), UP: Record<string, string> = { '-': '\u207b', 0: '\u2070', 1: '\u00b9', 2: '\u00b2', 3: '\u00b3', 4: '\u2074', 5: '\u2075', 6: '\u2076', 7: '\u2077', 8: '\u2078', 9: '\u2079' };
/** 10^-3 with small raised figures */
const raised = (s: string) => s.replace(/\^(-?\d+)/g, (_, n: string) => [...n].map(c => UP[c]).join('')), power = (z: number) => raised(`10^${Math.round(z)} m`);
type Step = 'ask' | 'load' | 'go' | 'none';

export function Scale({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), trip = useRef<Journey | null>(null), end = useRef<(() => void) | null>(null), close = useRef<HTMLButtonElement>(null);
  const [step, setStep] = useState<Step>('ask'), [light, setLight] = useState(() => lowDetail()), [here, setHere] = useState(false), [got, setGot] = useState<Record<Pack['id'], number>>({ photos: 0, animals: 0 }), [made, setMade] = useState(0), [i, setI] = useState(START), [z, setZ] = useState(STOPS[START]), [fact, setFact] = useState(7);
  useEffect(() => { close.current?.focus({ preventScroll: true }); let on = true; void haveAll().then(v => { if (on) setHere(v); }); return () => { on = false; end.current?.(); }; }, []);
  const go = useCallback((n: number) => trip.current?.to(Math.min(LAST, Math.max(0, n))), []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); return; } if (step !== 'go') return; const d = ({ ArrowRight: 1, ArrowUp: 1, PageUp: 4, ArrowLeft: -1, ArrowDown: -1, PageDown: -4, Home: -99, End: 99 } as Record<string, number>)[e.key]; if (d) { e.preventDefault(); go(i + d); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [i, step, go, onClose]);
  useEffect(() => { if (step !== 'load') return; const t = window.setInterval(() => setFact(f => f + 11), 6500); return () => window.clearInterval(t); }, [step]);
  const begin = async () => {
    setStep('load'); const stop = new AbortController(); let stock: Awaited<ReturnType<typeof fetchStock>> | null = null; end.current = () => { stop.abort(); trip.current?.dispose(); trip.current = null; stock?.dispose(); stock = null; };
    try { stock = await fetchStock((p, n) => setGot(g => ({ ...g, [p]: n })), stop.signal); } catch { if (!stop.signal.aborted) setStep('none'); return; }
    if (stop.signal.aborted || !box.current) { stock.dispose(); return; }
    trip.current = createJourney(box.current, stock, light, { at: (n, v) => { setI(n); setZ(v); }, lost: () => setStep('none') }); if (!trip.current) { setStep('none'); return; }
    await trip.current.build(setMade, stop.signal); if (stop.signal.aborted) return; trip.current?.begin(START); setStep('go');
  };
  const t = THINGS[i], down = THINGS[i - 1], next = THINGS[i + 1], rows = [...PACKS.map(p => ({ n: p.n, all: bytesOf(p), now: got[p.id], say: megabytes(bytesOf(p)) })), { n: `${THINGS.length} models, built on your own computer`, all: THINGS.length, now: made, say: step === 'load' ? `${made} of ${THINGS.length}` : 'nothing to load' }], part = (got.photos + got.animals) / TOTAL * 0.45 + (made / THINGS.length) * 0.55, line = THINGS[(fact * 7) % THINGS.length];
  return (
    <div className={css.scale} role="dialog" aria-label="From the smallest to the largest" data-testid="scale" data-step={step} data-at={t.id}>
      <div ref={box} className={css.stage} data-on={step === 'go' || undefined} />
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      {step !== 'go' && <section className={css.gate}>
        <h2>From the smallest to the largest</h2>
        {step === 'none' ? <><p className={css.big}>This browser would not draw it in 3D just now.</p><p>Close other tabs with 3D pictures, or restart the browser, and try again.</p><p className={css.acts}><button type="button" className={css.main} onClick={() => { end.current?.(); setMade(0); setGot({ photos: 0, animals: 0 }); setStep('ask'); }}>Try again</button></p></> : <>
          <p className={css.big}>From the Planck length, through atoms, cells, you, worlds and galaxies, to the edge of what we can see, and out of it.</p>
          <ul>{rows.map(r => <li key={r.n} data-done={r.now >= r.all || undefined}><span>{r.n}</span><em>{here && r.all > 999 && step === 'ask' ? 'already here' : r.say}</em>{step === 'load' && <i aria-hidden="true"><u style={{ width: `${(r.now / r.all) * 100}%` }} /></i>}</li>)}</ul>
          {step === 'ask' ? <>
            <fieldset className={css.how}><legend>Detail</legend><button type="button" aria-pressed={!light} onClick={() => setLight(false)}>Full</button><button type="button" aria-pressed={light} onClick={() => setLight(true)}>Light, for a slower computer</button></fieldset>
            <p className={css.acts}><button type="button" className={css.main} onClick={() => void begin()}>{here ? 'Start' : `Download ${megabytes(TOTAL)} and start`}</button></p>
          </> : <div className={css.wait} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(part * 100)}><b>{Math.round(part * 100)}%</b><p key={line.id}><strong>{line.n}</strong>{raised(line.more[fact % line.more.length])}</p></div>}</>}
      </section>}
      {step === 'go' && <>
        <section className={css.card} key={t.id} data-testid="scale-card">
          <h2>{t.n}</h2><p className={css.size}>{t.s}</p><p className={css.lead}>{t.t}</p>
          <ul>{t.more.map(m => <li key={m}>{raised(m)}</li>)}</ul>
          <dl>{down && <div><dt>{down.n}</dt><dd>{howMany(down.m, t.m) === 'about as large' ? 'about as large' : raised(`${howMany(down.m, t.m)} in a row`)}</dd></div>}{next && <div><dt>{next.n}</dt><dd>{howMany(t.m, next.m) === 'about as large' ? 'about as large' : raised(`${howMany(t.m, next.m)} times as large`)}</dd></div>}</dl>
        </section>
        <nav className={css.bar} aria-label="Sizes">
          <button type="button" aria-label="Smaller" disabled={i === 0} onClick={() => go(i - 1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3L6 10l7 7" /></svg></button>
          <div className={css.rail}>
            <p className={css.zones}>{SPANS.map(s => <button key={s.id} type="button" aria-pressed={t.zone === s.id} style={{ left: `${at(s.from)}%`, width: `${at(s.to) - at(s.from)}%` }} onClick={() => go(s.first)}>{s.n}</button>)}</p>
            <input type="range" min={LOW} max={HIGH} step={0.01} value={z} aria-label="Size of the picture" aria-valuetext={`${t.n}, ${sizeWords(t.m)}`} onChange={e => trip.current?.slide(Number(e.target.value))} />
            <div className={css.ticks} aria-hidden="true">{THINGS.map((q, n) => <i key={q.id} data-on={n === i || undefined} style={{ left: `${at(STOPS[n])}%` }} />)}<b style={{ left: `${Math.min(97, Math.max(3, at(z)))}%` }}>{power(z)}</b></div>
          </div>
          <button type="button" aria-label="Larger" disabled={i === LAST} onClick={() => go(i + 1)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3l7 7-7 7" /></svg></button>
        </nav></>}
    </div>
  );
}
