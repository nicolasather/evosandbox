'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import data from '@/data/story/home-kip.json';
import { playClip, type Playing } from '@/lib/characters/animator';
import { getClip } from '@/lib/characters/clips';
import type { CharacterId } from '@/lib/characters/types';
import { play, unlockAudio } from '@/lib/craft/audio';
import { prefersReducedMotion } from '@/lib/perf';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { HAMMER, kipFront, SHAWL, THINGS } from './homeArt';
import { Hex } from './Space';
import type { Stage } from './Stage';
import s from './space.module.css';

/* KIP'S HOME. The sky is the canvas under it; here are the village, the crew and what they say. Everything stands in a room of 1600 x 900 that
   covers the screen from the bottom up; on a narrow screen the room moves sideways to whoever speaks. The visit is a list of rows
   (data/story/home-kip.json) played one after another; a press goes on to the next. */

type Who = 'kip' | 'tock' | 'vex' | 'orra';
interface Row { who: string; ms: number; clip?: string; say?: string; cue?: string }
interface Thing { id: string; x: number; y: number; choices: string[]; right: string; say: string }
const ROWS = data.inside as readonly Row[], OBJECTS = data.objects as readonly Thing[], AGAIN = data.again as readonly { who: string; say: string }[];
/** where each one stands: the middle, the ground, how big, and which rig */
const CAST: Record<Who, { x: number; y: number; size: number; rig: CharacterId; flip?: boolean }> = {
  kip: { x: 800, y: 782, size: 250, rig: 'kip' }, tock: { x: 1072, y: 778, size: 290, rig: 'kip', flip: true }, vex: { x: 560, y: 812, size: 210, rig: 'vex' }, orra: { x: 360, y: 640, size: 200, rig: 'orra' },
};
const WHO = Object.keys(CAST) as Who[], FRONT = kipFront();
const read = (t: string) => 1100 + t.length * 52;

export function Home({ stage, first, scale, onLeave }: { stage: React.RefObject<Stage | null>; first: boolean; scale: number; onLeave: () => void }) {
  const room = useRef<HTMLDivElement>(null), front = useRef<SVGSVGElement>(null), box = useRef<HTMLDivElement>(null), rings = useRef<HTMLDivElement>(null);
  const actors = useRef<Partial<Record<Who, HTMLDivElement | null>>>({}), moving = useRef<Partial<Record<Who, Playing>>>({});
  const [bubble, setBubble] = useState<{ who: Who; text: string } | null>(null);
  const [phase, setPhase] = useState<'story' | 'answer' | 'objects' | 'again'>(first ? 'story' : 'again');
  const [open, setOpen] = useState<Thing | null>(null), [done, setDone] = useState<string[]>([]);
  const fit = useRef({ k: 1, x: 0 }), gate = useRef<(() => void) | null>(null), knocks = useRef(0), left = useRef(false), leave = useRef(onLeave);
  useEffect(() => { leave.current = onLeave; });
  const calm = useMemo(() => prefersReducedMotion(), []);

  /* the room covers the screen; `to` is what should be in the middle of a narrow one */
  const frame = useCallback((to?: number, quick?: boolean) => {
    const el = room.current; if (!el) return; const W = window.innerWidth, H = window.innerHeight, k = Math.max(W / 1600, H / 900), spare = Math.max(0, (1600 * k - W) / 2);
    const x = to === undefined ? fit.current.x : Math.max(-spare, Math.min(spare, (800 - to) * k)); fit.current = { k, x };
    el.style.transition = quick || calm ? 'none' : ''; el.style.transform = `translate(calc(-50% + ${x.toFixed(1)}px), 0) scale(${k.toFixed(4)})`;
  }, [calm]);
  useLayoutEffect(() => { frame(930, true); const f = () => frame(undefined, true); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, [frame]);

  const act = useCallback((who: Who, first: string) => { const run = (id: string) => {
    const root = actors.current[who]?.querySelector<HTMLElement>('[data-joint="root"]'), clip = getClip(id); moving.current[who]?.cancel(); moving.current[who]?.release(); if (!root || !clip || calm) return;
    const p = playClip(root, clip, { char: CAST[who].rig, unit: CAST[who].size, amp: 0.6, noTravel: true }); moving.current[who] = p;
    void p.finished.then(r => { if (r === 'done' && moving.current[who] === p && id !== 'idle-breathe') run('idle-breathe'); });
  }; run(first); }, [calm]);
  /** move a whole actor; it stays where it ends */
  const move = useCallback((who: Who, to: Keyframe[], ms: number, easing = 'cubic-bezier(.3,.1,.3,1)') => { const el = actors.current[who]; if (!el) return; el.style.opacity = '1'; const a = el.animate(to, { duration: calm ? 1 : ms, fill: 'forwards', easing }); a.onfinish = () => { try { a.commitStyles(); a.cancel(); } catch { /* it was taken away meanwhile */ } }; }, [calm]);

  /* light in the windows: n of them, one after another */
  const lights = useCallback((on: 'all' | 'wave') => {
    const all = [...(front.current?.querySelectorAll<SVGElement>('.win') ?? [])];
    for (const e of all) { const n = Number(e.dataset.w), far = e.classList.contains('far'); window.setTimeout(() => { e.dataset.flash = ''; if (on === 'all') e.dataset.lit = '1'; window.setTimeout(() => delete e.dataset.flash, 420); if (far && on === 'all') play('tick', { vol: 0.25, rate: 0.8 + n * 0.02 }); }, calm ? 0 : on === 'all' ? 350 + n * 190 : n * 130); }
  }, [calm]);
  const ring = useCallback((x: number, y: number) => { const el = rings.current; if (!el) return; const i = document.createElement('i'); i.style.left = `${x}px`; i.style.top = `${y}px`; el.append(i); window.setTimeout(() => i.remove(), 900); play('knock', { vol: 1, rate: 0.6 }); stage.current?.knock(); }, [stage]);
  const onIce = useCallback((x = 1072, y = 300): [number, number] => { const { k, x: dx } = fit.current; return [window.innerWidth / 2 + dx + (x - 800) * k, window.innerHeight - (900 - y) * k]; }, []);

  const go = useCallback(() => { if (left.current) return; left.current = true; leave.current(); }, []);

  /* ── the visit ── */
  useEffect(() => {
    const running = moving.current; let live = true, timer = 0;
    const wait = (ms: number, press = true) => new Promise<void>(ok => { const end = () => { window.clearTimeout(timer); if (gate.current === end) gate.current = null; ok(); }; if (press) gate.current = end; timer = window.setTimeout(end, ms); });
    /** until something lets it go on */
    const hold = (most?: number) => new Promise<void>(ok => { const end = () => { window.clearTimeout(timer); gate.current = null; ok(); }; gate.current = end; if (most) timer = window.setTimeout(end, most); });
    const stop = () => { live = false; window.clearTimeout(timer); gate.current = null; for (const w of WHO) { running[w]?.cancel(); running[w]?.release(); } };
    if (!first) { for (const w of WHO) act(w, 'idle-breathe'); return stop; }

    const cue: Record<string, () => void | Promise<void>> = {
      'kip-in': () => { move('kip', [{ transform: 'translate(-60px,-620px)' }, { transform: 'translate(-20px,-200px)', offset: 0.55 }, { transform: 'translate(0,0)' }], 1700, 'ease-in-out'); act('kip', 'idle-breathe'); },
      'vex-in': () => { move('vex', [{ transform: 'translateY(-900px)', easing: 'cubic-bezier(.5,.1,.9,.6)' }, { transform: 'translateY(0) scale(1.15,.8)', offset: 0.6, easing: 'ease-out' }, { transform: 'translateY(-40px)', offset: 0.8, easing: 'ease-in' }, { transform: 'none' }], 900); },
      knocks: () => { const el = actors.current.tock; if (el) { el.dataset.dark = ''; el.style.opacity = '1'; el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 500 }); } [500, 1200, 1550].forEach(t => window.setTimeout(() => { if (live) ring(...onIce()); }, t)); },
      'tock-turns': () => { const el = actors.current.tock; if (el) delete el.dataset.dark; },
      hug: () => move('kip', [{ transform: 'none' }, { transform: 'translateX(118px)' }], 700),
      answer: async () => { knocks.current = 0; setPhase('answer'); await hold(20000); if (!live) return; for (let i = knocks.current; i < 3; i++) { ring(...onIce()); await wait(450, false); if (!live) return; } setPhase('story'); lights('all'); play('chime', { vol: 0.5 }); await wait(5200); },
      objects: async () => { move('kip', [{ transform: 'translateX(118px)' }, { transform: 'none' }], 900); setBubble(null); setPhase('objects'); await hold(); setOpen(null); setPhase('story'); },
      'orra-in': () => move('orra', [{ transform: 'translate(-620px,-160px) rotate(10deg)' }, { transform: 'translate(-120px,20px) rotate(-5deg)', offset: 0.6 }, { transform: 'none' }], 1900, 'ease-out'),
      hammer: () => { const h = room.current?.querySelector<HTMLElement>('[data-hammer]'); h?.animate([{ transform: 'none' }, { transform: 'translate(-60px,-90px) rotate(-30deg)', offset: 0.5 }, { transform: 'translate(-232px,-10px) scale(.72)' }], { duration: calm ? 1 : 1100, easing: 'ease-in-out', fill: 'forwards' }); },
      leave: async () => { move('kip', [{ transform: 'none' }, { transform: 'translate(0,-60px)', offset: 0.2 }, { transform: 'translate(-60px,-900px)' }], 2600, 'ease-in'); act('kip', 'walk-hurry'); await wait(1300); for (const t of [0, 700, 350]) { if (!live) return; await wait(t, false); if (live) ring(...onIce()); } await wait(700); },
    };
    void (async () => {
      await wait(0, false);
      for (const r of ROWS) {
        if (!live) return; setBubble(null); const who = WHO.includes(r.who as Who) ? (r.who as Who) : null;
        if (who) frame(CAST[who].x); const c = r.cue ? cue[r.cue]?.() : undefined; if (who && r.clip) act(who, r.clip);
        if (c) { await c; if (!live) return; if (r.who === 'player' || r.cue === 'objects' || r.cue === 'leave') continue; }
        if (r.ms) { await wait(r.ms); if (!live) return; }
        if (who && r.say) { const text = r.say.replace('{scale}', scale >= 0.01 ? scale.toFixed(2) : scale.toFixed(3)); setBubble({ who, text }); await wait(read(text)); if (!live) return; }
      }
      if (live) go();
    })();
    return stop;
  }, [act, calm, first, frame, go, lights, move, onIce, ring, scale]);

  /* ── what one can press ── */
  const knock = (x?: number, y?: number) => { if (phase !== 'answer' || knocks.current >= 3) return; unlockAudio(); knocks.current++; const p = x === undefined ? onIce(800, 260) : [x, y!]; ring(p[0], p[1]); if (knocks.current === 3) window.setTimeout(() => gate.current?.(), 500); };
  const told = useRef(0);
  const tell = useCallback((who: Who, text: string, clip?: string) => { window.clearTimeout(told.current); setBubble({ who, text }); frame(CAST[who].x); if (clip) act(who, clip); told.current = window.setTimeout(() => setBubble(null), read(text) + 900); }, [act, frame]);
  useEffect(() => () => window.clearTimeout(told.current), []);
  const line = useRef(0);
  const talk = () => { const a = AGAIN[line.current++ % AGAIN.length]; tell('tock', a.say, 'emote-smile'); };
  const choose = (o: Thing, c: string) => { setOpen(null); setDone(d => [...new Set([...d, o.id])]); tell('tock', o.say, c === o.right ? 'guide-nod-correct' : 'emote-smile'); play(c === o.right ? 'chime' : 'click', { vol: 0.5 }); };
  const press = (e: React.MouseEvent) => {
    e.stopPropagation(); if ((e.target as HTMLElement).closest('button')) return; unlockAudio();
    if (phase === 'answer') { knock(e.clientX, e.clientY); return; } if (phase === 'story') { gate.current?.(); return; } if (open) { setOpen(null); return; } lights('wave'); stage.current?.knock();
  };
  useEffect(() => { box.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true }); }, [phase, open]);
  const keys = useRef<(e: KeyboardEvent) => void>(() => {}); useEffect(() => { keys.current = e => {
    const onButton = !!(e.target as HTMLElement).closest?.('button');
    if (e.key === 'Escape') { if (open) setOpen(null); else go(); } else if ((e.key === ' ' || e.key === 'Enter') && !onButton) { if (!e.repeat) { if (phase === 'answer') knock(); else if (phase === 'story') gate.current?.(); } } else { if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopPropagation(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
  }; });
  useEffect(() => { const f = (e: KeyboardEvent) => keys.current(e); window.addEventListener('keydown', f, true); return () => window.removeEventListener('keydown', f, true); }, []);

  /* the shawl is hung on her body, so that it goes where the body goes */
  const dress = (el: HTMLDivElement | null) => { actors.current.tock = el; const body = el?.querySelector('[data-joint="body"]'); if (!body || body.querySelector('[data-shawl]')) return; const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('data-shawl', ''); g.innerHTML = SHAWL; body.append(g); };
  const free = phase === 'objects' || phase === 'again';
  return (
    <div ref={box} className={s.home} data-phase={phase} onClick={press}>
      <div ref={room} className={s.room}>
        <svg ref={front} className={s.front} viewBox="0 0 1600 900" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FRONT }} />
        {WHO.map(w => { const c = CAST[w]; return <div key={w} ref={el => { if (w === 'tock') dress(el); else actors.current[w] = el; }} className={s.actor} data-who={w} style={{ left: c.x - c.size / 2, top: c.y - c.size, width: c.size, height: c.size, opacity: first ? 0 : 1 }}><div style={{ transform: c.flip ? 'scaleX(-1)' : undefined }}><CharacterRig id={c.rig} size={c.size} /></div></div>; })}
        <div className={s.hammer} data-hammer="" aria-hidden="true" dangerouslySetInnerHTML={{ __html: HAMMER }} />
        {free && OBJECTS.map(o => <button key={o.id} type="button" className={s.thing} data-done={done.includes(o.id) || undefined} style={{ left: o.x, top: o.y }} aria-label={{ hammer: 'The hammer', lamp: 'The lamp', line: 'The line' }[o.id]} onClick={() => { window.clearTimeout(told.current); setBubble(null); setOpen(o); frame(o.x); play('click', { vol: 0.5 }); }}><svg viewBox="0 0 52 52" aria-hidden="true"><polygon points="26,8 42,17 42,35 26,44 10,35 10,17" /><circle cx="26" cy="26" r="4.5" /></svg></button>)}
        {phase === 'again' && <button type="button" className={s.who} style={{ left: CAST.tock.x - 120, top: CAST.tock.y - 210, width: 240, height: 200 }} aria-label="Talk to Tock" onClick={talk} />}
      </div>
      <div ref={rings} className={s.rings} aria-hidden="true" />
      {phase === 'answer' && <button type="button" className={s.ice} data-first="" aria-label="Knock on the ice" onClick={e => knock(e.clientX || undefined, e.clientY || undefined)}><svg viewBox="0 0 74 74" aria-hidden="true"><polygon points="37,5 65,21 65,53 37,69 9,53 9,21" /><polygon points="37,22 50,29.5 50,44.5 37,52 24,44.5 24,29.5" /></svg></button>}
      <Bubble at={bubble} room={room} />
      {open && <div className={s.ask} role="group" aria-label="What is it for?"><svg viewBox="0 0 120 120" aria-hidden="true" dangerouslySetInnerHTML={{ __html: THINGS[open.id] ?? '' }} /><h2>What is it for?</h2><div>{open.choices.map((c, i) => <Hex key={c} data-first={i ? undefined : ''} onClick={() => choose(open, c)}>{c}</Hex>)}</div></div>}
      <div className={s.back}><Hex small onClick={go}>{first ? 'Skip' : 'Leave'}</Hex></div>
      {phase === 'objects' && !open && <div className={s.on}><Hex go onClick={() => gate.current?.()}>Go on</Hex></div>}
    </div>
  );
}

/** What is said, over the head of whoever says it. */
function Bubble({ at, room }: { at: { who: Who; text: string } | null; room: React.RefObject<HTMLDivElement | null> }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!at) return; let raf = 0;
    const put = () => { raf = requestAnimationFrame(put); const a = room.current?.querySelector(`[data-who="${at.who}"] .crew-rig`)?.getBoundingClientRect(), b = el.current; if (!a || !b) return; const w = b.offsetWidth / 2 + 8; b.style.left = `${Math.max(w, Math.min(window.innerWidth - w, a.left + a.width / 2)).toFixed(1)}px`; b.style.top = `${Math.max(b.offsetHeight + 70, a.top + a.height * 0.06).toFixed(1)}px`; };
    put(); return () => cancelAnimationFrame(raf);
  }, [at, room]);
  return <p ref={el} className={s.say} data-on={at ? '' : undefined} role="status">{at?.text ?? ''}</p>;
}
