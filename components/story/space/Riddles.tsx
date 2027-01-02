'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { play, unlockAudio } from '@/lib/craft/audio';
import { prefersReducedMotion } from '@/lib/perf';
import { THROW, throwStep, type Ball } from '@/lib/story/throwing';
import s from './space.module.css';

/* THE RIDDLES BEFORE THE TWO FURTHER HOMES. Vex: throw a ball inside a turning city, where it curves. Orra: put four pieces of a song in
   order, each beginning where the last one ended. Nobody is kept out: after three misses it is shown how it goes. */
interface Props { onWon: () => void; onMiss: () => void; /** three misses: it goes by itself now */ shown: boolean }

/** the turning city seen along its axis; lengths are parts of its radius */
export function paintRing(g: CanvasRenderingContext2D, S: number, turn: number) {
  const R = S * 0.9; g.clearRect(0, 0, S * 2, S * 2); g.fillStyle = '#0b0708e8'; g.beginPath(); g.arc(S, S, R + 14, 0, 7); g.fill();
  g.save(); g.translate(S, S); g.rotate(turn);
  for (let i = 0; i < 40; i++) {
    g.rotate(Math.PI / 20); g.fillStyle = i % 7 === 0 ? '#234a28' : i % 3 ? '#3a2018' : '#54301f'; g.fillRect(-R * 0.072, R * (0.86 + (i % 4) * 0.022), R * 0.144, R * 0.14);
    if (i % 7) { g.fillStyle = '#ffb765'; for (let k = 0; k < 3; k++) g.fillRect(-R * 0.05 + k * R * 0.04, R * 0.92, R * 0.018, R * 0.035); }
  }
  g.restore(); g.strokeStyle = '#e0a060'; g.lineWidth = 5; g.beginPath(); g.arc(S, S, R + 12, 0, 7); g.stroke();
}
/** somebody standing on the inside of the ring, head towards the middle */
export function paintBody(g: CanvasRenderingContext2D, S: number, x: number, y: number, size: number, colour: string, up = true) {
  g.save(); g.translate(x, y); g.rotate(Math.atan2(y - S, x - S) - Math.PI / 2); g.fillStyle = colour; g.strokeStyle = colour; g.lineWidth = size * 0.12; g.lineCap = 'round';
  g.fillRect(-size * 0.22, -size * 1.5, size * 0.44, size * 0.9); g.beginPath(); g.arc(0, -size * 1.82, size * 0.27, 0, 7); g.fill();
  const arm = up ? -1.75 : -0.85; g.beginPath(); g.moveTo(-size * 0.2, -size * 1.3); g.lineTo(-size * 0.6, size * arm); g.moveTo(size * 0.2, -size * 1.3); g.lineTo(size * 0.6, size * arm); g.moveTo(-size * 0.1, -size * 0.6); g.lineTo(-size * 0.25, 0); g.moveTo(size * 0.1, -size * 0.6); g.lineTo(size * 0.25, 0); g.stroke(); g.restore();
}

/** The city and one ball. `end` is told how each throw went; where the last ones flew stays to be seen. */
export function ThrowRing({ goal = THROW.goal, reach = THROW.reach, shown = false, rest = false, end }: { goal?: readonly [number, number]; reach?: number; /** it goes by itself now */ shown?: boolean; /** nothing is thrown any more */ rest?: boolean; end: (caught: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), now = useRef({ goal, reach, shown, rest, end }); useEffect(() => { now.current = { goal, reach, shown, rest, end }; });
  const fire = useRef<(vx: number, vy: number) => void>(() => undefined), aim = useRef<[number, number] | null>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d'); if (!c || !g) return;
    const S = 460, R = S * 0.9; c.width = c.height = S * 2; let turn = 0, b: Ball | null = null, trail: [number, number][] = [], joy = 0, raf = 0, last = performance.now(); const olds: [number, number][][] = []; const calm = prefersReducedMotion();
    const px = (x: number, y: number): [number, number] => [S + x * R, S + y * R], hand = px(...THROW.from);
    fire.current = (x, y) => { if (b || now.current.shown || now.current.rest) return; unlockAudio(); b = { x: THROW.from[0], y: THROW.from[1], vx: x, vy: y, t: 0 }; if (trail.length) olds.unshift(trail); olds.length = Math.min(olds.length, 2); trail = []; aim.current = null; play('whoosh', { vol: 0.4, rate: 1.3 }); };
    const step = (t: number) => {
      const q = now.current, dt = Math.min(0.04, (t - last) / 1000), to = px(...q.goal); last = t; joy = Math.max(0, joy - dt); turn += dt * THROW.turn * (calm ? 0.3 : 1); paintRing(g, S, turn);
      g.fillStyle = '#ffd0a0'; for (const [list, a] of [[olds[1] ?? [], 0.1], [olds[0] ?? [], 0.2], [trail, 0.36]] as const) { g.globalAlpha = a; for (const p of list) { g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); } } g.globalAlpha = 1;
      const d = Math.hypot(...q.goal) || 1, k = Math.min(0.93, d + 0.13) / d; paintBody(g, S, ...px(q.goal[0] * k, q.goal[1] * k), S * (0.1 + joy * 0.02), '#f0a860'); paintBody(g, S, hand[0], hand[1] + S * 0.1, S * 0.1, '#c9485a');
      if (!q.rest) { g.strokeStyle = '#f0a86077'; g.lineWidth = 3; g.setLineDash([6, 12]); g.beginPath(); g.arc(to[0], to[1], q.reach * R, 0, 7); g.stroke(); g.setLineDash([]); }
      const a = aim.current; if (a && !b) { g.strokeStyle = '#ffdca6'; g.lineWidth = 6; g.setLineDash([12, 10]); g.beginPath(); g.moveTo(...hand); g.lineTo(hand[0] + a[0] * R * 0.34, hand[1] + a[1] * R * 0.34); g.stroke(); g.setLineDash([]); }
      if (q.shown && !b && !q.rest) b = { x: THROW.from[0], y: THROW.from[1], vx: THROW.sure[0], vy: THROW.sure[1], t: 0 };
      let had = false; if (b) { const r = throwStep(b, dt, q.goal, q.reach); trail.push(px(b.x, b.y)); if (r === 'caught') { b = null; joy = 1; had = true; play('pop', { vol: 0.5 }); q.end(true); } else if (r === 'out') { b = null; play('thud', { vol: 0.4 }); q.end(false); } }
      if (!q.rest && !had) { const p = b ? px(b.x, b.y) : hand; g.fillStyle = '#e4572e'; g.strokeStyle = '#ffd0a0'; g.lineWidth = 4; g.beginPath(); g.arc(p[0], p[1], 17, 0, 7); g.fill(); g.stroke(); }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, []);
  const pull = useRef<[number, number] | null>(null);
  const at = (e: React.PointerEvent): [number, number] => { const q = e.currentTarget.getBoundingClientRect(); return [(e.clientX - q.left) / (q.width * 0.45), (e.clientY - q.top) / (q.height * 0.45)]; };
  const speed = (p: [number, number]): [number, number] | null => { const o = pull.current; if (!o) return null; const x = o[0] - p[0], y = o[1] - p[1], l = Math.hypot(x, y); if (l < 0.03) return null; const v = Math.min(1, l / 0.7) * THROW.most; return [(x / l) * v, (y / l) * v]; };
  const key = (e: React.KeyboardEvent) => {
    const a = aim.current ?? [-0.5, -1.2], l = Math.hypot(a[0], a[1]), d = Math.atan2(a[1], a[0]), put = (ang: number, len: number) => { const q = Math.max(0.3, Math.min(THROW.most, len)); aim.current = [Math.cos(ang) * q, Math.sin(ang) * q]; };
    if (e.key === 'ArrowLeft') put(d - 0.04, l); else if (e.key === 'ArrowRight') put(d + 0.04, l); else if (e.key === 'ArrowUp') put(d, l + 0.05); else if (e.key === 'ArrowDown') put(d, l - 0.05);
    else if (e.key === ' ' || e.key === 'Enter') { if (!e.repeat) { const v = aim.current; if (v) fire.current(v[0], v[1]); else put(d, l); } } else return; e.preventDefault(); e.stopPropagation();
  };
  return <canvas ref={ref} className={s.throw} data-first="" data-keys="" tabIndex={0} role="application" aria-label="A turning city. Pull back from the ball and let go, or aim with the arrow keys and press Space."
    onPointerDown={e => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); pull.current = at(e); }} onPointerMove={e => { if (pull.current) aim.current = speed(at(e)); }}
    onPointerUp={e => { const v = speed(at(e)); pull.current = null; aim.current = null; if (v) fire.current(v[0], v[1]); }} onPointerCancel={() => { pull.current = null; aim.current = null; }} onClick={e => e.stopPropagation()} onKeyDown={key} />;
}
export function ThrowRiddle({ onWon, onMiss, shown }: Props) { const [done, setDone] = useState(false); return <ThrowRing shown={shown} rest={done} end={ok => { if (ok) { setDone(true); onWon(); } else onMiss(); }} />; }

/** each piece begins on the note the last one ended with */
const PIECES = [[3, 5, 2], [2, 4, 1], [1, 3, 5], [5, 4, 3]] as const, LAID = [2, 0, 3, 1] as const, TUNE = [0, 2, 4, 7, 9, 12] as const;
const y = (v: number) => 94 - v * 15;
const sing = (v: number) => play('chime', { vol: 0.5, rate: 0.7 * 2 ** (TUNE[v] / 12) });
export function SongRiddle({ onWon, onMiss, shown }: Props) {
  const [put, setPut] = useState<number[]>([]), [bad, setBad] = useState(false), timers = useRef<number[]>([]), won = useRef(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = useCallback((f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); }, []);
  const finish = useCallback(() => { if (won.current) return; won.current = true; [3, 5, 2, 4, 1, 3, 5, 4, 3].forEach((v, i) => later(() => sing(v), 300 + i * 170)); later(onWon, 1900); }, [later, onWon]);
  useEffect(() => { if (!shown || won.current) return; const t = window.setTimeout(() => { setPut([0, 1, 2, 3]); finish(); }, 700); return () => window.clearTimeout(t); }, [finish, shown]);
  const press = (k: number) => {
    if (bad || won.current || shown) return; unlockAudio(); PIECES[k].forEach((v, i) => later(() => sing(v), i * 150)); const all = [...put, k]; setPut(all);
    // the ring may be begun anywhere: it closes
    if (all.length === 4) { if (all.every((q, i) => PIECES[all[(i + 3) % 4]][2] === PIECES[q][0])) finish(); else { setBad(true); later(() => { setPut([]); setBad(false); onMiss(); }, 900); } }
    else window.setTimeout(() => box.current?.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true }), 0);
  };
  const piece = (k: number, on: boolean) => <button key={k} type="button" data-first={on && k === LAID.find(q => !put.includes(q)) ? '' : undefined} disabled={!on} aria-label={`Piece ${LAID.indexOf(k as 0) + 1}, notes ${PIECES[k].join(', ')}`} onClick={e => { e.stopPropagation(); press(k); }}>
    <svg viewBox="0 0 120 100" aria-hidden="true"><path d={`M6 ${y(PIECES[k][0])}L60 ${y(PIECES[k][1])}L114 ${y(PIECES[k][2])}`} />{PIECES[k].map((v, i) => <circle key={i} cx={[6, 60, 114][i]} cy={y(v)} r="8" />)}</svg></button>;
  return <div ref={box} className={s.song}><div className={s.laid} data-bad={bad || undefined}>{[0, 1, 2, 3].map(i => put[i] === undefined ? <span key={i} /> : piece(put[i], false))}</div><div>{LAID.map(k => put.includes(k) ? <span key={k} data-gone="" /> : piece(k, true))}</div></div>;
}
