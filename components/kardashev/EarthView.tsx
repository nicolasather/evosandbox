'use client';
import { useSight } from '@/lib/story/live';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { kardashev, scaleAt, stateAt, wattsOf, yearAt, yearText } from '@/lib/kardashev';
import { ageAt, AGES, agoText, DEEP_END, DEEP_START, deepPlace, deepYear, eventNow, EVENTS } from '@/lib/kardashev/deep';
import { reason } from '@/lib/kardashev/weigh';
import { liveK, madeBy } from '@/lib/kardashev/live';
import { giftsOf, horizonAt, nextMilestone } from '@/lib/kardashev/rules';
import { earthHost, hideEarth, hurryEarth, onEarthLost, showEarth } from './host';
import { missingFrom } from '@/lib/kardashev/features';
import type { FrameInfo } from './scene';
import { syncEarth } from './sync';
import { BY_ID, spanText } from './worlds';
import { fitStops, TimeBar } from '@/components/space/TimeBar';
import { Crowd } from './Crowd';
import { Descent, type Phase } from './Descent';
import { EarthStory } from './EarthStory';
import { placeThen } from './paleo';
import { ofEntry, ofEvent } from './visit';
import { clockFor, draws, type Visit } from './visit';
import dynamic from 'next/dynamic';
import { isTold, Once } from './Once';
import { PlanetPast, PlanetRead } from './PlanetPast';
import { ACROSS, ageOf, earthLook, END, lookAt, momentAt, momentText, NOW as TODAY_AT, placeOf, pointsOf, planet as planetOf, PLANET_NAME, START } from '@/lib/planets';
import { onRequest, takeRequest } from '@/lib/earth/goto';
import { modelOf } from '@/lib/life/animals';
import { entryOf } from '@/lib/news/chronicle';
import type { GalaxyHandle } from '@/components/galaxy/engine';
import { HeatSign, RoadRead, roadAt, roadYear } from '@/components/galaxy/Road';
import { aheadFrom, aheadPlace, between, nowAt, onBar, pastPlace, REAL_YEAR, TODAY } from '@/lib/galaxy/bar';
import { barrowOf } from '@/lib/kardashev/barrow';
import { trialsOf, waitingAt } from '@/lib/kardashev/trials';
import { lightIn, reach } from '@/lib/galaxy/scale';
import { newEye } from '@/lib/story/eye';
import { STORY_SHOWN } from '@/lib/story/worlds';
import css from './Kardashev.module.css';
import { useCoarsePointer } from '@/lib/useCoarsePointer';

/* Life on Earth: the tree, the bodies, the food webs. A page of its own over the globe, loaded when it is opened. */
/* The animals in 3D, one at a time. */
const AnimalHall = dynamic(() => import('./animals/AnimalHall').then(m => m.AnimalHall), { ssr: false });
/* The whole galaxy at true size: what one sees further out than the solar system. */
const StoryMarks = dynamic(() => import('@/components/story/space/Marks').then(m => m.StoryMarks), { ssr: false });
const GalaxyView = dynamic(() => import('@/components/galaxy/GalaxyView').then(m => m.GalaxyView), { ssr: false });
const Homes = dynamic(() => import('./Homes').then(m => m.Homes), { ssr: false });
const Quiet = dynamic(() => import('./Quiet').then(m => m.Quiet), { ssr: false });
const Scale = dynamic(() => import('../scale/Scale').then(m => m.Scale), { ssr: false });
const Languages = dynamic(() => import('../language/Languages').then(m => m.Languages), { ssr: false });
const LifeLab = dynamic(() => import('./life/LifeLab').then(m => m.LifeLab), { ssr: false });
/** how long a planet's whole time takes to run by */
const RUN_MS = 48_000;

/* THE EARTH TAB: the player's progress as a world, a number and a year. No buttons: drag to turn, scroll from the solar system down to the
   streets or out past the planets to the whole galaxy, click a world to fly there. The bar at the bottom runs from 0 to 3: left of "Now" is the
   player's own past, right of it one possible future, from today to 3, the same bar beside the Earth and out among the stars. It only READS the engine. */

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
const AHEAD: readonly [number, string][] = [[0.732, String(REAL_YEAR)], [1, 'Type I'], [1.5, 'Halfway to a star'], [1.26, 'The first star'], [1.78, 'Many worlds'], [1.05, 'Towns on Mars'], [1.44, 'Blue sky on Mars'], [1.68, 'A green Sahara'], [2, 'Type II'], [1.93, 'Nearly a star']];
const NOBODY: ReadonlySet<string> = new Set();
/** how long the way from today to 2 runs by itself, ms */
const NEAR_MS = 34_000;
/** the road from 2 to 3 on the bar, the most important first */
const ROAD: readonly [number, string][] = [[2.3, 'A thousand stars'], [2.84, 'An arm of the galaxy'], [2.06, 'Nearest stars'], [2.55, 'First clusters']];
/** how long the solar system is shown before the road leads out of it, ms */
const AT_HOME = 3200;
/** how high one stops above a place: low over the Earth of people, higher over the old one, whose ground nobody has seen */
const LOW = 0.055, OVER = 1.05, OLD = 0.5, ABOVE = 0.35;

/** height of the eye, in Earth radii, at which the facts appear (the tab opens at about 2.3) */
const STORY_AT = 2.05;

/** One button to every other place of the tab, so that the globe has the page. */
function Doors({ explore, openNow = false, places, road, onRoad, crowd, onCrowd }: { /** the list is already open: the button was just earned */ openNow?: boolean; /** the button to the other places; without it the Earth, the planets and the stars are still there to watch */ explore: boolean; places: readonly (readonly [string, () => void])[]; road: boolean; onRoad: () => void; /** the map of where people live */ crowd: boolean; onCrowd: (() => void) | null }) {
  const [open, setOpen] = useState(openNow), box = useRef<HTMLElement>(null);
  // the map of where people live is one of the places behind Explore, no button of its own (owner, 01/01/2027)
  const list = onCrowd ? [[crowd ? 'Hide the heat map' : 'Heat map of people', onCrowd] as const, ...places] : places;
  useEffect(() => {
    if (!open) return; const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }, key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); box.current?.querySelector('button')?.focus(); } };
    window.addEventListener('pointerdown', away, true); window.addEventListener('keydown', key, true); return () => { window.removeEventListener('pointerdown', away, true); window.removeEventListener('keydown', key, true); };
  }, [open]);
  return (
    <nav ref={box} className={css.doors} aria-label="More about the Earth and its neighbours" data-testid="earth-doors">
      {explore && <button type="button" aria-expanded={open} onClick={() => setOpen(o => !o)}>Explore</button>}
      {road && <button type="button" onClick={onRoad}>Pause</button>}
      {explore && open && <ul>{list.map(([n, go]) => <li key={n}><button type="button" onClick={() => { setOpen(false); go(); }}>{n}</button></li>)}</ul>}
    </nav>
  );
}

export function EarthView({ engine, version, onOpen, explore = true, openExplore = false }: { openExplore?: boolean; engine: Engine; version: number; onOpen?: (id: string) => void; /** is the Explore button unlocked yet (lib/unlocks) */ explore?: boolean }) {
  const touch = useCoarsePointer();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the engine changes in place; `version` says when
  const live = useMemo(() => liveK(engine), [engine, version]);
  const { model } = live;
  const box = useRef<HTMLDivElement>(null), labels = useRef<HTMLDivElement>(null), view = useRef<HTMLParagraphElement>(null), credit = useRef<HTMLParagraphElement>(null), num = useRef<HTMLSpanElement>(null);
  const [load, setLoad] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [maps, setMaps] = useState(0);
  /** goes up when the graphics driver dropped the Earth and a new one has to be made */
  const [take, setTake] = useState(0);
  const [, setTouched] = useState(false);
  /** how close the eye is to the Earth: the facts beside it come when one comes closer, and change near the ground */
  const [close, setClose] = useState<'far' | 'planet' | 'street'>('far'); const closeNow = useRef<'far' | 'planet' | 'street'>('far');
  /** how far back the player is looking; null = the present */
  const [at, setAt] = useState<number | null>(null);
  /** before people: the year looked at, millions and billions of years back; null = the age of people */
  const [deep, setDeep] = useState<number | null>(null);
  const [visit, setVisit] = useState<Visit | null>(null), [phase, setPhase] = useState<Phase>('fly'), before = useRef<{ at: number | null; deep: number | null } | null>(null);
  const open = useRef(onOpen); useEffect(() => { open.current = onOpen; }, [onOpen]);
  /** the world whose own past is on the page; the Earth only when it is asked for, for its bar tells the player's past */
  const [far, setFar] = useState<string | null>(null), farNow = useRef<string | null>(null), ownEarth = useRef(false), /** the moment to arrive at */ wish = useRef(0), [moment, setMoment] = useState(0), [playing, setPlaying] = useState(false);
  /** a page over the globe: homes in space, the silent sky, or the journey through all sizes */ const [paper, setPaper] = useState<'homes' | 'quiet' | 'scale' | 'languages' | null>(null);
  /** the map of where people live lies over the globe */
  const [crowd, setCrowd] = useState(false);
  const [lab, setLab] = useState<{ species?: string; body?: string } | null>(null), [zoo, setZoo] = useState<{ first?: string } | null>(null);
  const [roadTold, setRoadTold] = useState(() => isTold('road'));
  /** the eye is out among the stars; the stars are there to be shown; on the way there while they load */
  /** the three signals of the story (lib/story): not on the live site yet */ const [signals] = useState(() => (STORY_SHOWN ? newEye() : null));
  const [space, setSpace] = useState(false), [sky, setSky] = useState(false), [wait, setWait] = useState<'' | 'loading' | 'failed'>('');
  /** the road from today to 3: where on it, null = the player's own world; and whether it runs by itself (near: up to 2, beside the Earth) */
  const [ahead, setAhead] = useState<number | null>(null), [road, setRoad] = useState<'' | 'near' | 'home' | 'out'>('');
  const stars = useRef<GalaxyHandle | null>(null), going = useRef<Parameters<GalaxyHandle['enter']>[0] | null>(null), spaceNow = useRef(false), side = useRef({ az: 0, el: 0.42 }), how = useRef<{ far?: boolean; play?: boolean }>({}), roadTimer = useRef(0), idle = useRef(0), words = useRef<HTMLDivElement>(null);

  const now = live.state.k;
  const past = useMemo(() => (at === null || at >= now ? null : madeBy(live, at)), [at, now, live]);
  /* up to 2 on the road ahead, and before the start of a later chapter, the Earth shows what the real world has, or may have, by that year */
  const lens = ahead !== null ? (ahead < 2 ? ahead : null) : at !== null && at < model.startK ? at : null;
  const looks = ahead !== null && ahead >= 2;
  /* past 2 the solar system is a finished one: everything that people can build there stands */
  const all = useMemo<ReadonlySet<string> | null>(() => (looks ? new Set(Array.from(engine.everything(), n => n.id)) : null), [looks, engine]);
  const state = useMemo(() => (lens !== null ? stateAt(model, lens) : past ? kardashev(model, past) : live.state), [lens, past, model, live]);
  const k = past || lens !== null ? Math.max(state.k, 0) : now;
  const lastId = past ? live.order[live.order.findIndex(id => !past.has(id)) - 1] : live.order[live.order.length - 1];
  const why = lastId ? model.why.get(lastId) : undefined;
  const year = yearAt(model, k), y = deep ?? year.year, nowYear = yearAt(model, now).year;

  /* the backdrop pictures lie hidden under this tab: stop them, or they keep animating for nobody (app/_camera.css) */
  useEffect(() => { const de = document.documentElement; de.dataset.earth = 'on'; return () => { delete de.dataset.earth; }; }, []);

  /* out to the galaxy and back. One picture hands over to the other at the same width of space, seen from the same side. */
  const show = (on: boolean) => { spaceNow.current = on; setSpace(on); };
  const goOut = (from: Parameters<GalaxyHandle['enter']>[0]) => {
    setTouched(true); if (spaceNow.current) { if (from.play) stars.current?.play(); else if (from.far) stars.current?.whole(); return; }
    if (stars.current) { going.current = null; setWait(''); show(true); stars.current.enter(from); } else { going.current = from; setWait('loading'); setSky(true); }
  };
  const quit = () => { window.clearTimeout(roadTimer.current); setRoad(''); how.current = {}; going.current = null; setWait(''); if (spaceNow.current) { stars.current?.rest(); show(false); } };
  const comeHome = (az: number, el: number, world?: string) => { stars.current?.rest(); show(false); setRoad(''); const s = earthHost().scene; s?.start(); s?.comeIn(az, el, world); earthHost().canvas.focus({ preventScroll: true }); };
  const leaveSun = useRef(goOut); useEffect(() => { leaveSun.current = f => { side.current = { az: f.az, el: f.el }; const h = how.current; how.current = {}; if (!visit && going.current === null) goOut({ ...f, ...h }); }; });
  /** fly out past the planets first, then on */
  const flyOut = (h: { far?: boolean; play?: boolean }) => { if (spaceNow.current) { goOut({ ...side.current, ...h }); return; } ownEarth.current = false; how.current = h; setSky(true); setTouched(true); earthHost().scene?.leave(); };
  const gotStars = (h: GalaxyHandle | null) => { stars.current = h; h?.setScale(ahead !== null && ahead < 2 ? null : ahead); const g = going.current; if (h && g) { going.current = null; setWait(''); show(true); h.enter(g); } };
  const noStars = () => { const asked = going.current !== null || spaceNow.current; going.current = null; stars.current = null; setRoad(''); setSky(false); if (spaceNow.current) { show(false); const s = earthHost().scene; s?.start(); s?.comeIn(side.current.az, side.current.el); } setWait(asked ? 'failed' : ''); };
  const look3 = (k: number | null) => { if (k !== null && k < 2 && spaceNow.current) { quit(); earthHost().scene?.start(); } setAhead(k); if (road !== '') { window.clearTimeout(roadTimer.current); setRoad(''); stars.current?.pause(); } };
  const pressPlay = () => {
    if (road !== '') { window.clearTimeout(roadTimer.current); setRoad(''); stars.current?.pause(); return; }
    setTouched(true); setAt(null); setDeep(null); const k = ahead === null || ahead >= 2.999 ? (now >= 2.999 ? 2 : aheadFrom(now)) : ahead; setAhead(k);
    // up to 2 beside the Earth and the Sun, then out to the neighbours
    if (k < 2) { if (spaceNow.current) { quit(); earthHost().scene?.start(); } ownEarth.current = false; earthHost().scene?.goTo(k < 1.3 ? 'earth' : 'sun', k < 1.3 ? 1.9 : 7); setRoad('near'); return; }
    stars.current?.setScale(k); if (spaceNow.current) { stars.current?.play(); return; }
    ownEarth.current = false; earthHost().scene?.goTo('sun', 7); toStars.current();
  };
  /** the Sun with its swarm for a moment, then out */
  const toStars = useRef(() => {}); useEffect(() => { toStars.current = () => { setSky(true); setRoad('home'); roadTimer.current = window.setTimeout(() => flyOut({ play: true }), AT_HOME); }; });
  useEffect(() => {
    if (road !== 'near' || !roadTold) return; let k = ahead ?? aheadFrom(now), last = 0, raf = 0, atSun = k >= 1.3;
    const run = (t: number) => {
      raf = requestAnimationFrame(run); if (!last) { last = t; return; } if (t - last < 110) return;
      k = Math.min(2, k + (Math.min(400, t - last) / NEAR_MS) * 1.27); last = t; setAhead(k);
      if (!atSun && k >= 1.3) { atSun = true; earthHost().scene?.goTo('sun', 7); }
      if (k >= 2) { cancelAnimationFrame(raf); toStars.current(); }
    };
    raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it starts where the bar stands and then keeps its own count
  }, [road, roadTold]);
  useEffect(() => { stars.current?.setScale(ahead !== null && ahead < 2 ? null : ahead); }, [ahead]);
  useEffect(() => () => { window.clearTimeout(roadTimer.current); window.clearTimeout(idle.current); }, []);
  useEffect(() => { if (wait !== 'failed') return; const t = window.setTimeout(() => setWait(''), 9000); return () => window.clearTimeout(t); }, [wait]);

  /* the one shared Earth moves in while the tab is open */
  useEffect(() => {
    let dead = false, boxAt = 0, textBox: { x: number; y: number } | null = null; const host = earthHost(); hurryEarth(); const el = box.current!; const cv = host.canvas;
    const onFrame = (f: FrameInfo) => {
      const far = f.wide > 0.35;
      // the stars are fetched when one is on the way out to them, and put away when one has been back for a while
      if (f.out > 0.55) setSky(true);
      if (f.out > 0.2 || going.current) { window.clearTimeout(idle.current); idle.current = 0; } else if (!idle.current && !spaceNow.current) idle.current = window.setTimeout(() => { if (!spaceNow.current && !going.current) setSky(false); }, 30_000);
      const c = f.focus !== 'earth' || far || f.height > (closeNow.current === 'far' ? STORY_AT : STORY_AT * 1.1) ? 'far' : f.height < 0.03 ? 'street' : 'planet'; if (c !== closeNow.current) { closeNow.current = c; setClose(c); }
      const w = f.wide > 0.35 ? null : f.focus === 'earth' ? (ownEarth.current ? 'earth' : null) : planetOf(f.focus) ? f.focus : null; if (w !== farNow.current) { farNow.current = w; setFar(w); setMoment(w ? wish.current : 0); setPlaying(false); if (w) wish.current = 0; }
      if (view.current) { const t = w ? `${PLANET_NAME[w]} is ${ACROSS[w].toLocaleString('en-US')} km across` : `${far ? 'Solar system' : BY_ID.get(f.focus)?.name ?? ''}, ${spanText(f.km)} across`; if (view.current.textContent !== t) view.current.textContent = t; }
      if (credit.current) { const on = f.wide > 0.02 || f.focus !== 'earth' ? '1' : '0'; if (credit.current.style.opacity !== on) credit.current.style.opacity = on; }
      const b = labels.current; if (!b) return;
      // names on the globe stay clear of the words on the left
      if (performance.now() - boxAt > 500) { boxAt = performance.now(); const r = words.current?.firstElementChild?.getBoundingClientRect(), o = b.getBoundingClientRect(); textBox = r && r.width ? { x: r.right - o.left + 10, y: r.bottom - o.top + 10 } : null; }
      f.labels.forEach((l, i) => {
        let n = b.children[i] as HTMLElement | undefined; if (!n) { n = document.createElement('span'); b.append(n); }
        const seen = l.show && !(textBox && l.x < textBox.x && l.y < textBox.y), o = seen ? '1' : '0'; if (n.style.opacity !== o) n.style.opacity = o;
        if (!seen && n.dataset.id === l.id && n.dataset.off) return; // hidden: leave it alone
        if (n.dataset.id !== l.id) n.dataset.id = l.id;
        if (n.textContent !== l.text) n.textContent = l.text;
        n.dataset.kind = l.id.startsWith('o:') ? 'origin' : ''; if (seen) delete n.dataset.off; else n.dataset.off = '1';
        n.style.transform = `translate3d(${l.x.toFixed(1)}px, ${l.y.toFixed(1)}px, 0)`;
      });
      for (let i = f.labels.length; i < b.children.length; i++) (b.children[i] as HTMLElement).style.opacity = '0';
    };
    const used = () => setTouched(true);
    host.onLoad = n => { if (!dead) setMaps(n); };
    host.onPick = id => open.current?.(id); host.onEdge = (az, el) => leaveSun.current({ az, el });
    void host.ready.then(s => {
      if (dead) return; if (!s) { setLoad('failed'); return; }
      syncEarth(s, engine, { instant: true });
      const m = engine.majorsFound().filter(x => x.precision !== 'unlocated').pop();
      s.lookAt(m?.lat ?? 18, m?.lon ?? 25, undefined, true);
      showEarth('tab', el, { gained: () => { host.onFrame = onFrame; s.start(); }, lost: () => { host.onFrame = null; s.stop(); } });
      cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', '3D Earth and solar system. Drag or use the arrow keys to turn, scroll or use plus and minus to zoom, out as far as the whole galaxy, click a planet to fly to it, 0 to come back to the Earth.');
      cv.addEventListener('pointerdown', used); cv.addEventListener('wheel', used, { passive: true });
      setLoad('ready');
    });
    return () => { dead = true; host.onLoad = null; host.onPick = null; host.onEdge = null; cv.removeEventListener('pointerdown', used); cv.removeEventListener('wheel', used); cv.tabIndex = -1; hideEarth('tab'); };
  }, [engine, take]);
  useEffect(() => onEarthLost(() => { setLoad('loading'); setMaps(0); window.setTimeout(() => setTake(t => (t < 3 ? t + 1 : t)), 800); }), []);

  /* after a reset of the graphics card the browser refuses 3D to the page for some minutes: ask again until it is allowed */
  useEffect(() => { if (load !== 'failed' || take > 14) return; const t = window.setTimeout(() => setTake(take + 1), 25_000); return () => window.clearTimeout(t); }, [load, take]);

  useEffect(() => {
    if (load !== 'ready') return;
    const s = earthHost().scene; if (s) syncEarth(s, engine, deep !== null ? { made: NOBODY } : lens !== null ? { made: { has: id => (engine.get(id)?.ds ?? Infinity) <= y }, state } : { made: all ?? past ?? undefined });
  }, [engine, version, past, load, deep, all, lens, y, state]);
  useEffect(() => { if (load !== 'ready') return; earthHost().scene?.setTaken(ahead === null || ahead < 2 ? 0 : Math.min(1, lightIn(reach(ahead)) / 1e7) ** 0.4); }, [ahead, load]);

  /* the Earth before people, and what the Earth does by itself at the time on the clock */
  const look = deep === null ? null : ageAt(deep).look;
  useEffect(() => { if (load === 'ready') earthHost().scene?.setOld(deep === null ? null : { age: -deep / 1e6, look: look! }); }, [deep, look, load]);
  const event = visit ? visit.event ?? null : at === null && deep === null && lens === null ? null : eventNow(y), eventKey = event?.id;
  useEffect(() => {
    if (load !== 'ready') return; const s = earthHost().scene, e = EVENTS.find(q => q.id === eventKey); if (!s) return;
    if (!e) { s.event(null); return; } const [lat, lon] = placeThen(e.p[0], e.p[1], -e.y / 1e6); s.event({ k: e.k, name: e.n, lat, lon, z: e.z });
    return () => s.event(null);
  }, [eventKey, load]);

  /* going somewhere: turn the clock, fly there, then down through the clouds */
  const start = (v: Visit) => {
    const s = earthHost().scene; if (!s) return; ownEarth.current = false; setLab(null); setZoo(null); quit(); before.current ??= { at, deep }; setTouched(true);
    // the clock only moves when the thing was not there in the year on view: Jakarta read under 2027 stays in 2027
    const to = clockFor(v, y); let then = deep; if (to !== null) { setAhead(null); if (to < DEEP_END) { then = to; setDeep(to); } else { then = null; setDeep(null); setAt(to >= nowYear ? null : scaleAt(model, to, now)); } }
    const [lat, lon] = then === null ? v.p : placeThen(v.p[0], v.p[1], -then / 1e6);
    // on a phone the words cover the lower half: what happens has to stand above them
    s.visit(v.event && window.innerWidth <= 720 ? lat - 26 : lat, lon, v.event ? OVER : then !== null ? OLD : draws(v) ? LOW : ABOVE); setVisit(v); setPhase('fly');
  };
  useEffect(() => { if (!visit || phase !== 'fly') return; const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; const t = window.setTimeout(() => setPhase(visit.event || !draws(visit) ? 'above' : 'down'), calm ? 0 : visit.event ? 900 : 1900); return () => window.clearTimeout(t); }, [visit, phase]);
  /* a planet through time: the model wears the look of the moment, and the bar can run by itself */
  const goWorld = (id: string, at = 0) => { ownEarth.current = id === 'earth'; wish.current = farNow.current === id ? 0 : at; setTouched(true); setPlaying(false); setMoment(at); setAt(null); setDeep(null); quit(); setAhead(null); earthHost().scene?.goTo(id, id === 'earth' ? 2.2 : id === 'saturn' ? 4.2 : id === 'neptune' || id === 'mars' ? 3.2 : 2.4); };
  const leaveWorld = () => { ownEarth.current = false; setPlaying(false); setMoment(0); earthHost().scene?.goTo(); };
  useEffect(() => {
    if (load !== 'ready' || !far) return; const s = earthHost().scene, p = planetOf(far); if (!s || !p) return;
    if (far !== 'earth') { s.setPast(far, moment === 0 ? null : lookAt(p, moment)); return; }
    const l = moment < 0 ? ageAt(moment * 1e6).look : earthLook(moment); s.setPast('earth', moment === 0 ? null : lookAt(p, moment)); s.setOld(l && moment !== 0 ? { age: moment < 0 ? -moment : 0, look: l } : null);
  }, [far, moment, load]);
  useEffect(() => { if (load !== 'ready' || far) return; const s = earthHost().scene; s?.setPast(null, null); if (deep === null) s?.setOld(null); }, [far, load, deep]);
  useEffect(() => { if (!playing) return; let raf = 0, last = 0, x = placeOf(moment) >= 0.995 ? 0 : placeOf(moment); const run = (t: number) => { raf = requestAnimationFrame(run); if (!last) { last = t; return; } if (t - last < 90) return; x = Math.min(1, x + (t - last) / RUN_MS); last = t; setMoment(x >= 1 ? END : momentAt(x)); if (x >= 1) setPlaying(false); }; raf = requestAnimationFrame(run); return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- it starts where the bar stands and then keeps its own count
  }, [playing]);

  /* somebody elsewhere in the game asked for a place, a world or an animal (lib/earth/goto) */
  const ask = useRef(() => {}); useEffect(() => { ask.current = () => { const r = takeRequest(); if (!r) return; quit(); if (r.kind === 'entry') { const e = entryOf(r.id); if (e) start(ofEntry(e)); } else if (r.kind === 'planet') goWorld(r.id); else if (r.kind === 'event') { const e = EVENTS.find(q => q.id === r.id); if (e) start(ofEvent(e)); } else { const m = modelOf(r.species); if (m) { setLab(null); setZoo({ first: m.id }); } else { setZoo(null); setLab({ species: r.species }); } } }; });
  useEffect(() => { if (load !== 'ready') return; ask.current(); return onRequest(() => ask.current()); }, [load]);
  // the globe rests while a page lies over it
  useEffect(() => { if (!(lab || zoo || space || paper) || load !== 'ready') return; const t = window.setTimeout(() => earthHost().scene?.stop(), 800); return () => { window.clearTimeout(t); earthHost().scene?.start(); }; }, [lab, zoo, space, paper, load]);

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
  const stops = useMemo(() => fitStops([{ at: nowAt(now), text: 'Your world' }, ...(between(now) ? [{ at: aheadPlace(TODAY, now), text: String(REAL_YEAR) }] : []), ...[[2, 'Type II'], [1, 'Type I']].filter(([q]) => (q as number) > aheadFrom(now)).map(([q, text]) => ({ at: aheadPlace(q as number, now), text: text as string })), ...ROAD.filter(([q]) => q > aheadFrom(now)).map(([q, text]) => ({ at: aheadPlace(q, now), text })), ...AHEAD.slice(2).filter(([q]) => q > aheadFrom(now) && q !== 2).map(([q, text]) => ({ at: aheadPlace(q, now), text })), ...(now > 0 ? [...AHEAD.filter(a => (a[0] === 1 || a[0] === 2) && a[0] < now * 0.98).map(a => ({ at: a[0] / now, text: a[1] })), ...ROAD.filter(([q]) => q < now * 0.98).map(([q, text]) => ({ at: q / now, text })), ...AHEAD.slice(0, 3).filter(a => a[0] !== 1 && a[0] < now * 0.98).map(a => ({ at: a[0] / now, text: a[1] })), ...model.history.filter(h => h.label).map(h => ({ at: h.k / now, text: h.label! })), ...AHEAD.slice(3).filter(a => a[0] !== 2 && a[0] < now * 0.98).map(a => ({ at: a[0] / now, text: a[1] }))].map(q => ({ ...q, at: q.at * nowAt(now) })) : [])], 'First people', now >= 2.999 ? 'Your world: Type III' : 'Type III'), [model, now]);
  const gone = useMemo(() => (past ? missingFrom(state, live.state) : []), [past, state, live]);

  /* what the scale does next. How many things come, never which: undiscovered names stay hidden (lib/engine.ts). */
  const next = useMemo(() => { const m = nextMilestone(now); return { ...m, count: giftsOf(m, model, { has: id => !!engine.get(id), get: id => engine.get(id) }, live.found).length }; }, [now, model, engine, live]);
  const limit = horizonAt(now);
  const { trials, wait3 } = useMemo(() => { const list = trialsOf(live.found), t = past || model.startK >= 1 || !model.items.has('nuclear_test_ban') ? null : waitingAt(live.found); return { trials: list, wait3: t && now >= t.k - 1e-9 ? list.find(x => x.id === t.id) ?? null : null }; }, [past, model, live, now]);
  const small = useMemo(() => barrowOf(past ?? live.found, model.startK >= 2 ? 6 : model.startK > 0 ? 5 : 0), [past, live, model]);
  const deepStops = useMemo(() => fitStops(AGES.slice(1).sort((a, b) => FIRST.indexOf(b.name) - FIRST.indexOf(a.name)).map(a => ({ at: deepPlace(a.year), text: a.name })), 'The Earth is born', 'First people'), []);
  const old = deep !== null;
  const marks = useMemo(() => (old ? EVENTS.filter(e => e.y < DEEP_END).map(e => ({ id: e.id, at: deepPlace(e.y), text: e.n })) : now <= 0 ? [] : EVENTS.filter(e => e.y >= DEEP_END && e.y <= nowYear).map(e => ({ id: e.id, at: pastPlace(scaleAt(model, e.y, now), now), text: e.n })).filter((m, i, l) => i === 0 || m.at - l[i - 1].at > 0.004)), [old, model, now, nowYear]);
  const band = useMemo(() => { if (!visit || visit.from === undefined || visit.to === undefined || visit.event) return undefined; const place = (q: number) => (deep !== null ? deepPlace(q) : pastPlace(scaleAt(model, q, now), now)); return { from: place(visit.from), to: place(visit.to), text: 'It lived then' }; }, [visit, deep, model, now]);
  const age = deep !== null ? ageAt(deep) : null, when = deep !== null ? agoText(deep) : yearText(y), [big, ...rest] = when.split(' ');
  const whenText = (q: number) => (q < DEEP_END ? agoText(q) : yearText(q)), life = visit?.beast && visit.from !== undefined && visit.to !== undefined && !visit.guess ? (visit.to > 2025 ? `Alive since ${whenText(visit.from)}` : `Lived from ${whenText(visit.from)} to ${whenText(visit.to)}`) : undefined;
  const name = lastId ? engine.get(lastId)?.n : undefined;
  const world = far && !visit ? planetOf(far) ?? null : null, planetStops = useMemo(() => (world ? fitStops([{ at: TODAY_AT, text: 'Today' }, ...world.ages.slice(1).filter(a => a.at !== 0).map(a => ({ at: placeOf(a.at), text: a.n }))], 'Birth of the Sun', 'End of the Sun') : []), [world]), planetMarks = useMemo(() => (world ? pointsOf(world).map(g => ({ id: `${g[0].at}${g[0].n}`, at: placeOf(g[0].at), text: g.map(e => e.n).join(', ') })) : []), [world]);
  const yearLine = year.forecast ? `Around ${yearText(year.year)}, ${k < 1 ? 'if Type I comes in 2371, as one study reckons' : k < 2 ? 'if a whole star takes some 3,200 years from 1964, as Kardashev reckoned' : 'a galaxy may take 100,000 to a million years'}` : !past && now >= model.todayK - 1e-9 ? 'The real world today' : `Like the real world around ${yearText(year.year)}`;

  /* where people live: from the first of them on, on the Earth, and not while something else is being shown */
  const crowdYear = ahead !== null && ahead >= 2 ? yearAt(model, ahead).year : y, mayCrowd = load === 'ready' && deep === null && !visit && !world && !lab && !zoo && !space && !paper, crowded = crowd && mayCrowd;
  const pressCrowd = () => { setTouched(true); setCrowd(o => !o); if (!crowd) { ownEarth.current = false; earthHost().scene?.goTo('earth', 1.9); } };
  useSight('jupiter', load === 'ready' && world?.id === 'jupiter'); useSight('snow', load === 'ready' && deep !== null && deep > -717e6 && deep < -635e6);
  const doors = load === 'ready' && !visit && !world && !lab && !zoo && !space && !paper;
  return (
    <section className={`view on ${css.root}`} id="kardashev-view" role="tabpanel" aria-label="Earth" data-past={past || ahead !== null ? '' : undefined} data-visit={visit ? phase : undefined} data-space={space || undefined} data-doors={doors && (explore || road !== '') ? (road ? 'run' : '') : undefined} data-unexplored={!explore || undefined} data-crowd={crowded || undefined}>
      <div ref={box} className={css.stage} />
      <div ref={labels} className={css.labels} aria-hidden="true" />
      {load === 'loading' && <p className={css.loading} role="status">Loading the Earth, {maps} of 5 maps</p>}
      {load === 'failed' && <p className={css.loading} role="alert">The 3D Earth has stopped and will try again by itself in a moment. If it is still away after five minutes, turn on hardware acceleration in your browser settings and reload the page. Your progress is safe.</p>}

      {sky && load === 'ready' && <GalaxyView k={now} lights={Math.min(1, Math.max(0, (now - 0.55) * 5))} shown={space} playing={road !== ''} onHandle={gotStars} onFail={noStars} onPlayPress={pressPlay} onHome={comeHome} onScale={q => setAhead(o => (o === null || Math.abs(o - q) > 0.0012 || q >= 3 ? q : o))} onPlay={on => setRoad(on ? 'out' : '')}
        onSpan={t => { if (view.current && view.current.textContent !== t) view.current.textContent = t; }} beside={() => [words.current?.firstElementChild as HTMLElement | null, document.querySelector<HTMLElement>('[data-testid=earth-story][data-on]:not([data-shut])')]} guest={signals?.guest}>
        {signals && explore && road === '' && <StoryMarks eye={signals} finds={live.found.size} scale={now} onOpen={() => stars.current?.hold(true)} onClose={() => stars.current?.hold(false)} />}
      </GalaxyView>}
      {wait && <p className={css.going} role={wait === 'failed' ? 'alert' : 'status'}>{wait === 'failed' ? 'The stars could not be drawn just now. Wait a moment and go out again.' : 'Loading the stars'}</p>}

      <div ref={words} className={css.words}>
      {ahead !== null && !world ? <RoadRead k={ahead} css={css} /> : world ? <PlanetRead p={world} at={moment} /> : age ? (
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
          <div className={css.lead}><p data-testid="k-year">{yearLine}</p>
            {!past && next.k <= 3 && <p className={css.next} data-testid="k-next">At {next.k.toFixed(1)}: {next.name}.{next.count === 1 ? ' One essential comes by itself.' : next.count > 1 ? ` ${next.count} essentials come by themselves.` : ''}</p>}
          </div>
          {wait3 && <section className={css.trial} data-testid="k-trial"><b>{wait3.name}</b><p>{wait3.line}</p><p>The scale waits at {wait3.k.toFixed(2)} until {wait3.need} things that keep this safe are found: {wait3.held.length} so far. Nothing is lost, and what you find meanwhile counts later.</p></section>}
          <HeatSign k={k} css={css} />
          <p className={css.small} data-testid="k-barrow"><b>Smallest thing handled</b> {small.works} <span>Barrow scale {small.level}</span></p>
          {gone.length > 0 && <p className={css.gone} data-testid="k-gone">{gone.slice(0, 4).map(g => <span key={g}>{g}</span>)}</p>}
          <details className={css.more}><summary>More about this world</summary>
            <p>{power(wattsOf(k))}</p>
            {!past && k >= 0.7 && k < 1 && <p>Four dangers lie between today and Type I: {trials.map(t => `${t.name.toLowerCase()} (${t.done ? 'done' : `at ${t.k.toFixed(2)}`})`).join(', ')}. That few civilizations get past them is a hypothesis, the Great Filter.</p>}
            {!past && Number.isFinite(limit) && <p>Your world can make things from up to {yearText(limit)}.</p>}
            {name && lastId && <p className={css.last}>{name} <b>{gainText(model.gain.get(lastId) ?? 0)}</b>{why && <span>{reason(why)}</span>}</p>}
          </details>
        </div>
      )}
      </div>

      <EarthStory year={ahead !== null && ahead >= 2 ? yearAt(model, ahead).year : y} k={ahead !== null && ahead >= 2 ? ahead : k} shown={load === 'ready' && !visit && !world && !lab && !zoo && !paper && (ahead !== null || (!space && close !== 'far'))} away={ahead !== null} near={close === 'street' && !space} touch={touch} deep={deep !== null} until={deep !== null || ahead !== null || lens !== null ? Infinity : nowYear} fresh={fresh} onVisit={start} onStudy={id => { const m = modelOf(id); if (m) setZoo({ first: m.id }); else setLab({ species: id }); }} />
      {world && <PlanetPast id={world.id} at={moment} year={nowYear} held={live.found} playing={playing} onGo={goWorld} onPlay={() => setPlaying(v => !v)} onClose={leaveWorld} />}
      {crowded && <Crowd year={crowdYear} ready={load === 'ready'} onClose={() => setCrowd(false)} />}
      {doors && <Doors explore={explore} openNow={openExplore} road={road !== ''} onRoad={pressPlay} crowd={crowded} onCrowd={deep === null ? pressCrowd : null} places={[['The animals', () => setZoo({})], ['Life on Earth', () => setLab({})], ['Languages', () => setPaper('languages')], ['The planets through time', () => goWorld('mars')], ['The galaxy', () => flyOut({ far: true })], [road ? 'Pause the road to 3' : 'Play the road to 3', pressPlay], ['The smallest and the largest', () => setPaper('scale')], ['Homes in space', () => setPaper('homes')], ['Why is it so quiet?', () => setPaper('quiet')]]} />}
      {zoo && <AnimalHall key={zoo.first ?? 'all'} first={zoo.first} onFamily={id => { setZoo(null); setLab({ species: id }); }} onInside={id => { setZoo(null); setLab({ body: id }); }} onClose={() => setZoo(null)} />}
      {paper !== null && paper !== 'languages' && <Once key={paper} id={paper} />}{world && !paper && <Once key="planets" id="planets" />}{road !== '' && !roadTold && <Once key="road" id="road" onClose={() => setRoadTold(true)} />}
      {paper === 'languages' && <Languages onClose={() => setPaper(null)} />}
      {paper === 'homes' && <Homes onClose={() => setPaper(null)} />}
      {paper === 'scale' && <Scale onClose={() => setPaper(null)} />}
      {paper === 'quiet' && <Quiet engine={engine} onOpen={onOpen} onClose={() => setPaper(null)} />}
      {lab && <LifeLab engine={engine} species={lab.species} body={lab.body} year={y} onOpen={onOpen} onVisit={start} onModel={id => { setLab(null); setZoo({ first: id }); }} onClose={() => setLab(null)} />}
      {visit && <Descent key={visit.key} visit={visit} phase={phase} when={when} year={y} life={life} onDown={() => setPhase('down')} onBack={() => leave()} />}

      {world ? (
        <TimeBar value={placeOf(moment)} stops={planetStops} first="Birth of the Sun" last="End of the Sun" away={moment !== 0} bubble={momentText(moment)} marks={planetMarks} turn={moment !== 0 ? { text: 'Today', onClick: () => { setPlaying(false); setMoment(0); } } : undefined}
          label={`The time of ${PLANET_NAME[world.id]}, from the birth of the Sun to its end. Slide to see it change.`} valueText={`${momentText(moment)}. ${ageOf(world, moment).n}`} onChange={v => { setPlaying(false); setTouched(true); const m = Math.min(END, Math.max(START, momentAt(v))); setMoment(Math.abs(v - TODAY_AT) < 0.006 ? 0 : m); }} />
      ) : deep !== null ? (
        <TimeBar value={deepPlace(deep)} stops={deepStops} first="The Earth is born" last="First people" away bubble={when} band={band} marks={marks} hush={!!visit} turn={visit ? undefined : { text: 'Back to the age of people', end: true, onClick: () => { setDeep(null); setAt(null); } }}
          label="Look back in time, before there were people. Slide left to go back to the birth of the Earth." valueText={`${when}. ${age!.name}`} onChange={v => { if (visit) leave(true); setTouched(true); setDeep(Math.min(DEEP_END - 1e5, Math.max(DEEP_START, deepYear(v)))); }} />
      ) : (
        <TimeBar value={ahead !== null ? aheadPlace(ahead, now) : at === null || now <= 0 ? nowAt(now) : pastPlace(at, now)} home={nowAt(now)} skip={between(now)} stops={stops} first="First people" last={now >= 2.999 ? 'Your world: Type III' : 'Type III'} away={!!past || ahead !== null} bubble={ahead !== null ? ahead < TODAY + 0.002 ? `The real world, ${REAL_YEAR}` : `${ahead.toFixed(2)}, year ${roadYear(ahead)}` : yearText(year.year)} band={band} marks={marks} hush={!!visit} turn={visit || space ? undefined : { text: 'Before people', lead: true, onClick: () => { setTouched(true); quit(); setAhead(null); setDeep(-66.4e6); earthHost().scene?.goTo('earth', 1.5); } }}
          label="The scale from 0 to 3. Slide left to see your world as it was. Right of it stand the real people of 2027, and then one possible future, up to a whole galaxy." valueText={ahead !== null ? `One possible future, around the year ${roadYear(ahead)}. ${roadAt(ahead).name}. Scale ${ahead.toFixed(3)}` : `${yearText(year.year)}. Scale ${k.toFixed(3)}`} onChange={v => { if (visit) leave(true); setTouched(true); const q = onBar(v, now); setAt(q.past); look3(q.ahead); }} />
      )}

      <p ref={view} className={css.scale} />
      <p ref={credit} className={css.credit}>Sizes and distances are squeezed to fit. Planet maps: Solar System Scope, CC BY 4.0</p>
    </section>
  );
}
