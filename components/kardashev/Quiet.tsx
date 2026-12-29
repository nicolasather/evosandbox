'use client';
import { useEffect, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { CLUES, readPick, writePick } from '@/lib/kardashev/quiet';
import css from './Paper.module.css';

/* WHY IS IT SO QUIET? (lib/kardashev/quiet) Seven cards; one that is not open yet shows only its question. */
export function Quiet({ engine, onOpen, onClose }: { engine: Engine; onOpen?: (id: string) => void; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null), [pick, setPick] = useState(readPick);
  useEffect(() => { close.current?.focus({ preventScroll: true }); const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  // a game that begins later begins in a world that knows them
  const open = (id: string) => engine.has(id) || (engine.get(id)?.ds ?? Infinity) <= engine.startYear, n = CLUES.filter(c => open(c.item)).length, all = n === CLUES.length;
  return (
    <div className={css.paper} role="dialog" aria-label="Why is it so quiet?" data-testid="quiet" data-list="">
      <header><h2>Why is it so quiet?</h2><p>The galaxy is old enough for many to have crossed it, and we see nobody. These ideas are guesses. The two searches are real.</p></header>
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      <div className={css.cards}>{CLUES.map(c => (open(c.item) ? (
        <article key={c.item} data-kind={c.kind} data-pick={pick === c.item || undefined}>
          <h3>{c.n}</h3><small>{c.kind === 'idea' ? 'A hypothesis' : 'A real search'}. {c.by}</small><p>{c.t}</p><p className={css.but}>{c.but}</p>
          <div>{engine.has(c.item) && onOpen && <button type="button" onClick={() => onOpen(c.item)}>Read more</button>}
            {all && c.kind === 'idea' && <button type="button" aria-pressed={pick === c.item} onClick={() => { setPick(c.item); writePick(c.item); }}>{pick === c.item ? 'I believe this one' : 'Believe this one'}</button>}</div>
        </article>
      ) : <article key={c.item} data-shut=""><h3>{c.ask}</h3><small>Opens when you find it.</small></article>))}</div>
      <p className={css.foot}>{!all ? `${n} of ${CLUES.length} open. When all are, you can say which idea you believe.` : pick ? 'You can change your mind at any time. So can science.' : 'All seven are open. Which idea do you believe?'}</p>
    </div>
  );
}
