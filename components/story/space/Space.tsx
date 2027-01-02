'use client';

import { useSight } from '@/lib/story/live';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { play, unlockAudio } from '@/lib/craft/audio';
import { story, type WorldId } from '@/lib/story/store';
import { road } from '@/lib/story/rules';
import { COLOUR, HAND, HAND_LINES, knocked, SPOTS, STARS, VIEW, WORLDS } from '@/lib/story/worlds';
import kipData from '@/data/story/home-kip.json';
import vexData from '@/data/story/home-vex.json';
import orraData from '@/data/story/home-orra.json';
import { Home } from './Home';
import { SongRiddle, ThrowRiddle } from './Riddles';
import { Stage } from './Stage';
import s from './space.module.css';

/* THE WAY TO A WORLD OF THE STORY. A mark in the galaxy was pressed: fly there, stand before it, answer, go in, turn it round, go inside.
   One canvas for all of it (Stage); the words and the buttons are ordinary HTML over it. Escape always goes one step back. */

type Mode = 'fly' | 'orbit' | 'ask' | 'enter' | 'world' | 'home';
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const RIDDLE: Record<WorldId, { line: string; miss: string; won?: string }> = { kip: kipData.puzzle, vex: vexData.puzzle, orra: orraData.puzzle };
const KNOCKS = [0, 700, 1050];
const HEX = '22,7 35,14.5 35,29.5 22,37 9,29.5 9,14.5';

export function Hex({ go, small, children, ...rest }: { go?: boolean; small?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={`${s.b}${go ? ` ${s.go}` : ''}${small ? ` ${s.sm}` : ''}`}>{go && <i aria-hidden="true" />}<span>{children}</span></button>;
}

export interface SpaceProps {
  /** 0 to 2: Kip's, Vex's, Orra's */
  at: number;
  finds: number; /** nothing has to be made first */ free?: boolean;
  /** the player's own place on the scale */
  scale: number;
  onClose: () => void;
  /** the flight has begun: what lies under it is covered from now on */
  onSeen?: () => void;
  /** pictures per second and sharpness, for the page where it is measured */
  onFps?: (fps: number, sharp: number, what: string) => void;
}

export function Space({ at, finds, free = false, scale, onClose, onSeen, onFps }: SpaceProps) {
  const w = WORLDS[at], spots = SPOTS[w.id], save = useSyncExternalStore(story.subscribe, story.get, story.server);
  const far = road(save, { finds, free, now: 0, crew: [] }, w.id), way = far === 'open' || far === 'seen' ? far : 'strange';
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null);
  const veil = useRef<HTMLDivElement>(null), bar = useRef<HTMLElement>(null), pins = useRef<(HTMLButtonElement | null)[]>([]), art = useRef<HTMLDivElement>(null), rings = useRef<HTMLDivElement>(null), sky = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>('fly'), [sel, setSel] = useState(-1), [say, setSay] = useState(''), [closer, setCloser] = useState(false), [lost, setLost] = useState(false);
  const now = useRef({ mode, sel, onClose, onSeen, onFps, way, finds }); useEffect(() => { now.current = { mode, sel, onClose, onSeen, onFps, way, finds }; });
  useSight('signal', mode === 'orbit' && w.id === 'orra');
  const timers = useRef<number[]>([]);
  const later = useCallback((f: () => void, ms: number) => { timers.current.push(window.setTimeout(f, ms)); }, []);
  const clear = useCallback(() => { timers.current.forEach(clearTimeout); timers.current = []; }, []);
  const put = useCallback((m: Mode) => { now.current.mode = m; setMode(m); }, []);

  /* the white that hides a change of place */
  const fade = useCallback((ms: number, mid: () => void) => {
    const el = veil.current, calm = stage.current?.calm; if (!el || calm) { mid(); return; }
    el.style.background = COLOUR[w.id]; el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.48 }, { opacity: 1, offset: 0.56 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out' }); later(mid, ms / 2);
  }, [later, w.id]);

  const orbit = useCallback((fresh: boolean) => {
    const g = stage.current; if (!g) return; clear(); g.quiet(); setSel(-1); setSay(''); put('orbit'); g.drifts = true; g.idle = 0; g.K = -1;
    g.Z = 1; g.F = 1; g.show('orbit', at);
    if (fresh) { [g.yaw, g.pit, g.dst] = VIEW[w.id]; g.yawTo = g.yaw; g.pitTo = g.pit; } g.dstTo = VIEW[w.id][2];
    const beat = () => { g.knock(spots[0]); later(beat, 5200); }; later(beat, 500);
    later(() => { if (now.current.way !== 'strange') { g.prepare('enter', at); g.prepare('home', at); } }, 1200);
  }, [at, clear, later, put, spots, w.id]);

  const fly = useCallback(() => {
    const g = stage.current; if (!g) return; clear(); setSel(-1); put('fly'); g.drifts = false; [g.yaw, g.pit] = VIEW[w.id]; g.yawTo = g.yaw; g.pitTo = g.pit; g.Z = 0; g.F = 0;
    const far = VIEW[w.id][2];
    // the first time a card needs a moment to make the picture: until then the real galaxy stays in view
    g.show('fly', at, () => { now.current.onSeen?.(); box.current?.setAttribute('data-seen', ''); g.prepare('orbit', at); g.play(3400, t => { g.Z = ease(Math.min(t / 0.82, 1)); g.F = Math.max(0, (t - 0.68) / 0.32); g.dst = g.dstTo = far + 70 * (1 - g.F) ** 3; }, () => orbit(true)); });
  }, [at, clear, orbit, put, w.id]);

  const back = useCallback(() => {
    const g = stage.current; if (!g) { now.current.onClose(); return; } clear(); put('fly'); setSel(-1); g.drifts = false; const d0 = g.dst;
    g.show('fly', at, () => g.play(1500, t => { g.F = Math.max(0, 1 - t / 0.3); g.dst = g.dstTo = d0 + 60 * (1 - g.F) ** 2; g.Z = 1 - ease(Math.max(0, (t - 0.12) / 0.88)); }, () => now.current.onClose()));
  }, [at, clear, put]);

  const world = useCallback((from: 'enter' | 'home') => {
    const g = stage.current; if (!g) return; clear(); setSel(-1); put('world'); g.drifts = true; g.idle = 0; g.K = -1; g.Z = 1; g.F = 1; g.E = 0;
    g.show('orbit', at); g.look(spots[0]); g.yaw = g.yawTo + (from === 'enter' ? 0.9 : 0.15); g.pit = g.pitTo; g.dst = from === 'enter' ? 1.7 : 2.1; g.dstTo = 3.3;
  }, [at, clear, put, spots]);

  const enter = useCallback(() => {
    const g = stage.current; if (!g) return; clear(); setSel(-1); g.drifts = false; g.K = -1; g.E = 0; let d0 = g.dst;
    put('enter'); play('whoosh', { vol: 0.5, rate: 0.6 }); g.dstTo = d0 - 0.8;
    g.show('enter', at, () => { d0 = g.dst;
      g.play(5200, t => { g.E = t; g.dst = g.dstTo = d0 + (1.5 - d0) * Math.min(1, t / 0.6) ** 2; if (bar.current) bar.current.style.transform = `scaleX(${t})`; }, () => {
        const el = veil.current; if (el && !g.calm) { el.style.background = COLOUR[w.id]; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, easing: 'ease-out' }); }
        world('enter'); });
    });
  }, [at, clear, put, w.id, world]);

  const pick = useCallback((j: number) => {
    const g = stage.current; if (!g) return; const p = spots[j], l = Math.hypot(...p); setSel(j); setCloser(j > 0 && story.get().places.includes(w.places[j - 1].id)); g.idle = 0; g.look(p);
    g.dstTo = at === 1 ? (p[2] > 1.2 ? 2.9 : 2.45) : l > 1.3 ? l + 1.5 : 2.15; g.knock(p); play('click', { vol: 0.5 });
  }, [at, spots, w.places]);
  const around = useCallback(() => { setSel(-1); const g = stage.current; if (g) { g.dstTo = 3.3; g.idle = 0; } }, []);
  const inside = useCallback(() => fade(1500, () => { const g = stage.current; if (!g) return; clear(); g.drifts = false; g.K = -1; setSel(-1); put('home'); g.show('home', at); }), [at, clear, fade, put]);
  const leaveHome = useCallback(() => fade(1300, () => { story.visit(w.id); story.beat({ kip: 6, vex: 9, orra: 12 }[w.id], now.current.finds, true); world('home'); }), [fade, w.id, world]);

  const zoom = useCallback((k: number) => {
    const g = stage.current; if (!g) return; const m = now.current.mode; g.idle = 0; g.dstTo = Math.max(at === 1 ? 1.9 : 1.55, Math.min(m === 'world' ? 11 : 9, g.dstTo * k)); if (m === 'world' && g.dstTo >= 10.9) orbit(false);
  }, [at, orbit]);

  /* ── the riddle: three knocks, long, short, short ── */
  const taps = useRef<number[]>([]), missed = useRef(0), solved = useRef(false);
  const ring = useCallback((x?: number, y?: number) => {
    const g = stage.current, el = rings.current; if (!g || !el) return; const p = x === undefined ? g.project(spots[0]) : [x, y!]; if (!p) return;
    const i = document.createElement('i'); i.style.left = `${p[0]}px`; i.style.top = `${p[1]}px`; el.append(i); window.setTimeout(() => i.remove(), 900); play('knock', { vol: 0.9, rate: 0.7 });
  }, [spots]);
  const knock3 = useCallback((wait: number, also?: () => void) => { KNOCKS.forEach(t => later(() => { if (now.current.mode === 'ask') ring(); }, wait + t)); if (also) later(also, wait + 1700); }, [later, ring]);
  const show3 = useCallback(() => { clear(); const again = (wait: number) => { knock3(wait); later(() => again(0), wait + 7000); }; again(500); }, [clear, knock3, later]);
  const [shown, setShown] = useState(false);
  const ask = useCallback(() => {
    const g = stage.current; if (!g) return; clear(); g.K = -1; g.drifts = false; g.look(spots[0]); g.dstTo = VIEW[w.id][2] - 1.4; taps.current = []; missed.current = 0; solved.current = false; setSay(''); setShown(false); put('ask'); if (w.id === 'kip') later(show3, 500);
  }, [clear, later, put, show3, spots, w.id]);
  const won = useCallback((t: string) => { solved.current = true; clear(); setSay(t); story.answer(w.id); stage.current?.knock(spots[0]); later(() => play('chime', { vol: 0.6 }), 250); }, [clear, later, spots, w.id]);
  /* the two other riddles say when they were missed and when they were done (./Riddles) */
  const oops = useCallback(() => { missed.current++; if (missed.current < 3) setSay(RIDDLE[w.id].miss); else { setSay('There. Watch how it goes.'); setShown(true); } }, [w.id]);
  const did = useCallback(() => won(RIDDLE[w.id].won ?? ''), [w.id, won]);
  const tap = useCallback((x?: number, y?: number) => {
    if (w.id !== 'kip' || now.current.mode !== 'ask' || solved.current) return; unlockAudio(); const { gaps, slack, miss } = kipData.puzzle; clear(); ring(x, y); const t = taps.current; t.push(performance.now());
    if (t.length < 3) { later(() => { taps.current = []; show3(); }, 2600); return; }
    const ok = knocked(t, gaps, slack); taps.current = []; if (ok) { won('Three knocks came back.'); return; }
    missed.current++; if (missed.current < 3) { setSay(miss); later(show3, 500); return; }
    setSay('There. Watch how it goes.'); solved.current = true; knock3(900, () => won('There. Watch how it goes.'));
  }, [clear, knock3, later, ring, show3, w.id, won]);

  const back1 = useCallback(() => {
    const { mode: m, sel: j } = now.current, g = stage.current;
    if (m === 'fly' || m === 'enter') { g?.skip(); return; } if (m === 'ask') { orbit(false); return; } if (m === 'world') { if (j >= 0) around(); else orbit(false); return; } if (m === 'orbit') back();
  }, [around, back, orbit]);

  /* ── the picture ── */
  useEffect(() => {
    const c = canvas.current; if (!c) return; let g: Stage;
    try { g = new Stage(c, () => setLost(true)); } catch { queueMicrotask(() => setLost(true)); return; }
    stage.current = g; g.onFps = (f, q) => now.current.onFps?.(f, q, g.scene);
    g.onFrame = () => { // the marks go with the ground they stand on
      const { mode: m, sel: j } = now.current; if (m !== 'world') return;
      spots.forEach((p, i) => { const b = pins.current[i]; if (!b) return; const q = g.project(p), v = !!q && g.faces(p); b.style.opacity = v ? (j >= 0 ? (j === i && i > 0 ? '0' : '.3') : '1') : '0'; b.style.visibility = v ? 'visible' : 'hidden'; if (q) { b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`; b.toggleAttribute('data-left', q[0] > window.innerWidth - 190); } b.toggleAttribute('data-near', (g.dst < 4.6 && j < 0) || (i === 0 && j < 0)); });
      const a = art.current; if (a) { const q = j > 0 ? g.project(spots[j]) : null; a.style.opacity = q && Math.abs(g.dstTo - g.dst) < 0.9 ? '1' : '0'; if (q) a.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; }
    };
    const fit = () => g.size(); window.addEventListener('resize', fit); fly(); const t = timers.current;
    return () => { window.removeEventListener('resize', fit); t.forEach(clearTimeout); clear(); g.stop(); stage.current = null; };
  }, [clear, fly, spots]);

  useEffect(() => { const was = document.activeElement as HTMLElement | null; box.current?.focus({ preventScroll: true }); return () => was?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => { if (mode === 'home') return; box.current?.querySelector<HTMLElement>(mode === 'ask' ? 'button[data-first], [data-first]' : '[data-first]')?.focus({ preventScroll: true }); }, [mode, sel, say]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (now.current.mode === 'home') return; const g = stage.current; let used = true;
      if (e.key === 'Escape') { if (!g) now.current.onClose(); else back1(); }
      else if (now.current.mode === 'ask' && (e.target as HTMLElement).hasAttribute?.('data-keys')) return;
      else if (now.current.mode === 'ask' && (e.key === ' ' || e.key === 'Enter') && !(e.target as HTMLElement).closest?.('button')) { if (!e.repeat) tap(); }
      else if (!g || (now.current.mode !== 'world' && now.current.mode !== 'orbit')) used = e.key === ' ' && !(e.target as HTMLElement).closest?.('button');
      else if (e.key === 'ArrowLeft') { g.yawTo -= 0.16; g.idle = 0; } else if (e.key === 'ArrowRight') { g.yawTo += 0.16; g.idle = 0; }
      else if (e.key === 'ArrowUp') { g.pitTo = Math.min(1.25, g.pitTo + 0.12); g.idle = 0; } else if (e.key === 'ArrowDown') { g.pitTo = Math.max(-1.25, g.pitTo - 0.12); g.idle = 0; }
      else if (e.key === '+' || e.key === '=') zoom(0.8); else if (e.key === '-') zoom(1.25);
      else used = false;
      if (used) { e.preventDefault(); e.stopImmediatePropagation(); } else if (e.key !== 'Tab' && e.key !== 'Enter') e.stopPropagation();
    };
    window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true);
  }, [back1, tap, zoom]);

  /* ── the hand that turns it ── */
  const pts = useRef(new Map<number, [number, number]>()), pinch = useRef(0), moved = useRef(0);
  const turns = mode === 'orbit' || mode === 'world';
  const down = (e: React.PointerEvent) => { const g = stage.current; if (!g || (e.target as HTMLElement).closest('button')) return; moved.current = 0; if (!turns) return; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); pts.current.set(e.pointerId, [e.clientX, e.clientY]); pinch.current = 0; g.held = true; };
  const move = (e: React.PointerEvent) => {
    const g = stage.current, o = pts.current.get(e.pointerId); if (!g || !o) return; pts.current.set(e.pointerId, [e.clientX, e.clientY]); g.idle = 0;
    if (pts.current.size > 1) { const [a, b] = [...pts.current.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch.current) zoom(pinch.current / d); pinch.current = d; moved.current = 99; return; }
    const dx = e.clientX - o[0], dy = e.clientY - o[1], k = 0.0024 * Math.max(0.5, g.dst - 1); moved.current += Math.abs(dx) + Math.abs(dy); g.yawTo -= dx * k; g.pitTo = Math.max(-1.25, Math.min(1.25, g.pitTo + dy * k));
  };
  const up = (e: React.PointerEvent) => { pts.current.delete(e.pointerId); pinch.current = 0; if (stage.current && !pts.current.size) stage.current.held = false; };
  const press = (e: React.MouseEvent) => {
    const g = stage.current; if (!g || (e.target as HTMLElement).closest('button') || moved.current > 6) return;
    if (mode === 'ask') tap(e.clientX, e.clientY); else if (mode === 'fly' || mode === 'enter') g.skip(); else if (turns) g.knock();
  };
  useEffect(() => { const el = box.current; if (!el) return; const f = (e: WheelEvent) => { e.preventDefault(); if (now.current.mode === 'orbit' || now.current.mode === 'world') zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004)); }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, [zoom]);

  /* a star flies from where it was found to its place in the sky */
  const look = () => {
    const g = stage.current, q = w.places[sel - 1]; if (!g || !q) return; const fresh = !story.get().places.includes(q.id); story.find(q.id); setCloser(true); g.dstTo -= 0.3; g.knock(spots[sel]); if (!fresh) return; play('chime', { vol: 0.5 });
    const p = g.project(spots[sel]), hud = sky.current?.getBoundingClientRect(), el = box.current; if (!q.star || g.calm || !p || !hud || !el) return;
    const i = document.createElement('i'); i.className = s.shot; el.append(i);
    i.animate([{ transform: `translate(${p[0]}px,${p[1]}px) scale(.4)` }, { transform: `translate(${p[0]}px,${p[1] - 60}px) scale(2.2)`, offset: 0.35 }, { transform: `translate(${hud.left + hud.width / 2}px,${hud.top + hud.height / 2}px) scale(.8)` }], { duration: 1500, easing: 'ease-in-out' }).onfinish = () => i.remove();
  };

  const seen = save.visited.includes(w.id), left = w.places.filter(p => !save.places.includes(p.id)).length, stars = STARS.filter(id => save.places.includes(id)), place = sel > 0 ? w.places[sel - 1] : null;
  const name = way === 'strange' ? 'Unknown signal' : w.name;
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div ref={box} className={s.st} data-mode={mode} data-lost={lost || undefined} data-turns={turns || undefined} role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={press}>
      <canvas ref={canvas} className={s.sky} aria-hidden="true" />
      {lost && mode !== 'home' && <p className={s.lost} role="alert">The picture could not be drawn just now. Your game is safe.</p>}
      {(turns || mode === 'ask') && <div className={s.shade} aria-hidden="true" />}
      {place && <div ref={art} className={s.art} data-star={place.star || undefined} aria-hidden="true"><svg viewBox="0 0 120 120"><polygon points="60,2 110,31 110,89 60,118 10,89 10,31" /><g transform="translate(60 60) scale(.7) translate(-60 -58)" dangerouslySetInnerHTML={{ __html: place.draw }} /></svg></div>}
      <div ref={rings} className={s.rings} aria-hidden="true" />

      {mode === 'orbit' && <div className={s.card}>
        <h1>{name}</h1><p>{w.far}</p>
        <p>{way === 'strange' ? 'You can see it. You cannot reach it yet.' : way === 'seen' ? 'The light is still on.' : 'Somebody is knocking.'}</p>
        <div className={s.acts}>{way === 'strange' ? <Hex aria-disabled="true" data-off="" onClick={() => stage.current?.knock(spots[0])}>No way there yet</Hex>
          : way === 'seen' ? <Hex go data-first="" onClick={enter}>Visit again</Hex> : save.answered.includes(w.id) ? <Hex go data-first="" onClick={enter}>Enter world</Hex> : <Hex go data-first="" onClick={ask}>Answer</Hex>}</div>
      </div>}
      {mode === 'ask' && <div className={s.card}><h2>{RIDDLE[w.id].line}</h2><p className={s.told} role="status">{say}</p>{save.answered.includes(w.id) && <div className={s.acts}><Hex go data-first="" onClick={enter}>Enter world</Hex></div>}</div>}
      {mode === 'ask' && w.id !== 'kip' && <div className={s.riddle}>{w.id === 'vex' ? <ThrowRiddle onWon={did} onMiss={oops} shown={shown} /> : <SongRiddle onWon={did} onMiss={oops} shown={shown} />}</div>}
      {mode === 'world' && <div className={s.card}>
        {sel < 0 ? <><h1>{w.name}</h1><p>{!seen ? 'One light is on.' : left ? `${left} ${left === 1 ? 'place' : 'places'} left to find.` : 'You have seen all of it. It is still bigger than that.'}</p><div className={s.acts}><Hex go data-first="" onClick={() => pick(0)}>Go to {w.home}</Hex></div></>
          : sel === 0 ? <><h1>{w.home}</h1><p>A light is on.</p><div className={s.acts}><Hex go data-first="" onClick={inside}>Go inside</Hex><Hex onClick={around}>Look around</Hex></div></>
            : place && <><h2>{place.name}</h2><p>{place.first}</p>{closer && <p className={place.star ? s.trace : s.more}>{place.closer}</p>}<div className={s.acts}>{!closer && <Hex go data-first="" onClick={look}>Look closer</Hex>}<Hex data-first={closer ? '' : undefined} onClick={around}>Look around</Hex></div></>}
      </div>}
      {mode === 'world' && <div className={s.pins}>{spots.map((_, i) => { const p = w.places[i - 1], got = !!p && save.places.includes(p.id), text = i === 0 ? w.home : got ? p.name : 'Something here';
        return i > 0 && !seen ? null : <button key={i} ref={el => { pins.current[i] = el; }} type="button" data-kind={i === 0 ? 'home' : got ? (p.star ? 'star' : 'done') : undefined} aria-label={text} onClick={() => pick(i)}><svg viewBox="0 0 44 44" aria-hidden="true"><polygon points={HEX} /><circle cx="22" cy="22" r="4" /></svg><span>{text}</span></button>; })}</div>}
      {mode === 'world' && (seen || stars.length > 0) && <div ref={sky} className={s.hand}><svg viewBox="0 0 134 156" aria-hidden="true"><path d={HAND_LINES} data-on={stars.length === STARS.length || undefined} />{HAND.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={stars.includes(STARS[i]) ? 4.5 : 2.2} data-on={stars.includes(STARS[i]) || undefined} />)}</svg><p>{stars.length === STARS.length ? 'Somebody is waving.' : `${stars.length} of ${STARS.length} stars`}</p></div>}
      {turns && <div className={s.zoom}><Hex aria-label="Closer" onClick={() => zoom(0.72)}>+</Hex><Hex aria-label="Further" onClick={() => zoom(1.39)}>−</Hex></div>}
      {mode !== 'enter' && mode !== 'home' && <div className={s.back}><Hex small onClick={() => { if (!stage.current || mode === 'fly') onClose(); else if (mode === 'world') orbit(false); else back1(); }}>{mode === 'world' ? 'Leave this world' : mode === 'ask' ? 'Not now' : 'Back to the galaxy'}</Hex></div>}
      {mode === 'home' && <Home world={w.id} stage={stage} first={!seen} scale={scale} onLeave={leaveHome} />}
      <div ref={veil} className={s.veil} aria-hidden="true" />
      {mode === 'enter' && <div className={s.enter} role="status"><small>Entering world</small><b>{w.name}</b><div><u ref={bar as React.RefObject<HTMLElement>} /></div></div>}
    </div>, document.body);
}
