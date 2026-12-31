'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { people } from '@/lib/kardashev/story';
import { yearText } from '@/lib/kardashev';
import { aliveAt, crowdSure, crowdWords, fewAt, H, paintCrowd, shareAt, spreadAt, toHeat, townsAt, W } from '@/lib/earth/crowd';
import { earthHost } from './host';
import css from './Crowd.module.css';

/* The map of people over the globe, and what stands beside it: how to read the colours, where most people live, and how many there are at the place the
   hand points at. It follows the bar of time, back to the first people and on to the far future. */

const MARKS: readonly [string, number][] = [['1 in 100', 0.01], ['1', 1], ['10', 10], ['100', 100], ['1,000', 1000]], FEW: typeof MARKS = [['1 in 10,000', 0.0001], ['1 in 100', 0.01], ['1', 1], ['10', 10]];
/** a year this near to the last one is not painted again (the bar is slid through many of them) */
const same = (a: number, b: number) => a === b || Math.abs(a - b) < Math.max(0.6, Math.abs(2030 - b) * 0.0015);

const wordsAt = (data: Uint8Array, at: { lat: number; lon: number }, year: number): string => crowdWords(data, at.lat, at.lon, fewAt(year), spreadAt(year), earthHost().scene?.landAt(at.lat, at.lon) ?? undefined);

export function Crowd({ year, ready, onClose }: { year: number; /** the Earth can be drawn on */ ready: boolean; onClose: () => void }) {
  const [data] = useState(() => new Uint8Array(W * H * 2)), painted = useRef<number | null>(null), year0 = useRef(year), tip = useRef<HTMLParagraphElement>(null), spot = useRef<{ lat: number; lon: number } | null>(null);
  const share = useMemo(() => shareAt(year), [year]), all = useMemo(() => aliveAt(year), [year]), few = fewAt(year);
  useEffect(() => {
    if (!ready || (painted.current !== null && same(painted.current, year))) return;
    // one painting for each picture on the screen at most
    const raf = requestAnimationFrame(() => { painted.current = year; paintCrowd(year, data); if (spot.current && tip.current) tip.current.textContent = wordsAt(data, spot.current, year); earthHost().scene?.setCrowd({ data, w: W, h: H, towns: townsAt(year), spread: spreadAt(year) }); });
    return () => cancelAnimationFrame(raf);
  }, [year, ready, data]);
  useEffect(() => {
    if (!ready) return; const host = earthHost();
    host.onPoint = at => { spot.current = at; const el = tip.current; if (!el) return; if (!at) { el.style.opacity = '0'; return; } el.textContent = wordsAt(data, at, painted.current ?? year0.current); el.style.opacity = '1'; el.style.transform = `translate3d(${at.x.toFixed(0)}px, ${at.y.toFixed(0)}px, 0)`; };
    return () => { host.onPoint = null; host.scene?.setCrowd(null); painted.current = null; };
  }, [ready, data]);
  return (
    <>
      <p ref={tip} className={css.tip} aria-hidden="true" />
      <section className={css.box} data-testid="crowd" aria-label="Map of where people live">
        <header><h3>Where people live</h3><button type="button" onClick={onClose}>Close</button></header>
        <p className={css.year}>{Math.abs(year - 2025) < 2 ? 'Today' : `Around ${yearText(year)}`}: <b>{year < 1 ? `about ${people(all)}` : people(all)}</b> on the Earth</p>
        <div className={css.scale} role="img" aria-label={few ? 'Green: hardly anybody. Yellow: one to a square kilometre. Red: ten and more.' : 'Green: hardly anybody. Yellow: a hundred to a square kilometre. Red: a thousand and more.'}><i /><ol>{(few ? FEW : MARKS).map(([t, d]) => <li key={t} style={{ left: `${toHeat(d, few) * 100}%` }}>{t}</li>)}</ol><p>people to a square kilometre</p></div>
        <ol className={css.share}>{share.slice(0, 6).map(q => <li key={q.n}><span>{q.n}</span><i aria-hidden="true"><u style={{ width: `${(q.share / share[0].share) * 100}%` }} /></i><em>{q.share < 0.1 ? (q.share * 100).toFixed(1).replace(/\.0$/, '') : Math.round(q.share * 100)}%</em></li>)}</ol>
        {crowdSure(year) && <p className={css.sure}>{crowdSure(year)}.</p>}
      </section>
    </>
  );
}
