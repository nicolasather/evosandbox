'use client';

import { useEffect, useRef, useState } from 'react';
import { Glyph } from '../Glyph';
import type { Engine } from '@/lib/engine';
import { ARENA_IDS } from '@/lib/online/arena';
import { bestWarmUp, cold, strike, tickWarmUp, worth, type WarmUp as State } from '@/lib/online/warmup';
import { sound } from '@/lib/sound';

/* The board of the warm-up (rules: lib/online/warmup.ts). It lives as long as the wait and leaves nothing behind but a best score. */
const TICK_MS = 70;

export function WarmUp({ engine }: { engine: Engine }) {
  const [items] = useState(() => ARENA_IDS.filter(id => engine.get(id)).slice(0, 40));
  const [s, setS] = useState<State>(() => cold(performance.now()));
  const [best, setBest] = useState(bestWarmUp.get);
  const [pops, setPops] = useState<{ n: number; x: number; y: number; t: string }[]>([]);
  const live = useRef(s); useEffect(() => { live.current = s; }, [s]);
  useEffect(() => {
    const t = window.setInterval(() => { if (!document.hidden) setS(o => tickWarmUp(o, performance.now(), items, Math.random)); }, TICK_MS);
    return () => window.clearInterval(t);
  }, [items]);
  const hit = (n: number, x: number, y: number, now: number) => {
    const o = live.current, next = strike(o, n, now); if (next === o) return;
    live.current = next; setS(next); sound.unlock(); sound.sfx('stone', 0.5);
    setPops(p => [...p.slice(-5), { n, x, y, t: `+${worth(o.row)}` }]);
    if (next.score > best) { setBest(next.score); bestWarmUp.set(next.score); }
  };
  return (
    <section className="on-warm" aria-label="Warm-up while you wait" data-testid="warm-up">
      <header>
        <h3>Warm up your hands</h3>
        <p>Strike each thing before its ring closes. It does not count for the race.</p>
        <dl><div><dt>Score</dt><dd className="num">{s.score}</dd></div><div><dt>In a row</dt><dd className="num" key={s.row} data-hot={s.row >= 5 || undefined}>{s.row}</dd></div><div><dt>Best</dt><dd className="num">{best}</dd></div></dl>
      </header>
      <div className="on-board">
        {s.sparks.map(p => { const node = engine.get(p.item); return node && (
          <button key={p.n} type="button" className="on-spark" style={{ left: `${p.x}%`, top: `${p.y}%`, '--life': `${p.life}ms` } as React.CSSProperties} aria-label={`Strike ${node.n}`}
            onPointerDown={e => { e.preventDefault(); hit(p.n, p.x, p.y, e.timeStamp); }} onClick={e => hit(p.n, p.x, p.y, e.timeStamp)}>
            <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="1" /></svg><Glyph node={node} />
          </button>
        ); })}
        {pops.map(p => <b key={p.n} className="on-pop" style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">{p.t}</b>)}
      </div>
    </section>
  );
}
