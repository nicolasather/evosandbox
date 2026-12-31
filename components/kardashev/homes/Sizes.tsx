'use client';
import { useEffect, useRef, useState } from 'react';
import { HOMES, KINDS, type Home } from '@/lib/galaxy/homes';
import { HANOI, VIETNAM } from '@/lib/galaxy/outlines';
import { sizeWords } from '@/lib/scale/words';
import { Fold } from '../Fold';
import css from './Homes.module.css';

/* A FIELD TO COMPARE ON (owner, 31/12/2026: all of them on one line were too many to see a difference). It begins with two; one puts others down beside them, takes them away,
   and drags one over another. All that lie there are always at one scale, and the field is as wide as they need. Drawn flat. */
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

const MOST = 4, FLAT = (h: Home): number => (h.shape === 'hoop' ? h.w * 0.34 : h.shape === 'ring' || h.shape === 'world' ? h.w : h.h);
/** how many times wider or taller, in words */
export function against(a: Home, b: Home): string { const [l, s] = Math.max(a.w, a.h) >= Math.max(b.w, b.h) ? [a, b] : [b, a], q = Math.max(l.w, l.h) / Math.max(s.w, s.h), the = (h: Home) => h.n; return q < 1.05 ? `${the(l)} and ${the(s)} are about the same size.` : `${the(l)} is ${q >= 1e6 ? `${+(q / 1e6).toPrecision(2)} million` : q >= 10 ? Math.round(+q.toPrecision(2)).toLocaleString('en-US') : +q.toFixed(1)} times as large as ${the(s)}.`; }
interface Lies { id: string; x: number }
const line = (ids: readonly string[]): Lies[] => { let x = 0; const top = Math.max(...ids.map(i => HOMES.find(h => h.id === i)!.w)); return ids.map(id => { const h = HOMES.find(q => q.id === id)!, at = x; x += h.w + top * 0.12; return { id, x: at }; }); };

/** what it lies beside at first: the one nearest to it in size, so that both can be seen */
const nextTo = (id: string): string => { const big = (h: Home) => Math.log(Math.max(h.w, h.h)), me = HOMES.find(h => h.id === id)!; return [...HOMES].filter(h => h.id !== id && Math.abs(big(h) - big(me)) > 0.25).sort((a, b) => Math.abs(big(a) - big(me)) - Math.abs(big(b) - big(me)))[0].id; };
export function Sizes({ on, onPick }: { on: string; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null), [size, setSize] = useState({ w: 1200, h: 520 }), [lie, setLie] = useState<Lies[]>(() => line([on, nextTo(on)])), [last, setLast] = useState(on);
  if (last !== on) { setLast(on); if (!lie.some(l => l.id === on)) setLie(line([...lie.map(l => l.id).slice(-(MOST - 1)), on])); }
  const all = lie.map(l => ({ ...HOMES.find(h => h.id === l.id)!, x: l.x })), x0 = Math.min(...all.map(h => h.x)), x1 = Math.max(...all.map(h => h.x + h.w)), tall = Math.max(...all.map(FLAT)), wide = Math.max((x1 - x0) * 1.12, (tall * 1.28 * size.w) / Math.max(1, size.h - 70)), [at, setAt] = useState({ wide, mid: (x0 + x1) / 2 }), hold = useRef<{ id: string; x: number; from: number; s: number; far: number } | null>(null), [held, setHeld] = useState(false);
  useEffect(() => { const el = box.current; if (!el || typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => setSize({ w: el.clientWidth || 1, h: el.clientHeight || 1 })); o.observe(el); return () => o.disconnect(); }, []);
  const mid = (x0 + x1) / 2; useEffect(() => { if (held) return; const calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; let raf = 0; const step = () => { let more = false; setAt(a => { const w = Math.exp(Math.log(a.wide) + (Math.log(wide) - Math.log(a.wide)) * (calm ? 1 : 0.12)), k = calm ? 1 : Math.min(1, 0.12 + 0.3 * Math.max(0, 1 - Math.abs(mid - a.mid) / w)), m = a.mid + (mid - a.mid) * k; if (Math.abs(Math.log(w / wide)) < 0.002 && Math.abs(m - mid) < wide * 0.001) return a.wide === wide && a.mid === mid ? a : { wide, mid }; more = true; return { wide: w, mid: m }; }); raf = requestAnimationFrame(() => { if (more) step(); }); }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf); }, [wide, mid, held]);
  const s = size.w / at.wide, floor = size.h - 44, left = at.mid - at.wide / 2, unit = [1, 2, 5].flatMap(a => Array.from({ length: 14 }, (_, e) => a * 10 ** (e - 3))).sort((a, b) => a - b).filter(q => q * s < size.w * 0.2).pop() ?? 0.001;
  const away = (id: string) => { if (lie.length < 2) return; const rest = lie.filter(l => l.id !== id); setLie(line(rest.map(l => l.id))); if (id === on) onPick(rest[rest.length - 1].id); };
  const other = [...all].reverse().find(h => h.id !== on), me = all.find(h => h.id === on);
  return (
    <div className={css.sizes} data-testid="homes-sizes">
      {me && other && <p className={css.against} aria-live="polite">{against(me, other)}</p>}
      <div ref={box} className={css.scene}>
        <svg width={size.w} height={size.h} aria-hidden="true" onPointerMove={e => { const h = hold.current; if (!h) return; h.far += 1; const x = h.from + (e.clientX - h.x) / h.s; setLie(l => l.map(q => (q.id === h.id ? { ...q, x } : q))); }} onPointerUp={() => { hold.current = null; setHeld(false); }} onPointerCancel={() => { hold.current = null; setHeld(false); }}>
          <path className={css.ground} d={`M0 ${floor}H${size.w}`} />
          {[...all].sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h)).map(h => { const x = (h.x - left) * s, w = h.w * s, t = FLAT(h) * s, tiny = Math.max(w, t) < 5, cx = Math.min(Math.max(x + w / 2, 60), size.w - 60); return <g key={h.id} className={h.kind === 'beside' ? css.realShape : css.plan} data-on={h.id === on || undefined} data-lies={h.id} onPointerDown={e => { (e.currentTarget.ownerSVGElement as SVGSVGElement).setPointerCapture?.(e.pointerId); onPick(h.id); hold.current = { id: h.id, x: e.clientX, from: h.x, s, far: 0 }; setHeld(true); }}>
            {tiny ? <><circle cx={x + w / 2} cy={floor - 2} r={2.4} /><path d={`M${x + w / 2} ${floor - 9}V${floor - 44}`} /></> : <Drawn h={h} x={x} floor={floor} s={s} />}
            <rect x={x - 8} y={Math.max(0, floor - Math.max(t, 60))} width={Math.max(24, w) + 16} height={Math.min(floor, Math.max(60, t))} fill="transparent" stroke="none" /><text x={cx} y={Math.max(18, floor - (tiny ? 52 : t + 11))} textAnchor="middle">{h.n}</text></g>; })}
          <g className={css.ruler}><path d={`M20 ${size.h - 22}v7h${unit * s}v-7`} /><text x={28 + unit * s} y={size.h - 13}>{unit >= 1 ? sizeWords(unit * 1000).replace(/^1000 km$/, '1,000 km') : `${Math.round(unit * 1000)} m`}</text></g>
        </svg>
      </div>
      <div className={css.field}>
        <Fold label="Put something beside it" up><div className={css.pickOne}>{KINDS.concat([['beside', 'For the size']]).map(([k, n]) => <div key={k}><b>{n}</b><p>{HOMES.filter(h => h.kind === k && !lie.some(l => l.id === h.id)).map(h => <button key={h.id} type="button" onClick={() => onPick(h.id)}>{h.n}</button>)}</p></div>)}</div></Fold>
        {lie.map(l => <span key={l.id} className={css.lies} data-on={l.id === on || undefined}><button type="button" onClick={() => onPick(l.id)}>{HOMES.find(h => h.id === l.id)!.n}</button>{lie.length > 1 && <button type="button" aria-label={`Take away ${HOMES.find(h => h.id === l.id)!.n}`} onClick={() => away(l.id)}>&times;</button>}</span>)}
      </div>
    </div>
  );
}
