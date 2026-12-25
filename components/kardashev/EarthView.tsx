'use client';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { kardashev, scaleAt, wattsOf, yearAt, yearText } from '@/lib/kardashev';
import { ageAt, AGES, agoText, DEEP_END, DEEP_START, deepPlace, deepYear, eventNow, EVENTS } from '@/lib/kardashev/deep';
import { reason } from '@/lib/kardashev/weigh';
import { liveK, madeBy } from '@/lib/kardashev/live';
import { giftsOf, horizonAt, nextMilestone } from '@/lib/kardashev/rules';
import { earthHost, hideEarth, onEarthLost, showEarth } from './host';
import { missingFrom } from '@/lib/kardashev/features';
import type { FrameInfo } from './scene';
import { syncEarth } from './sync';
import { BY_ID, spanText } from './worlds';
import { fitStops, TimeBar } from '@/components/space/TimeBar';
import { Descent, type Phase } from './Descent';
import { EarthStory } from './EarthStory';
import { placeThen } from './paleo';
import { clockFor, type Visit } from './visit';
import css from './Kardashev.module.css';
import { useCoarsePointer } from '@/lib/useCoarsePointer';

/* THE EARTH TAB: the player's progress as a world, a number and a year. No buttons: drag to turn, scroll from the solar system down to the
   streets, click a world to fly there. The bar at the bottom is the player's own past: slide it back and the Earth becomes what it was
   then. There is nothing to slide to beyond the present. It only READS the engine. */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (w: number) => { const e = Math.floor(Math.log10(w)); return `${(w / 10 ** e).toFixed(1)} × 10${String(e).replace(/\d/g, d => SUP[Number(d)])} watts`; };
/** A gain with enough places to be seen: the smallest item still moves the scale. */
export const gainText = (g: number) => `+${g >= 0.00005 ? g.toFixed(5) : g.toFixed(7).replace(/0$/, '')}`;
/** the year of the player's world when the Earth was last looked at: what the Earth did since then is pointed out */
const SEEN = 'evo.earth.year';
const seenYear = (): number | null => { try { const v = localStorage.getItem(SEEN), n = Number(v); return v !== null && Number.isFinite(n) ? n : null; } catch { return null; } };
/** ages whose names go on the bar before the others when there is no room for all, the most important last */
const FIRST = ['Coal swamps', 'Oxygen', 'Snowball Earth', 'The age of giants', 'The last dinosaurs'];
/** names on the bar beyond today, the most important first: places on the scale, and what may be there */
const AHEAD: readonly [number, string][] = [[0.732, 'Today'], [1, 'Type I'], [1.5, 'Halfway to a star'], [1.18, 'The first star'], [1.75, 'Many worlds'], [0.87, 'Towns on Mars'], [1.34, 'Blue sky on Mars'], [1.64, 'A green Sahara'], [1.9, 'Nearly a star']];
const NOBODY: ReadonlySet<string> = new Set();
/** how high one stops above a place: low over the Earth of people, higher over the old one, whose ground nobody has seen */
const LOW = 0.055, OVER = 1.05, OLD = 0.5;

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
  /** before people: the year looked at, millions and billions of years back; null = the age of people */
  const [deep, setDeep] = useState<number | null>(null);
  const [visit, setVisit] = useState<Visit | null>(null), [phase, setPhase] = useState<Phase>('fly'), before = useRef<{ at: number | null; deep: number | null } | null>(null);
  const open = useRef(onOpen); useEffect(() => { open.current = onOpen; }, [onOpen]);

  const now = live.state.k;
  const past = useMemo(() => (at === null || at >= now ? null : madeBy(live, at)), [at, now, live]);
  const state = useMemo(() => (past ? kardashev(model, past) : live.state), [past, model, live]);
  const k = past ? Math.max(state.k, 0) : now;
  const lastId = past ? live.order[live.order.findIndex(id => !past.has(id)) - 1] : live.order[live.order.length - 1];
  const why = lastId ? model.why.get(lastId) : undefined;
  const year = yearAt(model, k), y = deep ?? year.year, nowYear = yearAt(model, now).year;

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
    const s = earthHost().scene; if (s) syncEarth(s, engine, { made: deep !== null ? NOBODY : past ?? undefined });
  }, [engine, version, past, load, deep]);

  /* the Earth before people, and what the Earth does by itself at the time on the clock */
  const look = deep === null ? null : ageAt(deep).look;
  useEffect(() => { if (load === 'ready') earthHost().scene?.setOld(deep === null ? null : { age: -deep / 1e6, look: look! }); }, [deep, look, load]);
  const event = visit ? visit.event ?? null : at === null && deep === null ? null : eventNow(y), eventKey = event?.id;
  useEffect(() => {
    if (load !== 'ready') return; const s = earthHost().scene, e = EVENTS.find(q => q.id === eventKey); if (!s) return;
    if (!e) { s.event(null); return; } const [lat, lon] = placeThen(e.p[0], e.p[1], -e.y / 1e6); s.event({ k: e.k, name: e.n, lat, lon, z: e.z });
    return () => s.event(null);
  }, [eventKey, load]);

  /* going somewhere: turn the clock, fly there, then down through the clouds */
  const start = (v: Visit) => {
    const s = earthHost().scene; if (!s) return; before.current ??= { at, deep }; setTouched(true);
    const to = clockFor(v, y); let then = deep; if (to !== null) { if (to < DEEP_END) { then = to; setDeep(to); } else { then = null; setDeep(null); setAt(to >= nowYear ? null : scaleAt(model, to, now)); } }
    const [lat, lon] = then === null ? v.p : placeThen(v.p[0], v.p[1], -then / 1e6);
    // on a phone the words cover the lower half: what happens has to stand above them
    s.visit(v.event && window.innerWidth <= 720 ? lat - 26 : lat, lon, v.event ? OVER : then === null ? LOW : OLD); setVisit(v); setPhase('fly');
  };
  useEffect(() => { if (!visit || phase !== 'fly') return; const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; const t = window.setTimeout(() => setPhase(visit.event ? 'above' : 'down'), calm ? 0 : visit.event ? 900 : 1900); return () => window.clearTimeout(t); }, [visit, phase]);
  // nobody sees the globe from the ground: let the graphics card rest
  useEffect(() => { if (phase !== 'down' || !visit) return; const t = window.setTimeout(() => earthHost().scene?.stop(), 900); return () => { window.clearTimeout(t); earthHost().scene?.start(); }; }, [phase, visit]);
  const leave = (stay = false) => { setVisit(null); setPhase('fly'); const b = before.current; before.current = null; if (b && !stay) { setAt(b.at); setDeep(b.deep); } earthHost().scene?.goTo('earth', 1.25); };
  const [seen] = useState(seenYear), fresh = useMemo<ReadonlySet<string>>(() => (seen === null ? NOBODY : new Set(EVENTS.filter(e => e.y > seen && e.y <= nowYear && e.y > DEEP_END).map(e => e.id))), [seen, nowYear]);
  useEffect(() => { try { localStorage.setItem(SEEN, String(nowYear)); } catch { /* private window: nothing is remembered */ } }, [nowYear]);

  /* the number counts to where the world stands: from nothing when the tab opens, from the last value after a discovery */
  const counted = useRef(0);
  useLayoutEffect(() => {
    const el = num.current; if (!el || deep !== null) return; if (load === 'loading' && !counted.current) { el.textContent = (0).toFixed(4); return; } // it runs up once there is an Earth to look at
    const to = k, from = past ? to : counted.current; if (!past) counted.current = to;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (from === to || still) { el.textContent = to.toFixed(4); return; }
    let raf = 0; const t0 = performance.now(); const ms = from ? 1400 : 2000;
    const step = (t: number) => { const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - (1 - p) ** 3; el.textContent = (from + (to - from) * e).toFixed(4); if (p < 1) raf = requestAnimationFrame(step); };
    el.textContent = from.toFixed(4); raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [k, past, deep, load]);

  /* the bar: from the first people to where the player stands now */
  const stops = useMemo(() => fitStops(now > 0 ? [...AHEAD.slice(0, 3).filter(a => a[0] < now * 0.98).map(a => ({ at: a[0] / now, text: a[1] })), ...model.history.filter(h => h.label).map(h => ({ at: h.k / now, text: h.label! })), ...AHEAD.slice(3).filter(a => a[0] < now * 0.98).map(a => ({ at: a[0] / now, text: a[1] }))] : [], 'First people', 'Now'), [model, now]);
  const gone = useMemo(() => (past ? missingFrom(state, live.state) : []), [past, state, live]);

  /* what the scale does next. How many things come, never which: undiscovered names stay hidden (lib/engine.ts). */
  const next = useMemo(() => { const m = nextMilestone(now); return { ...m, count: giftsOf(m, model, new Map(Object.entries(engine.byId)), live.found).length }; }, [now, model, engine, live]);
  const limit = horizonAt(now);
  const deepStops = useMemo(() => fitStops(AGES.slice(1).sort((a, b) => FIRST.indexOf(b.name) - FIRST.indexOf(a.name)).map(a => ({ at: deepPlace(a.year), text: a.name })), 'The Earth is born', 'First people'), []);
  const old = deep !== null;
  const marks = useMemo(() => (old ? EVENTS.filter(e => e.y < DEEP_END).map(e => ({ id: e.id, at: deepPlace(e.y), text: e.n })) : now <= 0 ? [] : EVENTS.filter(e => e.y >= DEEP_END && e.y <= nowYear).map(e => ({ id: e.id, at: scaleAt(model, e.y, now) / now, text: e.n })).filter((m, i, l) => i === 0 || m.at - l[i - 1].at > 0.004)), [old, model, now, nowYear]);
  const band = useMemo(() => { if (!visit || visit.from === undefined || visit.to === undefined || visit.event) return undefined; const place = (q: number) => (deep !== null ? deepPlace(q) : now > 0 ? Math.min(1, Math.max(0, scaleAt(model, q, now) / now)) : 0); return { from: place(visit.from), to: place(visit.to), text: 'It lived then' }; }, [visit, deep, model, now]);
  const age = deep !== null ? ageAt(deep) : null, when = deep !== null ? agoText(deep) : yearText(y), [big, ...rest] = when.split(' ');
  const whenText = (q: number) => (q < DEEP_END ? agoText(q) : yearText(q)), life = visit?.beast && visit.from !== undefined && visit.to !== undefined && !visit.guess ? (visit.to > 2025 ? `Alive since ${whenText(visit.from)}` : `Lived from ${whenText(visit.from)} to ${whenText(visit.to)}`) : undefined;
  const name = lastId ? engine.get(lastId)?.n : undefined;
  const yearLine = year.forecast ? `Around ${yearText(year.year)}, if energy use keeps growing ${(model.forecast.growthPerYear * 100).toFixed(2)}% a year` : !past && now >= model.todayK - 1e-9 ? 'The real world today' : `Like the real world around ${yearText(year.year)}`;

  return (
    <section className={`view on ${css.root}`} id="kardashev-view" role="tabpanel" aria-label="Earth" data-past={past ? '' : undefined} data-visit={visit ? phase : undefined}>
      <div ref={box} className={css.stage} />
      <div ref={labels} className={css.labels} aria-hidden="true" />
      {load === 'loading' && <p className={css.loading} role="status">Loading the Earth, {maps} of 5 maps</p>}
      {load === 'failed' && <p className={css.loading} role="alert">The 3D Earth could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your progress is safe.</p>}

      {age ? (
        <div className={css.read} data-testid="deep-read">
          <h2>Before people</h2>
          <p className={css.k}>{big}</p>
          <p className={css.ago}>{rest.join(' ')}</p>
          <p className={css.age}>{age.name}</p>
          <p className={css.sub}>{age.line}</p>
          <p className={css.last}><span>Where the land lay is a sketch, drawn from published maps. {deep! < -750e6 && 'For this age nobody knows: the coasts are made up.'}</span></p>
        </div>
      ) : (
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
      )}

      <EarthStory year={y} k={k} shown={load === 'ready' && close !== 'far' && !visit} near={close === 'street'} touch={touch} deep={deep !== null} until={deep !== null ? Infinity : nowYear} fresh={fresh} onVisit={start} />
      {visit && <Descent key={visit.key} visit={visit} phase={phase} when={when} year={y} life={life} onDown={() => setPhase('down')} onBack={() => leave()} />}

      {deep !== null ? (
        <TimeBar value={deepPlace(deep)} stops={deepStops} first="The Earth is born" last="First people" away bubble={when} band={band} marks={marks} hush={!!visit} turn={visit ? undefined : { text: 'Back to the age of people', onClick: () => { setDeep(null); setAt(null); } }}
          label="Look back in time, before there were people. Slide left to go back to the birth of the Earth." valueText={`${when}. ${age!.name}`} onChange={v => { if (visit) leave(true); setTouched(true); setDeep(Math.min(DEEP_END - 1e5, Math.max(DEEP_START, deepYear(v)))); }} />
      ) : (
        <TimeBar value={at === null || now <= 0 ? 1 : at / now} stops={stops} first="First people" last="Now" away={!!past} bubble={past ? yearText(year.year) : 'Slide back in time'} band={band} marks={marks} hush={!!visit} turn={visit ? undefined : { text: 'Before people', onClick: () => { setTouched(true); setDeep(-66.4e6); earthHost().scene?.goTo('earth', 1.5); } }}
          label="Look back in time. Slide left to see the Earth as it was." valueText={`${yearText(year.year)}. Scale ${k.toFixed(3)}`} onChange={v => { if (visit) leave(true); setTouched(true); setAt(v > 0.985 ? null : v * now); }} />
      )}

      <p ref={view} className={css.scale} />
      <p ref={credit} className={css.credit}>Sizes and distances are squeezed to fit. Planet maps: Solar System Scope, CC BY 4.0</p>
      <p className={css.hint} data-off={touched || load !== 'ready' || undefined}>{touch ? 'Drag to turn. Pinch in as far as the streets, or out to the planets.' : 'Drag to turn. Scroll in as far as the streets, or out to the planets.'}</p>
    </section>
  );
}
