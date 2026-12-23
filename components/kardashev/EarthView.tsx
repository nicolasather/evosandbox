'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { kardashev, wattsOf, yearAt, yearText } from '@/lib/kardashev';
import { reason } from '@/lib/kardashev/weigh';
import { liveK, madeBy } from '@/lib/kardashev/live';
import { giftsOf, horizonAt, nextMilestone, reachable } from '@/lib/kardashev/rules';
import { earthHost, hideEarth, onEarthLost, showEarth } from './host';
import { fromRuler, rulerTop, toRuler } from './ruler';
import type { FrameInfo } from './scene';
import { syncEarth } from './sync';
import { BY_ID, spanText } from './worlds';
import css from './Kardashev.module.css';

/* THE EARTH TAB: the player's progress as a world, a number and a year. No buttons: drag to turn, scroll from the ground to the
   edge of the solar system, click a world to fly there. The ruler on the right is the scale itself; hold it to see the world as it
   was or as it will be. It only READS the engine. */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (w: number) => { const e = Math.floor(Math.log10(w)); return `${(w / 10 ** e).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`; };
/** A gain with enough places to be seen: the smallest item still moves the scale. */
export const gainText = (g: number) => `+${g >= 0.00005 ? g.toFixed(5) : g.toFixed(7).replace(/0$/, '')}`;
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
/** What the number said when the tab was last on screen: it counts up from there. */
let lastShown: number | null = null;

export function EarthView({ engine, version, onOpen }: { engine: Engine; version: number; onOpen?: (id: string) => void }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the engine changes in place; `version` says when
  const live = useMemo(() => liveK(engine), [engine, version]);
  const { model } = live;
  const box = useRef<HTMLDivElement>(null), labels = useRef<HTMLDivElement>(null), view = useRef<HTMLParagraphElement>(null), credit = useRef<HTMLParagraphElement>(null), num = useRef<HTMLSpanElement>(null), rule = useRef<HTMLDivElement>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [maps, setMaps] = useState(0);
  /** goes up when the graphics driver dropped the Earth and a new one has to be made */
  const [take, setTake] = useState(0);
  const [touched, setTouched] = useState(false);
  /** the point of the scale being looked at; null = where the player is */
  const [at, setAt] = useState<number | null>(null);
  const open = useRef(onOpen); useEffect(() => { open.current = onOpen; }, [onOpen]);

  const now = live.state.k, mode = at === null ? 'now' : at < now ? 'back' : 'ahead';
  const past = useMemo(() => (mode === 'back' ? madeBy(live, at!) : null), [mode, at, live]);
  const k = useMemo(() => (mode === 'ahead' ? at! : past ? kardashev(model, past).k : live.state.k), [mode, at, past, model, live]);
  const lastId = mode === 'ahead' ? undefined : past ? live.order[live.order.findIndex(id => !past.has(id)) - 1] ?? (past.size === live.found.size ? live.order[live.order.length - 1] : undefined) : live.order[live.order.length - 1];
  const why = lastId ? model.why.get(lastId) : undefined;
  const year = yearAt(model, k);

  /* the backdrop pictures lie hidden under this tab: stop them, or they keep animating for nobody (app/_camera.css) */
  useEffect(() => { const de = document.documentElement; de.dataset.earth = 'on'; return () => { delete de.dataset.earth; }; }, []);

  /* the one shared Earth moves in while the tab is open */
  useEffect(() => {
    let dead = false; const host = earthHost(); const el = box.current!; const cv = host.canvas;
    const onFrame = (f: FrameInfo) => {
      const far = f.wide > 0.35;
      if (view.current) { const t = `${far ? 'Solar system' : BY_ID.get(f.focus)?.name ?? ''}, ${spanText(f.km)} across`; if (view.current.textContent !== t) view.current.textContent = t; }
      if (credit.current) { const on = f.wide > 0.02 || f.focus !== 'earth' ? '1' : '0'; if (credit.current.style.opacity !== on) credit.current.style.opacity = on; }
      const b = labels.current; if (!b) return;
      f.labels.forEach((l, i) => {
        let n = b.children[i] as HTMLElement | undefined; if (!n) { n = document.createElement('span'); b.append(n); }
        const o = l.show ? '1' : '0'; if (n.style.opacity !== o) n.style.opacity = o;
        if (!l.show && n.dataset.id === l.id && n.dataset.off) return; // hidden: leave it alone
        if (n.dataset.id !== l.id) n.dataset.id = l.id;
        if (n.textContent !== l.text) n.textContent = l.text;
        n.dataset.kind = l.id.startsWith('o:') ? 'origin' : ''; if (l.show) delete n.dataset.off; else n.dataset.off = '1';
        n.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0)`;
      });
      for (let i = f.labels.length; i < b.children.length; i++) (b.children[i] as HTMLElement).style.opacity = '0';
    };
    const used = () => setTouched(true);
    host.onLoad = n => { if (!dead) setMaps(n); };
    host.onPick = id => open.current?.(id);
    void host.ready.then(s => {
      if (dead) return; if (!s) { setLoad('failed'); return; }
      syncEarth(s, engine, { instant: true });
      const m = engine.majorsFound().filter(x => x.precision !== 'unlocated').pop();
      s.lookAt(m?.lat ?? 18, m?.lon ?? 25, undefined, true);
      showEarth('tab', el, { gained: () => { host.onFrame = onFrame; s.start(); }, lost: () => { host.onFrame = null; s.stop(); } });
      cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', '3D Earth and solar system. Drag or use the arrow keys to turn, scroll or use plus and minus to zoom, click a planet to fly to it, 0 to come back to the Earth.');
      cv.addEventListener('pointerdown', used); cv.addEventListener('wheel', used, { passive: true });
      setLoad('ready');
    });
    return () => { dead = true; host.onLoad = null; host.onPick = null; cv.removeEventListener('pointerdown', used); cv.removeEventListener('wheel', used); cv.tabIndex = -1; hideEarth('tab'); };
  }, [engine, take]);
  useEffect(() => onEarthLost(() => { setLoad('loading'); setMaps(0); window.setTimeout(() => setTake(t => (t < 3 ? t + 1 : t)), 800); }), []);

  useEffect(() => {
    if (load !== 'ready') return;
    const s = earthHost().scene; if (s) syncEarth(s, engine, { made: past ?? undefined, ahead: mode === 'ahead' ? k : undefined });
  }, [engine, version, past, mode, k, load]);

  /* the number counts to where the world stands */
  useEffect(() => {
    const el = num.current; if (!el) return;
    const to = k, from = at !== null || lastShown === null ? to : lastShown;
    if (at === null) lastShown = to;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (from === to || still) { el.textContent = to.toFixed(4); return; }
    let raf = 0; const t0 = performance.now(); const ms = 1400;
    const step = (t: number) => { const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; el.textContent = (from + (to - from) * e).toFixed(4); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [k, at]);

  /* the ruler */
  const ceiling = useMemo(() => reachable(model), [model]);
  const top = rulerTop(ceiling);
  const y = useCallback((v: number) => toRuler(v, top), [top]);
  const marks = useMemo(() => {
    const out = [{ k: model.todayK, text: 'Real world today', main: true }, ...Array.from({ length: top }, (_, i) => ({ k: i + 1, text: `Type ${ROMAN[i + 1] ?? i + 1}`, main: true }))];
    for (const h of model.history) if (h.label && out.every(o => Math.abs(y(o.k) - y(h.k)) > 3.2)) out.push({ k: h.k, text: h.label, main: false });
    return out;
  }, [model, top, y]);
  const ticks = useMemo(() => Array.from({ length: Math.round(top * 10) + 1 }, (_, i) => i / 10), [top]);
  const pick = (e: React.PointerEvent) => { const r = rule.current!.getBoundingClientRect(); const v = fromRuler((1 - (e.clientY - r.top) / r.height) * 100, top); setAt(Math.abs(y(v) - y(now)) < 0.8 ? null : v); };
  const held = useRef(false);
  const release = () => { held.current = false; setAt(null); };
  const onKey = (e: React.KeyboardEvent) => {
    const cur = at ?? now, to = (v: number) => setAt(Math.abs(v - now) < 0.005 ? null : Math.min(top, Math.max(0, v)));
    if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') to(cur - 0.01);
    else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') to(cur + 0.01);
    else if (e.key === 'Escape' && at !== null) setAt(null);
    else return;
    e.preventDefault(); e.stopPropagation();
  };

  /* what the scale does next. How many things come, never which: undiscovered names stay hidden (lib/engine.ts). */
  const next = useMemo(() => { const m = nextMilestone(now); return { ...m, count: giftsOf(m, model, new Map(Object.entries(engine.byId)), live.found).length }; }, [now, model, engine, live]);
  const limit = horizonAt(now);
  const name = lastId ? engine.get(lastId)?.n : undefined;
  const yearLine = year.forecast ? `Around ${yearText(year.year)}, if energy use keeps growing ${(model.forecast.growthPerYear * 100).toFixed(2)}% a year` : mode === 'now' && now >= model.todayK - 1e-9 ? 'The real world today' : `Like the real world around ${yearText(year.year)}`;

  return (
    <section className={`view on ${css.root}`} id="kardashev-view" role="tabpanel" aria-label="Earth" data-at={mode}>
      <div ref={box} className={css.stage} />
      <div ref={labels} className={css.labels} aria-hidden="true" />
      {load === 'loading' && <p className={css.loading} role="status">Loading the Earth, {maps} of 5 maps</p>}
      {load === 'failed' && <p className={css.loading} role="alert">The 3D Earth could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your progress is safe.</p>}

      <div className={css.read}>
        <h2>{mode === 'back' ? 'Looking back' : mode === 'ahead' ? 'Looking ahead' : 'Kardashev scale'}</h2>
        <p className={css.k}><span ref={num} data-testid="k-value">{k.toFixed(4)}</span></p>
        <p className={css.year} data-testid="k-year">{yearLine}</p>
        <p className={css.sub}>{power(wattsOf(k))}</p>
        {name && lastId && <p className={css.last}>{name} <b>{gainText(model.gain.get(lastId) ?? 0)}</b>{why && <span>{reason(why)}</span>}</p>}
        {mode === 'now' && (
          <p className={css.next} data-testid="k-next">
            {Number.isFinite(limit) && <span>Your world can make things from up to {yearText(limit)}.</span>}
            <span>At {next.k.toFixed(1)}: {next.name}.{next.count === 1 ? ' One essential comes by itself.' : next.count > 1 ? ` ${next.count} essentials come by themselves.` : ''}</span>
          </p>
        )}
      </div>

      <div ref={rule} className={css.rule} role="slider" tabIndex={0} aria-orientation="vertical" aria-label="Kardashev scale. Move down to look back at earlier worlds, up to look ahead." aria-valuemin={0} aria-valuemax={top}
        aria-valuenow={Number(k.toFixed(4))} aria-valuetext={`${k.toFixed(3)}. ${yearLine}`}
        onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); held.current = true; setTouched(true); pick(e); }} onPointerMove={e => { if (held.current) pick(e); }}
        onPointerUp={release} onPointerCancel={release} onKeyDown={onKey} onBlur={release}>
        {ticks.map(v => <u key={v} style={{ bottom: `${y(v)}%` }} data-done={now >= v - 1e-9 || undefined} data-whole={v % 1 === 0 || undefined} />)}
        <i className={css.room} style={{ bottom: 0, height: `${y(ceiling)}%` }} />
        <i className={css.fill} style={{ height: `${y(now)}%` }} />
        {marks.map(m => <span key={m.text} style={{ bottom: `${y(m.k)}%` }} data-main={m.main || undefined} data-done={now >= m.k - 1e-9 || undefined}>{m.text}</span>)}
        <em style={{ bottom: `${y(at ?? now)}%` }} />
      </div>

      <p ref={view} className={css.scale} />
      <p ref={credit} className={css.credit}>Sizes and distances are squeezed to fit. Planet maps: Solar System Scope, CC BY 4.0</p>
      <p className={css.hint} data-off={touched || load !== 'ready' || undefined}>Drag to turn, scroll to travel, click a world to fly there. Hold the ruler to see the past and the future.</p>
    </section>
  );
}
