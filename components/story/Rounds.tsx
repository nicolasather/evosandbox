'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { play, unlockAudio } from '@/lib/craft/audio';
import { prefersReducedMotion } from '@/lib/perf';
import { connectStars, done, joins, newBoard, SPOT, type Board, type Sign } from '@/lib/story/games/connect';
import { GAP_MS, NOTE_MS, NOTES, ROUNDS, tuneFor } from '@/lib/story/games/echo';
import { HOLD, LIMIT, newHouses, placed, settle, spinStars, tilt, TURN } from '@/lib/story/games/spin';
import { BALLS, CATCHES } from '@/lib/story/throwing';
import { Run } from '@/lib/story/run';
import { GameFrame, Round } from './GameFrame';
import { ThrowRing } from './space/Riddles';
import s from './games.module.css';

/* FOUR SHORT GAMES: Keep it turning, Throw and catch, Echo, Connect. Nothing tells how they are played; whoever does nothing for four
   seconds is shown one move. 0 stars = the round was lost. */
interface Props { best: number; onEnd: (stars: number) => void; onClose: () => void }
const DEMO = 4000;

/* ── Keep it turning ── */
const C = 310, RING = 230;
const roof = (w: number) => { const a = 20 + w * 11, h = 26 + w * 15; return `M${-a} 0V${-h}L0 ${-h - a * 0.7}L${a} ${-h}V0z`; };
const panes = (w: number) => Array.from({ length: w * 2 }, (_, i) => <rect key={i} x={-13 + (i % 2) * 16} y={-20 - Math.floor(i / 2) * 15} width="9" height="9" />);
export function SpinGame({ best, onEnd, onClose }: Props) {
  const calm = prefersReducedMotion(), [h, setH] = useState(() => newHouses(Math.random)), [drag, setDrag] = useState<{ i: number; x: number; y: number; from: [number, number] } | null>(null), [sel, setSel] = useState<number | null>(null), [won, setWon] = useState(0), [held, setHeld] = useState(0), [demo, setDemo] = useState(false);
  const svg = useRef<SVGSVGElement>(null), wheel = useRef<SVGGElement>(null), turn = useRef(0), begun = useRef(0), now = useRef({ h, won }), touched = useRef(false); useEffect(() => { now.current = { h, won }; });
  useEffect(() => { begun.current = performance.now(); let raf = 0, last = performance.now(), good = 0, told = 0; const f = (t: number) => { const dt = Math.min(0.05, (t - last) / 1000), q = tilt(now.current.h), bad = Math.max(0, q.off - 0.04); last = t; turn.current += dt * (calm ? 0.06 : 0.3); const wob = calm ? 0 : Math.sin(t / 90) * bad * 16, a = turn.current; wheel.current?.setAttribute('transform', `translate(${C + (q.x * Math.cos(a) - q.y * Math.sin(a)) * 34 + wob} ${C + (q.x * Math.sin(a) + q.y * Math.cos(a)) * 34 + wob * 0.6}) rotate(${(a * 180) / Math.PI})`);
    if (!now.current.won && placed(now.current.h) && q.off <= LIMIT) { good += dt; if (good - told > 0.1 || good >= HOLD) { told = good; setHeld(Math.min(1, good / HOLD)); } if (good >= HOLD) { const n = spinStars((t - begun.current) / 1000); now.current.won = n; setWon(n); play('chime', { vol: 0.6 }); onEnd(n); } } else if (good && !now.current.won) { good = told = 0; setHeld(0); } raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [calm, onEnd]);
  useEffect(() => { const t = window.setTimeout(() => { if (!touched.current) setDemo(true); }, DEMO); return () => window.clearTimeout(t); }, [h, won]);
  const at = (e: { clientX: number; clientY: number }): [number, number] => { const r = svg.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 640]; };
  const onRing = (p: [number, number]) => { const d = Math.hypot(p[0] - C, p[1] - C); return d > RING * 0.45 && d < RING * 1.5; }, angle = (p: [number, number]) => Math.atan2(p[1] - C, p[0] - C) - turn.current;
  const put = (i: number, a: number | null) => { touched.current = true; setDemo(false); setH(q => q.map((x, j) => (j === i ? { ...x, at: a === null ? null : settle(q, i, a) } : x))); play(a === null ? 'rustle' : 'clack', { vol: 0.5, rate: 1.3 - h[i].w * 0.15 }); };
  const lay = (i: number): [number, number] => [690 + (i % 4) * 82, 210 + Math.floor(i / 4) * 190];
  const down = (e: React.PointerEvent, i: number) => { if (won) return; e.stopPropagation(); unlockAudio(); svg.current?.setPointerCapture(e.pointerId); const p = at(e); setDrag({ i, x: p[0], y: p[1], from: p }); };
  const up = (e: React.PointerEvent) => { if (!drag) return; const p = at(e), i = drag.i, still = Math.hypot(p[0] - drag.from[0], p[1] - drag.from[1]) < 8; setDrag(null); if (still) { setSel(k => (k === i ? null : i)); return; } setSel(null); if (onRing(p)) put(i, angle(p)); else if (h[i].at !== null) put(i, null); };
  const press = (e: React.MouseEvent) => { if (won || sel === null) return; const p = at(e); if (onRing(p) && !(e.target as Element).closest('[data-house]')) { put(sel, angle(p)); setSel(null); } };
  const key = (e: React.KeyboardEvent, i: number) => { const q = h[i], d = { ArrowLeft: -0.12, ArrowRight: 0.12 }[e.key]; if (d && q.at !== null) put(i, q.at + d); else if (e.key === 'Enter' || e.key === ' ') { if (!e.repeat) put(i, q.at === null ? i * 0.8 : null); } else return; e.preventDefault(); };
  const house = (i: number) => <><path d={roof(h[i].w)} /><g className={s.panes}>{panes(h[i].w)}</g></>;
  const label = (i: number) => `House of size ${h[i].w}, ${h[i].at === null ? 'not on the ring' : 'on the ring'}`, q = tilt(h);
  return <GameFrame name="Keep it turning" best={best} onClose={onClose}>
    <svg ref={svg} className={s.wheel} viewBox="0 0 1000 640" onPointerMove={e => { if (drag) { const p = at(e); setDrag({ ...drag, x: p[0], y: p[1] }); } }} onPointerUp={up} onPointerCancel={() => setDrag(null)} onClick={press}>
      <g ref={wheel}><circle r={RING} className={s.hoop} data-good={(placed(h) && q.off <= LIMIT) || undefined} /><circle r={RING - 15} className={s.hoop2} /><circle r="30" className={s.hub} />{[0, 1, 2, 3].map(k => <path key={k} className={s.spoke} d={`M0 -30V${-RING + 15}`} transform={`rotate(${k * 90 + 45})`} />)}
        {h.map((x, i) => (x.at === null || drag?.i === i ? null : <g key={i} data-house="" data-sel={sel === i || undefined} className={s.house} tabIndex={0} role="button" aria-label={label(i)} transform={`rotate(${(x.at * 180) / Math.PI - 90}) translate(0 ${RING - 15})`} onPointerDown={e => down(e, i)} onKeyDown={e => key(e, i)}>{house(i)}</g>))}</g>
      {held > 0 && !won && <circle cx={C} cy={C} r="44" className={s.held} pathLength={1} strokeDasharray={`${held} 1`} transform={`rotate(-90 ${C} ${C})`} />}
      {h.map((x, i) => (x.at !== null || drag?.i === i ? null : <g key={i} data-house="" data-sel={sel === i || undefined} className={s.house} tabIndex={0} role="button" aria-label={label(i)} transform={`translate(${lay(i).join(' ')})`} onPointerDown={e => down(e, i)} onKeyDown={e => key(e, i)}><rect x="-38" y="-112" width="76" height="120" fill="transparent" stroke="none" />{house(i)}</g>))}
      {drag && <g className={s.house} data-sel="" transform={`translate(${drag.x} ${drag.y + 20})`} pointerEvents="none">{house(drag.i)}</g>}
      {demo && !won && <g className={s.ghost} style={{ ['--gx' as string]: `${C + RING - lay(0)[0]}px`, ['--gy' as string]: `${C - lay(0)[1]}px` }}><g transform={`translate(${lay(0).join(' ')})`}><path d={roof(h[0].w)} /></g></g>}
    </svg>
    {won > 0 && <Round n={won} label={`The ring turns. ${won} of 3 stars.`} onAgain={() => { now.current.won = 0; begun.current = performance.now(); touched.current = false; setWon(0); setHeld(0); setH(newHouses(Math.random)); }} />}
  </GameFrame>;
}

/* ── Throw and catch ── */
export function ThrowGame({ best, onEnd, onClose }: Props) {
  const [got, setGot] = useState(0), [thrown, setThrown] = useState(0), [over, setOver] = useState<number | null>(null), count = useRef({ got: 0, thrown: 0 });
  const end = useCallback((ok: boolean) => { const c = count.current; c.thrown++; if (ok) c.got++; setThrown(c.thrown); setGot(c.got); if (c.got >= 3 || c.thrown >= BALLS || BALLS - c.thrown < 3 - c.got) { const n = c.got >= 3 ? 6 - c.thrown : 0; setOver(n); if (n) play('chime', { vol: 0.6 }); onEnd(n); } }, [onEnd]);
  return <GameFrame name="Throw and catch" best={best} onClose={onClose}>
    <div className={s.pitch}><ThrowRing goal={CATCHES[Math.min(2, got)].goal} reach={CATCHES[Math.min(2, got)].reach} rest={over !== null} end={end} /></div>
    <p className={s.balls} role="status" aria-label={`${got} caught, ${BALLS - thrown} balls left`}><span>{[0, 1, 2].map(i => <i key={i} data-got={i < got || undefined} />)}</span><span>{Array.from({ length: BALLS }, (_, i) => <b key={i} data-gone={i < thrown || undefined} />)}</span></p>
    {over !== null && <Round n={over} label={over ? `Caught three. ${over} of 3 stars.` : 'Not this time.'} onAgain={() => { count.current = { got: 0, thrown: 0 }; setGot(0); setThrown(0); setOver(null); }} />}
  </GameFrame>;
}

/* ── Echo ── */
export const ECHO_SIGNS: readonly { n: string; d: string }[] = [{ n: 'cloud', d: 'M26 66q-16-2-14-16t18-12q4-18 22-16t18 18q18-2 20 12t-16 14z' }, { n: 'name', d: 'M18 50l20-22h44v44H38zM38 50a4 4 0 1 0 .1 0M52 42h20M52 58h20' }, { n: 'hold', d: 'M30 82V52l-10-12M30 52V24M44 50V16M58 50V20M70 82V54l12-16M30 82h40' }, { n: 'bell', d: 'M50 16v10M24 72q4-44 26-44t26 44zM50 72v12' }];
export const sing = (k: number) => play('chime', { vol: 0.55, rate: 0.7 * 2 ** (NOTES[k] / 12) });
export function EchoGame({ best, onEnd, onClose }: Props) {
  const [round, setRound] = useState(-1), [lit, setLit] = useState<number | null>(null), [turn, setTurn] = useState(false), [bad, setBad] = useState(false), [over, setOver] = useState<number | null>(null), tune = useRef<number[]>([]), step = useRef(0), slips = useRef(0), run = useRef<Run | null>(null), dark = useRef(0);
  useEffect(() => { run.current = new Run(); return () => run.current?.stop(); }, []);
  const show = useCallback(async () => { const r = run.current; if (!r) return; setTurn(false); await r.wait(650, false); for (const k of tune.current) { setLit(k); sing(k); await r.wait(NOTE_MS, false); setLit(null); await r.wait(GAP_MS, false); } step.current = 0; setTurn(true); }, []);
  const begin = (n: number) => { tune.current = tuneFor(n, Math.random); setRound(n); void show(); };
  const press = (k: number) => {
    unlockAudio(); if (round < 0) { slips.current = 0; begin(0); return; } if (!turn || over !== null) return; sing(k); setLit(k); window.clearTimeout(dark.current); dark.current = window.setTimeout(() => setLit(null), 240);
    if (k === tune.current[step.current]) { step.current++; if (step.current < tune.current.length) return; setTurn(false); if (round + 1 === ROUNDS) { const n = Math.max(1, 3 - slips.current); setOver(n); play('chime', { vol: 0.6 }); onEnd(n); } else run.current?.later(() => begin(round + 1), 700); return; }
    slips.current++; setBad(true); play('thud', { vol: 0.5 }); setTurn(false); run.current?.later(() => setBad(false), 450); if (slips.current >= 2 && over === null) { setOver(0); onEnd(0); } else void show();
  };
  return <GameFrame name="Echo" best={best} onClose={onClose}>
    <p className={s.rounds} aria-label={`Round ${Math.max(0, round) + 1} of ${ROUNDS}`}>{Array.from({ length: ROUNDS }, (_, i) => <i key={i} data-on={i < round || over ? '' : undefined} data-now={i === round && over === null ? '' : undefined} />)}</p>
    <div className={s.echo} data-turn={turn || round < 0 || undefined} data-bad={bad || undefined}>{ECHO_SIGNS.map((g, k) => <button key={g.n} type="button" data-lit={lit === k || undefined} data-call={(round < 0 && k === 0) || undefined} style={{ ['--up' as string]: `${-k * 16}px` }} aria-label={`${g.n}, note ${k + 1}`} onClick={() => press(k)}><svg viewBox="0 0 100 100" aria-hidden="true"><path d={g.d} /></svg></button>)}</div>
    {over !== null && <Round n={over} label={over ? `You know the tune. ${over} of 3 stars.` : 'Not this time.'} onAgain={() => { slips.current = 0; setOver(null); begin(0); }} />}
  </GameFrame>;
}

/* ── Connect ── */
const HUES = ['#e0a04a', '#5fb0d8', '#d96a5b', '#8dbb5a', '#b692dd'], SIDES = [3, 4, 5, 6, 0], SIZE = 46;
const shape = (n: number) => (SIDES[n] === 0 ? '' : Array.from({ length: SIDES[n] }, (_, i) => { const a = (i / SIDES[n]) * TURN - Math.PI / 2 + (SIDES[n] === 4 ? Math.PI / 4 : 0), r = SIZE * (SIDES[n] === 3 ? 1.12 : 1); return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r + (SIDES[n] === 3 ? 8 : 0)).toFixed(1)}`; }).join(' '));
const INSIDE = ['M-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0', 'M-15 0h30M0-15v30', 'M-15-6q7.500-12 15 0t15 0M-15 9q7.500-12 15 0t15 0', 'M0-16L5-5 16-4 8 4 11 16 0 9-11 16-8 4-16-4-5-5z', 'M-12-12h24v24h-24z'];
function SignArt({ g }: { g: Sign }) { const fill = `url(#pat${g.c})`; return <><g fill={fill} stroke={HUES[g.c]} strokeWidth="5" strokeLinejoin="round">{SIDES[g.n] === 0 ? <circle r={SIZE - 3} /> : <polygon points={shape(g.n)} />}</g><path d={INSIDE[g.m]} className={s.inside} transform={`translate(0 ${SIDES[g.n] === 3 ? 10 : 0})`} /></>; }
export function ConnectBoard({ b, path, live, onPress, onOver, extra }: { b: Board; path: readonly number[]; live: boolean; onPress: (i: number, drag: boolean) => void; onOver?: () => void; /** what else is on the sheet */ extra?: React.ReactNode }) {
  const held = useRef(false), P = (i: number) => [70 + SPOT[i][0] * 155, 70 + SPOT[i][1] * 150] as const, last = path[path.length - 1];
  return <svg className={s.sheet} viewBox="0 0 1070 590" onPointerLeave={() => { held.current = false; onOver?.(); }} onPointerUp={() => { held.current = false; }}>
    <defs>{HUES.map((c, i) => <pattern key={c} id={`pat${i}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform={`rotate(${[45, 0, -45, 0, 0][i]})`}><rect width="12" height="12" fill={`color-mix(in srgb, ${c} 26%, #14110e)`} />{i < 3 ? <path d="M0 6h12" stroke={c} strokeWidth="2.4" opacity=".75" /> : i === 3 ? <circle cx="6" cy="6" r="2.3" fill={c} /> : <path d="M6 1v10M1 6h10" stroke={c} strokeWidth="1.800" opacity=".75" />}</pattern>)}</defs>
    {extra}<path className={s.thread} d={path.map((i, k) => `${k ? 'L' : 'M'}${P(i).join(' ')}`).join('')} />
    {b.signs.map((g, i) => { const on = path.includes(i), can = live && !on && (path.length ? joins(b, last, i) : i < 3); return <g key={i} className={s.sign} role="button" tabIndex={live ? 0 : -1} aria-pressed={on} aria-label={`${i < 3 ? `Home ${i + 1}` : `Sign ${i - 2}`}: colour ${g.c + 1}, ${SIDES[g.n] || 'no'} sides, mark ${g.m + 1}`} data-on={on || undefined} data-can={can || undefined} data-last={i === last || undefined} transform={`translate(${P(i).join(' ')})`}
      onPointerDown={e => { (e.target as Element).releasePointerCapture?.(e.pointerId); held.current = true; onPress(i, false); }} onPointerEnter={() => { if (held.current) onPress(i, true); }} onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); onPress(i, false); } }}>
      <circle r="62" fill="transparent" />{i < 3 && <path className={s.homeroof} d="M-62 10V-28L0-82L62-28V10" />}<SignArt g={g} /></g>; })}
  </svg>;
}
export function ConnectGame({ best, onEnd, onClose }: Props) {
  const [b, setB] = useState(() => newBoard(Math.random)), [path, setPath] = useState<number[]>([]), [won, setWon] = useState(0), steps = Math.max(0, path.length - 1);
  const press = (i: number, drag: boolean) => {
    if (won) return; unlockAudio(); const last = path[path.length - 1]; if (i === last) { if (!drag && path.length === 1) setPath([]); return; }
    const k = path.indexOf(i); if (k >= 0) { if (!drag || k === path.length - 2) { setPath(path.slice(0, k + 1)); play('rustle', { vol: 0.35 }); } return; }
    if (!path.length || (!joins(b, last, i) && i < 3 && path.length === 1)) { if (i < 3) { setPath([i]); play('click', { vol: 0.5 }); } return; } if (!joins(b, last, i)) { if (!drag) play('thud', { vol: 0.3 }); return; }
    const p = [...path, i]; setPath(p); play('chime', { vol: 0.35, rate: 0.8 + p.length * 0.07 }); if (done(p)) { const n = connectStars(b, p.length - 1); setWon(n); onEnd(n); }
  };
  return <GameFrame name="Connect" best={best} onClose={onClose}>
    <ConnectBoard b={b} path={path} live={!won} onPress={press} />
    <p className={s.steps} role="status"><b>{steps}</b>{steps === 1 ? 'step' : 'steps'}<span>{b.least} at best</span></p>
    {won > 0 && <Round n={won} label={`The three homes are joined. ${won} of 3 stars.`} onAgain={() => { setB(newBoard(Math.random)); setPath([]); setWon(0); }} />}
  </GameFrame>;
}
