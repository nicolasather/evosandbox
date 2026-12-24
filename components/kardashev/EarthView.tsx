'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { kardashev, wattsOf, yearAt, yearText } from '@/lib/kardashev';
import { reason } from '@/lib/kardashev/weigh';
import { liveK, madeBy } from '@/lib/kardashev/live';
import { giftsOf, horizonAt, nextMilestone } from '@/lib/kardashev/rules';
import { earthHost, hideEarth, onEarthLost, showEarth } from './host';
import { missingFrom } from '@/lib/kardashev/features';
import type { FrameInfo } from './scene';
import { syncEarth } from './sync';
import { BY_ID, spanText } from './worlds';
import { fitStops, TimeBar } from '@/components/space/TimeBar';
import { EarthStory } from './EarthStory';
import css from './Kardashev.module.css';
import { useCoarsePointer } from '@/lib/useCoarsePointer';

/* THE EARTH TAB: the player's progress as a world, a number and a year. No buttons: drag to turn, scroll from the solar system down to the
   streets, click a world to fly there. The bar at the bottom is the player's own past: slide it back and the Earth becomes what it was
   then. There is nothing to slide to beyond the present. It only READS the engine. */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (w: number) => { const e = Math.floor(Math.log10(w)); return `${(w / 10 ** e).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`; };
/** A gain with enough places to be seen: the smallest item still moves the scale. */
export const gainText = (g: number) => `+${g >= 0.00005 ? g.toFixed(5) : g.toFixed(7).replace(/0$/, '')}`;
/** What the number said when the tab was last on screen: it counts up from there. */
let lastShown: number | null = null;

/** height of the eye, in Earth radii, at which the facts appear (the tab opens at about 2.3) */
const STORY_AT = 2.05;

export function EarthView({ engine, version, onOpen }: { engine: Engine; version: number; onOpen?: (id: string) => void }) {
  const touch = useCoarsePointer();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the engine changes in place; `version` says when
  const live = useMemo(() => liveK(engine), [engine, version]);
  const { model } = live;
  const box = useRef<HTMLDivElement>(null), labels = useRef<HTMLDivElement>(null), view = useRef<HTMLParagraphElement>(null), credit = useRef<HTMLParagraphElement>(null), num = useRef<HTMLSpanElement>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [maps, setMaps] = useState(0);
  /** goes up when the graphics driver dropped the Earth and a new one has to be made */
  const [take, setTake] = useState(0);
  const [touched, setTouched] = useState(false);
  /** how close the eye is to the Earth: the facts beside it come when one comes closer, and change near the ground */
  const [close, setClose] = useState<'far' | 'planet' | 'street'>('far'); const closeNow = useRef<'far' | 'planet' | 'street'>('far');
  /** how far back the player is looking; null = the present */
  const [at, setAt] = useState<number | null>(null);
  const open = useRef(onOpen); useEffect(() => { open.current = onOpen; }, [onOpen]);

  const now = live.state.k;
  const past = useMemo(() => (at === null || at >= now ? null : madeBy(live, at)), [at, now, live]);
  const state = useMemo(() => (past ? kardashev(model, past) : live.state), [past, model, live]);
  const k = past ? Math.max(state.k, 0) : now;
  const lastId = past ? live.order[live.order.findIndex(id => !past.has(id)) - 1] : live.order[live.order.length - 1];
  const why = lastId ? model.why.get(lastId) : undefined;
  const year = yearAt(model, k);

  /* the backdrop pictures lie hidden under this tab: stop them, or they keep animating for nobody (app/_camera.css) */
  useEffect(() => { const de = document.documentElement; de.dataset.earth = 'on'; return () => { delete de.dataset.earth; }; }, []);

  /* the one shared Earth moves in while the tab is open */
  useEffect(() => {
    let dead = false; const host = earthHost(); const el = box.current!; const cv = host.canvas;
    const onFrame = (f: FrameInfo) => {
      const far = f.wide > 0.35;
      const c = f.focus !== 'earth' || far || f.height > (closeNow.current === 'far' ? STORY_AT : STORY_AT * 1.1) ? 'far' : f.height < 0.03 ? 'street' : 'planet'; if (c !== closeNow.current) { closeNow.current = c; setClose(c); }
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
    const s = earthHost().scene; if (s) syncEarth(s, engine, { made: past ?? undefined });
  }, [engine, version, past, load]);

  /* the number counts to where the world stands */
  useEffect(() => {
    const el = num.current; if (!el) return;
    const to = k, from = past || lastShown === null ? to : lastShown;
    if (!past) lastShown = to;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (from === to || still) { el.textContent = to.toFixed(4); return; }
    let raf = 0; const t0 = performance.now(); const ms = 1400;
    const step = (t: number) => { const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; el.textContent = (from + (to - from) * e).toFixed(4); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [k, past]);

  /* the bar: from the first people to where the player stands now */
  const stops = useMemo(() => fitStops(now > 0 ? model.history.filter(h => h.label).map(h => ({ at: h.k / now, text: h.label! })) : [], 'First people', 'Now'), [model, now]);
  const gone = useMemo(() => (past ? missingFrom(state, live.state) : []), [past, state, live]);

  /* what the scale does next. How many things come, never which: undiscovered names stay hidden (lib/engine.ts). */
  const next = useMemo(() => { const m = nextMilestone(now); return { ...m, count: giftsOf(m, model, new Map(Object.entries(engine.byId)), live.found).length }; }, [now, model, engine, live]);
  const limit = horizonAt(now);
  const name = lastId ? engine.get(lastId)?.n : undefined;
  const yearLine = year.forecast ? `Around ${yearText(year.year)}, if energy use keeps growing ${(model.forecast.growthPerYear * 100).toFixed(2)}% a year` : !past && now >= model.todayK - 1e-9 ? 'The real world today' : `Like the real world around ${yearText(year.year)}`;

  return (
    <section className={`view on ${css.root}`} id="kardashev-view" role="tabpanel" aria-label="Earth" data-past={past ? '' : undefined}>
      <div ref={box} className={css.stage} />
      <div ref={labels} className={css.labels} aria-hidden="true" />
      {load === 'loading' && <p className={css.loading} role="status">Loading the Earth, {maps} of 5 maps</p>}
      {load === 'failed' && <p className={css.loading} role="alert">The 3D Earth could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your progress is safe.</p>}

      <div className={css.read}>
        <h2>{past ? 'Your world, back then' : 'Kardashev scale'}</h2>
        <p className={css.k}><span ref={num} data-testid="k-value">{k.toFixed(4)}</span></p>
        <p className={css.year} data-testid="k-year">{yearLine}</p>
        <p className={css.sub}>{power(wattsOf(k))}</p>
        {name && lastId && <p className={css.last}>{name} <b>{gainText(model.gain.get(lastId) ?? 0)}</b>{why && <span>{reason(why)}</span>}</p>}
        {gone.length > 0 && <p className={css.gone} data-testid="k-gone">{gone.slice(0, 4).map(g => <span key={g}>{g}</span>)}</p>}
        {!past && (
          <p className={css.next} data-testid="k-next">
            {Number.isFinite(limit) && <span>Your world can make things from up to {yearText(limit)}.</span>}
            <span>At {next.k.toFixed(1)}: {next.name}.{next.count === 1 ? ' One essential comes by itself.' : next.count > 1 ? ` ${next.count} essentials come by themselves.` : ''}</span>
          </p>
        )}
      </div>

      <EarthStory year={year.year} k={k} shown={load === 'ready' && close !== 'far'} near={close === 'street'} touch={touch} />

      <TimeBar value={at === null || now <= 0 ? 1 : at / now} stops={stops} first="First people" last="Now" away={!!past} bubble={past ? yearText(year.year) : 'Slide back in time'}
        label="Look back in time. Slide left to see the Earth as it was." valueText={`${yearText(year.year)}. Scale ${k.toFixed(3)}`} onChange={v => { setTouched(true); setAt(v > 0.985 ? null : v * now); }} />

      <p ref={view} className={css.scale} />
      <p ref={credit} className={css.credit}>Sizes and distances are squeezed to fit. Planet maps: Solar System Scope, CC BY 4.0</p>
      <p className={css.hint} data-off={touched || load !== 'ready' || undefined}>{touch ? 'Drag to turn. Pinch in as far as the streets, or out to the planets.' : 'Drag to turn. Scroll in as far as the streets, or out to the planets.'}</p>
    </section>
  );
}
