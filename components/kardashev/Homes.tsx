'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { placed } from '@/lib/galaxy/homes';
import css from './Paper.module.css';

/* HOMES IN SPACE (owner, 29/12/2026): every plan at one scale, beside Hanoi and the length of Vietnam. One slider moves back from a view 30 km wide to one of
   8,600 km. Drawn with plain shapes: nothing is loaded and nothing runs. */
const NEAR = 30, FAR = 8600, clamp = (x: number) => Math.min(1, Math.max(0, x));

export function Homes({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null), close = useRef<HTMLButtonElement>(null), all = useMemo(() => placed(), []);
  const [size, setSize] = useState({ w: 1200, h: 520 }), [z, setZ] = useState(0), [on, setOn] = useState('torus');
  useEffect(() => { close.current?.focus({ preventScroll: true }); const el = box.current; if (!el || typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => setSize({ w: el.clientWidth || 1, h: el.clientHeight || 1 })); o.observe(el); return () => o.disconnect(); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  /** kilometres that the page is wide, and dots to a kilometre */
  const wide = NEAR * (FAR / NEAR) ** z, s = Math.min(size.w / wide, size.h / (wide * 0.62)), floor = size.h - 34;
  const show = (id: string) => { const h = all.find(q => q.id === id)!; setOn(id); const need = Math.max(h.x + h.w * 1.15, h.h / 0.55, NEAR); setZ(clamp(Math.log(need / NEAR) / Math.log(FAR / NEAR))); };
  const now = all.find(h => h.id === on)!, bar = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].filter(k => k * s < size.w * 0.22).pop() ?? 1;
  return (
    <div className={css.paper} role="dialog" aria-label="Homes in space" data-testid="homes">
      <header><h2>Homes in space, at one scale</h2><p>Plans on paper. Nobody has built one.</p></header>
      <button ref={close} type="button" className={css.close} onClick={onClose}>Back to the Earth</button>
      <div ref={box} className={css.scene}>
        <svg width={size.w} height={size.h} aria-hidden="true">
          {all.map(h => {
            const w = h.w * s, t = h.h * s, x = h.x * s + 14, y = floor - t; if (x > size.w || w < 0.4) return null;
            const p = { className: h.real ? css.real : css.plan, 'data-on': h.id === on || undefined, onClick: () => show(h.id) };
            return <g key={h.id} {...p}>
              {h.shape === 'ring' ? <><circle cx={x + w / 2} cy={floor - w / 2} r={w * 0.47} fill="none" strokeWidth={Math.max(1.5, w * 0.07)} /><circle cx={x + w / 2} cy={floor - w / 2} r={w * 0.09} /><path d={`M${x + w * 0.06} ${floor - w / 2}H${x + w * 0.94}M${x + w / 2} ${floor - w * 0.94}V${floor - w * 0.06}`} strokeWidth={Math.max(1, w * 0.02)} /></>
                : h.shape === 'tube' ? <><path d={`M${x} ${y + w * 0.16}V${floor - w * 0.16}A${w / 2} ${w * 0.16} 0 0 0 ${x + w} ${floor - w * 0.16}V${y + w * 0.16}`} /><ellipse cx={x + w / 2} cy={y + w * 0.16} rx={w / 2} ry={w * 0.16} />{[0.28, 0.72].map(q => <path key={q} d={`M${x + w * q} ${y + w * 0.3}V${floor - w * 0.03}`} />)}</>
                : h.shape === 'band' ? <><ellipse cx={x + w / 2} cy={y - w * 0.13} rx={w / 2} ry={w * 0.13} /><path d={`M${x} ${y - w * 0.13}V${floor - w * 0.13}A${w / 2} ${w * 0.13} 0 0 0 ${x + w} ${floor - w * 0.13}V${y - w * 0.13}`} /></>
                : h.shape === 'disc' ? <circle cx={x + w / 2} cy={floor - w / 2} r={w / 2} /> : <><path d={`M${x + w / 2} ${floor}V${y}M${x + w / 2 - 9} ${y}h18M${x + w / 2 - 9} ${floor}h18`} strokeWidth="3" /></>}
              <rect x={x} y={Math.max(0, y)} width={Math.max(12, w)} height={Math.min(floor, t)} fill="transparent" stroke="none" />
              {(w > 26 || t > 60) && <text x={Math.min(Math.max(x + (w > 60 ? w / 2 : 8), 60), size.w - 60)} y={Math.max(20, y - (h.shape === 'band' ? w * 0.26 : 0) - 9)} textAnchor={w > 60 ? 'middle' : 'start'}>{h.n}</text>}
            </g>;
          })}
          <path className={css.ground} d={`M0 ${floor}H${size.w}`} />
          <g className={css.ruler}><path d={`M${size.w - bar * s - 20} 16v8h${bar * s}v-8`} /><text x={size.w - 20} y={42} textAnchor="end">{bar.toLocaleString('en-US')} km</text></g>
        </svg>
      </div>
      <label className={css.zoom}><span>Near</span><input type="range" min={0} max={1} step={0.002} value={z} aria-label="How far back you stand" aria-valuetext={`${Math.round(wide).toLocaleString('en-US')} km across`} onChange={e => setZ(Number(e.target.value))} /><span>Far</span></label>
      <nav className={css.names}>{all.map(h => <button key={h.id} type="button" aria-pressed={h.id === on} data-real={h.real} onClick={() => show(h.id)}>{h.n}</button>)}</nav>
      <section className={css.about} aria-live="polite"><h3>{now.n}</h3><p><b>{now.size}</b></p><p>{now.t}</p></section>
      <p className={css.foot}>Birch World would not fit on any page like this: a floor round the black hole in the middle of the galaxy, some 7,600 million km out, where it pulls as hard as the Earth does. That is further than Neptune.</p>
    </div>
  );
}
