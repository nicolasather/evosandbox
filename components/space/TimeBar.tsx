'use client';
import { useEffect, useRef, useState } from 'react';
import css from './TimeBar.module.css';

/* The bar of time, shared by the Earth and the Timeline: one long track, names big enough to read, and the moment itself in large
   letters above the handle. Values run from 0 (the beginning) to 1 (the present). */

export interface TimeStop { at: number; text: string; /** the age it marks */ era?: string }
/** a moment marked above the track; a click goes there */
export interface TimeMark { id: string; at: number; text: string }
export function TimeBar({ value, stops, first, last, bubble, away, label, valueText, onChange, band, marks, turn, hush, home, solid, skip }: {
  value: number; stops: readonly TimeStop[]; first: string; last: string;
  /** the large letters over the handle */
  bubble: string;
  /** not at the end: shown in the accent colour */
  away: boolean; label: string; valueText: string; onChange: (v: number) => void;
  /** a stretch of time: when an animal lived */ band?: { from: number; to: number; text: string };
  marks?: readonly TimeMark[];
  /** the way to the other half of time; `lead`: small, at the left end of the bar, where the earlier time lies; `end`: at the right end, where the later time lies */ turn?: { text: string; onClick: () => void; lead?: boolean; end?: boolean };
  /** where the present stands when the bar goes on beyond it; else it is the end */ home?: number;
  /** a stretch where nothing lies: the arrow keys step over it */ skip?: readonly [number, number] | null;
  /** it lies in a groove and has a knob to take hold of: the Timeline */ solid?: boolean;
  /** on a narrow screen it makes room for what is looked at */ hush?: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null), held = useRef(false), [px, setPx] = useState(0);
  useEffect(() => { const el = bar.current; if (!el || typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => setPx(Math.round(el.clientWidth / 40) * 40)); o.observe(el); return () => o.disconnect(); }, []);
  const names = px > 0 && px < 1050 ? fitStops(stops, first, last, px) : stops;
  const pick = (e: React.PointerEvent) => { const r = bar.current!.getBoundingClientRect(); onChange(Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1)))); };
  const onKey = (e: React.KeyboardEvent) => {
    let to = { ArrowLeft: value - 0.01, ArrowDown: value - 0.01, ArrowRight: value + 0.01, ArrowUp: value + 0.01, PageDown: value - 0.1, PageUp: value + 0.1, Home: 0, End: 1 }[e.key] ?? (e.key === 'Escape' && away ? home ?? 1 : undefined);
    if (to === undefined) return; if (skip && to > skip[0] + 1e-6 && to < skip[1] - 1e-6) to = to > value ? skip[1] : skip[0];
    onChange(Math.min(1, Math.max(0, to))); e.preventDefault(); e.stopPropagation();
  };
  const x = `${value * 100}%`;
  return (
    <div className={css.time} data-away={away || undefined} data-hush={hush || undefined} data-solid={solid || undefined} data-lead={turn?.lead || undefined} data-end={turn?.end || undefined}>
      {turn && <button type="button" className={turn.lead ? css.lead : turn.end ? css.end : css.turn} data-turn="" onClick={turn.onClick}>{turn.text}</button>}
      <div ref={bar} className={css.bar} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-valuetext={valueText}
        onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); held.current = true; pick(e); }} onPointerMove={e => { if (held.current) pick(e); }}
        onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }} onKeyDown={onKey}>
        <i /><i className={css.fill} style={{ width: x }} />
        {band && <u className={css.band} style={{ left: `${band.from * 100}%`, width: `${Math.max(0.7, (band.to - band.from) * 100)}%` }} data-side={band.from > 0.7 ? 'end' : undefined}><b>{band.text}</b></u>}
        {marks?.map(m => <button key={m.id} type="button" className={css.mark} style={{ left: `${m.at * 100}%` }} title={m.text} aria-label={`Go to: ${m.text}`} onPointerDown={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()} onClick={() => onChange(m.at)} />)}
        <span className={css.first} data-on={value < 0.004 || undefined}>{first}</span>
        {names.map(m => <span key={m.text} data-era={m.era} style={{ left: `${m.at * 100}%` }} data-on={value >= m.at - 1e-9 || undefined}>{m.text}</span>)}
        <span className={css.last} data-on={(home === undefined ? !away : value > 0.996) || undefined}>{last}</span>
        <em style={{ left: x }}><b data-side={value > 0.86 ? 'end' : value < 0.12 ? 'start' : undefined}>{bubble}</b></em>
      </div>
    </div>
  );
}
/** Names that fit side by side: judged by their length on a bar of so many px, clear of the words at both ends. */
export function fitStops(all: readonly TimeStop[], first: string, last: string, px = 1050): TimeStop[] {
  const wide = (t: string) => ((t.length * 0.0084 + 0.012) * 1050) / px, out: TimeStop[] = [];
  for (const s of all) if (s.at - wide(s.text) / 2 > wide(first) && s.at + wide(s.text) / 2 < 1 - wide(last) && out.every(o => Math.abs(o.at - s.at) > (wide(o.text) + wide(s.text)) / 2)) out.push(s);
  return out;
}
