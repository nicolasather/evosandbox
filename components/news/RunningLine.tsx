'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import css from './NewsTicker.module.css';

/* THE LINE THAT RUNS (owner, 30/12/2026): headlines pass by from right to left without ever stopping, the way a news channel does it. It is a belt: what
   has left on the left is taken off, the next one is put on at the right, so it never comes to an end and never jumps. It slows down under the pointer, and
   when something has just happened everything that is not on screen yet is dropped and the belt hurries until the new one is in sight. */

/** px a second, slow enough to read */
const PACE = 92, HURRY = 1150, GAP = 46, AHEAD = 260;

export interface Passing { key: string; /** has just happened */ fresh?: boolean; node: ReactNode; onPick?: () => void; title?: string }

export function RunningLine({ next, urgent, paused, back }: {
  /** the next one for the belt; asked for whenever there is room */ next: () => Passing | null;
  /** something that has just happened: goes to the front */ urgent: Passing | null;
  paused: boolean; /** the other way round: somebody has lost their compass */ back?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null), belt = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<Passing[]>([]);
  const m = useRef({ x: 0, v: PACE, widths: [] as number[], off: 0, room: 0, rush: false, asked: false });
  const ask = useRef(next); useEffect(() => { ask.current = next; }, [next]);
  const hold = useRef(paused); useEffect(() => { hold.current = paused; }, [paused]);
  const place = useCallback(() => { const b = belt.current, q = m.current; if (b) b.style.transform = `translate3d(${(back ? -q.x : q.x).toFixed(1)}px,0,0)`; }, [back]);

  // what was taken off on the left has to be made up for in the very same picture
  useLayoutEffect(() => {
    const q = m.current, b = belt.current; if (!b) return;
    q.room = box.current?.clientWidth ?? 0; q.widths = Array.from(b.children, c => (c as HTMLElement).offsetWidth + GAP); q.x += q.off; q.off = 0; q.asked = false; place();
  }, [on, place]);

  // the first ones come from the right, already half way in
  useEffect(() => { m.current.x = (box.current?.clientWidth ?? 0) * 0.4; const first = [ask.current(), ask.current(), ask.current()].filter((p): p is Passing => !!p); setOn(first); }, []);

  const last = useRef<string | null>(null);
  useEffect(() => {
    if (!urgent || urgent.key === last.current) return; last.current = urgent.key;
    const q = m.current; let x = q.x, keep = 0; for (const w of q.widths) { if (x > q.room - 40) break; x += w; keep++; }
    q.rush = q.room > 0; setOn(o => [...o.slice(0, Math.max(keep, o.length ? 1 : 0)).filter(p => p.key !== urgent.key), urgent]);
  }, [urgent]);

  useEffect(() => {
    let raf = 0, t0 = 0;
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame); const dt = Math.min(0.05, t0 ? (t - t0) / 1000 : 0), q = m.current; t0 = t; if (!q.widths.length || !q.room) return;
      const total = q.widths.reduce((a, w) => a + w, 0), lastLeft = q.x + total - (q.widths[q.widths.length - 1] ?? 0);
      if (q.rush && lastLeft < q.room * 0.42) q.rush = false;
      const to = hold.current && !q.rush ? 0 : q.rush ? HURRY : PACE; q.v += (to - q.v) * (1 - Math.exp(-dt * (q.rush ? 9 : 5))); q.x -= q.v * dt; place();
      if (q.asked) return;
      const gone = q.x + q.widths[0] < -20 && q.widths.length > 1, room = q.x + total < q.room + AHEAD;
      if (gone || room) { q.asked = true; if (gone) q.off += q.widths[0]; const n = room ? ask.current() : null; setOn(o => { const l = gone ? o.slice(1) : o; return n ? [...l, l.some(p => p.key === n.key) ? { ...n, key: `${n.key}~${Math.round(t)}` } : n] : gone ? l : [...l]; }); }
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [place]);
  useEffect(() => { const el = box.current; if (!el || typeof ResizeObserver === 'undefined') return; const ro = new ResizeObserver(() => { m.current.room = el.clientWidth; }); ro.observe(el); return () => ro.disconnect(); }, []);

  return (
    <div ref={box} className={css.run} data-back={back || undefined} data-testid="news-run">
      <div ref={belt} className={css.belt}>
        {on.map(p => <button key={p.key} type="button" className={css.pass} data-fresh={p.fresh || undefined} title={p.title} onClick={p.onPick}>{p.fresh && <b>Just in</b>}{p.node}</button>)}
      </div>
    </div>
  );
}
