'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { Glyph } from '@/components/Glyph';
import type { CharacterId } from '@/lib/characters/types';
import { benchElement, benchNudge, benchSpawn } from '@/lib/craft/bus';
import { play } from '@/lib/craft/audio';
import { prefersReducedMotion } from '@/lib/perf';
import { playDb } from '@/lib/processing';
import { readProbe } from '@/lib/retention/probe';
import { MARKS } from '@/lib/story/marks';
import { story } from '@/lib/story/store';
import { shortMs, Run } from '@/lib/story/run';
import type { Row } from '@/lib/story/script';
import { HAND, HAND_LINES } from '@/lib/story/worlds';
import { SHOWS, TUNE8, type Glow } from '@/lib/story/shows';
import { useCast } from './useCast';
import s from './story.module.css';

/* A MEETING AT THE BENCH. The player may go on making things. The crew that lives there (CharacterStage) is hidden for so long and these take its
   place exactly where it stood, play what is written, and are put away again. Nothing of it takes the pointer. */
const ALL: CharacterId[] = ['kip', 'vex', 'orra'];
interface Spot { x: number; y: number }
interface Fx { id: number; kind: 'ring' | 'far' | 'note' | 'page' | 'mark' | 'six'; x: number; y: number; n?: number }
const note = (n: number) => play('chime', { vol: 0.4, rate: 0.7 * 2 ** (TUNE8[n] / 12) });

/** tell the page that somebody knocks: the button of the Earth tab answers in the same beat */
export function flashTab(sel: string) { for (const t of document.querySelectorAll(sel)) { t.classList.remove('story-call'); void (t as HTMLElement).offsetWidth; t.classList.add('story-call'); window.setTimeout(() => t.classList.remove('story-call'), 2600); } }
export const EARTH_TAB = '[data-view="kardashev"]';

function glowArt(g: Glow) {
  if (g === 'hand') return <svg viewBox="0 0 134 156"><path d={HAND_LINES} />{HAND.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" />)}</svg>;
  if (g === 'nine') return <svg viewBox="0 0 120 60">{Array.from({ length: 9 }, (_, i) => <path key={i} style={{ animationDelay: `${i * 230}ms` }} d={`M${10 + i * 11} 10v40`} />)}<path className={s.tenth} d="M112 10v40" /></svg>;
  if (g === 'stars') return <svg viewBox="0 0 120 50">{[20, 64, 92].map((x, i) => <path key={x} style={{ animationDelay: `${[0, 700, 1050][i]}ms` }} d={`M${x} 8l4 12 12 4-12 4-4 12-4-12-12-4 12-4z`} />)}</svg>;
  if (g === 'blank') return <svg viewBox="0 0 120 50"><path d="M6 14h108M6 30h62" /><path className={s.tenth} d="M74 30h40" /></svg>;
  return null;
}

export function Meet({ rows, item, paper, onDone, onFail }: { rows: readonly Row[]; /** the thing they show */ item?: string; /** what the found page says */ paper?: string; onDone: () => void; /** there was nothing to show it on */ onFail?: () => void }) {
  const calm = prefersReducedMotion(), { els, act, move } = useCast(calm);
  const [at] = useState(() => {
    const W = window.innerWidth, size = W <= 720 ? 64 : 84, out = {} as Record<CharacterId, Spot & { there: boolean }>, rect = (c: CharacterId) => document.querySelector<HTMLElement>(`.crew-actor[data-char="${c}"][data-placed] .crew-rot`)?.getBoundingClientRect();
    const lane = ALL.map(rect).filter((r): r is DOMRect => !!r && r.width > 10), bench = benchElement()?.getBoundingClientRect(), floor = lane.length ? Math.max(...lane.map(r => r.bottom)) : (bench?.bottom ?? window.innerHeight) - 90;
    ALL.forEach((c, i) => { const r = rect(c), ok = !!r && r.width > 10; out[c] = { x: ok ? r.left + r.width / 2 : W - 90 - i * 120, y: floor, there: ok }; });
    return { size, floor, out, left: (bench?.left ?? 0) + 70, right: W - 70 };
  });
  const cast = ALL.filter(c => at.out[c].there || rows.some(r => r.who === c));
  const [bubble, setBubble] = useState<{ who: string; text: string } | null>(null), [fx, setFx] = useState<Fx[]>([]), [show, setShow] = useState<string | null>(null), pos = useRef<Record<string, Spot>>({}), bub = useRef<HTMLParagraphElement>(null), prop = useRef<HTMLDivElement>(null), ids = useRef(0);
  const ends = useRef({ onDone, onFail }); useEffect(() => { ends.current = { onDone, onFail }; });
  useEffect(() => { document.documentElement.classList.add('story-meet'); return () => document.documentElement.classList.remove('story-meet'); }, []);
  // the words and what is held go with whoever has them
  useEffect(() => { let raf = 0; const f = () => { const w = bubble?.who ?? '', e = els.current[w], b = bub.current; if (e && b) { const r = e.getBoundingClientRect(), h = b.offsetWidth / 2 + 8; b.style.transform = `translate(${Math.max(h, Math.min(window.innerWidth - h, r.left + r.width / 2)).toFixed(0)}px,${Math.max(64, r.top - 8).toFixed(0)}px) translate(-50%,-100%)`; b.style.opacity = '1'; } const p = prop.current, h = show ? els.current[SHOWS[show].who]?.getBoundingClientRect() : null; if (p && h) p.style.transform = `translate(${(h.left + h.width / 2).toFixed(0)}px,${h.top.toFixed(0)}px)`; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [bubble, els, show]);

  useEffect(() => {
    const r = new Run(), { size, out, left, right, floor } = at; for (const c of ALL) pos.current[c] = { x: out[c].x, y: floor };
    for (const c of cast) act(c, c, size, 'idle-breathe');
    const clampX = (x: number) => Math.max(left, Math.min(right, x));
    const go = (c: CharacterId, x: number, ms: number, arc = 0, y = floor) => { const a = pos.current[c], b = { x: clampX(x), y }; pos.current[c] = b; const t = (p: Spot) => `translate(${(p.x - out[c].x).toFixed(0)}px,${(p.y - floor).toFixed(0)}px)`; move(c, arc ? [{ transform: t(a) }, { transform: t({ x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - arc }), offset: 0.5 }, { transform: t(b) }] : [{ transform: t(a) }, { transform: t(b) }], ms, arc ? 'ease-in-out' : 'cubic-bezier(.4,.1,.3,1)'); };
    const pop = (kind: Fx['kind'], x: number, y: number, n?: number, ms = 1000) => { const id = ++ids.current; setFx(f => [...f, { id, kind, x, y, n }]); r.later(() => setFx(f => f.filter(q => q.id !== id)), ms); };
    const knocks = (x: number, far: boolean) => [0, 700, 1050].forEach(t => r.later(() => { pop(far ? 'far' : 'ring', x, floor); play('knock', { vol: far ? 0.35 : 0.9, rate: far ? 0.45 : 0.7 }); }, t));
    /** everybody close enough to talk, apart enough for the words */
    const gather = (ms: number) => { const mid = Math.max(left + 190, Math.min(right - 190, pos.current.kip.x)), order = [...cast].sort((a, b) => pos.current[a].x - pos.current[b].x); order.forEach((c, i) => go(c, mid + (i - (order.length - 1) / 2) * 170, ms, c === 'vex' ? 60 : 0, c === 'orra' ? floor - 40 : floor)); };
    const near = (a: CharacterId, b: CharacterId, ms = 900) => { const d = pos.current[a].x < pos.current[b].x ? -1 : 1; go(a, pos.current[b].x + d * 110, ms, 0, a === 'orra' ? floor - 40 : floor); };
    const cue: Record<string, () => void> = {
      nudge: () => { const p = readProbe(), b = p?.bodies.filter(q => !q.held && !q.temp) ?? []; if (!p || !b.length) { r.stop(); ends.current.onFail?.(); return; } const a = b[0], o = b.slice(1).sort((x, y) => Math.hypot(x.x - a.x, x.y - a.y) - Math.hypot(y.x - a.x, y.y - a.y))[0], dx = o ? o.x - a.x : 1, dy = o ? o.y - a.y : 0, l = Math.hypot(dx, dy) || 1, reach = o && l < a.r + o.r + 60 ? 70 : 170; benchNudge(a.itemId, (dx / l) * reach, (dy / l) * reach, 0.4); play('rustle', { vol: 0.4 }); },
      gift: () => { const q = story.get().gift; if (!q) return; const x = (left + right) / 2, y = floor - 170; benchSpawn(q.item, { clientX: x, clientY: y }); pop('mark', x, y, q.mark, 9000); go('kip', x + 90, 1200); play('chime', { vol: 0.4 }); },
      'step-back': () => go('kip', pos.current.kip.x + (pos.current.kip.x > (left + right) / 2 ? 46 : -46), 500),
      near: () => gather(900), 'hop-over': () => { const k = pos.current.kip.x, v = pos.current.vex.x; go('vex', k + (v < k ? 180 : -180), 760, 150); play('whoosh', { vol: 0.3, rate: 1.5 }); },
      dash: () => { r.later(() => go('vex', pos.current.vex.x > (left + right) / 2 ? left : right, 900), 700); },
      hush: () => undefined,
      shake: () => { const b = benchElement(); [0, 700, 1050].forEach(t => r.later(() => { play('thud', { vol: 0.6, rate: 0.6 }); pop('far', (left + right) / 2, floor); if (!calm) b?.animate([{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 300 }); }, t)); flashTab(EARTH_TAB); },
      edge: () => go('vex', (left + right) / 2 + 60, 600, 90), knock: () => knocks(pos.current.kip.x, false), answer: () => { knocks(pos.current.kip.x, true); flashTab(EARTH_TAB); },
      page: () => { gather(900); pop('page', pos.current.orra.x, floor, 0, 24_000); play('rustle', { vol: 0.5 }); }, hide: () => near('vex', 'kip', 600),
      notes: () => [0, 1, 2, 3].forEach(i => r.later(() => { note(i); pop('note', pos.current.vex.x, floor - size, i, 1600); }, i * 380)), notes2: () => [4, 5, 6, 7].forEach((n, i) => r.later(() => { note(n); pop('note', pos.current.orra.x, pos.current.orra.y - size, n, 1600); }, i * 380)), tap: () => [0, 380, 760, 1140].forEach(t => r.later(() => { play('clack', { vol: 0.35 }); pop('ring', pos.current.kip.x, floor, 0, 900); }, t)),
      corners: () => { go('kip', left, 1500); go('vex', right, 1300, 40); go('orra', (left + right) / 2, 1500, 0, floor - 180); }, 'to-vex': () => near('kip', 'vex', 1100),
    };
    const shown = (id: string) => {
      const q = SHOWS[id], c = q.who, x = pos.current[c].x; setShow(id);
      if (q.glow === 'knocks') { if (q.how === 'ring') [0, 700, 1050].forEach(t => r.later(() => { pop('ring', x, pos.current[c].y - size, 0); play('ring', { vol: 0.5 }); }, t)); else r.later(() => knocks(x, false), 300); }
      if (q.glow === 'notes') [0, 1, 2, 3].forEach(i => r.later(() => { note(i + (id === 'O4' ? 4 : 0)); pop('note', i < 2 && id === 'V15' ? pos.current.kip.x : x, floor - size, i, 1600); }, 300 + i * 420));
      if (id === 'C2') ALL.forEach((k, i) => r.later(() => { pop('six', pos.current[k].x, floor - size / 2, 0, 5200); play('chime', { vol: 0.3, rate: 1 + i * 0.25 }); }, 500 + i * 350));
      if (q.how === 'climb') { r.later(() => go(c, x, 900, 0, floor - 130), 300); r.later(() => { go(c, x, 500); play('scrape', { vol: 0.3 }); }, 1700); } else if (q.how === 'round') { go(c, x + 90, 500, 50); r.later(() => go(c, x - 90, 700, 70), 520); r.later(() => go(c, x, 500, 50), 1250); } else if (q.how === 'drift') { go(c, x + (x > (left + right) / 2 ? -190 : 190), 2300, 0, floor - 120); }
      if (q.how === 'drop') r.later(() => play('thud', { vol: 0.5 }), 700);
      if (q.how === 'carve') for (let i = 0; i < 9; i++) r.later(() => play('scrape', { vol: 0.25, rate: 1.4 }), i * 230);
    };
    void (async () => {
      await r.wait(150, false);
      for (const q of rows) {
        if (!r.live) return; const who = ALL.includes(q.who as CharacterId) ? q.who as CharacterId : null;
        if (q.cue?.startsWith('show:')) shown(q.cue.slice(5)); else if (q.cue) cue[q.cue]?.();
        if (!r.live) return; if (q.clip) { if (who) act(who, who, size, q.clip); else for (const c of cast) act(c, c, size, q.clip); }
        if (q.ms) await r.wait(calm ? Math.min(q.ms, 900) : q.ms, false); if (!r.live) return;
        if (q.say) { setBubble({ who: q.who, text: q.say }); await r.wait(shortMs(q.say), false); setBubble(null); }
      }
      if (!r.live) return; setShow(null); for (const c of cast) go(c, out[c].x, 700, c === 'vex' ? 50 : 0); await r.wait(calm ? 50 : 760, false); ends.current.onDone();
    })();
    return () => r.stop();
    // a meeting is played once, as it was when it began
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const node = item ? playDb.nodes.find(n => n.id === item) : undefined, q = show ? SHOWS[show] : null;
  return createPortal(
    <div className={s.meet}>
      {cast.map(c => <div key={c} ref={el => { els.current[c] = el; }} className={s.one} style={{ left: at.out[c].x - at.size / 2, top: at.floor - at.size, width: at.size, height: at.size }}><CharacterRig id={c} size={at.size} /></div>)}
      {q && <div ref={prop} className={s.prop}>{node && <i data-how={q.how}><Glyph node={node} /></i>}{q.glow === 'hex' ? <b data-glow="hex"><svg viewBox="0 0 44 44"><polygon points="22,4 38,13 38,31 22,40 6,31 6,13" /></svg></b> : q.glow && glowArt(q.glow) && <b data-glow={q.glow}>{glowArt(q.glow)}</b>}</div>}
      {fx.map(f => <i key={f.id} className={s.fx} data-kind={f.kind} style={{ left: f.x, top: f.y, ['--n' as string]: f.n ?? 0 }}>{f.kind === 'note' ? <svg viewBox="0 0 24 24"><path d="M9 19V5l10-2v13M9 19a3 2.4 0 1 1-3-2.4 3 2.4 0 0 1 3 2.4zM19 16a3 2.4 0 1 1-3-2.4 3 2.4 0 0 1 3 2.4z" /></svg> : f.kind === 'page' ? <span>{paper}</span> : f.kind === 'six' ? <svg viewBox="0 0 44 44"><polygon points="22,4 38,13 38,31 22,40 6,31 6,13" /></svg> : f.kind === 'mark' ? <svg viewBox="0 0 40 40"><path d={MARKS[f.n ?? 0].d} /></svg> : null}</i>)}
      {bubble && <p ref={bub} className={s.bubble} data-who={bubble.who} role="status">{bubble.text}</p>}
    </div>, document.body);
}

/** One line over the head of whoever says it, where it stands now; when it is nowhere to be seen, at the foot of the bench. */
export function Line({ who, text, onDone }: { who: string; text: string; onDone: () => void }) {
  const ref = useRef<HTMLParagraphElement>(null), end = useRef(onDone); useEffect(() => { end.current = onDone; });
  useEffect(() => { document.documentElement.classList.add('story-says'); const t = window.setTimeout(() => end.current(), shortMs(text) + 700); return () => { window.clearTimeout(t); document.documentElement.classList.remove('story-says'); }; }, [text]);
  useEffect(() => {
    let raf = 0; const f = () => { const b = ref.current, r = document.querySelector<HTMLElement>(`.crew-actor[data-char="${who}"][data-placed] .crew-rot`)?.getBoundingClientRect(); if (b) { const h = b.offsetWidth / 2 + 8, ok = !!r && r.width > 10; b.style.transform = `translate(${(ok ? Math.max(h, Math.min(window.innerWidth - h, r.left + r.width / 2)) : window.innerWidth / 2).toFixed(0)}px,${(ok ? (r.top < 110 ? r.bottom + b.offsetHeight + 10 : r.top - 8) : window.innerHeight - 150).toFixed(0)}px) translate(-50%,-100%)`; b.style.opacity = '1'; } raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [who]);
  return createPortal(<div className={s.meet}><p ref={ref} className={s.bubble} data-who={who} role="status">{text}</p></div>, document.body);
}
