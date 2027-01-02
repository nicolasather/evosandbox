import { useCallback, useEffect, useRef } from 'react';
import { playClip, type Playing } from '@/lib/characters/animator';
import { getClip } from '@/lib/characters/clips';
import { startSprings } from '@/lib/characters/physics';
import type { CharacterId } from '@/lib/characters/types';

/* Actors of a scene of the story: rigs that play clips and can be moved about. Kept apart from the crew on the bench (CharacterStage). */
export function useCast(calm: boolean) {
  const els = useRef<Record<string, HTMLElement | null>>({}), playing = useRef<Record<string, Playing>>({});
  const stop = useCallback((k: string) => { const p = playing.current[k]; if (p) { p.cancel(); p.release(); delete playing.current[k]; } }, []);
  const act = useCallback((k: string, rig: CharacterId, unit: number, first: string, amp = 0.7) => {
    const run = (id: string) => {
      const root = els.current[k]?.querySelector<HTMLElement>('[data-joint="root"]'), clip = getClip(id); stop(k); if (!root || !clip || calm) return;
      const p = playClip(root, clip, { char: rig, unit, amp, reduced: false, noTravel: true }); playing.current[k] = p;
      void p.finished.then(r => { if (r === 'done' && playing.current[k] === p && id !== 'idle-breathe') run('idle-breathe'); });
    };
    run(first);
  }, [calm, stop]);
  /** a whole actor moves; it stays where it ends */
  const move = useCallback((k: string, to: Keyframe[], ms: number, easing = 'cubic-bezier(.3,.1,.3,1)') => {
    const el = els.current[k]; if (!el || typeof el.animate !== 'function') return; const a = el.animate(to, { duration: calm ? 1 : ms, fill: 'forwards', easing });
    a.onfinish = () => { try { a.commitStyles(); a.cancel(); } catch { /* it was taken away meanwhile */ } };
  }, [calm]);
  useEffect(() => { const now = playing.current, list = els.current; const end = calm ? undefined : startSprings(() => Object.values(list).flatMap(e => [...(e?.querySelectorAll('.crew-rig') ?? [])])); return () => { end?.(); for (const k of Object.keys(now)) { now[k].cancel(); now[k].release(); delete now[k]; } }; }, [calm]);
  return { els, act, move, stop };
}
