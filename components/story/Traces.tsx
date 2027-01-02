'use client';

import { useRef, useState } from 'react';
import { useClueAt, useSight } from '@/lib/story/live';
import s from './story.module.css';

/* What somebody left in the game's own lists: a footnote without words, a line before the first one, a saved game that is nobody's, a chair. */
function useTrace(place: string, on = true) { const ref = useRef<HTMLElement>(null), { due, had } = useClueAt(place), show = on && (!!due || had); useSight(place, show && !!due, () => ref.current?.getBoundingClientRect(), true); return { ref, show, fresh: !!due }; }
export function FootNote() {
  const { ref, show, fresh } = useTrace('item'), [open, setOpen] = useState(false); if (!show) return null;
  return <p ref={ref as React.RefObject<HTMLParagraphElement>} className={s.footnote}><button type="button" data-fresh={fresh || undefined} aria-expanded={open} aria-label="Footnote 1, empty" onClick={() => setOpen(o => !o)}>1.</button>{open && <span className={s.blankpage} role="img" aria-label="A white page" />}</p>;
}
export function BeforeYou() { const { ref, show } = useTrace('milestones'); return show ? <li ref={ref as React.RefObject<HTMLLIElement>} className={s.before}><i aria-hidden="true">✓</i><b>Somebody, before you</b></li> : null; }
export function OtherGame() { const { ref, show } = useTrace('copy'); return show ? <p ref={ref as React.RefObject<HTMLParagraphElement>} className={s.othergame} aria-disabled="true">Another game, finished.</p> : null; }
export function EmptyChair() { const { ref, show } = useTrace('landing'); return show ? <span ref={ref} className={s.emptychair} aria-hidden="true"><svg viewBox="0 0 40 60"><path d="M9 4v28h22M9 32v24M31 32v24M9 14h-1" /></svg></span> : null; }
