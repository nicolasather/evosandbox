'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { kardashev, whenInHistory } from '@/lib/kardashev';
import { reason } from '@/lib/kardashev/weigh';
import { liveK, madeBy } from '@/lib/kardashev/live';
import { earthHost, hideEarth, onEarthLost, showEarth } from './host';
import type { FrameInfo } from './scene';
import { syncEarth } from './sync';
import css from './Kardashev.module.css';

/* THE EARTH TAB: the player's progress as a world and a number. No buttons: drag to turn, scroll to zoom, and the ruler on the
   right is the scale itself; hold it to look back at the world as it was. It only READS the engine. */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (w: number) => { const e = Math.floor(Math.log10(w)); return `${(w / 10 ** e).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`; };
const km = (x: number) => (x >= 100 ? Math.round(x / 10) * 10 : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('en-US');
/** A gain with enough places to be seen: the smallest item still moves the scale. */
export const gainText = (g: number) => `+${g >= 0.00005 ? g.toFixed(5) : g.toFixed(7).replace(/0$/, '')}`;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
/** What the number said when the tab was last on screen: it counts up from there. */
let lastShown: number | null = null;

export function EarthView({ engine, version }: { engine: Engine; version: number }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the engine changes in place; `version` says when
  const live = useMemo(() => liveK(engine), [engine, version]);
  const { model } = live;
  const box = useRef<HTMLDivElement>(null), labels = useRef<HTMLDivElement>(null), view = useRef<HTMLParagraphElement>(null), num = useRef<HTMLSpanElement>(null), rule = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [maps, setMaps] = useState(0);
  /** goes up when the graphics driver dropped the Earth and a new one has to be made */
  const [take, setTake] = useState(0);
  const [touched, setTouched] = useState(false);
  const [back, setBack] = useState<number | null>(null);

  const past = useMemo(() => (back === null ? null : madeBy(live, back)), [back, live]);
  const state = useMemo(() => (past ? kardashev(model, past) : live.state), [past, model, live]);
  const lastId = past ? live.order[live.order.findIndex(id => !past.has(id)) - 1] ?? (past.size === live.found.size ? live.order[live.order.length - 1] : undefined) : live.order[live.order.length - 1];
  const why = lastId ? model.why.get(lastId) : undefined;

  /* the one shared Earth moves in while the tab is open */
  useEffect(() => {
    let dead = false; const host = earthHost(); const el = box.current!; const cv = host.canvas;
    const onFrame = (f: FrameInfo) => {
      if (view.current) { const t = f.viewKm !== null ? `${km(f.viewKm)} km across` : f.zoom < 0.12 ? 'Solar system, not to scale' : ''; if (view.current.textContent !== t) view.current.textContent = t; }
      const b = labels.current; if (!b) return;
      f.labels.forEach((l, i) => {
        let n = b.children[i] as HTMLElement | undefined; if (!n) { n = document.createElement('span'); b.append(n); }
        if (n.textContent !== l.text) n.textContent = l.text;
        n.dataset.kind = l.id.startsWith('o:') ? 'origin' : ''; n.style.opacity = l.show ? '1' : '0'; n.style.left = `${l.x}%`; n.style.top = `${l.y}%`;
      });
      for (let i = f.labels.length; i < b.children.length; i++) (b.children[i] as HTMLElement).style.opacity = '0';
    };
    const used = () => setTouched(true);
    host.onLoad = n => { if (!dead) setMaps(n); };
    void host.ready.then(s => {
      if (dead) return; if (!s) { setLoad('failed'); return; }
      syncEarth(s, engine, { instant: true });
      const m = engine.majorsFound().filter(x => x.precision !== 'unlocated').pop();
      s.lookAt(m?.lat ?? 18, m?.lon ?? 25, 1, true);
      showEarth('tab', el, { gained: () => { host.onFrame = onFrame; s.start(); }, lost: () => { host.onFrame = null; s.stop(); } });
      cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', '3D Earth. Drag or use the arrow keys to turn it, scroll or use plus and minus to zoom, 0 to go back to the whole Earth.');
      cv.addEventListener('pointerdown', used); cv.addEventListener('wheel', used, { passive: true });
      setLoad('ready');
    });
    return () => { dead = true; host.onLoad = null; cv.removeEventListener('pointerdown', used); cv.removeEventListener('wheel', used); cv.tabIndex = -1; hideEarth('tab'); };
  }, [engine, take]);
  useEffect(() => onEarthLost(() => { setLoad('loading'); setMaps(0); window.setTimeout(() => setTake(t => (t < 3 ? t + 1 : t)), 800); }), []);

  useEffect(() => {
    if (load !== 'ready') return;
    const s = earthHost().scene; if (s) syncEarth(s, engine, { made: past ?? undefined });
  }, [engine, version, past, load]);

  /* the number counts to where the world stands */
  useEffect(() => {
    const el = num.current; if (!el) return;
    const to = state.k, from = back !== null || lastShown === null ? to : lastShown;
    if (back === null) lastShown = to;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (from === to || still) { el.textContent = to.toFixed(4); return; }
    let raf = 0; const t0 = performance.now(); const ms = 1400;
    const step = (t: number) => { const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; el.textContent = (from + (to - from) * e).toFixed(4); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [state.k, back]);

  /* the ruler: from the first people to the next whole type of civilization, however far the game grows */
  const lo = model.startK, hi = Math.max(1, Math.ceil(model.maxK - 1e-9)), now = live.state.k;
  const at = useCallback((k: number) => ((k - lo) / (hi - lo)) * 100, [lo, hi]);
  const marks = useMemo(() => {
    const out = [{ k: model.todayK, text: 'Today', main: true }, ...Array.from({ length: hi }, (_, i) => ({ k: i + 1, text: `Type ${ROMAN[i + 1] ?? i + 1}`, main: true }))];
    for (const h of model.history) if (h.label && out.every(o => Math.abs(at(o.k) - at(h.k)) > 3.4)) out.push({ k: h.k, text: h.label, main: false });
    return out;
  }, [model, hi, at]);
  const pick = (e: React.PointerEvent) => { const r = rule.current!.getBoundingClientRect(); const k = lo + (1 - (e.clientY - r.top) / r.height) * (hi - lo); setBack(Math.min(now, Math.max(lo, k))); };
  const onKey = (e: React.KeyboardEvent) => {
    const cur = back ?? now;
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') setBack(Math.max(lo, cur - 0.01));
    else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') setBack(cur + 0.01 >= now ? null : cur + 0.01);
    else if (e.key === 'Escape' && back !== null) setBack(null);
    else return;
    e.preventDefault(); e.stopPropagation();
  };
  const name = lastId ? engine.get(lastId)?.n : undefined;

  return (
    <section className={`view on ${css.root}`} id="kardashev-view" role="tabpanel" aria-label="Earth" data-back={back !== null || undefined}>
      <div ref={box} className={css.stage} />
      <div ref={labels} className={css.labels} aria-hidden="true" />
      {load === 'loading' && <p className={css.loading} role="status">Loading the Earth, {maps} of 5 maps</p>}
      {load === 'failed' && <p className={css.loading} role="alert">The 3D Earth could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your progress is safe.</p>}

      <div className={css.read}>
        <h2>{back !== null ? 'Looking back' : 'Kardashev scale'}</h2>
        <p className={css.k}><span ref={num} data-testid="k-value">{state.k.toFixed(4)}</span></p>
        <p className={css.sub}>{power(state.watts)}<span>{whenInHistory(model, state.k)}</span></p>
        {name && lastId && (
          <p className={css.last}>{name} <b>{gainText(model.gain.get(lastId) ?? 0)}</b>{why && <span>{reason(why)}</span>}</p>
        )}
      </div>

      <div ref={rule} className={css.rule} role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Kardashev scale. Move down to look back at earlier worlds." aria-valuemin={lo} aria-valuemax={hi}
        aria-valuenow={Number((back ?? now).toFixed(4))} aria-valuetext={`${(back ?? now).toFixed(3)}. ${whenInHistory(model, back ?? now)}`}
        onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); setTouched(true); pick(e); }} onPointerMove={e => { if (back !== null && e.buttons) pick(e); }}
        onPointerUp={() => setBack(null)} onPointerCancel={() => setBack(null)} onKeyDown={onKey} onBlur={() => setBack(null)}>
        <i className={css.room} style={{ bottom: 0, height: `${at(model.maxK)}%` }} />
        <i className={css.fill} style={{ height: `${at(now)}%` }} />
        {marks.map(m => <span key={m.text} style={{ bottom: `${at(m.k)}%` }} data-main={m.main || undefined} data-done={now >= m.k - 1e-9 || undefined}>{m.text}</span>)}
        <em style={{ bottom: `${at(back ?? now)}%` }} />
      </div>

      <p ref={view} className={css.scale} />
      <p className={css.hint} data-off={touched || load !== 'ready' || undefined}>Drag to turn, scroll to zoom. Hold the ruler to look back.</p>
    </section>
  );
}
