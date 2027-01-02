'use client';
import { useEffect, useRef, useState } from 'react';
import css from './Once.module.css';

/* A place whose name does not say what it is tells it once, on the first visit, and never again on this device (owner, 31/12/2026). */
const WORDS = {
  homes: ['Homes in space', 'Wheels, tubes and shells that turn, so that people stand on the inside as on the ground. Some could be built with what we know today.', 'Choose one and walk round it, or lay a place that you know beside it.'],
  quiet: ['Why is it so quiet?', 'The galaxy has hundreds of billions of stars, and nobody has ever answered. Here are the reasons that people have thought of.', 'Choose one. It is played out among the stars behind it.'],
  scale: ['The smallest and the largest', 'Everything in the order of its size, from the smallest length that means anything to what may lie outside the universe.', 'Go from one to the next, look for one by name, or put a few side by side.'],
  planets: ['The planets through time', 'Each world has a life of its own, from its birth to the end of the Sun.', 'Press a point on its line of time, and the planet becomes what it was, or may be.'],
  road: ['The road to 3', 'One possible future, from people as they are in 2027 to a whole galaxy.', 'The scale counts power. Type I uses all that reaches a planet, Type II a star, Type III a galaxy.'],
} as const;
export type OnceId = keyof typeof WORDS;
const KEY = 'evo.earth.told';
const told = (): string[] => { try { const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; } };
export const isTold = (id: OnceId): boolean => told().includes(id);
const tell = (id: string) => { try { localStorage.setItem(KEY, JSON.stringify([...new Set([...told(), id])])); } catch { /* a private window: it is told again next time */ } };

export function Once({ id, onClose }: { id: OnceId; /** it was read */ onClose?: () => void }) {
  const [open, setOpen] = useState(() => !told().includes(id)), ok = useRef<HTMLButtonElement>(null), [name, what, how] = WORDS[id];
  const shut = () => { tell(id); setOpen(false); onClose?.(); }, last = useRef(shut);
  useEffect(() => { last.current = shut; });
  useEffect(() => {
    if (!open) return; const t = window.setTimeout(() => ok.current?.focus({ preventScroll: true }), 60), key = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; e.preventDefault(); e.stopImmediatePropagation(); last.current(); };
    window.addEventListener('keydown', key, true); return () => { window.clearTimeout(t); window.removeEventListener('keydown', key, true); };
  }, [open]);
  if (!open) return null;
  return (
    <div className={css.veil} onClick={shut} data-once="" data-testid="once">
      <section role="dialog" aria-modal="true" aria-label={name} className={css.card} onClick={e => e.stopPropagation()}>
        <h2>{name}</h2><p className={css.what}>{what}</p><p>{how}</p>
        <button ref={ok} type="button" onClick={shut}>Got it</button>
      </section>
    </div>
  );
}
