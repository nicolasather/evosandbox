'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CharacterRig } from './CharacterRig';
import { DIVE_CHANCE, DIVE_COOLDOWN_MS, DIVE_LANDS, diveStore, orbitMs, orbitPoint } from '@/lib/characters/dive';
import { carryOn, leapPath } from '@/lib/characters/leap';
import { startSprings } from '@/lib/characters/physics';
import { CHARACTERS } from '@/lib/characters/registry';
import { sound } from '@/lib/sound';
import type { CharacterId } from '@/lib/characters/types';

type Phase = 'idle' | 'in' | 'orbit' | 'out';
interface Run { char: CharacterId; id: string; name: string; rescue: boolean; ms: number; from: { x: number; y: number } }

const THANKS: Record<CharacterId, string> = { kip: 'You came back!', vex: 'Took you long enough.', orra: 'Retrieval appreciated.' };
const WOW: Record<CharacterId, string> = { kip: 'It’s huge in here!', vex: 'Nobody touch it.', orra: 'Fascinating from inside.' };
const SOS: Record<CharacterId, (n: string) => string> = {
  kip: n => `HELP! I’m stuck inside the ${n}! Inspect it again!`,
  vex: n => `HEEELP! Get me out of the ${n}! Inspect it. NOW!`,
  orra: n => `HELP. Trapped within the ${n}. Please inspect it again.`,
};

const artBox = () => document.querySelector<HTMLElement>('#panel.open .exh-art');
const actorPos = (c: CharacterId) => {
  const r = document.querySelector(`.crew-actor[data-char="${c}"]`)?.getBoundingClientRect();
  return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth - 80, y: window.innerHeight - 60 };
};

function shout(c: CharacterId) {
  try {
    if (!sound.enabled() || document.hidden || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance('Help! Help!');
    u.lang = 'en-US'; u.pitch = c === 'orra' ? 1.4 : 2; u.rate = c === 'vex' ? 1.35 : 1.15; u.volume = 0.7;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
  } catch { /* no voice: the bubble still shouts */ }
}

/** `roster` are the creatures on screen that may go; `onAway` takes one out of the lane while it is elsewhere. */
export function DiveLayer({ roster, allowed, reduced, speak, onAway }: {
  roster: readonly CharacterId[]; allowed: boolean; reduced: boolean; speak: boolean; onAway: (c: CharacterId | null) => void;
}) {
  const { inspect, stranded } = useSyncExternalStore(diveStore.subscribe, diveStore.get, diveStore.getServer);
  const [run, setRun] = useState<Run | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const flyer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const lastDive = useRef(0);
  const live = useRef({ roster, reduced });
  useEffect(() => { live.current = { roster, reduced }; });
  useEffect(() => { diveStore.load(); }, []);

  const end = useCallback(() => { setRun(null); setPhase('idle'); setHost(null); setLine(null); lastDive.current = Date.now(); }, []);

  // who is missing from the lane
  const away = run?.char ?? stranded?.char ?? null;
  useEffect(() => { onAway(away); }, [away, onAway]);

  // Inspect opened: rescue at once, or (sometimes) set off after a moment
  useEffect(() => {
    if (!inspect || !allowed) return;
    const st = diveStore.get().stranded;
    if (st) {
      if (st.id !== inspect.id) return;
      const t = window.setTimeout(() => {
        const box = artBox();
        if (!box || live.current.reduced) { diveStore.free(); return; }
        const r = box.getBoundingClientRect();
        setRun({ char: st.char, id: st.id, name: st.name, rescue: true, ms: 450, from: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
        setHost(box); setPhase('orbit'); setLine(THANKS[st.char]);
      }, 120);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      const { roster: who, reduced: still } = live.current;
      if (still || !who.length || Date.now() - lastDive.current < DIVE_COOLDOWN_MS || Math.random() >= DIVE_CHANCE || !artBox()) return;
      const c = who[Math.floor(Math.random() * who.length)];
      setRun({ char: c, id: inspect.id, name: inspect.name, rescue: false, ms: orbitMs(), from: actorPos(c) });
      setPhase('in');
    }, 1100);
    return () => window.clearTimeout(t);
  }, [inspect, allowed]);

  // the view was closed or changed to another item (before it is inside it just turns back, once inside it is stranded),
  // or the crew was switched off / another mode took the screen
  useEffect(() => {
    if (!run) return;
    const left = inspect?.id !== run.id;
    if (!left && allowed) return;
    const t = window.setTimeout(() => {
      if (phase === 'orbit') { if (run.rescue || !allowed) diveStore.free(); else shout(run.char); }
      end();
    }, 0);
    return () => window.clearTimeout(t);
  }, [inspect, allowed, run, phase, end]);

  // the flight in and out (fixed to the screen), at the monitor's own frame rate
  useEffect(() => {
    if (!run || (phase !== 'in' && phase !== 'out')) return;
    const el = flyer.current; if (!el) return;
    const home = phase === 'out' ? { x: window.innerWidth * DIVE_LANDS, y: window.innerHeight - 8 - 42 } : run.from;
    let raf = 0, start = 0;
    // in: one real jump that ends in the middle of the model, growing small as it goes into the distance. Out: thrown clear, and a fall.
    let flight: { keys: { offset: number; x: number; y: number }[]; ms: number } | null = null, to = { x: 0, y: 0 };
    const step = (now: number) => {
      start ||= now;
      const box = artBox()?.getBoundingClientRect();
      const door = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : { x: window.innerWidth - 180, y: 180 };
      const [a, b] = phase === 'in' ? [home, door] : [door, home];
      if (!flight) { to = b; flight = phase === 'in' ? leapPath(a, b, 70, 60) : carryOn(a, b, { x: (b.x - a.x) * 0.9, y: -520 }); }
      const u = Math.min(1, (now - start) / flight.ms), i = u * (flight.keys.length - 1), k0 = flight.keys[Math.floor(i)], k1 = flight.keys[Math.min(flight.keys.length - 1, Math.floor(i) + 1)], q = i - Math.floor(i);
      const drift = u * u; // the panel may still be sliding: it ends where the model is now
      const x = k0.x + (k1.x - k0.x) * q + (b.x - to.x) * drift, y = k0.y + (k1.y - k0.y) * q + (b.y - to.y) * drift;
      const scale = phase === 'in' ? 1 - 0.55 * u ** 3 : 0.45 + 0.55 * Math.min(1, u * 2.2);
      const tilt = phase === 'in' ? 360 * (u * u * (3 - 2 * u)) * (b.x >= a.x ? 1 : -1) : -360 * Math.min(1, u * 1.15) * (b.x >= a.x ? -1 : 1);
      el.style.transform = `translate3d(${(x - 42).toFixed(1)}px, ${(y - 42).toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      if (u < 1) { raf = requestAnimationFrame(step); return; }
      if (phase === 'in') {
        const target = artBox();
        if (!target) { end(); return; }
        diveStore.strand({ char: run.char, id: run.id, name: run.name });
        setHost(target); setPhase('orbit'); setLine(WOW[run.char]);
      } else end();
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, phase, end]);

  // inside: orbit the model, passing behind it on the far side
  useEffect(() => {
    if (!run || phase !== 'orbit' || !host) return;
    let t = 0;
    const stop = startSprings(() => Array.from(host.querySelectorAll('.dive-flyer .crew-rig')), dt => {
      const el = inner.current; if (!el) return;
      t += dt;
      const w = host.clientWidth, h = host.clientHeight;
      const p = orbitPoint(t, w, h);
      // it drifts in from the doorway for the first half second
      const grow = Math.min(1, t / 0.5);
      el.style.transform = `translate3d(${(w / 2 + (p.x - w / 2) * grow - 32).toFixed(1)}px, ${(h / 2 + (p.y - h / 2) * grow - 32).toFixed(1)}px, 0) rotate(${p.roll.toFixed(1)}deg) scale(${(p.scale * (0.4 + 0.6 * grow)).toFixed(3)})`;
      el.style.zIndex = p.depth < 0 ? '0' : '3';
      el.style.opacity = p.depth < 0 ? '0.72' : '1';
    });
    const done = window.setTimeout(() => {
      diveStore.free();
      setHost(null); setLine(null); setPhase('out');
    }, run.ms);
    const hush = window.setTimeout(() => setLine(null), run.rescue ? run.ms : 2600);
    return () => { stop(); window.clearTimeout(done); window.clearTimeout(hush); };
  }, [run, phase, host]);

  // stranded and not on screen: scream from the side until the item is inspected again
  const sos = !!stranded && !run && allowed && inspect?.id !== stranded.id;
  const who = stranded?.char;
  useEffect(() => {
    if (!sos || !who) return;
    const t = window.setInterval(() => shout(who), 20_000);
    return () => window.clearInterval(t);
  }, [sos, who]);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <>
      {run && (phase === 'in' || phase === 'out') && (
        <div ref={flyer} className="dive-travel" aria-hidden="true"><CharacterRig id={run.char} size={84} /></div>
      )}
      {run && phase === 'orbit' && host && createPortal(
        <>
          <div className="dive-space" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${(i * 137.5) % 360}deg`, animationDelay: `${-(i % 11) * 0.21}s` }} />)}</div>
          <div ref={inner} className="dive-flyer" data-char={run.char} data-rescue={run.rescue ? '1' : undefined} aria-hidden="true"><CharacterRig id={run.char} size={64} /></div>
          {line && speak && <p className="dive-line">{CHARACTERS[run.char].name}: {line}</p>}
        </>, host)}
      {sos && stranded && (
        <button type="button" className="dive-sos" data-char={stranded.char} onClick={() => shout(stranded.char)} aria-live="assertive">
          <span className="dive-sos-bubble">{SOS[stranded.char](stranded.name)}</span>
          <span className="dive-sos-peek"><CharacterRig id={stranded.char} size={96} /></span>
        </button>
      )}
    </>, document.body);
}
