'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { Glyph } from '@/components/Glyph';
import { benchElement } from '@/lib/craft/bus';
import { play } from '@/lib/craft/audio';
import { playDb } from '@/lib/processing';
import { awayNow } from '@/lib/story/rules';
import { stageUi } from '@/lib/story/live';
import { story } from '@/lib/story/store';
import s from './story.module.css';

/* What stays on the bench because of the story: Kip with the small hammer, waiting to be asked; and when the story is over, the three things
   of the three homes, or the lamps of those who are at home for the night. */
function useFloor() { const [f, set] = useState<{ x: number; y: number } | null>(null); useLayoutEffect(() => { const go = () => { const b = benchElement()?.getBoundingClientRect(), a = [...document.querySelectorAll<HTMLElement>('.crew-actor[data-placed] .crew-rot')].map(e => e.getBoundingClientRect().bottom).filter(v => v > 50), y = a.length ? Math.max(...a) : (b?.bottom ?? window.innerHeight) - 96; if (b && b.width > 50) set({ x: b.left + b.width / 2, y }); }; go(); const t = window.setInterval(go, 1500); window.addEventListener('resize', go); return () => { window.clearInterval(t); window.removeEventListener('resize', go); }; }, []); return f; }
const hammer = () => playDb.nodes.find(n => n.id === 'hammer');

export function Waiting() {
  const at = useFloor(); useEffect(() => { document.documentElement.classList.add('story-kip'); return () => document.documentElement.classList.remove('story-kip'); }, []); if (!at) return null; const h = hammer();
  return createPortal(<button type="button" className={s.waiting} style={{ left: at.x, top: at.y }} aria-label="Kip is ready. Go and ask." onClick={() => stageUi.open({ k: 'creator', again: false })}><i aria-hidden="true" /><CharacterRig id="kip" size={118} />{h && <b><Glyph node={h} /></b>}</button>, document.body);
}

/** six seconds after coming back they are called home again tomorrow, not the next moment */
let calledUntil = 0;
export function After() {
  const save = useSyncExternalStore(story.subscribe, story.get, story.server), at = useFloor(), [, tick] = useState(0), once = useRef(false); useEffect(() => { const t = window.setInterval(() => tick(n => n + 1), 30_000); return () => window.clearInterval(t); }, []);
  const [now, setNow] = useState(() => new Date()); useEffect(() => { const t = window.setInterval(() => setNow(new Date()), 30_000); return () => window.clearInterval(t); }, []);
  const [called, setCalled] = useState(() => now.getTime() < calledUntil), away = called ? [] : awayNow(save, now), key = away.join();
  useEffect(() => { const c = document.documentElement.classList, all = ['kip', 'vex', 'orra'].map(k => `story-away-${k}`), on = key ? key.split(',').map(k => `story-away-${k}`) : []; c.remove(...all); if (on.length) c.add(...on); return () => c.remove(...all); }, [key]);
  if (!save.ending || !at) return null;
  return createPortal(<>
    {away.length > 0 && <button type="button" className={s.lamps} style={{ left: at.x, top: at.y }} aria-label="Call them back" onClick={() => { once.current = true; calledUntil = Date.now() + 8 * 3600_000; setCalled(true); play('knock', { vol: 0.8, rate: 0.7 }); }}>{away.map(k => <svg key={k} viewBox="0 0 40 60" aria-hidden="true"><circle cx="20" cy="30" r="19" className={s.glowing} /><path d="M12 18h16l3 26H9zM15 18q5-12 10 0M8 46h24" /><path d="M20 38q-6-6 0-14 6 8 0 14" className={s.flame} /></svg>)}</button>}
    {save.ending === 'stay' && <div className={s.kept} style={{ left: at.x - 190, top: at.y }} aria-hidden="true"><svg viewBox="0 0 150 46"><path d="M10 42l22-26M26 8l16 14-7 8-16-14z" /><circle cx="76" cy="32" r="11" className={s.redball} /><path d="M104 40q6-26 20-10t18 0M104 40a4 4 0 1 0 .1 0M124 30a4 4 0 1 0 .1 0" /></svg></div>}
  </>, document.body);
}
