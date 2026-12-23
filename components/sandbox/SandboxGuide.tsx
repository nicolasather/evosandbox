'use client';

import { useEffect, useRef, useState } from 'react';
import type { CombineResult } from '@/lib/types';
import { benchSpawn } from '@/lib/craft/bus';
import { markGuideDone, type GuideVariant } from '@/lib/sandbox/guideStore';
import { STAGE_AT } from '@/lib/sandbox/stages';
import { cn } from '@/lib/utils';

/* ============================================================================
   FIRST-TIME GUIDE — one short line at a time in the empty part of the screen,
   and a hand that shows the move. No cards, no slides, nothing to press: each
   line waits for the player to do it and then gives way to the next.

     0  the first pair      a hand carries Wood onto the Stone, over and over
     1  a pair of your own  after the first find
     2  using the hands     when the techniques arrive (after the third find)

   Between 1 and 2 it keeps quiet. It ends when the hands have been used once,
   or as soon as the player is clearly past it.
   ========================================================================== */

type Step = 'pair' | 'own' | 'quiet' | 'hands';

const HL = 'sx-guide-hl';

/** The hand: carries a copy of the wood from the inventory to the stone and lets go, until the player takes hold of something. */
function CarryHand() {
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
    <div ref={ref} className="sx-hand" aria-hidden="true">
      <span className="sx-hand-wood" />
      <svg viewBox="0 0 48 48" width="52" height="52"><path d="M15 25.5V10.2a3.6 3.6 0 0 1 7.2 0V21m0-1.6a3.4 3.4 0 0 1 6.8 0V22m0-1.2a3.3 3.3 0 0 1 6.6 0v3m0-1.4a3.2 3.2 0 0 1 6.4 0V31c0 7.6-5 13-12.6 13-6.2 0-9.6-2.6-12.8-7.8l-5.4-8.8c-2.3-3.8 2.6-7 5.2-3.9z" /></svg>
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
  const [handsDone, setHandsDone] = useState(false);
  const since = made - start;
  const replay = start >= STAGE_AT.hands;
  const step: Step = since === 0 ? 'pair' : since === 1 && !replay ? 'own' : made >= STAGE_AT.hands ? 'hands' : 'quiet';
  const failed = step === 'pair' && lastResult?.status === 'fail' ? combineKey : 0;

  const finish = useRef(() => {});
  useEffect(() => { finish.current = () => { markGuideDone(variant); onFinish(); }; });

  // the stone of the opening may be gone (a reload, a cleared bench): the first line needs one on the ground
  useEffect(() => {
    if (step !== 'pair' || document.querySelector('.wb-body')) return;
    const t = window.setTimeout(() => { if (!document.querySelector('.wb-body')) benchSpawn('stone'); }, 700);
    return () => window.clearTimeout(t);
  }, [step]);

  // the one thing a line points at
  useEffect(() => {
    const sel = step === 'pair' ? '#inv [data-id="wood"]' : step === 'hands' ? '.wb-rail .wb-act[data-a="smash"]' : null;
    if (!sel) return;
    let el: HTMLElement | null = null;
    const t = window.setTimeout(() => { el = document.querySelector<HTMLElement>(sel); el?.classList.add(HL); }, step === 'hands' ? 500 : 0);
    return () => { window.clearTimeout(t); el?.classList.remove(HL); };
  }, [step]);

  // the hands have been used once: that is all there is to teach
  useEffect(() => {
    if (step !== 'hands') return;
    const onClick = (ev: MouseEvent) => { if ((ev.target as HTMLElement | null)?.closest('.wb-rail .wb-act')) setHandsDone(true); };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [step]);
  const past = made > Math.max(start, STAGE_AT.hands) + 1;
  useEffect(() => {
    if (step !== 'hands' || !(handsDone || past)) return;
    const t = window.setTimeout(() => finish.current(), past ? 0 : 6500);
    return () => window.clearTimeout(t);
  }, [step, handsDone, past]);

  if (step === 'quiet') return null;
  return (
    <aside className="sx-guide" role="region" aria-label="Introduction" data-step={step}>
      {step === 'pair' && <CarryHand />}
      <p className={cn('sx-guide-text')} key={`${step}-${failed}-${handsDone}`} aria-live="polite">
        {step === 'pair' && (failed ? <>Not those two. Put <b>Wood</b> on the <b>Stone</b>.</> : <>Put the <b>Wood</b> on the <b>Stone</b>.</>)}
        {step === 'own' && <>You made something new. <br />Now try two things of your own.</>}
        {step === 'hands' && (handsDone ? <>Now use it on something on the ground.</> : <>You have hands. Pick <b>Smash</b> and hit something.</>)}
      </p>
      <button type="button" className="sx-guide-skip" onClick={() => finish.current()}>Skip</button>
    </aside>
  );
}
