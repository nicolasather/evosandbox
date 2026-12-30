'use client';
import { useEffect, useLayoutEffect, useRef } from 'react';

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A figure that runs up to its value whenever `run` changes to something that counts (a page opens). Only the first number in the text
 *  moves; the words around it stand still, and a value that changes later is simply there. */
export function Count({ text, run }: { text: string; run: number | boolean }) {
  const el = useRef<HTMLSpanElement>(null), now = useRef(text); useEffect(() => { now.current = text; }, [text]);
  useLayoutEffect(() => {
    const e = el.current, m = /\d[\d,]*(\.\d+)?/.exec(now.current); if (!run || !e || !m || reduced()) return;
    const to = Number(m[0].replace(/,/g, '')), places = m[1] ? m[1].length - 1 : 0, comma = m[0].includes(','), t0 = performance.now(), start = now.current; let raf = 0;
    const step = (t: number) => {
      if (now.current !== start) { e.textContent = now.current; return; }
      const p = Math.min(1, Math.max(0, t - t0) / 1100), v = to * (1 - (1 - p) ** 3);
      e.textContent = p >= 1 ? start : start.slice(0, m.index) + (comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(places)) + start.slice(m.index + m[0].length);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    step(t0); /* from nothing at once: the end is never seen before the start */ return () => { cancelAnimationFrame(raf); e.textContent = now.current; };
  }, [run]);
  return <span ref={el}>{text}</span>;
}
