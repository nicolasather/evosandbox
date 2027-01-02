'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CharacterRig } from '@/components/characters/CharacterRig';
import { play, unlockAudio } from '@/lib/craft/audio';
import { claimAttention } from '@/lib/attention';
import { svg } from '@/lib/glyphs';
import { playDb } from '@/lib/processing';
import { prefersReducedMotion } from '@/lib/perf';
import type { CharacterId } from '@/lib/characters/types';
import { GIFTS, MARKS } from '@/lib/story/marks';
import { readMs, Run } from '@/lib/story/run';
import { story, type EndingId } from '@/lib/story/store';
import { HAND } from '@/lib/story/worlds';
import data from '@/data/story/creator.json';
import { useCast } from '../useCast';
import { Hex } from './Space';
import { Stage } from './Stage';
import s from './space.module.css';

/* THE OTHER SIDE OF THE TABLE. The table of the bench as lines between stars; three knocks go out and come back; a hand of stars pushes the log
   towards the stone, as it did when the game began. Then one may ask, choose, and leave something for whoever sits here next. */
type Said = { who: string; say?: string; clip?: string; ms?: number };
const TABLE = 'M330 690H1270M420 690V860M1180 690V860M690 690q-26-54 24-76q52-16 76 22q14 34-12 54z', LOG = 'M0 0h170a24 24 0 0 1 0 48H0a24 24 0 0 1 0-48zM170 0a24 24 0 0 0 0 48M26 14h98M44 32h70';
const CORNERS = [[330, 690], [520, 690], [1270, 690], [420, 860], [1180, 860], [714, 614], [790, 636]] as const;
const LINKS = [[0, 1], [1, 8], [8, 7], [2, 3], [2, 4], [2, 5], [8, 6], [2, 0], [2, 8]] as const, TIPS = HAND.map(([x, y]) => [(x - 60) * 2.5, (y - 150) * -2.5] as const);
const CREW: Record<CharacterId, { x: number; y: number; size: number }> = { kip: { x: 400, y: 690, size: 210 }, vex: { x: 575, y: 690, size: 190 }, orra: { x: 170, y: 520, size: 190 } };
const NAMES: Record<string, string> = { kip: 'Kip', vex: 'Vex', orra: 'Orra' };
type Step = 'play' | 'ask' | 'choose' | 'what' | 'push' | 'title';

export function Creator({ onDone, again = false }: { onDone: () => void; /** it was seen before: only the choice and the gift, from the Journal */ again?: boolean }) {
  const calm = prefersReducedMotion(), box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), room = useRef<HTMLDivElement>(null), hand = useRef<SVGGElement>(null), log = useRef<SVGGElement>(null), rings = useRef<SVGGElement>(null);
  const { els, act } = useCast(calm), run = useRef<Run | null>(null), [step, setStep] = useState<Step>('play'), [line, setLine] = useState<Said | null>(null), [asked, setAsked] = useState<number[]>([]), [slow, setSlow] = useState(false), [gift, setGift] = useState<{ item: string; mark: number } | null>(null), [gone, setGone] = useState(false);
  const end = useRef(onDone); useEffect(() => { end.current = onDone; });
  const pos = useRef({ hx: 1130, hy: -330, lx: 1010 }), raf = useRef(0);
  const put = useCallback(() => { const p = pos.current; hand.current?.setAttribute('transform', `translate(${p.hx} ${p.hy})`); log.current?.setAttribute('transform', `translate(${p.lx} 638)`); }, []);
  const slide = useCallback((to: Partial<{ hx: number; hy: number; lx: number }>, ms: number) => {
    cancelAnimationFrame(raf.current); const from = { ...pos.current }, t0 = performance.now(), f = (t: number) => { const k = calm ? 1 : Math.min(1, (t - t0) / ms), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; for (const q of ['hx', 'hy', 'lx'] as const) if (to[q] !== undefined) pos.current[q] = from[q] + (to[q] - from[q]) * e; put(); if (k < 1) raf.current = requestAnimationFrame(f); }; raf.current = requestAnimationFrame(f);
  }, [calm, put]);
  const ring = useCallback((x: number, y: number, deep: boolean) => {
    play('knock', { vol: 1, rate: deep ? 0.45 : 0.7 }); const g = rings.current; if (!g) return; const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', String(x)); c.setAttribute('cy', String(y)); c.setAttribute('r', '150'); g.append(c); window.setTimeout(() => c.remove(), 900);
  }, []);
  const tell = useCallback(async (r: Run, rows: readonly Said[]) => {
    for (const q of rows) { if (!r.live) return; if (q.ms) await r.wait(q.ms); if (!q.say) continue; setLine(q); if (q.clip && q.who in CREW) { const c = q.who as CharacterId; act(c, c, CREW[c].size, q.clip); } await r.wait(readMs(q.say)); }
    setLine(null); await r.wait(250, false);
  }, [act]);

  /* the picture */
  useEffect(() => {
    const c = canvas.current; if (!c) return; let g: Stage; try { g = new Stage(c, () => undefined); } catch { return; } // without a picture the words still play
    g.show('creator', 0); const fit = () => g.size(); window.addEventListener('resize', fit); return () => { window.removeEventListener('resize', fit); g.stop(); };
  }, []);
  useLayoutEffect(() => { const f = () => { const el = room.current; if (!el) return; const w = window.innerWidth, h = window.innerHeight, k = w / h < 1.2 ? w / 1060 : Math.max(w / 1600, h / 900); el.style.transform = `translate(-50%, 0) scale(${k.toFixed(4)})`; }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useEffect(() => claimAttention('creator'), []);
  useEffect(() => { const was = document.activeElement as HTMLElement | null; box.current?.focus({ preventScroll: true }); return () => was?.focus?.({ preventScroll: true }); }, []);
  useEffect(() => { box.current?.querySelector<HTMLElement>('[data-first]')?.focus({ preventScroll: true }); }, [step]);

  /* what happens by itself */
  useEffect(() => {
    const r = new Run(); run.current = r; for (const c of ['kip', 'vex', 'orra'] as const) act(c, c, CREW[c].size, 'idle-breathe');
    void (async () => {
      if (again) { slide({ hy: 265 }, 1800); await r.wait(1900); setStep('choose'); return; }
      await r.wait(2600); act('kip', 'kip', 210, 'object-tap-test'); for (const t of [0, 700, 350]) { await r.wait(t, false); ring(470, 690, false); }
      await r.wait(3000); for (const t of [0, 700, 350]) { await r.wait(t, false); ring(760, 760, true); }
      await r.wait(1500, false); slide({ hy: 265 }, 2200); await r.wait(2300, false); slide({ hx: 900, lx: 812 }, 1900); await r.wait(2300, false); play('clack', { vol: 0.6 });
      await tell(r, data.arrive.slice(5)); setStep('ask');
    })();
    return () => { r.stop(); cancelAnimationFrame(raf.current); };
  }, [act, again, ring, slide, tell]);
  useEffect(() => { if (step !== 'ask') return; const t = window.setTimeout(() => setSlow(true), asked.length === data.questions.length ? 0 : 15_000); return () => window.clearTimeout(t); }, [asked.length, step]);

  const ask = (i: number) => { const r = run.current; if (!r) return; unlockAudio(); setStep('play'); setAsked(a => [...a, i]); void tell(r, data.questions[i].a).then(() => { if (r.live) setStep('ask'); }); };
  const go = () => { const r = run.current; if (!r) return; setStep('play'); void tell(r, data.then.filter(x => x.say).map(x => ({ ...x, ms: Math.min(900, x.ms) }))).then(() => { if (r.live) setStep('choose'); }); };
  const choose = (id: EndingId) => {
    const r = run.current; if (!r) return; unlockAudio(); play('chime', { vol: 0.5 }); story.set({ ending: id }); setStep('play');
    void (async () => { await tell(r, data.endings.find(e => e.id === id)!.say); if (!r.live) return; if (again) { end.current(); return; } setGone(true); slide({ hx: 1130, lx: 1010 }, 900); await r.wait(1800); await tell(r, data.gift.filter(x => x.who === 'creator')); if (r.live) { slide({ hy: -330 }, 900); setStep('what'); } })();
  };
  const push = useCallback(() => {
    const r = run.current; if (!r || !gift) return; setStep('play'); story.set({ gift, waiting: false }); slide({ hx: 900, hy: 265, lx: 812 }, 1400);
    void (async () => { await r.wait(1700, false); play('clack', { vol: 0.7 }); if (!r.live) return; setStep('title'); await r.wait(5200); if (r.live) end.current(); })();
  }, [gift, slide]);

  /* the hand is the player's now: it follows the pointer, and what lies under it goes with it */
  const at = (e: React.PointerEvent): number => { const q = room.current!.getBoundingClientRect(); return ((e.clientX - q.left) / q.width) * 1600; };
  const drag = (e: React.PointerEvent) => { if (step !== 'push') return; cancelAnimationFrame(raf.current); const p = pos.current, x = Math.max(880, Math.min(1230, at(e) + 60)); p.hx = x; p.hy = 265; if (x - 90 < p.lx) p.lx = Math.max(812, x - 90); put(); if (p.lx <= 830) push(); };
  const press = (e: React.MouseEvent) => { if ((e.target as HTMLElement).closest('button')) return; if (step === 'play' || step === 'title') run.current?.next(); };
  useEffect(() => { const key = (e: KeyboardEvent) => { if (e.key === 'Tab') return; const b = (e.target as HTMLElement).closest?.('button'); if (e.key === ' ' || e.key === 'Enter') { if (b) return; if (!e.repeat) { if (step === 'push') push(); else run.current?.next(); } e.preventDefault(); } else if (e.key === 'ArrowLeft' && step === 'push') push(); else if (e.key === 'Escape') { e.preventDefault(); if (step === 'play') run.current?.next(); } e.stopImmediatePropagation(); }; window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true); }, [push, step]);

  const glyph = (id: string) => { const n = playDb.nodes.find(x => x.id === id); return n ? { __html: svg(n) } : { __html: '' }; };
  if (typeof document === 'undefined') return null;
  const c = line && line.who in CREW ? CREW[line.who as CharacterId] : null;
  return createPortal(
    <div ref={box} className={s.st} data-seen="" data-mode="creator" role="dialog" aria-modal="true" aria-label="The other side of the table" tabIndex={-1} onClick={press} onPointerMove={drag} onPointerDown={drag}>
      <canvas ref={canvas} className={s.sky} aria-hidden="true" />
      <div ref={room} className={s.table}>
        <svg viewBox="0 0 1600 900" aria-hidden="true"><g className={s.lines}><path d={TABLE} /><g ref={log} transform="translate(1010 638)">{gift && step !== 'play' || gift && gone ? <><g className={s.gift} dangerouslySetInnerHTML={{ __html: glyph(gift.item).__html.replace('<svg', '<svg x="30" y="-62" width="110" height="110"') }} />{(step === 'push' || step === 'title' || step === 'play') && <path className={s.carved} transform="translate(65 -27)" d={MARKS[gift.mark].d} />}</> : gone ? null : <path d={LOG} fill="#0b0a10" />}</g></g>
          {CORNERS.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#fff" />)}<g ref={rings} className={s.waves} />
          <g ref={hand} className={s.starhand} transform="translate(1130 -330)">{LINKS.map(([a, b]) => <path key={`${a}${b}`} d={`M${TIPS[a]}L${TIPS[b]}`} />)}{TIPS.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={i % 3 ? 6 : 8} /><circle cx={x} cy={y} r="18" opacity=".16" /></g>)}</g>
          {step === 'push' && <path className={s.pull} d="M900 590h-70m22-16l-22 16 22 16" />}</svg>
        {(['orra', 'kip', 'vex'] as const).map(k => <div key={k} ref={el => { els.current[k] = el; }} className={s.sitter} data-gone={gone || undefined} style={{ left: CREW[k].x - CREW[k].size / 2, top: CREW[k].y - CREW[k].size, width: CREW[k].size, height: CREW[k].size }}><CharacterRig id={k} size={CREW[k].size} /></div>)}
        {line?.say && c && <p className={s.says} style={{ left: c.x, top: c.y - c.size - 14 }} role="status"><b>{NAMES[line.who]}</b>{line.say}</p>}
      </div>
      {line?.say && !c && <p key={line.say} className={s.deep} role="status">{line.say}</p>}
      {step === 'ask' && <div className={s.pick}>{data.questions.map((q, i) => (asked.includes(i) ? null : <Hex key={q.q} data-first={i === 0 || asked.length ? '' : undefined} onClick={() => ask(i)}>{q.q}</Hex>))}<Hex go={slow} onClick={go}>Go on</Hex></div>}
      {step === 'choose' && <div className={s.pick}>{data.endings.map((e, i) => <Hex key={e.id} go data-first={i === 0 ? '' : undefined} onClick={() => choose(e.id as EndingId)}>{e.name}</Hex>)}</div>}
      {step === 'what' && <div className={s.leaveit}>
        <div>{GIFTS.map((id, i) => <button key={id} type="button" className={s.tile} data-first={i === 0 ? '' : undefined} aria-pressed={gift?.item === id} aria-label={playDb.nodes.find(n => n.id === id)?.n ?? id} onClick={() => { play('click', { vol: 0.5 }); setGift(g => ({ item: id, mark: g?.mark ?? 0 })); }} dangerouslySetInnerHTML={glyph(id)} />)}</div>
        <div>{MARKS.map((m, i) => <button key={m.name} type="button" className={s.tile} data-small="" aria-pressed={gift ? gift.mark === i : false} aria-label={m.name} onClick={() => { play('click', { vol: 0.5, rate: 1.3 }); setGift(g => ({ item: g?.item ?? 'stone', mark: i })); }}><svg viewBox="0 0 40 40" aria-hidden="true"><path d={m.d} /></svg></button>)}</div>
        <Hex go aria-disabled={!gift} data-off={gift ? undefined : ''} onClick={() => { if (!gift) return; slide({ hx: 1130, hy: 265, lx: 1010 }, 700); setStep('push'); }}>Leave this</Hex></div>}
      {step === 'push' && <div className={s.pick}><Hex data-first="" onClick={push}>Push it across</Hex></div>}
      {step === 'title' && <p className={s.title} role="status">How did they get here?</p>}
    </div>, document.body);
}
