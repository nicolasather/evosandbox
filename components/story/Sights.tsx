'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { play } from '@/lib/craft/audio';
import { dueAt } from '@/lib/story/rules';
import { foundClue, live, onClue, sights, type Anchor } from '@/lib/story/live';
import { story } from '@/lib/story/store';
import { HAND, HAND_LINES } from '@/lib/story/worlds';
import s from './story.module.css';

/* THE SIGNALS. Something lies in one of the game's own places: three beats, white-blue. Whoever has it in view for a second and a half has found
   it; a six-sided mark in the corner says so. Nobody explains anything here. */
const THREE = (x: number, y: number, r = 40) => <>{[0, 1, 2].map(i => <circle key={i} className={s.wave} cx={x} cy={y} r={r} data-i={i} />)}</>;
/** where it lies when the place does not say: parts of the window */
const AT: Record<string, readonly [number, number]> = { jupiter: [0.37, 0.4], deepsea: [0.855, 0.835], snow: [0.5, 0.52], road: [0.6, 0.66], kalpana: [0.53, 0.52], monarch: [0.5, 0.16], silent: [0.5, 0.5], graph: [0.5, 0.48], ticker: [0.5, 0.97], signal: [0.6, 0.5], tunnel: [0.5, 0.5], quiet: [0.5, 0.5], calendar: [0.5, 0.5] };
/** how long it is there, ms; the rest stay as long as the place does */
const LAST: Record<string, number> = { tunnel: 800, ticker: 21_000 };
const NEED: Record<string, number> = { tunnel: 300, ticker: 3000, monarch: 3200 };

function art(place: string) {
  switch (place) {
    case 'jupiter': return <svg viewBox="0 0 160 90"><circle cx="40" cy="45" r="24" className={s.halo} /><circle cx="40" cy="45" r="7" className={s.lightdot} /><text x="70" y="51">Europa</text></svg>;
    case 'deepsea': return <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" className={s.black} /><circle cx="60" cy="60" r="7" className={s.lightdot} /></svg>;
    case 'snow': return <svg viewBox="0 0 400 400" data-dark="">{THREE(200, 200, 60)}<circle cx="200" cy="200" r="6" /></svg>;
    case 'silent': return <svg viewBox="0 0 200 200">{THREE(100, 100, 40)}<circle cx="100" cy="100" r="5" /></svg>;
    case 'road': return <svg viewBox="0 0 220 240"><path className={s.cloth} d="M20 226q8-96 40-130 30-26 64 0 30 34 40 130z" /><path className={s.fold} d="M58 104q-8 70-22 120M92 88q4 80 0 138M126 104q12 70 18 120" /><path className={s.post} d="M188 226V140" /><path className={s.board} d="M150 96h66v46h-66z" /><text x="183" y="132" className={s.nine9}>9</text></svg>;
    case 'kalpana': return <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="26" className={s.halo} /><path d="M50 68V56l10-8 10 8v12z" className={s.lightdot} /></svg>;
    case 'monarch': return <svg viewBox="0 0 1000 160">{[0, 1, 2, 3].map(i => <g key={i} className={s.butterfly} style={{ ['--i' as string]: i }}><path d="M0 0q-26-34-40-14t14 24q-22 8-10 22t36-12q24 26 36 12t-10-22q28-4 14-24T0 0z" /><path d="M0-4v26" /></g>)}</svg>;
    case 'graph': return <svg viewBox="0 0 800 420"><path className={s.strand} d="M90 300C240 60 330 330 440 180S640 60 720 250" /><circle cx="90" cy="300" r="9" /><circle cx="440" cy="180" r="9" /><circle cx="720" cy="250" r="9" /></svg>;
    case 'quiet': return <svg viewBox="0 0 1000 600" className={s.allstars}>{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={60 + ((i * 367) % 880)} cy={40 + ((i * 211) % 520)} r={3 + (i % 3) * 1.6} />)}</svg>;
    case 'calendar': return <svg viewBox="0 0 100 100"><path className={s.inkring} d="M52 8C80 6 96 30 92 54S64 96 40 92 4 66 9 42 30 9 56 12" /></svg>;
    case 'signal': return <svg viewBox="0 0 400 400" data-four="">{THREE(200, 200, 70)}<path className={s.half} d="M130 200a70 70 0 0 1 70-70" /></svg>;
    case 'tunnel': return <svg viewBox="0 0 134 156" className={s.palm}><path d={HAND_LINES} />{HAND.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" />)}<path d="M36 150q-22-30-18-70 0-8 8-6t8 20l2-58q1-8 9-8t8 9l3 44 6-60q1-8 9-7t8 9l-4 60 16-52q3-8 10-5t5 11l-12 62 20-22q7-6 12 0t-2 14l-30 58z" className={s.print} /></svg>;
    case 'ticker': return <p className={s.advert}>{[0, 1, 2].map(i => <span key={i}><b>Small ads</b>Wanted: the last line of a song.</span>)}</p>;
    default: return null;
  }
}
const SIZE: Record<string, readonly [number, number]> = { jupiter: [190, 107], deepsea: [130, 130], snow: [420, 420], silent: [200, 200], road: [200, 218], kalpana: [120, 120], monarch: [900, 144], graph: [760, 400], quiet: [1000, 600], calendar: [52, 52], signal: [420, 420], tunnel: [300, 350] };

/** a page that is opened for the first time says what it is; until that is read nothing else is shown */
const waits = () => !!document.querySelector('[data-once]');

function Signal({ place, at }: { place: string; at?: Anchor }) {
  const ref = useRef<HTMLDivElement>(null);
  // it goes with the thing it lies on: calendars turn, globes move
  useLayoutEffect(() => { const f = () => { const el = ref.current; if (!el) return; if (place === 'ticker') { el.hidden = waits(); return; } const r = at?.(), a = AT[place] ?? [0.5, 0.5], [w, h] = SIZE[place] ?? [120, 120], k = place === 'tunnel' ? Math.min(window.innerHeight, window.innerWidth) / 620 : place === 'quiet' || place === 'monarch' || place === 'graph' ? Math.min(1, window.innerWidth / 1100) : 1; el.hidden = waits() || (!!at && (!r || r.width < 2)); if (el.hidden) return; const x = r ? r.left + r.width / 2 : a[0] * window.innerWidth, y = r ? r.top + r.height / 2 : a[1] * window.innerHeight; el.style.width = `${w * k}px`; el.style.height = `${h * k}px`; el.style.transform = `translate(${(x - (w * k) / 2).toFixed(1)}px,${(y - (h * k) / 2).toFixed(1)}px)`; }; f(); const t = window.setInterval(f, 120); return () => window.clearInterval(t); }, [at, place]);
  return <div ref={ref} className={s.sign} data-place={place} aria-hidden="true">{art(place)}</div>;
}

/** how long something has been in view; told once when that is long enough */
function Watch({ id, place, at }: { id: string; place: string; at?: Anchor }) {
  useEffect(() => { let had = 0; const need = NEED[place] ?? 1500, t = window.setInterval(() => { const r = at?.(), ok = !document.hidden && !waits() && (!at || (!!r && r.width > 1 && r.bottom > 0 && r.top < window.innerHeight)); if (ok) had += 100; if (had >= need) { window.clearInterval(t); foundClue(id); } }, 100); return () => window.clearInterval(t); }, [at, id, place]);
  return null;
}

export function Sights() {
  const list = useSyncExternalStore(sights.subscribe, sights.get, sights.server), save = useSyncExternalStore(story.subscribe, story.get, story.server), finds = useSyncExternalStore(live.subscribe, live.finds, () => 0);
  const [stay, setStay] = useState<{ id: string; place: string; at?: Anchor } | null>(null), [seal, setSeal] = useState(0);
  useEffect(() => onClue(() => { setSeal(n => n + 1); play('chime', { vol: 0.3, rate: 1.4 }); }), []);
  const top = [...list].reverse().find(q => dueAt(q.place, save, { finds, free: live.where().free })), due = top ? dueAt(top.place, save, { finds, free: live.where().free }) : null;
  // what was found goes on for a moment: it would be odd if it went out the moment it was seen
  if (top && due && stay?.id !== due.id) setStay({ id: due.id, place: top.place, at: top.at });
  const gone = !!stay && !list.some(q => q.place === stay.place); if (gone) setStay(null);
  useEffect(() => { if (!stay || due?.id === stay.id) return; const t = window.setTimeout(() => setStay(null), LAST[stay.place] ?? 6000); return () => window.clearTimeout(t); }, [due, stay]);
  const own = stay ? list.find(q => q.place === stay.place)?.own : false;
  if (typeof document === 'undefined') return null;
  return createPortal(<div className={s.sights}>{due && top && <Watch key={due.id} id={due.id} place={top.place} at={top.at} />}{stay && !own && <Signal key={stay.id} place={stay.place} at={stay.at} />}{seal > 0 && <i key={seal} className={s.sealed} aria-hidden="true"><svg viewBox="0 0 44 44"><polygon points="22,4 38,13 38,31 22,40 6,31 6,13" /></svg></i>}</div>, document.body);
}

/* ── things that stand in a list or on a page of the game itself ── */
