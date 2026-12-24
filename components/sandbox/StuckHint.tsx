'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Glyph } from '../Glyph';
import type { NextStep } from '@/lib/sandbox/nextStep';
import styles from './StuckHint.module.css';

/**
 * THE NEXT STEP — a recipe, shown by itself to a player who is stuck (components/sandbox/useNextMove.ts decides when).
 * It hangs in the middle of the screen, a little above the centre, big enough to be the first thing the eye finds: the two
 * pieces lean towards each other over and over. A tap on a piece puts it on the bench. What it makes is never named.
 * It is up for three seconds and leaves by itself; the pointer resting on it keeps it, a right click anywhere on it sends it away at once.
 */
export const TIP_MS = 3000;

export function StuckHint({ step, visible, onUse, onDismiss }: {
  step: NextStep | null;
  /** Something else has the screen (a reveal, a dialog): keep it back without losing it. */
  visible: boolean;
  /** Put this piece on the bench. */
  onUse: (id: string) => void;
  /** `timedOut`: it left by itself, the player did not send it away. */
  onDismiss: (timedOut?: boolean) => void;
}) {
  /** false while rendering on the server, true in the browser: the portal needs `document`. */
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [held, setHeld] = useState(false);
  const id = step?.result.id ?? null, up = !!id && visible;
  useEffect(() => {
    if (!up || held) return;
    const t = window.setTimeout(() => onDismiss(true), TIP_MS);
    return () => window.clearTimeout(t);
  }, [up, held, id, onDismiss]);
  if (!mounted) return null;
  const names = step?.items.map(n => n.n) ?? [];
  const twice = step && step.items.length === 2 && step.items[0].id === step.items[1].id;
  return createPortal(
    <div className={styles.slot} role="status" aria-live="polite" data-next-step="">
      {step && visible && (
        <div className={styles.card} key={step.result.id} title="Right-click to close"
          onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onContextMenu={e => { e.preventDefault(); setHeld(false); onDismiss(); }}>
          <span className={styles.halo} aria-hidden="true" />
          <p className={styles.kick}>Try this</p>
          <div className={styles.row}>
            {step.items.map((n, i) => (
              <span key={`${n.id}-${i}`} className={styles.cell}>
                {i > 0 && <span className={styles.plus} aria-hidden="true">+</span>}
                <button type="button" className={styles.piece} data-side={i === 0 ? 'left' : i === step.items.length - 1 ? 'right' : 'mid'}
                  onClick={() => onUse(n.id)} aria-label={`Put ${n.n} on the bench`}>
                  <span className={styles.art}><Glyph node={n} /></span>
                  <span className={styles.name}>{n.n}</span>
                </button>
              </span>
            ))}
          </div>
          <p className={styles.how}>
            {twice ? <>Bring two pieces of <b>{names[0]}</b> together.</> : <>Bring them together on the ground.</>}
          </p>
          <i className={styles.left} data-held={held || undefined} aria-hidden="true" />
          <button type="button" className={styles.x} onClick={() => { setHeld(false); onDismiss(); }} aria-label="Not now">×</button>
          <span className="sr">{`Try this: ${names.join(' and ')}.`}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}
