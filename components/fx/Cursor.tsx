'use client';

import { useEffect, useRef } from 'react';

/* ============================================================================
   CURSOR — a minimal custom pointer for fine-pointer, motion-allowed visitors.

   States: default (tiny dot) · begin (the BEGIN label) · look (an archive card, a timeline point) · text (hovering interactive text) · drag
   (hovering something you can pick up) · dragging (a native HTML5 drag is in
   flight) · craft (both bench slots are loaded — hovering the combine point
   confirms the pairing). Everything else keeps its own native cursor: touch
   devices and prefers-reduced-motion never see this component do anything.

   Plain DOM, one rAF loop, no React state — same discipline as lib/fx.ts.
   ========================================================================== */

const TEXT_SEL = 'a, button, input, textarea, [role="tab"], [role="button"], .tab, .chip, .LineHoverLink, summary';
const DRAG_SEL = '[draggable="true"], .item, .p3d, .wb';
// a thing to look at rather than pick up: archive cards, timeline points, route pills
const LOOK_SEL = '.card, #v-time button, .pill, .path-chain li button';
/* In the crafting tab (and in a race, which is played on the same bench) the pointer is a hand. It points at what is pressed, opens over what
   can be picked up, and closes round it. Drawn here, so it can change its grip without waiting for anything to load.
   The tip of the finger, or the middle of the palm, stands on the very spot of the pointer (app/_reactive-fx.css). */
const SKIN = '#e9c6a0', SHADE = '#c99a6e', INK = '#24160d', NAIL = '#f8e4cd';
const HANDS = `<svg viewBox="0 0 48 52" width="48" height="52" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g class="h-point"><path d="M13.2 29V7.4c0-4.3 6.4-4.3 6.4 0V20.6c.3-3.7 5.9-3.5 5.9.2v1.4c.4-3.5 5.8-3.2 5.8.5v1.6c.4-3.1 5.2-2.7 5.2.9v8.6c0 4-1.6 6.2-2.4 8.7V50H17.4v-6.2c-2.8-1.7-4.6-4-6.4-7l-5-7.6c-2.2-3.6 1.9-6.4 4.7-3.5z" fill="${SKIN}" stroke="${INK}" stroke-width="1.9"/><path d="M34.2 34c-.6 5-5 8.600-11 8.800M19.600 20.800v7.400M25.500 22.400v6.200M31.300 24.400v4.800" stroke="${SHADE}" stroke-width="1.500"/><path d="M14.900 7.800c0-2.100 3-2.100 3 0v2.500h-3z" fill="${NAIL}"/></g>
<g class="h-open"><path d="M10.800 28.500V14.700c0-3.700 5.500-3.700 5.500 0V9.200c0-3.900 5.700-3.900 5.700 0V8.600c0-3.900 5.700-3.900 5.700 0v2c0-3.700 5.500-3.700 5.500 0V21c1.400-4.200 7-3 5.700 1.200l-3.200 10.300c-.9 3-2.100 5.300-3.300 7.400V50H16.200v-7.600c-3-2.600-5.400-7.600-5.400-13.900z" transform="rotate(-6 24 28)" fill="${SKIN}" stroke="${INK}" stroke-width="1.900"/><path d="M16.300 15v9M22 11v12.500M27.700 11.500V24M14.500 31c4-2.500 12-2.500 16 1.500M16.500 36.500c3.500-1.600 8-1.300 10.500.6" transform="rotate(-6 24 28)" stroke="${SHADE}" stroke-width="1.500"/></g>
<g class="h-grab"><path d="M10.400 27v-4.600c0-3.800 5.600-4 5.900-.3.100-4.600 6-4.600 6.200-.3.200-4.400 6-4.300 6.200.2.300-3.900 5.900-3.700 5.900.6v11.600c0 3.500-1.200 5.900-2.200 8.200V50H15.800v-7c-3.800-2.500-6.900-6.500-7.300-11.200-.2-2.400.6-4 1.900-4.800z" fill="${SKIN}" stroke="${INK}" stroke-width="1.900"/><path d="M16.300 22.500v6M22.500 22v6.500M28.700 22.500v6" stroke="${INK}" stroke-width="1.500"/><path d="M10.200 30.500c4.500-1.800 9-.7 13.300 1.300 3.300 1.600 2 5.700-1.500 4.900-2.500-.6-4.700-1.200-7-1" fill="${SKIN}" stroke="${INK}" stroke-width="1.700"/><path d="M32 35c-.6 3.600-3.500 6.200-7.500 6.700" stroke="${SHADE}" stroke-width="1.500"/></g></svg>`;
const BEGIN_SEL = '#begin, .begin, .begin-alt';

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const el = ref.current;
    if (!el) return;
    document.documentElement.classList.add('has-cursor');

    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    let raf = 0;

    // pointer position for CSS parallax (−1…1), written once per frame, on the one layer that reads it (on <html> it would make
    // the browser restyle the whole page at every move)
    let ground: HTMLElement | null = null;
    let pRaf = 0;
    const setP = () => {
      pRaf = 0;
      if (!ground?.isConnected) ground = document.getElementById('ground');
      ground?.style.setProperty('--mx', ((x / window.innerWidth) * 2 - 1).toFixed(3));
      ground?.style.setProperty('--my', ((y / window.innerHeight) * 2 - 1).toFixed(3));
    };
    let state = '';
    let dragging = false, down = false;
    /** the bench is in front of the player, and the title is not */
    const crafting = () => !!document.querySelector('#v-work.on') && !document.querySelector('#landing:not(.gone)');

    const setState = (next: string) => {
      if (next === state) return;
      if (state) el.classList.remove(state);
      if (next) el.classList.add(next);
      state = next;
    };

    const paint = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      el.classList.add('on');
      if (!pRaf) pRaf = requestAnimationFrame(setP);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });

      const t = e.target as Element | null, hand = crafting();
      if (hand !== el.classList.contains('hand')) el.classList.toggle('hand', hand);
      if (dragging || document.querySelector('.wb-held') || (hand && down && t?.closest(DRAG_SEL))) { setState('dragging'); return; }
      if (t?.closest(BEGIN_SEL)) { setState('begin'); return; }
      if (t?.closest(LOOK_SEL)) { setState('look'); return; }
      const charging = !!document.querySelector('.slots.charged');
      if (charging && t?.closest('.slot-op, .slots')) { setState('craft'); return; }
      if (t?.closest(DRAG_SEL)) { setState('drag'); return; }
      if (t?.closest(TEXT_SEL)) { setState('text'); return; }
      setState('');
    };

    /* What is under a pointer that is not moving can change by itself (the BEGIN button leaves, a panel opens). Look again now and
       then, or the frame of a button that is gone stays hanging in the middle of the game. */
    const recheck = window.setInterval(() => {
      if ((!state && crafting() === el.classList.contains('hand')) || dragging || document.hidden || !el.classList.contains('on')) return;
      const t = document.elementFromPoint(x, y);
      if (t) onMove({ clientX: x, clientY: y, target: t } as unknown as PointerEvent);
    }, 250);

    const onDown = (e: PointerEvent) => { down = true; el.classList.add('press'); onMove(e); }, onUp = (e: PointerEvent) => { down = false; el.classList.remove('press'); onMove(e); };
    const onLeave = () => el.classList.remove('on');
    const onDragStart = () => { dragging = true; setState('dragging'); };
    const onDragEnd = () => { dragging = false; setState(''); };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true, capture: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('dragstart', onDragStart);
    window.addEventListener('dragend', onDragEnd);
    paint();

    return () => {
      window.clearInterval(recheck);
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown, { capture: true });
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('dragend', onDragEnd);
      if (raf) cancelAnimationFrame(raf);
      if (pRaf) cancelAnimationFrame(pRaf);
    };
  }, []);

  return (
    <>
      <div id="rcursor" ref={ref} aria-hidden="true"><div className="rc-hand" dangerouslySetInnerHTML={{ __html: HANDS }} /></div>
    </>
  );
}
