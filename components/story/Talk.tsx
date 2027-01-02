'use client';
/* eslint-disable react-hooks/preserve-manual-memoization -- the callbacks are kept by hand: they are dependencies of effects that run a scene */

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { claimAttention } from '@/lib/attention';
import { LETTER_MS } from '@/lib/characters/introductions';
import { CHARACTERS } from '@/lib/characters/registry';
import type { CharacterId } from '@/lib/characters/types';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { prefersReducedMotion } from '@/lib/perf';
import { sound } from '@/lib/sound';
import type { Row } from '@/lib/story/script';
import { useCast } from './useCast';
import s from './story.module.css';

/* A DARK STAGE. One, two or three of them stand in the light and talk; the player presses to go on, as when they introduced themselves
   (components/characters/CrewIntro). Escape ends it, and ending it counts as having seen it. */
const ORDER: CharacterId[] = ['kip', 'vex', 'orra'];
const ENTER: Record<CharacterId, (H: number, W: number) => Keyframe[]> = {
  kip: H => [{ transform: `translateY(${H * 0.6}px)` }, { transform: 'translateY(-26px)', offset: 0.75 }, { transform: 'none' }],
  vex: H => [{ transform: `translateY(${-H}px) rotate(-120deg)`, easing: 'cubic-bezier(.5,.1,.9,.6)' }, { transform: 'scale(1.16,.8)', offset: 0.6 }, { transform: 'translateY(-36px)', offset: 0.8 }, { transform: 'none' }],
  orra: (H, W) => [{ transform: `translate(${W * 0.4}px,${-H * 0.3}px) rotate(12deg)`, opacity: 0 }, { transform: `translate(${W * 0.08}px,${H * 0.02}px) rotate(-5deg)`, opacity: 1, offset: 0.6 }, { transform: 'none' }],
};
const HEX = <svg viewBox="0 0 44 44" aria-hidden="true"><polygon points="22,4 38,13 38,31 22,40 6,31 6,13" /></svg>;

export function Talk({ rows, done, marked = false, onDone }: { rows: readonly Row[]; /** the last button */ done: string; /** the six-sided marks were found before */ marked?: boolean; onDone: () => void }) {
  const calm = prefersReducedMotion(), lines = rows.filter(r => r.say), cast = ORDER.filter(c => rows.some(r => r.who === c));
  const [i, setI] = useState(0), [shown, setShown] = useState(0), [on, setOn] = useState(calm), [leaving, setLeaving] = useState(false), [marks, setMarks] = useState<readonly string[]>(marked ? ['kip'] : []);
  const { els, act, move } = useCast(calm), next = useRef<HTMLButtonElement>(null), over = useRef(false), end = useRef(onDone); useEffect(() => { end.current = onDone; });
  const line = lines[i], text = line?.say ?? '', who = (ORDER.includes(line?.who as CharacterId) ? line.who : 'kip') as CharacterId, full = calm || shown >= text.length, last = i === lines.length - 1;
  const [size] = useState(() => (typeof window === 'undefined' ? 260 : Math.round(Math.max(130, Math.min(cast.length > 1 ? 250 : 320, (window.innerWidth * 0.86) / cast.length, window.innerHeight * 0.38)))));
  useEffect(() => claimAttention('story'), []);
  useEffect(() => {
    for (const c of ORDER) { if (!els.current[c]) continue; act(c, c, size, 'idle-breathe'); move(c, ENTER[c](window.innerHeight, window.innerWidth), c === 'orra' ? 1700 : 1100); }
    sound.sfx('select', 0.5); const t = window.setTimeout(() => setOn(true), calm ? 0 : 1000); return () => window.clearTimeout(t);
  }, [act, calm, els, move, size]);
  useEffect(() => { next.current?.focus({ preventScroll: true }); }, [on]);
  useEffect(() => { if (!on || full) return; const c = text[shown - 1] ?? '', t = window.setTimeout(() => setShown(n => n + 1), /[.!?…]/.test(c) ? 220 : c === ',' ? 110 : LETTER_MS); return () => window.clearTimeout(t); }, [on, full, shown, text]);
  useEffect(() => {
    if (!on || !line) return; if (line.clip) act(who, who, size, line.clip);
    const cue = line.cue, show = cue === 'measure' ? ['kip'] : cue === 'mark-vex' ? ['vex'] : cue === 'mark-orra' ? ['orra'] : []; if (!show.length) return;
    const t = window.setTimeout(() => { setMarks(m => [...m, ...show]); sound.sfx('tab', 0.5); }, 500); return () => window.clearTimeout(t);
  }, [act, line, on, size, who]);
  const leave = useCallback(() => { if (over.current) return; over.current = true; setLeaving(true); window.setTimeout(() => end.current(), calm ? 0 : 620); }, [calm]);
  const go = useCallback(() => { if (!on || over.current) return; if (!full) { setShown(text.length); return; } if (last) { leave(); return; } sound.sfx('tab', 0.4); setI(n => n + 1); setShown(0); }, [full, last, leave, on, text]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); leave(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) go(); } };
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true);
  }, [go, leave]);
  if (typeof document === 'undefined' || !line) return null;
  return createPortal(
    <div className="ci" data-who={who} data-phase={leaving ? 'leave' : 'talk'} role="dialog" aria-modal="true" aria-label={CHARACTERS[who].name} onClick={go}>
      <div className="ci-dark" aria-hidden="true" /><div className="ci-light" aria-hidden="true" />
      <div className="ci-set" style={{ width: cast.length > 1 ? 'min(860px, 94vw)' : undefined }}>
        <div className={`ci-say ${s.said}`} style={{ ['--at' as string]: `${((cast.indexOf(who) + 0.5) / cast.length) * 100}%` }} data-on={on && !leaving ? '' : undefined}>
          <p className="ci-name">{CHARACTERS[who].name}</p>
          <p className="ci-line" aria-live="polite"><span className="sr">{text}</span><span aria-hidden="true">{text.slice(0, calm ? undefined : shown)}<i>{calm ? '' : text.slice(shown)}</i></span></p>
          <div className="ci-foot"><span className="ci-dots" aria-hidden="true">{lines.map((_, n) => <i key={n} data-on={n <= i ? '' : undefined} />)}</span>
            <button ref={next} type="button" className="ci-next" data-ready={full ? '' : undefined} onClick={e => { e.stopPropagation(); go(); }}>{last ? done : 'Next'}</button></div>
        </div>
        <div className={s.row}>{cast.map(c => <div key={c} className="ci-floor" data-quiet={c !== who || undefined}><div ref={el => { els.current[c] = el; }} className="ci-actor crew-actor-big" style={{ width: size, height: size }}><CharacterRig id={c} size={size} />{marks.includes(c) && <i className={s.hexmark} data-of={c}>{HEX}</i>}</div><span className="ci-shadow" aria-hidden="true" /></div>)}</div>
      </div>
    </div>, document.body);
}
