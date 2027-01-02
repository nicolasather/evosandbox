'use client';

import { useCallback, useMemo, useState } from 'react';
import { playDb } from '@/lib/processing';
import { BrushGame, type BrushItem } from './Brush';
import { KeepFire } from './KeepFire';
import { TryGalaxy } from './TryGalaxy';
import { Space } from './space/Space';
import { story } from '@/lib/story/store';
import { WORLDS } from '@/lib/story/worlds';
import s from './games.module.css';

/* The page where a new small game is tried before it gets its door in the real game. Never part of the live site (app/try/page.tsx). */
const THINGS = ['handaxe', 'bow', 'needle', 'fishing_hook', 'spear', 'harpoon', 'basket', 'flute', 'hammerstone', 'bone', 'wood', 'plant', 'boomerang', 'comb', 'torch', 'raft', 'sledge', 'tent', 'rope', 'ladder', 'pottery', 'cave_art', 'dice', 'anchor', 'mortar', 'axe', 'sickle', 'drum', 'shelter', 'trident'];

export function TryGames() {
  const [open, setOpen] = useState<'brush' | 'fire' | 'galaxy' | number | null>(null);
  const [best, setBest] = useState({ brush: 0, fire: 0 });
  const items = useMemo<BrushItem[]>(() => playDb.nodes.filter(n => THINGS.includes(n.id)).map(n => ({ id: n.id, vis: n.vis, cat: n.cat, n: n.n })), []);
  const brushEnd = useCallback((n: number) => setBest(b => ({ ...b, brush: Math.max(b.brush, n) })), []);
  const fireEnd = useCallback((n: number) => setBest(b => ({ ...b, fire: Math.max(b.fire, n) })), []);
  const [finds, setFinds] = useState(1500), [speed, setSpeed] = useState<Record<string, number[]>>({});
  const seen = useCallback((fps: number, _sharp: number, what: string) => setSpeed(o => ({ ...o, [what]: [...(o[what] ?? []), fps].slice(-60) })), []);
  const close = useCallback(() => setOpen(null), []);
  return (
    <main className={s.try}>
      <h1>Things to try</h1>
      <div>
        <button type="button" className={s.go} onClick={() => setOpen('brush')}>Brush</button>
        <button type="button" className={s.go} onClick={() => setOpen('fire')}>Keep the fire</button>
      </div>
      <div><button type="button" className={s.go} onClick={() => setOpen('galaxy')}>The galaxy</button>{WORLDS.map((w, i) => <button key={w.id} type="button" className={s.go} onClick={() => { setSpeed({}); setOpen(i); }}>Signal {i + 1}</button>)}</div>
      <div>{[300, 1500, 1700].map(n => <button key={n} type="button" className={s.leave} style={{ margin: 0 }} aria-pressed={finds === n} onClick={() => setFinds(n)}>{n} finds{finds === n ? ' ✓' : ''}</button>)}<button type="button" className={s.leave} style={{ margin: 0 }} onClick={() => story.clear()}>Forget the visit</button></div>
      <p role="status">{Object.entries(speed).map(([k, v]) => `${k}: ${Math.round([...v].sort((a, b) => a - b)[v.length >> 1])} pictures a second, ${Math.round(Math.min(...v))} at least`).join(' · ')}</p>
      {open === 'brush' && <BrushGame items={items} best={best.brush} onEnd={brushEnd} onClose={close} />}
      {open === 'fire' && <KeepFire best={best.fire} onEnd={fireEnd} onClose={close} />}
      {open === 'galaxy' && <TryGalaxy finds={finds} clues={finds === 1500 ? 10 : 0} onClose={close} />}
      {typeof open === 'number' && <Space at={open} finds={finds} clues={finds === 1500 ? 10 : 0} scale={0.06} onClose={close} onFps={seen} />}
    </main>
  );
}
