'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { claimAttention } from '@/lib/attention';
import { playClip, type Playing } from '@/lib/characters/animator';
import { getClip } from '@/lib/characters/clips';
import { INTRODUCTIONS, introLines, LETTER_MS } from '@/lib/characters/introductions';
import { startSprings } from '@/lib/characters/physics';
import { crewProgress } from '@/lib/characters/progress';
import { CHARACTERS } from '@/lib/characters/registry';
import type { CharacterId } from '@/lib/characters/types';
import { sound } from '@/lib/sound';
import { CharacterRig } from './CharacterRig';

/* ============================================================================
   CREW INTRO — one of the crew walks on for the first time.

   Everything behind goes dark and soft, the creature stands in the middle,
   large, and speaks for itself, one line at a time. The first press finishes
   the line being written, the next one goes on; Space, Enter and a click
   anywhere do the same, Escape leaves. When it has finished it hops down to
   the floor, where the small one takes over (CharacterStage).
   ========================================================================== */

export function CrewIntro({ id, reduced, landing, onDone }: {
  id: CharacterId;
  reduced: boolean;
  /** Where on the floor the small one will stand (viewport px). */
  landing: () => { x: number; y: number; size: number };
  onDone: () => void;
}) {
  const intro = INTRODUCTIONS[id], who = CHARACTERS[id];
  const [lines] = useState(() => introLines(id, crewProgress.get().made));
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<'enter' | 'talk' | 'leave'>(reduced ? 'talk' : 'enter');
  const actor = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const line = lines[i];
  const full = reduced || shown >= line.text.length;
  const last = i === lines.length - 1;
  const size = typeof window !== 'undefined' ? Math.round(Math.max(190, Math.min(340, Math.min(window.innerWidth * 0.62, window.innerHeight * 0.4)))) : 280;

  useEffect(() => claimAttention('crew-intro'), []);
  useEffect(() => { next.current?.focus({ preventScroll: true }); }, [phase]);

  // antenna, tail and tentacles keep swinging on the big one too
  useEffect(() => (reduced ? undefined : startSprings(() => Array.from(actor.current?.querySelectorAll('.crew-rig') ?? []))), [reduced]);

  // it comes on
  useEffect(() => {
    const el = actor.current;
    if (phase !== 'enter') return;
    if (!el || typeof el.animate !== 'function') { const t = window.setTimeout(() => setPhase('talk'), 0); return () => window.clearTimeout(t); }
    const H = window.innerHeight;
    const keys: Record<typeof intro.enter, { k: Keyframe[]; ms: number }> = {
      // two claws over the edge, a look round, then up and over
      climb: { ms: 1750, k: [
        { transform: `translateY(${H * 0.62}px)`, offset: 0, easing: 'cubic-bezier(.2,.7,.3,1)' },
        { transform: `translateY(${H * 0.34}px) rotate(-5deg)`, offset: 0.24, easing: 'ease-in-out' },
        { transform: `translateY(${H * 0.345}px) rotate(5deg)`, offset: 0.42, easing: 'cubic-bezier(.5,0,.8,.4)' },
        { transform: `translateY(${H * 0.37}px) scale(1.06,.9)`, offset: 0.52, easing: 'cubic-bezier(.15,.7,.35,1)' },
        { transform: 'translateY(-34px) scale(.95,1.07) rotate(-3deg)', offset: 0.76, easing: 'cubic-bezier(.6,0,.85,.5)' },
        { transform: 'translateY(0) scale(1.1,.86)', offset: 0.88, easing: 'ease-out' },
        { transform: 'none', offset: 1 },
      ] },
      drop: { ms: 1150, k: [
        { transform: `translateY(${-H}px) rotate(-200deg)`, offset: 0, easing: 'cubic-bezier(.5,.1,.9,.6)' },
        { transform: 'translateY(0) scale(1.18,.78)', offset: 0.55, easing: 'cubic-bezier(.2,.7,.3,1)' },
        { transform: 'translateY(-46px) scale(.96,1.05)', offset: 0.74, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'translateY(0) scale(1.07,.92)', offset: 0.9, easing: 'ease-out' },
        { transform: 'none', offset: 1 },
      ] },
      drift: { ms: 1900, k: [
        { transform: `translate(${window.innerWidth * 0.4}px,${-H * 0.32}px) rotate(12deg)`, opacity: 0, offset: 0, easing: 'cubic-bezier(.2,.6,.3,1)' },
        { transform: `translate(${window.innerWidth * 0.1}px,${H * 0.03}px) rotate(-6deg)`, opacity: 1, offset: 0.55, easing: 'ease-in-out' },
        { transform: 'translate(-14px,-10px) rotate(2deg)', offset: 0.8, easing: 'ease-in-out' },
        { transform: 'none', offset: 1 },
      ] },
    };
    const { k, ms } = keys[intro.enter];
    const a = el.animate(k, { duration: ms, fill: 'both' });
    sound.sfx('select', 0.5);
    let live = true;
    a.onfinish = () => { a.cancel(); if (live) setPhase('talk'); };
    return () => { live = false; };
  }, [phase, intro]);

  // the line writes itself
  useEffect(() => {
    if (phase !== 'talk' || full) return;
    const pause = /[.!?…]/.test(line.text[shown - 1] ?? '') ? 220 : /,/.test(line.text[shown - 1] ?? '') ? 110 : LETTER_MS;
    const t = window.setTimeout(() => setShown(n => n + 1), pause);
    return () => window.clearTimeout(t);
  }, [phase, full, shown, line]);

  // and it acts it out
  useEffect(() => {
    if (phase !== 'talk' || reduced) return;
    const root = actor.current?.querySelector<HTMLElement>('[data-joint="root"]');
    if (!root) return;
    let playing: Playing | null = null, live = true;
    const run = (clipId: string) => {
      const clip = getClip(clipId);
      if (!clip || !live) return;
      playing = playClip(root, clip, { char: id, unit: size, amp: 0.7, reduced: false, noTravel: true });
      void playing.finished.then(r => { if (r === 'done') run('idle-breathe'); });
    };
    run(line.clip);
    return () => { live = false; playing?.cancel(); playing?.release(); };
  }, [phase, reduced, line, id, size]);

  const leave = useCallback(() => {
    setPhase('leave');
    const el = actor.current;
    if (reduced || !el || typeof el.animate !== 'function') { onDone(); return; }
    // a hop, then down to its place on the floor, getting smaller as it goes away from us
    const r = el.getBoundingClientRect(), to = landing(), k = to.size / r.width;
    const dx = to.x - (r.left + r.width / 2), dy = to.y - r.bottom;
    const a = el.animate([
      { transform: 'none', easing: 'cubic-bezier(.3,0,.6,1)' },
      { transform: 'translateY(6px) scale(1.08,.88)', offset: 0.16, easing: 'cubic-bezier(.1,.6,.4,1)' },
      { transform: `translate(${dx * 0.45}px,${-r.height * 0.42}px) scale(${(1 + k) / 2.1})`, offset: 0.52, easing: 'cubic-bezier(.6,0,.85,.6)' },
      { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: 1 },
    ], { duration: 820, fill: 'forwards' });
    a.onfinish = () => { sound.sfx('stone', 0.35); onDone(); };
  }, [landing, onDone, reduced]);

  const advance = useCallback(() => {
    if (phase === 'leave') return;
    if (phase === 'enter') return;
    if (!full) { setShown(line.text.length); return; }
    if (last) { leave(); return; }
    sound.sfx('tab', 0.4);
    setI(n => n + 1); setShown(0);
  }, [phase, full, last, line, leave]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (phase !== 'leave') leave(); return; }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) advance(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [advance, leave, phase]);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="ci" data-who={id} data-phase={phase} role="dialog" aria-modal="true" aria-label={`${who.name} introduces ${id === 'orra' ? 'herself' : 'himself'}`} onClick={advance}>
      <div className="ci-dark" aria-hidden="true" />
      <div className="ci-light" aria-hidden="true" />
      <div className="ci-set">
        <div className="ci-say" data-on={phase === 'talk' ? '' : undefined}>
          <p className="ci-name">{who.name}<span>{who.role}</span></p>
          {/* the whole line keeps its room, so the bubble does not grow while it is written */}
          <p className="ci-line" aria-live="polite"><span className="sr">{line.text}</span><span aria-hidden="true">{line.text.slice(0, reduced ? undefined : shown)}<i>{reduced ? '' : line.text.slice(shown)}</i></span></p>
          <div className="ci-foot">
            <span className="ci-dots" aria-hidden="true">{lines.map((_, n) => <i key={n} data-on={n <= i ? '' : undefined} />)}</span>
            <button ref={next} type="button" className="ci-next" data-ready={full ? '' : undefined} onClick={e => { e.stopPropagation(); advance(); }}>
              {last ? intro.done : 'Next'}
            </button>
          </div>
        </div>
        <div className="ci-floor">
          <div ref={actor} className="ci-actor crew-actor-big" style={{ width: size, height: size }}><CharacterRig id={id} size={size} /></div>
          <span className="ci-shadow" aria-hidden="true" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
