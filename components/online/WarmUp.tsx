'use client';

import { useEffect, useRef, useState } from 'react';
import { Glyph } from '../Glyph';
import type { Engine } from '@/lib/engine';
import { ARENA_IDS } from '@/lib/online/arena';
import { average, bestWarmUp, cold, strike, tickWarmUp, topOf, worth, type WarmUp as State } from '@/lib/online/warmup';
import { sound } from '@/lib/sound';

/* The board of the warm-up (rules: lib/online/warmup.ts). It lives as long as the wait and leaves nothing behind but a best score. */
const TICK_MS = 70, RING = 88;
/** asked no more often than this how the hand stands in the world */
const ASK_MS = 6000;

export function WarmUp({ engine, rank }: { engine: Engine; rank?: (ms: number) => Promise<{ place: number; of: number } | null> }) {
  const [items] = useState(() => ARENA_IDS.filter(id => engine.get(id)).slice(0, 40));
  const [s, setS] = useState<State>(() => cold(performance.now()));
  const [best, setBest] = useState(bestWarmUp.get);
  const [pops, setPops] = useState<{ n: number; x: number; y: number; t: string }[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const mean = average(s), [stand, setStand] = useState<{ place: number; of: number } | null>(null), asked = useRef({ at: -ASK_MS, hits: 0 });
  useEffect(() => {
    if (mean === null || !rank || s.hits === asked.current.hits) return;
    let off = false;
    const t = window.setTimeout(() => { asked.current = { at: performance.now(), hits: s.hits }; void rank(mean).then(r => { if (!off && r) setStand(r); }); }, Math.max(0, asked.current.at + ASK_MS - performance.now()));
    return () => { off = off || asked.current.hits !== s.hits; window.clearTimeout(t); };
  }, [mean, s.hits, rank]);
  const live = useRef(s); useEffect(() => { live.current = s; }, [s]);
  useEffect(() => {
    const t = window.setInterval(() => { if (!document.hidden) { const b = board.current, size = b?.clientWidth ? { w: b.clientWidth - RING, h: b.clientHeight - RING } : undefined; setS(o => tickWarmUp(o, performance.now(), items, Math.random, size)); } }, TICK_MS);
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
        <dl><div><dt>Score</dt><dd className="num">{s.score}</dd></div><div><dt>In a row</dt><dd className="num" key={s.row} data-hot={s.row >= 5 || undefined}>{s.row}</dd></div><div><dt>Best score</dt><dd className="num">{best}</dd></div>
          <div data-wide=""><dt>Average time</dt><dd className="num">{mean === null ? '–' : `${(mean / 1000).toFixed(2)} s`}</dd></div>
          <div data-wide=""><dt>In the world</dt><dd className="num" data-hot={stand && topOf(stand.place, stand.of) <= 10 || undefined}>{stand ? <>Top {topOf(stand.place, stand.of)}%<small>of {stand.of.toLocaleString('en')} {stand.of === 1 ? 'round' : 'rounds'}</small></> : '–'}</dd></div></dl>
      </header>
      <div className="on-board" ref={board}>
        {s.sparks.map(p => { const node = engine.get(p.item); return node && (
          <button key={p.n} type="button" className="on-spark" style={{ '--x': p.x / 100, '--y': p.y / 100, '--life': `${p.life}ms` } as React.CSSProperties} aria-label={`Strike ${node.n}`}
            onPointerDown={e => { e.preventDefault(); hit(p.n, p.x, p.y, e.timeStamp); }} onClick={e => hit(p.n, p.x, p.y, e.timeStamp)}>
            <span className="on-thing"><Glyph node={node} /></span><svg className="on-ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" /><circle cx="50" cy="50" r="46" pathLength="1" /></svg>
          </button>
        ); })}
        {pops.map(p => <b key={p.n} className="on-pop" style={{ '--x': p.x / 100, '--y': p.y / 100 } as React.CSSProperties} aria-hidden="true">{p.t}</b>)}
      </div>
    </section>
  );
}
