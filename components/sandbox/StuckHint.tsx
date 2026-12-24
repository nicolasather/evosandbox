'use client';

import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Glyph } from '../Glyph';
import { TechniqueIcon } from '../TechniqueIcon';
import { ACTIONS } from '@/lib/processing/actions';
import type { NextStep } from '@/lib/sandbox/nextStep';
import styles from './StuckHint.module.css';

/**
 * THE NEXT STEP — a recipe, shown by itself to a player who is stuck (components/sandbox/useNextMove.ts decides when).
 * It hangs in the middle of the screen, a little above the centre, big enough to be the first thing the eye finds: the two
 * pieces lean towards each other over and over. A tap on a piece puts it on the bench. What it makes is never named.
 */
export function StuckHint({ step, visible, onUse, onAction, onDismiss }: {
  step: NextStep | null;
  /** Something else has the screen (a reveal, a dialog): keep it back without losing it. */
  visible: boolean;
  /** Put this piece on the bench. */
  onUse: (id: string) => void;
  /** Take up the technique the step needs. */
  onAction?: (action: NonNullable<NextStep['action']>) => void;
  onDismiss: () => void;
}) {
  /** false while rendering on the server, true in the browser: the portal needs `document`. */
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  if (!mounted) return null;
  const a = step?.action ? ACTIONS[step.action] : null;
  const names = step?.items.map(n => n.n) ?? [];
  const twice = step && step.items.length === 2 && step.items[0].id === step.items[1].id;
  return createPortal(
    <div className={styles.slot} role="status" aria-live="polite" data-next-step="">
      {step && visible && (
        <div className={styles.card} key={step.result.id} data-action={step.action ?? undefined}>
          <span className={styles.halo} aria-hidden="true" />
          <p className={styles.kick}>{step.toward || !a ? 'Try this' : 'Work this'}</p>
          <div className={styles.row}>
            {a && step.action && (
              <>
                <button type="button" className={styles.piece} data-side="tool" onClick={() => onAction?.(step.action!)} aria-label={`Take up ${a.label}`}>
                  <span className={styles.tool}><TechniqueIcon id={step.action} size={46} /></span>
                  <span className={styles.name}>{a.label}</span>
                </button>
                <span className={styles.plus} aria-hidden="true">→</span>
              </>
            )}
            {step.items.map((n, i) => (
              <span key={`${n.id}-${i}`} className={styles.cell}>
                {i > 0 && <span className={styles.plus} aria-hidden="true">+</span>}
                <button type="button" className={styles.piece} data-side={a ? 'only' : i === 0 ? 'left' : i === step.items.length - 1 ? 'right' : 'mid'}
                  onClick={() => onUse(n.id)} aria-label={`Put ${n.n} on the bench`}>
                  <span className={styles.art}><Glyph node={n} /></span>
                  <span className={styles.name}>{n.n}</span>
                </button>
              </span>
            ))}
          </div>
          <p className={styles.how}>
            {a ? <>Pick <b>{a.label}</b>, then {a.gesture.charAt(0).toLowerCase() + a.gesture.slice(1)} on <b>{names[0]}</b>.</>
              : twice ? <>Bring two pieces of <b>{names[0]}</b> together.</>
                : <>Bring them together on the ground.</>}
          </p>
          <button type="button" className={styles.x} onClick={onDismiss} aria-label="Not now">×</button>
          <span className="sr">{a ? `Try this: use ${a.label} on ${names[0]}.` : `Try this: ${names.join(' and ')}.`}</span>
        </div>
      )}
    </div>,
    document.body,
  );
}
