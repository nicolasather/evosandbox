'use client';

import { useEffect, useRef } from 'react';
import { benchSpawn } from '@/lib/craft/bus';
import { markGuideDone, type GuideVariant } from '@/lib/sandbox/guideStore';

/* ============================================================================
   FIRST-TIME GUIDE — without a word (owner, 30/12/2026: no short instructions on
   the screen). A piece of wood travels onto the stone, over and over, until the
   player has made a first thing.
   ========================================================================== */

const HL = 'sx-guide-hl';

/** A copy of the wood goes from the inventory to the stone, until the player takes hold of something. */
function CarryWood() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== 'function' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let live = true, held = false, anim: Animation | null = null, timer = 0;
    const loop = () => {
      if (!live) return;
      const from = document.querySelector('#inv [data-id="wood"] .g, #inv [data-id="wood"] .glyph-host svg, #inv [data-id="wood"]')?.getBoundingClientRect();
      const to = document.querySelector('.wb-body')?.getBoundingClientRect();
      // what travels is the wood itself: its own drawing, as it lies in the inventory
      const art = document.querySelector('#inv [data-id="wood"] svg'), box = el.firstElementChild; if (art && box && !box.firstChild) box.append(art.cloneNode(true));
      if (held || !from?.width || !to?.width) { timer = window.setTimeout(loop, 500); return; }
      const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2 - to.width * 0.3, y1 = to.top + to.height * 0.36;
      const at = (x: number, y: number, s = 1) => `translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0) scale(${s})`;
      anim = el.animate([
        { transform: at(x0 + 26, y0 + 34, 1.15), opacity: 0, offset: 0 },
        { transform: at(x0, y0), opacity: 1, offset: 0.12, easing: 'ease-out' },
        { transform: at(x0, y0, 0.9), opacity: 1, offset: 0.22, easing: 'cubic-bezier(.45,0,.2,1)' },
        { transform: at((x0 + x1) / 2, Math.min(y0, y1) - 40 + Math.abs(y1 - y0) * 0.5, 0.96), opacity: 1, offset: 0.48, easing: 'cubic-bezier(.4,0,.2,1)' },
        { transform: at(x1, y1, 0.9), opacity: 1, offset: 0.74 },
        { transform: at(x1, y1, 1.12), opacity: 1, offset: 0.84 },
        { transform: at(x1 + 18, y1 + 26, 1.15), opacity: 0, offset: 1 },
      ], { duration: 2800, fill: 'both' });
      anim.onfinish = () => { timer = window.setTimeout(loop, 450); };
    };
    timer = window.setTimeout(loop, 500);
    const down = () => { held = true; anim?.cancel(); };
    const up = () => { held = false; window.clearTimeout(timer); timer = window.setTimeout(loop, 3500); };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    return () => { live = false; window.clearTimeout(timer); anim?.cancel(); window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); };
  }, []);
  return (
    <div ref={ref} className="sx-carry" aria-hidden="true">
      <span className="sx-carry-wood" />
    </div>
  );
}

export function SandboxGuide({ onFinish, made, start = 0, variant = 'main' }: {
  /** Ends the guide; it is then never shown automatically again. */
  onFinish: () => void;
  /** Discoveries made so far. */
  made: number;
  /** Discoveries made when this guide was started (a replay by an advanced player starts its count there). */
  start?: number;
  /** Which completion flag to use. */
  variant?: GuideVariant;
}) {
  const over = made > start;
  const finish = useRef(() => {});
  useEffect(() => { finish.current = () => { markGuideDone(variant); onFinish(); }; });
  useEffect(() => { if (over) finish.current(); }, [over]);

  // the stone of the opening may be gone (a reload, a cleared bench): the wood needs one on the ground
  useEffect(() => {
    if (over || document.querySelector('.wb-body')) return;
    const t = window.setTimeout(() => { if (!document.querySelector('.wb-body')) benchSpawn('stone'); }, 700);
    return () => window.clearTimeout(t);
  }, [over]);

  // the one thing it is about
  useEffect(() => {
    if (over) return;
    const el = document.querySelector<HTMLElement>('#inv [data-id="wood"]'); el?.classList.add(HL);
    return () => { el?.classList.remove(HL); };
  }, [over]);

  return over ? null : <aside className="sx-guide" aria-hidden="true"><CarryWood /></aside>;
}
