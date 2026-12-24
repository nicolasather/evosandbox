'use client';

import { useCallback, useEffect, useState } from 'react';
import { play } from '@/lib/craft/audio';
import type { Engine, Reveal } from '@/lib/engine';
import { ACTIONS } from '@/lib/processing/actions';
import { TechniqueIcon } from './TechniqueIcon';

/* The moment something new can be done with the hands: one card beside the rail, once, then gone. What is learned together is told
   together (a first stone edge brings four at once), so the cards never queue up over the bench. It says what became possible, never
   what it makes. */

/** How long the card stays: one technique, and a little more for each one after it. */
const SHOW_MS = 6500, MORE_MS = 900;

export function TechniqueReveal({ engine }: { engine: Engine }) {
  const [now, setNow] = useState<Reveal[]>([]);

  useEffect(() => {
    let timer = 0, waiting: Reveal[] = [];
    const pump = () => {
      const got = engine.takeReveals();
      if (!got.length) return;
      waiting = [...waiting, ...got];
      window.clearTimeout(timer);
      // the first hands are the business of the opening guide: two voices about the same thing are one too many
      timer = window.setTimeout(() => {
        const all = waiting; waiting = [];
        if (!document.querySelector('.sx-guide[data-step="hands"]')) setNow(s => [...s, ...all]);
      }, 350);
    };
    pump();
    const off = engine.subscribe(pump);
    return () => { off(); window.clearTimeout(timer); };
  }, [engine]);

  const close = useCallback(() => setNow([]), []);
  const n = now.length;

  useEffect(() => {
    if (!n) return;
    try { play('chime', { vol: 0.35, rate: 1.15 }); } catch { /* sound is never load-bearing */ }
    const id = window.setTimeout(close, SHOW_MS + (n - 1) * MORE_MS);
    return () => window.clearTimeout(id);
  }, [n, close]);

  if (!n) return null;
  const one = n === 1 ? now[0] : null;
  return (
    <div className="tech-reveal" role="status" data-family={now[0].family} data-many={one ? undefined : ''}>
      <span className="tech-reveal-k">{one ? 'Your hands can now' : 'Your hands learned'}</span>
      <div className="tech-reveal-row">
        {now.map(r => (
          <span key={r.action} title={`${ACTIONS[r.action].gesture}. ${ACTIONS[r.action].blurb}`}>
            <TechniqueIcon id={r.action} size={one ? 30 : 26} /><b>{r.label}</b>
          </span>
        ))}
      </div>
      {one && <p>{one.message}</p>}
      <button type="button" className="tech-reveal-x" aria-label="Dismiss" onClick={close}>×</button>
    </div>
  );
}
