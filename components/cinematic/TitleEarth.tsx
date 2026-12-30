'use client';

import { useEffect, useRef } from 'react';
import { getQuality, prefersReducedMotion } from '@/lib/perf';
import { Limb } from '@/lib/intro/limb';

/* The Earth behind the title (lib/intro/limb.ts). The box itself is painted by app/_museum.css, so there is something from the first moment on,
   and also where the graphics card says no. The canvas is made here and not by React: a canvas whose picture was given back can never draw again. */
export function TitleEarth() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const cv = document.createElement('canvas'); el.appendChild(cv);
    let limb: Limb | null = null; try { limb = Limb.make(cv, getQuality(), prefersReducedMotion()); } catch { limb = null; }
    if (!limb) { cv.remove(); return; }
    const l = limb; el.dataset.live = '';
    const move = (e: PointerEvent) => { if (e.pointerType !== 'touch') l.look((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); };
    const fit = () => l.resize(); window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('resize', fit);
    return () => { delete el.dataset.live; window.removeEventListener('pointermove', move); window.removeEventListener('resize', fit); l.dispose(); };
  }, []);
  return <div ref={box} className="landing-limb" aria-hidden="true" />;
}
