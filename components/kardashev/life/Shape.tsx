'use client';
import { useEffect, useRef } from 'react';
import { drawShape, hasShape, shapeSize } from '../silhouettes';

/* The drawn animal (components/kardashev/silhouettes), on a small canvas of its own. */
export interface Figure { shape: string; size: readonly [string, number]; flip?: boolean; faint?: boolean }

/** One animal, as large as the box allows. */
export function Shape({ shape, size = ['l', 1], w, h, className }: { shape: string; size?: readonly [string, number]; w: number; h: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current, g = cv?.getContext('2d'); if (!cv || !g || !hasShape(shape)) return; const d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const s = shapeSize(shape, size[0], size[1]), k = Math.min((w - 6) / s.w, (h - 6) / s.h); drawShape(g, shape, (w - s.w * k) / 2, h - (h - s.h * k) / 2, s.scale * k);
  }, [shape, size, w, h]);
  return <canvas ref={ref} className={className} style={{ width: w, height: h }} aria-hidden="true" />;
}

/** Several side by side on one ground, all to the same scale, with a person beside them. */
export function Lineup({ figures, h = 190 }: { figures: readonly Figure[]; h?: number }) {
  const ref = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cv = ref.current, el = box.current, g = cv?.getContext('2d'); if (!cv || !el || !g) return;
    const paint = () => {
      const w = el.clientWidth || 300, d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const all = [...figures.filter(f => hasShape(f.shape)), { shape: 'apeman', size: ['t', 1.75] as const, faint: true }].map(f => ({ f, s: shapeSize(f.shape, f.size[0], f.size[1]) }));
      const gap = 18, wide = all.reduce((q, a) => q + a.s.w, 0), tall = Math.max(...all.map(a => a.s.h)), k = Math.min((w - gap * (all.length + 1)) / wide, (h - 30) / tall); let x = (w - wide * k - gap * (all.length - 1)) / 2; const ground = h - 16;
      g.strokeStyle = 'rgba(233,229,221,.4)'; g.beginPath(); g.moveTo(0, ground + 0.5); g.lineTo(w, ground + 0.5); g.stroke();
      for (const { f, s } of all) { g.globalAlpha = f.faint ? 0.62 : 1; if (s.h * k > 2.5) drawShape(g, f.shape, x, ground, s.scale * k); else { g.fillStyle = '#f3cf9d'; g.beginPath(); g.arc(x + (s.w * k) / 2, ground - 2, 2, 0, 7); g.fill(); } x += s.w * k + gap; } g.globalAlpha = 1;
    };
    paint(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(paint); o.observe(el); return () => o.disconnect();
  }, [figures, h]);
  return <div ref={box} style={{ height: h }}><canvas ref={ref} style={{ width: '100%', height: h, display: 'block' }} aria-hidden="true" /></div>;
}
