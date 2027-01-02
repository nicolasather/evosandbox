'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import type { Eye } from '@/lib/story/eye';
import { story } from '@/lib/story/store';
import { road } from '@/lib/story/rules';
import { useStoryFree } from '@/lib/story/free';
import { AT, WORLDS } from '@/lib/story/worlds';
import s from './space.module.css';

/* Three six-sided marks among the real stars. They are not stars: the search does not know them. A mark that is out of view waits at the edge as an arrow. */
const Space = dynamic(() => import('./Space').then(m => m.Space), { ssr: false });
export function StoryMarks({ eye, finds, scale, onOpen, onClose }: { eye: Eye; finds: number; scale: number; /** a world is being visited: the stars may rest */ onOpen: () => void; onClose: () => void }) {
  const els = useRef<(HTMLButtonElement | null)[]>([]), [at, setAt] = useState<number | null>(null), save = useSyncExternalStore(story.subscribe, story.get, story.server), free = useStoryFree();
  useEffect(() => {
    eye.listen(({ focus, d, cam, w, h }) => {
      const P = cam.projectionMatrix.elements, V = cam.matrixWorldInverse.elements, sun = focus.x * focus.x + focus.y * focus.y + focus.z * focus.z;
      WORLDS.forEach((o, i) => {
        const b = els.current[i]; if (!b) return; const a = AT[o.id], x = a[0] - focus.x, y = a[1] - focus.y, z = a[2] - focus.z;
        const ex = V[0] * x + V[4] * y + V[8] * z + V[12], ey = V[1] * x + V[5] * y + V[9] * z + V[13], ez = V[2] * x + V[6] * y + V[10] * z + V[14], back = ez > 0;
        let px = (P[0] * ex + P[8] * ez) / -ez, py = (P[5] * ey + P[9] * ez) / -ez; if (back || !Number.isFinite(px)) { px = ex * 9; py = ey * 9; }
        // Kip's world stands at the Sun, whose own name is there already: a little to the side
        let sx = w / 2 + (px * w) / 2 + (i === 0 ? -64 : 0), sy = h / 2 - (py * h) / 2 + (i === 0 ? -58 : 0);
        const L = 46, T = 96, R = w - 46, B = h - 250, out = back || sx < L || sx > R || sy < T || sy > B;
        if (out) { const cx = w / 2, cy = (T + B) / 2, dx = sx - cx, dy = sy - cy, k = Math.min((R - cx) / Math.max(1e-6, Math.abs(dx)), (B - cy) / Math.max(1e-6, Math.abs(dy)), 1); sx = cx + dx * k; sy = cy + dy * k; b.style.setProperty('--to', `${Math.atan2(dy, dx).toFixed(3)}rad`); }
        b.toggleAttribute('data-out', out); b.style.transform = `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; b.dataset.on = d > 0.02 || sun > 1 || i > 0 ? '1' : '';
      });
    });
    return () => eye.listen(null);
  }, [eye]);
  return (
    <>
      <div className={s.marks}>{WORLDS.map((o, i) => { const far = road(save, { finds, free, now: 0, crew: [] }, o.id), way = far === 'open' || far === 'seen' ? far : 'strange', name = way === 'strange' ? 'Unknown signal' : o.name;
        return <button key={o.id} ref={el => { els.current[i] = el; }} type="button" data-way={way} aria-label={name} style={{ ['--late' as string]: `${i * 1.3}s` }} data-going={at === i || undefined} onClick={() => setAt(i)}><svg viewBox="0 0 74 74" aria-hidden="true"><polygon className={s.wave} points="37,5 65,21 65,53 37,69 9,53 9,21" /><polygon className={s.hex} points="37,22 50,29.5 50,44.5 37,52 24,44.5 24,29.5" /><circle cx="37" cy="37" r="3.5" /><path className={s.arrow} d="M58 31l9 6-9 6z" />{way === 'seen' && <circle className={s.lamp} cx="52" cy="22" r="4" />}</svg><span>{name}</span></button>; })}</div>
      {at !== null && <Space at={at} finds={finds} free={free} scale={scale} onSeen={onOpen} onClose={() => { setAt(null); onClose(); }} />}
    </>
  );
}
