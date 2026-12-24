'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { Engine } from '@/lib/engine';
import { pickNextStep, type NextStep } from '@/lib/sandbox/nextStep';
import { stuckDelay } from '@/lib/sandbox/stuckHint';

export interface NextMove {
  /** The recipe on screen, or null. */
  step: NextStep | null;
  /** It goes: the player sent it away, or (`timedOut`) it had its three seconds and may come back. */
  dismiss: (timedOut?: boolean) => void;
}

/**
 * Watches for a player who is stuck and hands over the next step (see lib/sandbox/stuckHint.ts for when, nextStep.ts for what).
 * It stays three seconds (StuckHint) and comes back after the next quiet spell, until something new is made or the player closes it. The clock starts again with every new discovery; time with the
 * browser tab hidden, a panel open or another view showing does not count.
 */
export function useNextMove(engine: Engine, { active, hands = false }: { active: boolean; hands?: boolean }): NextMove {
  useSyncExternalStore(engine.subscribe, engine.getVersion, () => 0);
  const progress = engine.order.length;
  const failed = engine.failed;
  const [shown, setShown] = useState<{ step: NextStep; at: number } | null>(null);
  const [closed, setClosed] = useState<{ at: number; n: number; timedOut?: boolean }>({ at: -1, n: 0 });
  /** failed tries at the time of the last discovery */
  const base = useRef({ progress, failed });
  const skip = useRef(new Set<string>());

  useEffect(() => {
    if (base.current.progress === progress) return;
    base.current = { progress, failed };
    skip.current.clear();
    engine.noteShown(null);
  }, [engine, progress, failed]);

  const live = shown && shown.at === progress ? shown.step : null;
  const waiting = active && !live;
  const dismissed = closed.at === progress && !closed.timedOut;
  const misses = closed.at === progress ? 0 : Math.max(0, failed - base.current.failed); // eslint-disable-line react-hooks/refs -- only picks the length of a timer

  useEffect(() => {
    if (!waiting) return;
    let timer = 0;
    const stop = () => { window.clearTimeout(timer); timer = 0; };
    const wait = () => {
      stop();
      if (document.visibilityState === 'hidden') return;
      timer = window.setTimeout(() => {
        timer = 0;
        const step = pickNextStep(engine, { hands, skip: skip.current });
        if (!step) return;
        engine.noteShown(step.result.id);
        setShown({ step, at: engine.order.length });
      }, stuckDelay({ made: Math.max(0, progress - engine.db.primitives.length), misses, dismissed }));
    };
    wait();
    document.addEventListener('visibilitychange', wait);
    return () => { stop(); document.removeEventListener('visibilitychange', wait); };
  }, [engine, waiting, hands, progress, misses, dismissed, closed.n]);

  const dismiss = useCallback((timedOut = false) => {
    setShown(s => { if (s && !timedOut) skip.current.add(s.step.result.id); return null; });
    engine.noteShown(null);
    setClosed(c => ({ at: engine.order.length, n: c.n + 1, timedOut }));
  }, [engine]);

  return { step: live, dismiss };
}
