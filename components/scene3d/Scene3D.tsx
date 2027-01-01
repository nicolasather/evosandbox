'use client';

import { useEffect, useRef } from 'react';
import { getQuality, prefersReducedMotion } from '@/lib/perf';
import { sceneState } from '@/lib/scenefx/state';
import type { Live } from './live';

/* THE LIVING BACKGROUND: the place of the era, built in 3D and drawn in ink (world.ts, glsl.ts), behind the bench. SceneBackdrop puts it
   over its own drawing of the same place, which stays there for machines without WebGL, for players who prefer it, and while this loads.
   It keeps out of the way: about 30 pictures a second, none while another tab or window is in front, less sharp when the machine is
   slow, and a single still picture when that is not enough or the player asked for less motion. */
export function Scene3D({ place, active, found, onReady }: { place: string; active: boolean; /** what the player has made */ found?: ReadonlySet<string>; onReady: (ready: boolean) => void }) {
  const box = useRef<HTMLDivElement>(null), live = useRef<Live | null>(null), said = useRef(onReady), want = useRef(place), made = useRef(found), still = useRef(false);
  useEffect(() => { said.current = onReady; });
  const count = found?.size; // the set itself is the engine's own and stays the same object

  useEffect(() => {
    if (!active) return;
    const host = box.current; if (!host) return;
    let raf = 0, gone = false, again = 0, tries = 0, last = 0, slow = 0, lazy = false, scale = 1, px = 0, py = 0, tx = 0, ty = 0, fade = 0;
    const calm = prefersReducedMotion(), q = getQuality();
    const fit = () => live.current?.size(host.clientWidth || window.innerWidth, host.clientHeight || window.innerHeight, scale);
    const once = () => { const l = live.current; if (l && !gone) { fit(); l.frame(0.001); } };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop); const l = live.current; if (!l || document.hidden) { last = now; return; }
      const ms = now - last; if (ms < (lazy ? 62 : 30)) return; last = now;
      // a thin line has to stay thin: a slow machine first gets a slightly coarser picture, then fewer of them, then a still one in full sharpness
      if (ms > (lazy ? 120 : 52)) { slow += ms > 200 ? 5 : 1; if (slow > 14) { slow = 0; if (scale > 0.8) { scale = 0.8; fit(); } else if (!lazy) lazy = true; else { still.current = true; cancelAnimationFrame(raf); raf = 0; scale = 1; once(); return; } } } else slow = Math.max(0, slow - 1);
      px += (tx - px) * 0.07; py += (ty - py) * 0.07; l.point(px, py); l.frame(Math.min(0.08, ms / 1000));
    };
    const go = () => { if (!raf && !calm && !still.current) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    /** another place: this one fades into the page, the next one out of it */
    const change = () => { const l = live.current; if (!l || l.place?.id === want.current) return; host.classList.remove('on'); window.clearTimeout(fade); fade = window.setTimeout(() => { if (gone) return; l.show(want.current); once(); host.classList.add('on'); }, 520); };
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { tx = (e.clientX / window.innerWidth - 0.5) * 2; ty = (e.clientY / window.innerHeight - 0.5) * 2; } };
    const redress = () => { live.current?.dress(); if (!raf) once(); };
    const theme = new MutationObserver(redress); theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const resize = () => { fit(); if (!raf) once(); };
    const grown = () => { if (!raf) { const l = live.current; if (l) { fit(); l.frame(2); l.frame(0.001); } } }; // a still picture shows it finished
    host.addEventListener('evo:grown', grown); host.addEventListener('evo:place', change); window.addEventListener('pointermove', move, { passive: true }); const fits = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize); fits?.observe(host);
    /* a lost context (too many of them, a driver reset): the drawing takes over, and the place comes back when the card has room */
    const start = async () => {
      try {
        if (!live.current) { const [{ Live }, { bringDrawn }] = await Promise.all([import('./live'), import('@/components/people/folk')]); await Promise.race([bringDrawn(), new Promise(r => window.setTimeout(r, 6000))]); if (gone) return; const l = new Live(q !== 'high'); live.current = l; l.canvas.addEventListener('webglcontextlost', () => { if (live.current !== l) return; live.current = null; sceneState.touch = null; cancelAnimationFrame(raf); raf = 0; said.current(false); host.classList.remove('on'); l.canvas.remove(); if (tries++ < 2) again = window.setTimeout(() => { if (!gone) void start(); }, 2500); }); host.appendChild(l.canvas); if (made.current) l.grow(made.current); l.show(want.current); l.dress(); await l.warm(); if (gone || !live.current) return; }
        fit(); live.current.frame(0.016); requestAnimationFrame(() => { if (!gone) { host.classList.add('on'); said.current(true); } });
        sceneState.touch = (x, y) => { const l = live.current; if (!l) return null; const hit = l.touch(x, y); if (!raf) once(); return hit; };
        change(); go();
      } catch { said.current(false); } // no WebGL here: the drawing stays
    };
    void start();
    return () => { gone = true; cancelAnimationFrame(raf); window.clearTimeout(fade); window.clearTimeout(again); theme.disconnect(); host.removeEventListener('evo:place', change); host.removeEventListener('evo:grown', grown); window.removeEventListener('pointermove', move); fits?.disconnect(); sceneState.touch = null; host.classList.remove('on'); /* switched off, the last picture must not stay over the drawings: with it there the player could not see the background change (01/01/2027) */ };
  }, [active]);

  useEffect(() => { want.current = place; box.current?.dispatchEvent(new Event('evo:place')); }, [place]);
  useEffect(() => { made.current = found; if (found && live.current?.grow(found)) box.current?.dispatchEvent(new Event('evo:grown')); }, [found, count]);
  // the graphics card gets its memory back when the workspace is left for good
  useEffect(() => () => { live.current?.dispose(); live.current = null; }, []);
  return <div ref={box} className="scene-3d" />;
}
