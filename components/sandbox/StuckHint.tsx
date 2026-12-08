'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Engine } from '@/lib/engine';
import { STUCK_HINT_MS, lineParts, pickLine, pickMergeIdea, type MergeIdea } from '@/lib/sandbox/stuckHint';
import styles from './StuckHint.module.css';

/** How long the line stays on screen, fade in and out included (matches the CSS animation). */
export const HINT_SHOW_MS = 5_000;

/**
 * After STUCK_HINT_MS with nothing new in the inventory, a line of text suggests a merge, then fades
 * away. Failed tries do not restart the clock (that is what being stuck looks like). Still stuck
 * another spell later: a different suggestion in different words. Anything new clears it at once.
 * The slot keeps its height while empty, so the bench never jumps.
 */
export function StuckHint({ engine, active }: { engine: Engine; active: boolean }) {
  useSyncExternalStore(engine.subscribe, engine.getVersion, () => 0);
  const held = engine.inventory().length;
  const [shown, setShown] = useState<{ idea: MergeIdea; line: string; held: number } | null>(null);
  /** Bumped to start a new spell of waiting. */
  const [round, setRound] = useState(0);
  const recent = useRef<{ results: string[]; lines: string[] }>({ results: [], lines: [] });

  useEffect(() => {
    if (!active) return;
    let timer = 0;
    const wait = () => {
      window.clearTimeout(timer);
      if (document.visibilityState === 'hidden') return; // time away from the game is not being stuck
      timer = window.setTimeout(() => {
        const idea = pickMergeIdea(engine, recent.current.results);
        if (idea) {
          const line = pickLine(idea, recent.current.lines);
          recent.current = { results: [...recent.current.results, idea.result].slice(-12), lines: [...recent.current.lines, line].slice(-12) };
          setShown({ idea, line, held: engine.inventory().length });
        }
        setRound(r => r + 1);
      }, STUCK_HINT_MS);
    };
    wait();
    document.addEventListener('visibilitychange', wait);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', wait); };
  }, [active, engine, held, round]);

  useEffect(() => {
    if (!shown) return;
    const timer = window.setTimeout(() => setShown(null), HINT_SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [shown]);

  // something new arrived (or the game was reset): the suggestion is out of date
  if (shown && shown.held !== held) setShown(null);

  const visible = active && shown && shown.held === held ? shown : null;
  return (
    <div className={styles.slot} role="status" aria-live="polite">
      {visible && (
        <p className={styles.line} key={visible.line + visible.idea.result}>
          {lineParts(visible.line, visible.idea).map((p, i) => (p.name ? <b key={i}>{p.text}</b> : <span key={i}>{p.text}</span>))}
        </p>
      )}
    </div>
  );
}
