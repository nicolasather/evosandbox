'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import s from './games.module.css';

/* The room every small game of the story is played in: the game, its name, the best result so far. Escape leaves at once. */
export function GameFrame({ name, best, run, onClose, children }: { name: string; /** stars, or the longest run where `run` is given */ best: number; /** right answers in a row */ run?: number; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); onClose(); } };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [onClose]);
  return (
    <div className={s.room} role="dialog" aria-modal="true" aria-label={name} ref={box} tabIndex={-1}>
      <header className={s.head}>
        <h2>{name}</h2>
        {run !== undefined ? <><strong className={s.run} aria-label={`${run} in a row`} key={run}>{run}</strong>{Math.max(best, run) > 0 && <p><span>Best</span>{Math.max(best, run)}</p>}</> : best > 0 && <p aria-label={`Best: ${best} of 3 stars`}><span>Best</span><Stars n={best} /></p>}
        <button type="button" className={s.leave} onClick={onClose}>Leave</button>
      </header>
      {children}
    </div>
  );
}

export function Stars({ n, big }: { n: number; big?: boolean }) {
  return (
    <span className={s.stars} data-big={big ? '' : undefined} aria-hidden="true">
      {[1, 2, 3].map(k => <svg key={k} viewBox="0 0 24 24" data-on={k <= n ? '' : undefined} style={{ animationDelay: `${k * 130}ms` }}><path d="M12 2.6l2.8 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.8 3.3 1.3-6.6L2.6 9.5l6.6-.8z" /></svg>)}
    </span>
  );
}

/** What is said when a round is over: the stars, and the one button. */
export function Round({ n, label, onAgain }: { n: number; label: string; onAgain: () => void }) {
  const again = useRef<HTMLButtonElement>(null);
  useEffect(() => { again.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className={s.round}>
      <p className="sr" role="status">{label}</p>
      <Stars n={n} big />
      <button ref={again} type="button" className={s.go} onClick={onAgain}>Again</button>
    </div>
  );
}
