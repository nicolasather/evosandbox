'use client';
import { useEffect, useRef, useState } from 'react';
import { blend, BONES, draw, limb, LIMBS, type Bone, type Limb } from '@/lib/life/limbs';
import css from './Life.module.css';

/* One arm, many jobs: the bones of a front limb turn from one animal's into another's under the hand. Colours stay with the bones, so one can see
   the upper arm of a whale and the finger a horse stands on. Point at a bone to hear what became of it. */

const still = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const COL = Object.fromEntries(BONES.map(b => [b.id, b.col])) as Record<Bone, string>;
const VW = 900, VH = 430;

function Arm({ a, b, t, hot, onHot }: { a: Limb; b: Limb; t: number; hot: Bone | null; onHot: (b: Bone | null) => void }) {
  const l = blend(a, b, t), d = draw(l);
  const box = { x0: d.box.x0, x1: d.box.x1 + 34 * l.feathers + 14 * l.rays, y0: d.box.y0 - 6 * l.rays, y1: d.box.y1 + 30 * l.feathers + 8 * l.rays + 16 * l.web };
  const pad = 46, k = Math.min((VW - pad * 2) / (box.x1 - box.x0), (VH - pad * 2) / Math.max(24, box.y1 - box.y0)), ox = pad - box.x0 * k + (VW - pad * 2 - (box.x1 - box.x0) * k) / 2, oy = pad - box.y0 * k + (VH - pad * 2 - (box.y1 - box.y0) * k) / 2;
  const X = (x: number) => ox + x * k, Y = (y: number) => oy + y * k, P = (p: readonly [number, number]) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`;
  const [s, e, w, h] = d.joints, flesh = d.sticks.filter(q => q.w > 0.3), last = d.tips[d.tips.length - 1] ?? h, body: [number, number] = [s[0] - 4, s[1] + 34];
  // skin from the tip of each finger to the next, and from the last one to the body
  const skin = l.web > 0.02 && d.tips.length ? `M${P(s)}L${P(e)}L${P(w)}L${P(d.tips[Math.min(1, d.tips.length - 1)])}${d.tips.slice(2).map((p, i) => { const q = d.tips[i + 1]; return `Q${X((p[0] + q[0]) / 2 * 0.9 + h[0] * 0.1).toFixed(1)} ${Y((p[1] + q[1]) / 2 * 0.9 + h[1] * 0.1).toFixed(1)} ${P(p)}`; }).join('')}Q${X((last[0] + body[0]) / 2).toFixed(1)} ${Y((last[1] + body[1]) / 2 - 7).toFixed(1)} ${P(body)}Z` : '';
  const feathers = l.feathers > 0.02 ? Array.from({ length: 21 }, (_, i) => { const q = i / 20, tip = d.tips[1] ?? h, on: [number, number] = q < 0.55 ? [e[0] + (w[0] - e[0]) * (q / 0.55), e[1] + (w[1] - e[1]) * (q / 0.55)] : [w[0] + (tip[0] - w[0]) * ((q - 0.55) / 0.45), w[1] + (tip[1] - w[1]) * ((q - 0.55) / 0.45)]; const an = (100 - q * 78) * (Math.PI / 180), len = (30 + 26 * q) * l.feathers; return { a: on, b: [on[0] + Math.cos(an) * len, on[1] + Math.sin(an) * len] as [number, number] }; }) : [];
  const rays = l.rays > 0.02 ? Array.from({ length: 19 }, (_, i) => { const an = (-46 + i * 7.4) * (Math.PI / 180), r = (17 + 5 * Math.sin((i / 18) * Math.PI)) * l.rays; return { a: [w[0] + Math.cos(an) * 5, w[1] + Math.sin(an) * 5] as [number, number], b: [h[0] + Math.cos(an) * (r + 6), h[1] + Math.sin(an) * (r + 6)] as [number, number] }; }) : [];
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={css.arm} role="img" aria-label={`The front limb of ${t < 0.5 ? a.n : b.n}, bone by bone`} onPointerLeave={() => onHot(null)}>
      {skin && <path d={skin} fill="#a5764f" opacity={0.42 * l.web} />}
      {feathers.map((f, i) => <line key={i} x1={X(f.a[0])} y1={Y(f.a[1])} x2={X(f.b[0])} y2={Y(f.b[1])} stroke="#8c7a63" strokeWidth={2.4 * k * 0.72} strokeLinecap="round" opacity={0.62} />)}
      {rays.map((f, i) => <line key={i} x1={X(f.a[0])} y1={Y(f.a[1])} x2={X(f.b[0])} y2={Y(f.b[1])} stroke="#7d8f86" strokeWidth={3} strokeLinecap="round" opacity={0.7 * l.rays} />)}
      <g opacity={0.34} stroke="#c98d66" strokeLinecap="round">{flesh.map((q, i) => <line key={i} x1={X(q.x0)} y1={Y(q.y0)} x2={X(q.x1)} y2={Y(q.y1)} strokeWidth={(q.w * 1.25 + 7 * l.flesh + 1.2) * k} />)}</g>
      {d.sticks.map((q, i) => { const on = hot === q.bone; return (
        <g key={i} className={css.bone} data-hot={on || undefined} data-dim={(hot && !on) || undefined} onPointerEnter={() => onHot(q.bone)} onClick={() => onHot(q.bone)}>
          <line x1={X(q.x0)} y1={Y(q.y0)} x2={X(q.x1)} y2={Y(q.y1)} stroke="transparent" strokeWidth={Math.max(18, q.w * k + 8)} strokeLinecap="round" />
          <line x1={X(q.x0)} y1={Y(q.y0)} x2={X(q.x1)} y2={Y(q.y1)} stroke={COL[q.bone]} strokeWidth={Math.max(2.4, q.w * k * 0.62)} strokeLinecap="round" />
          {q.bone !== 'wrist' && q.w * k > 5 && <><circle cx={X(q.x0)} cy={Y(q.y0)} r={q.w * k * 0.42} fill={COL[q.bone]} /><circle cx={X(q.x1)} cy={Y(q.y1)} r={q.w * k * 0.42} fill={COL[q.bone]} /></>}
          {q.tip && l.claw > 0.05 && (() => { const an = Math.atan2(q.y1 - q.y0, q.x1 - q.x0), c = q.w * k * (0.5 + 0.7 * l.claw), x = X(q.x1), y = Y(q.y1); return <path d={`M${x - Math.sin(an) * c * 0.8} ${y + Math.cos(an) * c * 0.8}L${x + Math.cos(an) * c * 1.5} ${y + Math.sin(an) * c * 1.5}L${x + Math.sin(an) * c * 0.8} ${y - Math.cos(an) * c * 0.8}Z`} fill="#6d6257" stroke="#d9cbb4" strokeWidth={1.4} />; })()}
        </g>); })}
    </svg>
  );
}

export function Bodies({ onTree }: { onTree: (id: string) => void }) {
  const [from, setFrom] = useState('human'), [to, setTo] = useState('bat'), [t, setT] = useState(0), [hot, setHot] = useState<Bone | null>(null), goal = useRef(0), raf = useRef(0);
  const a = limb(from), b = limb(to), now = t < 0.5 ? a : b;
  const run = (g: number) => { goal.current = g; cancelAnimationFrame(raf.current); if (still()) { setT(g); return; } let last = 0; const step = (ms: number) => { const dt = last ? Math.min(60, ms - last) : 16; last = ms; setT(v => { const d = goal.current - v; if (Math.abs(d) < 0.004) { cancelAnimationFrame(raf.current); return goal.current; } return v + Math.sign(d) * Math.min(Math.abs(d), dt / 1500); }); raf.current = requestAnimationFrame(step); }; raf.current = requestAnimationFrame(step); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  /** the one on the page becomes the beginning, the new one the end */
  const become = (id: string) => { if (id === now.id) return; const cur = now.id; setFrom(cur); setTo(id); setT(0); run(1); };
  useEffect(() => { const first = window.setTimeout(() => run(1), 900); return () => window.clearTimeout(first); }, []);
  return (
    <div className={css.bodies}>
      <section className={css.stageArm}>
        <h3>One arm, many jobs</h3>
        <p className={css.lead}>Upper arm, two bones, wrist, palm, fingers. Nobody would invent the same plan for a wing, a paddle and a hoof. It was inherited.</p>
        <div className={css.jobs} role="group" aria-label="Whose limb">{LIMBS.map(l => <button key={l.id} type="button" aria-pressed={now.id === l.id} onClick={() => become(l.id)}><b>{l.n}</b>{l.job}</button>)}</div>
        <Arm a={a} b={b} t={t} hot={hot} onHot={setHot} />
        <label className={css.morph}><span>{a.n}</span><input type="range" min={0} max={100} value={Math.round(t * 100)} aria-label={`From ${a.n} to ${b.n}`} onChange={e => { cancelAnimationFrame(raf.current); setT(Number(e.target.value) / 100); }} /><span>{b.n}</span></label>
      </section>
      <section className={css.card} data-testid="limb-card">
        <h3>{now.n}</h3>
        <p className={css.when}>{now.job}</p>
        <p className={css.lead}>{now.t}</p>
        <ul className={css.bones}>{BONES.map(q => <li key={q.id} data-hot={hot === q.id || undefined} onPointerEnter={() => setHot(q.id)} onPointerLeave={() => setHot(null)}><i style={{ background: q.col }} aria-hidden="true" /><div><b>{q.n}</b><p>{now.bones[q.id]}</p></div></li>)}</ul>
        <p className={css.links}><button type="button" onClick={() => onTree(now.life)}>{now.id === 'mole' ? 'The mammals in the family tree' : `${now.n === 'You' ? 'You' : now.n} in the family tree`}</button></p>
        <p className={css.fine}>Stretched out flat and drawn to the same length. The proportions are simplified from published drawings.</p>
      </section>
    </div>
  );
}
