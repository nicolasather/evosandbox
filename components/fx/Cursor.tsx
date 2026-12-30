'use client';

import { useEffect, useRef } from 'react';
import { Hand } from './hand';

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
const DRAG_SEL = '[draggable="true"], .item, .p3d, .wb-body';
// a thing to look at rather than pick up: archive cards, timeline points, route pills
const LOOK_SEL = '.card, #v-time button, .pill, .path-chain li button';
/* In the crafting tab (and in a race, which is played on the same bench) the pointer is a hand (hand.ts): it points at what is pressed, opens
   over what can be picked up, and closes round it. */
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
    const drawn = new Hand(el.firstElementChild as HTMLElement); let was = { x: 0, t: 0 };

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
    let dragging = false, /** the button went down on a thing that can be carried, and is still down */ carry = false;
    /** the bench is in front of the player, and the title is not */
    const crafting = () => !!document.querySelector('#v-work.on') && !document.querySelector('#landing:not(.gone)');

    const setState = (next: string) => {
      if (next === state) return;
      if (state) el.classList.remove(state);
      if (next) el.classList.add(next);
      state = next; drawn.pose(next === 'dragging' ? 'grab' : next === 'drag' ? 'open' : 'point');
    };

    const paint = () => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      { const t = performance.now(); if (t - was.t > 24) { if (t - was.t < 200) drawn.move(((x - was.x) / (t - was.t)) * 1000); was = { x, t }; } }
      el.classList.add('on');
      if (!pRaf) pRaf = requestAnimationFrame(setP);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });

      const t = e.target as Element | null, hand = crafting();
      if (hand !== el.classList.contains('hand')) el.classList.toggle('hand', hand);
      if (dragging || document.querySelector('.wb-held') || (hand && carry)) { setState('dragging'); return; }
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

    const onDown = (e: PointerEvent) => { carry = !!(e.target as Element | null)?.closest?.(DRAG_SEL); drawn.press(true); el.classList.add('press'); onMove(e); }, onUp = (e: PointerEvent) => { carry = false; drawn.press(false); el.classList.remove('press'); onMove(e); };
    const onLeave = () => el.classList.remove('on');
    const onDragStart = () => { dragging = true; setState('dragging'); };
    const onDragEnd = () => { dragging = carry = false; setState(''); };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true, capture: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('dragstart', onDragStart);
    window.addEventListener('dragend', onDragEnd);
    paint();

    return () => {
      window.clearInterval(recheck); drawn.dispose();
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
      <div id="rcursor" ref={ref} aria-hidden="true"><div className="rc-hand" /></div>
    </>
  );
}
