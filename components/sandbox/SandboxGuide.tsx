'use client';

import { useEffect, useRef, useState } from 'react';
import type { CombineResult } from '@/lib/types';
import { benchSpawn } from '@/lib/craft/bus';
import { markGuideDone, type GuideVariant } from '@/lib/sandbox/guideStore';

/* ============================================================================
   FIRST-TIME GUIDE — one short line at a time in the empty part of the screen,
   and a piece of wood that shows the move. No cards, no slides, nothing to
   press: each line stays three seconds (a right click sends it away sooner),
   and the first one comes back when the player has not moved for a while.

     0  the first pair      wood travels onto the stone, over and over
     1  a pair of your own  after the first find, and then it is over
   ========================================================================== */

type Step = 'pair' | 'own';
/** how long a line stays, and how long the player may do nothing before the first one comes back */
export const LINE_MS = 3000, AGAIN_MS = 9000;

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
      if (held || !from?.width || !to?.width) { timer = window.setTimeout(loop, 500); return; }
      const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2, x1 = to.left + to.width / 2 - to.width * 0.34, y1 = to.top + to.height * 0.42;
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

export function SandboxGuide({ onFinish, combineKey, lastResult, made, start = 0, variant = 'main' }: {
  /** Ends the guide; it is then never shown automatically again. */
  onFinish: () => void;
  /** Changes every time the player makes a combine attempt. */
  combineKey: number;
  lastResult: (CombineResult & { key: number }) | null;
  /** Discoveries made so far. */
  made: number;
  /** Discoveries made when this guide was started (a replay by an advanced player starts its count there). */
  start?: number;
  /** Which completion flag to use. */
  variant?: GuideVariant;
}) {
  const since = made - start;
  const step: Step = since <= 0 ? 'pair' : 'own';
  const failed = step === 'pair' && lastResult?.status === 'fail' ? combineKey : 0;
  /** the line that has had its time (or was sent away) */
  const [gone, setGone] = useState('');
  const line = `${step}-${failed}`, up = gone !== line;

  const finish = useRef(() => {});
  useEffect(() => { finish.current = () => { markGuideDone(variant); onFinish(); }; });

  // a line stays three seconds; the first comes back while there is still nothing made, the last one ends the guide
  useEffect(() => {
    if (since >= 2) { finish.current(); return; }
    const t = window.setTimeout(() => { if (step === 'own') finish.current(); else setGone(up ? line : ''); }, up ? LINE_MS : AGAIN_MS);
    return () => window.clearTimeout(t);
  }, [since, step, line, up]);

  // the stone of the opening may be gone (a reload, a cleared bench): the first line needs one on the ground
  useEffect(() => {
    if (step !== 'pair' || document.querySelector('.wb-body')) return;
    const t = window.setTimeout(() => { if (!document.querySelector('.wb-body')) benchSpawn('stone'); }, 700);
    return () => window.clearTimeout(t);
  }, [step]);

  // the one thing a line points at
  useEffect(() => {
    if (step !== 'pair') return;
    const el = document.querySelector<HTMLElement>('#inv [data-id="wood"]'); el?.classList.add(HL);
    return () => { el?.classList.remove(HL); };
  }, [step]);

  return (
    <aside className="sx-guide" role="region" aria-label="Introduction" data-step={step} data-gone={up ? undefined : ''}
      onContextMenu={e => { e.preventDefault(); if (step === 'own') finish.current(); else setGone(line); }}>
      {step === 'pair' && <CarryWood />}
      {up && <p className="sx-guide-text" key={line} aria-live="polite" title="Right-click to close">
        {step === 'pair' && (failed ? <>Not those two. Put <b>Wood</b> on the <b>Stone</b>.</> : <>Put the <b>Wood</b> on the <b>Stone</b>.</>)}
        {step === 'own' && <>You made something new. <br />Now try two things of your own.</>}
      </p>}
      {up && <button type="button" className="sx-guide-skip" onClick={() => finish.current()}>Skip</button>}
    </aside>
  );
}
