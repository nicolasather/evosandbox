'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { play } from '@/lib/craft/audio';
import { claimAttention } from '@/lib/attention';
import { prefersReducedMotion } from '@/lib/perf';
import { HAND, HAND_LINES } from '@/lib/story/worlds';
import { TUNE8 } from '@/lib/story/shows';
import { paintBody, paintRing } from './space/Riddles';
import { Stage } from './space/Stage';
import { Skeleton } from './Streak';
import { ECHO_SIGNS } from './Rounds';
import s from './games.module.css';

/* THE PICTURE BEHIND A GAME. Five in a row or a round that was won, and for three seconds there is something that does not belong to the game:
   the 24 clues that are played for. A press goes on, after a moment. */
const ICE = <g className={s.ice}><path d="M0 420L160 400 330 428 520 396 700 424 900 398 1100 426 1300 400 1600 424V900H0z" fill="#8fc7da" /><path d="M0 560L240 530 480 572 760 536 1040 566 1320 532 1600 560V900H0z" fill="#5f9fb9" /><path d="M0 720L300 690 620 728 940 694 1240 722 1600 700V900H0z" fill="#39728f" /><g stroke="#d9f4fb" strokeWidth="3" opacity=".5" fill="none"><path d="M220 470l60 90-30 70M1180 480l-40 110 70 60M700 600l50 120" /></g></g>;
const KNOCKS = (x: number, y: number, gap = 90) => [0, 1, 2].map(i => <g key={i} className={s.knocked} style={{ animationDelay: `${[0.3, 1, 1.35][i]}s` }}><circle cx={x + (i - 1) * gap} cy={y} r="30" /><circle cx={x + (i - 1) * gap} cy={y} r="9" className={s.dot} /></g>);
const NOTES4 = (from: number, n: number, gap = true) => <svg viewBox="0 0 900 300" className={s.score}><path d="M30 90h840M30 130h840M30 170h840M30 210h840M30 250h840" />{Array.from({ length: n }, (_, i) => <g key={i} style={{ animationDelay: `${0.2 + i * 0.42}s` }}><ellipse cx={120 + i * (720 / Math.max(4, n))} cy={250 - TUNE8[from + i] * 12} rx="23" ry="17" /><path d={`M${142 + i * (720 / Math.max(4, n))} ${248 - TUNE8[from + i] * 12}v-82`} /></g>)}{gap && <circle cx="800" cy="130" r="25" className={s.empty} />}</svg>;
const HEX6 = '22,4 38,13 38,31 22,40 6,31 6,13';

function Sky({ world }: { world: number }) { const ref = useRef<HTMLCanvasElement>(null); useEffect(() => { const c = ref.current; if (!c) return; let g: Stage; try { g = new Stage(c, () => undefined); } catch { return; } c.style.opacity = '0'; g.show('home', world, () => { c.style.opacity = '1'; }); return () => g.stop(); }, [world]); return <canvas ref={ref} className={s.fullsky} />; }
function RingPic({ nine }: { nine: boolean }) { const ref = useRef<HTMLCanvasElement>(null); useEffect(() => { const c = ref.current, g = c?.getContext('2d'); if (!c || !g) return; const S = 460; c.width = c.height = S * 2; let raf = 0; const t0 = performance.now(), calm = prefersReducedMotion(), f = (t: number) => { paintRing(g, S, calm ? 0 : ((t - t0) / 1000) * 0.55); paintBody(g, S, S, S + S * 0.86, S * 0.14, '#c9485a', false); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  return <div className={s.facing}><canvas ref={ref} /><div><CharacterRig id="vex" size={250} /></div>{nine && <svg viewBox="0 0 260 90" className={s.nine}>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${20 + i * 27 + (i > 4 ? 6 : 0)} 80V${24 - (i % 5 === 2 ? 12 : i % 5 === 1 || i % 5 === 3 ? 6 : 0)}`} style={{ animationDelay: `${i * 0.12}s` }} />)}</svg>}</div>; }
const bigText = (t: string) => <div className={s.paper}><small>{'\u00a0'}</small><p>{t}</p></div>;

function picture(id: string): React.ReactNode {
  switch (id) {
    case 'K1': return <Skeleton shell />; case 'K13': return <Skeleton shell hammer />;
    case 'K4': return <svg viewBox="0 0 1600 900" className={s.wide}><rect width="1600" height="900" fill="#1b130d" />{ICE}<path d="M0 0H1600V400L1300 380 1100 410 900 384 700 410 520 380 330 412 160 386 0 404z" fill="#4a3220" />{KNOCKS(800, 520, 130)}</svg>;
    case 'K8': return <svg viewBox="0 0 1600 900" className={s.wide}><rect width="1600" height="900" fill="#0d1420" /><path d="M200 860L430 330l70 90 60-60 210 500z" fill="#6c6f7a" /><path d="M430 330l70 90 60-60 46 110-60-30-40 50-60-70-56 40z" fill="#eef3f6" /><text x="470" y="885" className={s.cap}>Everest</text><g transform="translate(900 120)"><path d="M0 0L90 16 210-6 330 14 430 2V740H0z" fill="#8fc7da" /><path d="M0 240L120 220 260 250 430 226V740H0z" fill="#5f9fb9" /><path d="M0 500L140 476 300 506 430 484V740H0z" fill="#39728f" /></g><text x="1115" y="890" className={s.cap}>somebody’s roof</text></svg>;
    case 'K11': return <svg viewBox="0 0 1600 900" className={s.wide}><defs><linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#6c5f9c" /><stop offset=".6" stopColor="#e58a86" /><stop offset="1" stopColor="#ffd09a" /></linearGradient></defs><rect width="1600" height="900" fill="url(#dawn)" />{ICE}<path d="M0 0H1600V900H1480C1500 500 1380 190 800 180 220 190 100 500 120 900H0z" fill="#120d0c" /></svg>;
    case 'V1': return bigText('Somebody is still counting.'); case 'V14': return bigText('Nine.');
    case 'V5': return <><Sky world={1} /><p className={s.years} aria-hidden="true">? ? ? ?</p></>; case 'O18': return <><Sky world={2} /><p className={s.years} aria-hidden="true">? ? ? ?</p></>;
    case 'V9': return <RingPic nine={false} />; case 'V16': return <RingPic nine />;
    case 'V11': case 'V13': return <svg viewBox="0 0 700 700" className={s.tall}><g className={s.turning}><circle cx="350" cy="350" r="270" className={s.hoop} /><circle cx="350" cy="350" r="252" className={s.hoop2} />{Array.from({ length: 8 }, (_, i) => <g key={i} className={s.house} transform={`rotate(${i * 45} 350 350) translate(350 602)`}><path d="M-34 0V-52L0-80 34-52V0z" />{(id === 'V13' || i !== 1) && <g className={s.panes}><rect x="-15" y="-36" width="11" height="12" /><rect x="5" y="-36" width="11" height="12" /></g>}{id === 'V11' && i === 1 && <rect x="-17" y="-40" width="34" height="30" className={s.callwin} />}</g>)}</g>{id === 'V13' && <circle cx="350" cy="350" r="15" className={s.reddot} />}</svg>;
    case 'O1': case 'O12': return <div className={s.noname}><svg viewBox="0 0 200 200" data-clear={id === 'O12' || undefined}><path d="M60 110q-4-62 40-64t40 64q10 30-8 34t-16 26q-6 10-12 0t-12 0-12 0-14-26-6-34z" /><ellipse cx="100" cy="52" rx="62" ry="15" /></svg><b>{'\u00a0'}</b><span>{'\u00a0'}</span></div>;
    case 'O6': return NOTES4(4, 4); case 'O7': return NOTES4(0, 3, false);
    case 'O17': return <><div>{NOTES4(0, 3, false)}</div><svg viewBox="0 0 120 120" className={s.bell}><path d="M60 14v14M26 88q4-60 34-60t34 60zM60 88v16" /></svg></>;
    case 'O13': return <div className={s.echo}>{[0, 1, 2].map(k => <button key={k} type="button" disabled data-lit="" style={{ animationDelay: `${k * 0.6}s` }} className={s.comes}><svg viewBox="0 0 100 100"><path d={ECHO_SIGNS[k].d} /></svg></button>)}</div>;
    case 'O20': return NOTES4(0, 7);
    case 'C1': case 'C9': return <svg viewBox="0 0 1000 620" className={s.wide}><rect width="1000" height="620" fill="#0b0a09" />{([[150, 480], [850, 480], [500, 80]] as const).map(([x, y]) => <path key={x} className={s.homeroof} d={`M${x - 46} ${y + 40}V${y - 14}L${x} ${y - 54}L${x + 46} ${y - 14}V${y + 40}z`} />)}<path className={s.threadin} pathLength="1" d="M500 120L500 320M150 440L400 340M850 440L600 340" /><g className={s.tabled}><path d="M360 330h280M395 330v80M605 330v80M470 330q-8-22 10-28t30 8 2 20" /></g>{id === 'C9' && <><path className={s.threadin} pathLength="1" style={{ animationDelay: '1.2s' }} d="M500 340V500" /><g className={s.chair}><path d="M478 500h44v34M478 500v34M478 500v-46" /></g></>}</svg>;
    case 'C4': return <svg viewBox="0 0 1000 560" className={s.wide}><rect width="1000" height="560" fill="#07080d" /><g transform="translate(260 250)"><ellipse rx="190" ry="62" fill="#2b2f52" opacity=".8" /><ellipse rx="130" ry="36" fill="#7a76a8" opacity=".7" /><ellipse rx="46" ry="26" fill="#ffe6b8" /></g><g transform="translate(560 250)" className={s.tabled}><path d="M0 0h380M46 0v110M334 0v110M150 0q-10-30 14-38t40 10 2 28" /></g><path d="M70 430h860M500 430v60M460 490h80" stroke="#f0b766" strokeWidth="6" fill="none" /></svg>;
    case 'C7': return <svg viewBox="0 0 1600 900" className={s.wide}><rect width="1600" height="900" fill="#4a3220" /><path d="M200 300C420 190 1180 190 1400 300 1500 520 1380 790 800 800 220 790 100 520 200 300z" fill="#1d130c" /><g className={s.tabled} transform="translate(480 500) scale(1.7)"><path d="M0 0h380M46 0v110M334 0v110M150 0q-10-30 14-38t40 10 2 28" /></g><svg x="700" y="250" width="200" height="220" viewBox="0 0 134 156" className={s.handy}><path d={HAND_LINES} />{HAND.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4" />)}</svg></svg>;
    default: return null;
  }
}

export function Reward({ id, onDone }: { id: string; onDone: () => void }) {
  const end = useRef(onDone), [ready, setReady] = useState(false); useEffect(() => { end.current = onDone; });
  useEffect(() => claimAttention('reward'), []);
  useEffect(() => { play('chime', { vol: 0.4, rate: 0.5 }); const calm = prefersReducedMotion(), a = window.setTimeout(() => setReady(true), 900), b = window.setTimeout(() => end.current(), 4300), n: number[] = []; if (/^(O6|O7|O17|O20)$/.test(id)) { const from = id === 'O6' ? 4 : 0, many = id === 'O6' ? 4 : id === 'O20' ? 7 : 3; for (let i = 0; i < many; i++) n.push(window.setTimeout(() => play('chime', { vol: 0.5, rate: 0.7 * 2 ** (TUNE8[from + i] / 12) }), 300 + i * (calm ? 300 : 420))); } return () => { for (const t of [a, b, ...n]) window.clearTimeout(t); }; }, [id]);
  useEffect(() => { const key = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (ready && !e.repeat) end.current(); } }; window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true); }, [ready]);
  return createPortal(<div className={s.reward} role="dialog" aria-modal="true" aria-label="Something that does not belong here" onClick={() => { if (ready) end.current(); }}>{picture(id)}<svg viewBox="0 0 44 44" className={s.seal} aria-hidden="true"><polygon points={HEX6} /></svg></div>, document.body);
}
