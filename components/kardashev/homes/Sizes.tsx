'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { placed, type Home } from '@/lib/galaxy/homes';
import { HANOI, VIETNAM } from '@/lib/galaxy/outlines';
import { sizeWords } from '@/lib/scale/words';
import css from './Homes.module.css';

/* ALL AT ONE SCALE: every home beside the real Hanoi, the real Vietnam, the Earth and the Sun, standing on one line. The slider moves back, from a view a few hundred
   metres wide to one of billions of kilometres. Drawn flat, so that one can compare. */
const ALL = placed(), FAR = (() => { const l = ALL[ALL.length - 1]; return (l.x + l.w) * 1.06; })(), NEAR = 0.24, clamp = (x: number) => Math.min(1, Math.max(0, x)), wideAt = (z: number) => NEAR * (FAR / NEAR) ** z;
export const viewOf = (h: { x: number; w: number; h: number }): number => clamp(Math.log(Math.max(h.w * 2.4, h.h * 2.5, NEAR) / NEAR) / Math.log(FAR / NEAR));
type On = Home & { x: number };

function Drawn({ h, x, floor, s }: { h: On; x: number; floor: number; s: number }) {
  const w = h.w * s, t = h.h * s, y = floor - t, mx = x + w / 2;
  if (h.shape === 'hanoi' || h.shape === 'vietnam') { const o = h.shape === 'hanoi' ? HANOI : VIETNAM; const k = w / o.w; return <><path d={o.d + (o.isles ?? '')} transform={`translate(${x} ${y}) scale(${k} ${t / o.h})`} vectorEffect="non-scaling-stroke" />{w > 40 && o.dots?.map(([a, b]) => <circle key={`${a}${b}`} cx={x + a * k} cy={y + b * k} r={Math.min(4, Math.max(1.1, 5 * k))} />)}{w > 240 && o.names?.map(q => <text key={q.n} x={x + q.x * k} y={y + q.y * k - 10} textAnchor="middle">{q.n}</text>)}</>; }
  if (h.shape === 'station') return <g transform={`translate(${x} ${y}) scale(${w / 109})`}><path d="M2 36H107M42 42h26v6H42zM50 22h10v44H50zM46 58h18v7H46z" vectorEffect="non-scaling-stroke" />{[4, 17, 82, 95].map(q => <path key={q} d={`M${q} 2h4v30h-4zM${q + 5} 2h4v30h-4zM${q} 40h4v30h-4zM${q + 5} 40h4v30h-4z`} vectorEffect="non-scaling-stroke" />)}</g>;
  if (h.shape === 'air') return <g transform={`translate(${x} ${y}) scale(${w / 129})`}><path d="M0 14C14 2 40 0 66 0s52 4 63 14c-11 10-37 14-63 14S14 26 0 14ZM6 8L0 1h10l8 6M6 20l-6 7h10l8-6M52 31h26v7H52z" vectorEffect="non-scaling-stroke" /></g>;
  if (h.shape === 'ball') return <><circle cx={mx} cy={floor - t / 2} r={w / 2} />{[-1, 1].flatMap(d => [0.62, 0.7, 0.78, 0.86].map(q => <ellipse key={`${d}${q}`} cx={mx} cy={floor - t / 2 + d * q * (t / 2)} rx={w * 0.28} ry={t * 0.016} />))}<path d={`M${x} ${floor - t / 2}H${x + w}`} /></>;
  if (h.shape === 'ring') return <><circle cx={mx} cy={floor - w / 2} r={w * 0.464} fill="none" className={css.thick} style={{ strokeWidth: Math.max(1.5, w * 0.072) }} /><circle cx={mx} cy={floor - w / 2} r={w * 0.06} />{[0, 60, 120].map(a => <path key={a} d={`M${mx - w * 0.43} ${floor - w / 2}h${w * 0.86}`} transform={`rotate(${a} ${mx} ${floor - w / 2})`} />)}</>;
  if (h.shape === 'tube') return <><path d={`M${x} ${y + w * 0.14}V${floor - w * 0.14}A${w / 2} ${w * 0.14} 0 0 0 ${x + w} ${floor - w * 0.14}V${y + w * 0.14}`} /><ellipse cx={mx} cy={y + w * 0.14} rx={w / 2} ry={w * 0.14} />{[0.3, 0.7].map(q => <path key={q} d={`M${x + w * q} ${y + w * 0.27}V${floor - w * 0.01}`} />)}</>;
  if (h.shape === 'rock') return <path transform={`translate(${x} ${y}) scale(${w / 100} ${t / 100})`} vectorEffect="non-scaling-stroke" d="M3 56C-1 34 10 16 27 11S44 0 60 4s33 12 38 34-4 42-19 50-28 12-46 10S7 80 3 56ZM24 40h52v24H24z" />;
  if (h.shape === 'ship') return <g transform={`translate(${x} ${y}) scale(${w / 58})`}><path d="M3 3H53M12 .6h8v4.8h-8zM22 .6h8v4.8h-8zM32 .6h8v4.8h-8zM42 .6h8v4.8h-8zM54 0q4 3 0 6zM3 1.6L0 .4v5.2l3-1.2z" vectorEffect="non-scaling-stroke" /></g>;
  if (h.shape === 'band') { const e = w * 0.12; return <><ellipse cx={mx} cy={y - e} rx={w / 2} ry={e} /><path d={`M${x} ${y - e}V${floor - e}A${w / 2} ${e} 0 0 0 ${x + w} ${floor - e}V${y - e}`} /></>; }
  if (h.shape === 'line') return <><path d={`M${mx} ${floor}V${y}`} strokeWidth={2.4} /><circle cx={mx} cy={y} r={3.5} /><path d={`M${mx - 9} ${floor - t * 0.358}h18`} strokeWidth={2.4} /></>;
  if (h.shape === 'hoop') return <><ellipse cx={mx} cy={floor - w * 0.17} rx={w / 2} ry={w * 0.17} fill="none" strokeWidth={2.4} />{h.w > 1e8 && <circle className={css.sun} cx={mx} cy={floor - w * 0.17} r={Math.max(2.5, 0.0046 * w)} />}</>;
  return <circle className={h.id === 'sun' ? css.sun : undefined} cx={mx} cy={floor - w / 2} r={w / 2} />;
}

export function Sizes({ on, onPick }: { on: string; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 1200, h: 520 }), first = ALL.find(h => h.id === on)!, [z, setZ] = useState(() => viewOf(first)), [last, setLast] = useState(on); if (last !== on) { setLast(on); setZ(viewOf(ALL.find(h => h.id === on)!)); }
  const [at, setAt] = useState(() => ({ wide: wideAt(z), mid: first.x + first.w / 2 })), aim = useMemo(() => ALL.find(h => h.id === on)!, [on]);
  useEffect(() => { const el = box.current; if (!el || typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => setSize({ w: el.clientWidth || 1, h: el.clientHeight || 1 })); o.observe(el); return () => o.disconnect(); }, []);
  // the eye glides: first back, then on, so that one sees how far it is
  useEffect(() => { const to = wideAt(z), mid = aim.x + aim.w / 2, calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; let raf = 0; const step = () => { setAt(a => { const lw = Math.log(a.wide) + (Math.log(to) - Math.log(a.wide)) * (calm ? 1 : 0.13), wide = Math.exp(lw), k = Math.min(1, calm ? 1 : 0.13 + 0.3 * Math.max(0, 1 - Math.abs(mid - a.mid) / wide)), m = a.mid + (mid - a.mid) * k, near = Math.abs(lw - Math.log(to)) < 0.002 && Math.abs(m - mid) < wide * 0.001; if (near) return a.wide === to && a.mid === mid ? a : { wide: to, mid }; raf = requestAnimationFrame(step); return { wide, mid: m }; }); }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf); }, [z, aim]);
  const s = Math.min(size.w / at.wide, size.h / (at.wide * 0.5)), floor = size.h - 40, left = at.mid - size.w / 2 / s, unit = [1, 2, 5].flatMap(a => Array.from({ length: 14 }, (_, e) => a * 10 ** (e - 3))).sort((a, b) => a - b).filter(q => q * s < size.w * 0.2).pop() ?? 0.001;
  const wheel = (e: React.WheelEvent) => setZ(v => clamp(v + e.deltaY * (e.deltaMode ? 33 : 1) * 0.00022));
  return (
    <div className={css.sizes} data-testid="homes-sizes">
      <div ref={box} className={css.scene} onWheel={wheel}>
        <svg width={size.w} height={size.h} aria-hidden="true">
          {ALL.map(h => { const x = (h.x - left) * s, w = h.w * s, t = h.h * s; if (x > size.w + 20 || x + w < -20 || Math.max(w, t) < 1.6 || w > size.w * 60) return null; const tall = h.shape === 'hoop' ? w * 0.34 : h.shape === 'ring' || h.shape === 'world' ? w : t + (h.shape === 'band' ? w * 0.24 : 0); return <g key={h.id} className={h.kind === 'beside' ? css.realShape : css.plan} data-on={h.id === on || undefined} onClick={() => onPick(h.id)}><Drawn h={h} x={x} floor={floor} s={s} /><rect x={x - 6} y={Math.max(0, floor - tall)} width={Math.max(16, w) + 12} height={Math.min(floor, Math.max(16, tall))} fill="transparent" stroke="none" />{(w > 34 || t > 60 || h.id === on) && (h.id === on || Math.min(size.w, x + w) - Math.max(0, x) > Math.min(size.w, w) * 0.4) && <text x={Math.min(Math.max(x + w / 2, 70), size.w - 70)} y={Math.max(20, floor - tall - 11)} textAnchor="middle">{h.n}</text>}</g>; })}
          <path className={css.ground} d={`M0 ${floor}H${size.w}`} />
          <g className={css.ruler}><path d={`M20 ${size.h - 22}v7h${unit * s}v-7`} /><text x={28 + unit * s} y={size.h - 13}>{unit >= 1 ? sizeWords(unit * 1000).replace(/^1000 km$/, '1,000 km') : `${Math.round(unit * 1000)} m`}</text></g>
        </svg>
      </div>
      <label className={css.zoom}><span>Near</span><input type="range" min={0} max={1} step={0.001} value={z} aria-label="How far back you stand" aria-valuetext={`${Math.round(at.wide).toLocaleString('en-US')} km across`} onChange={e => setZ(Number(e.target.value))} /><span>Far</span></label>
    </div>
  );
}
