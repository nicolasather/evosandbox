'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { Engine } from '@/lib/engine';
import { STUCK_HINT_MS } from '@/lib/sandbox/stuckHint';
import styles from './StuckHint.module.css';

/** How long the hint stays on screen, fade in and out included (matches the CSS animation). */
export const HINT_SHOW_MS = 8_000;

/**
 * The quiet-spell hint. STUCK_HINT_MS (30 s) after the last new discovery, one hint appears: the engine's
 * own hint (a direction, never a piece or a recipe), centred at 50% of the viewport width and about a third
 * of the way down, then fades. It shows ONCE per discovery: waiting longer never repeats it. The clock starts
 * again only when something new is discovered; failed attempts do not touch it. Time with the tab hidden does
 * not count. Nothing blocks the bench (pointer-events: none). Every timer is cleared on change and unmount.
 */
export function StuckHint({ engine, active }: { engine: Engine; active: boolean }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion, () => 0);
  /** One step per discovery (a reset changes it too). */
  const progress = engine.order.length;
  const [shown, setShown] = useState<{ text: string; progress: number } | null>(null);
  /** false while rendering on the server, true in the browser: the portal needs `document`. */
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  /** The discovery count a hint was already shown for: no second hint for the same quiet spell. */
  const firedFor = useRef<number | null>(null);

  useEffect(() => {
    if (!active || firedFor.current === progress) return;
    let timer = 0;
    const stop = () => { window.clearTimeout(timer); timer = 0; };
    const wait = () => {
      stop();
      if (firedFor.current === progress) return;
      if (document.visibilityState === 'hidden') return; // time away from the game is not being stuck
      timer = window.setTimeout(() => {
        timer = 0;
        firedFor.current = progress;
        const hint = engine.peekHint();
        if (hint) setShown({ text: hint.text, progress });
      }, STUCK_HINT_MS);
    };
    wait();
    document.addEventListener('visibilitychange', wait);
    return () => { stop(); document.removeEventListener('visibilitychange', wait); };
  }, [active, engine, progress]);

  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(() => setShown(null), HINT_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [shown]);

  // something new arrived (or the game was reset): the hint is out of date
  if (shown && shown.progress !== progress) setShown(null);

  const visible = active && shown && shown.progress === progress ? shown : null;
  if (!mounted) return null;
  return createPortal(
    <div className={styles.slot} role="status" aria-live="polite">
      {visible && <p className={styles.line} key={visible.progress}>{visible.text}</p>}
    </div>,
    document.body,
  );
}
