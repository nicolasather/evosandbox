'use client';
import { useSight } from '@/lib/story/live';
import { useDoors } from '@/lib/story/doors';
import { plain } from '@/lib/words/plain';
import { Count } from './Count';

import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Glyph } from './Glyph';
import type { Engine } from '@/lib/engine';
import { yearText } from '@/lib/kardashev';
import { fitStops, TimeBar } from './space/TimeBar';
import { liveK } from '@/lib/kardashev/live';
import { horizonAt } from '@/lib/kardashev/rules';
import { buildRoad, sureDate, yearAtRoad, type Sign, type Stop } from './timeline3d/model';
import { periodAt } from './timeline3d/periods';
import { createTimeScene, type Placed, type TimeScene } from './timeline3d/scene';
import css from './timeline3d/Timeline.module.css';

/* ============================================================================
   TIMELINE — a road through time. The land, the road under the feet, the light
   and every building belong to the year reached (timeline3d/periods.ts and
   scenery.ts). Only the great finds everybody knows stand beside it
   (data/timeline/vital.json), whether the player has them or not; what is not
   found yet stands under a cloth with a year and never a name, and what the
   player's world cannot make yet is not shown at all. The land and the ages are
   open to everybody, up to the end. Beyond today it follows what the Earth
   tab foretells: signs beside the road say it, each at its year.

   The cards are ordinary buttons, so they can be read and reached without the
   3D picture; without it they simply stand in order.
   ========================================================================== */

const BEHIND = 0.4, SEEN = 21.6;
/* WHERE THE PLAYER LEFT THE ROAD (owner, 01/01/2027): the tab opens there, not at the start and without gliding. Kept as a place beside a find, which stays
   right when new finds lengthen the road; nothing is kept while the player is at the latest end, so that they stay there as the road grows. */
const AT_KEY = 'evo.time.at';
type Road = ReturnType<typeof buildRoad>;
const latestOf = (road: Road) => Math.max(0, road.end - 5);
export function keepPlace(road: Road, s: number) {
  let best: Stop | null = null;
  if (s < latestOf(road) - 0.75 || s > latestOf(road) + 0.75) for (const list of [road.stops, road.ahead]) for (const p of list) if (!best || Math.abs(p.s - s) < Math.abs(best.s - s)) best = p;
  try { if (best) window.localStorage.setItem(AT_KEY, JSON.stringify({ id: best.id, d: Math.round((s - best.s) * 100) / 100 })); else window.localStorage.removeItem(AT_KEY); } catch { /* storage blocked: the road opens at its latest end */ }
}
export function keptPlace(road: Road): number {
  try {
    const k = JSON.parse(window.localStorage.getItem(AT_KEY) ?? 'null') as { id?: unknown; d?: unknown } | null;
    const p = k && typeof k.d === 'number' ? road.stops.find(x => x.id === k.id) ?? road.ahead.find(x => x.id === k.id) : undefined;
    if (p) return Math.min(road.length, Math.max(0, p.s + (k!.d as number)));
  } catch { /* unreadable: the latest end */ }
  return latestOf(road);
}
/** the road of the last visit: laying it out again takes a moment, and nothing on it has changed unless the finds or the reach have */
let laid: { engine: Engine; version: number; reach: number; road: Road } | null = null;
function layRoad(engine: Engine, version: number, reach: number): Road {
  if (!laid || laid.engine !== engine || laid.version !== version || laid.reach !== reach) laid = { engine, version, reach, road: buildRoad(engine.db.nodes, id => engine.has(id), engine.db.eras, reach) };
  return laid.road;
}
/** The year on the road: exact where history is, rounder the further back. */
const yearOn = (y: number) => (y >= 1400 ? y >= 10000 ? Math.floor(y).toLocaleString('en-US') : String(Math.floor(y)) : y >= -1000 ? yearText(Math.round(y / 10) * 10 || 1) : yearText(y));
/** The recorded date when it is a real one and fits on a card, else the year it stands at. */
const dateOf = (p: Stop) => (sureDate(p.node) && p.node.date.length <= 44 ? p.node.date : `${p.year < 1000 ? '≈ ' : ''}${yearOn(p.year)}${p.year >= 1000 ? ' CE' : ''}`);

/** A style is written only when it changes: with forty cards in sight every needless write is paid for in every frame. */
const put = (el: HTMLElement, k: 'opacity' | 'zIndex' | 'visibility', v: string) => { if (el.style[k] !== v) el.style[k] = v; };
const move = (el: HTMLElement, o: Placed) => { el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) scale(${o.scale.toFixed(4)})`; };
const stem = (el: HTMLElement, px: number) => { const v = `${px.toFixed(0)}px`; if (el.dataset.stem !== v) { el.dataset.stem = v; el.style.setProperty('--stem', v); } };
const seenBefore = new WeakSet<Engine>();
type Keep = (id: string, el: HTMLElement | null) => void;
/* memo: while travelling the page redraws many times a second, but a card in sight stays the same card */
const Card = memo(function Card({ p, major, sel, keep, onOpen }: { p: Stop; major: boolean; sel: boolean; keep: Keep; onOpen: (id: string) => void }) {
  return (
    <button type="button" data-id={p.id} className={css.card} data-vital="true" data-sel={sel || undefined} onClick={() => onOpen(p.id)} ref={el => keep(p.id, el)} aria-label={`${p.node.n}, ${dateOf(p)}${major ? ', major world invention' : ''}`}>
      <span className={css.face}><span className={css.art}><Glyph node={p.node} /></span><b>{p.node.n}</b><i>{dateOf(p)}</i></span>
    </button>
  );
});
const Veil = memo(function Veil({ p, keep }: { p: Stop; keep: Keep }) {
  return <div className={css.card} data-veil="true" aria-hidden="true" ref={el => keep(p.id, el)}><span className={css.face}><em>?</em><b>Not found yet</b><i>{yearOn(p.year)}</i></span></div>;
});

const Told = memo(function Told({ p, keep }: { p: Sign; keep: Keep }) {
  return <div className={css.card} data-sign="true" ref={el => keep(p.id, el)}><span className={css.face}><i>{p.year}</i>{p.name && <b>{p.name}</b>}<q>{p.text}</q></span></div>;
});

export function TimelineView({
  engine, version, active, focusId, onOpen,
}: {
  engine: Engine; version: number; active: boolean; focusId: string | null; onOpen: (id: string) => void;
}) {
  const reach = useMemo(() => horizonAt(liveK(engine).state.k), [engine, version]); // eslint-disable-line react-hooks/exhaustive-deps
  // version: the road fills in as the player finds more
  const road = useMemo(() => layRoad(engine, version, reach), [engine, version, reach]);
  const box = useRef<HTMLDivElement>(null), scene = useRef<TimeScene | null>(null), cards = useRef(new Map<string, HTMLElement>()), gates = useRef(new Map<string, HTMLElement>()), roadNow = useRef(road), head = useRef<HTMLElement>(null), /* cards passing behind the heading step back */ quiet = useRef({ x: 0, y: 0 }), heard = useRef(focusId);
  const [at, setAt] = useState(() => keptPlace(road));
  /** back on the road in this visit of the site: no words while it is drawn again, unless that takes long */
  const [back] = useState(() => seenBefore.has(engine));
  const [flat, setFlat] = useState(false);
  const losses = useRef(0);
  const [take, setTake] = useState(0);
  const [drawn, setDrawn] = useState(false);

  const shown = useMemo(() => (flat ? road.stops : road.stops.filter(p => p.s > at - BEHIND && p.s < at + SEEN)), [road, at, flat]);
  const veiled = useMemo(() => (flat ? [] : road.ahead.filter(p => p.s > at - BEHIND && p.s < at + SEEN)), [road, at, flat]);
  const told = useMemo(() => (flat ? [] : road.signs.filter(p => p.s > at - BEHIND && p.s < at + 12)), [road, at, flat]);
  const gatesShown = road.gates.filter(g => flat || (g.s > at && g.s < at + SEEN + 3));
  const byId = useMemo(() => new Map<string, Stop>([...road.stops, ...road.ahead].map(p => [p.id, p])), [road]), signs = useMemo(() => new Map(road.signs.map(p => [p.id, p])), [road]);

  const keep = useCallback<Keep>((id, el) => { if (el) cards.current.set(id, el); else cards.current.delete(id); }, []);
  const opener = useRef(onOpen); useEffect(() => { opener.current = onOpen; }, [onOpen]);
  const open = useCallback((id: string) => { opener.current(id); }, []);
  const place = useCallback(() => {
    const s = scene.current; if (!s) return; const o: Placed = { x: 0, y: 0, scale: 1, stem: 0, alpha: 1, near: 1 };
    for (const [id, el] of cards.current) {
      const g = signs.get(id), p = g ?? byId.get(id); if (!p || !(g ? s.sign(p.s, p.side, o) : s.project(p.s, p.side, o))) { put(el, 'visibility', 'hidden'); continue; }
      put(el, 'visibility', ''); move(el, o); const half = 112 * o.scale, tall = 210 * o.scale;
      put(el, 'opacity', String(Math.round((o.x - half < quiet.current.x && o.y - tall < quiet.current.y ? o.alpha * 0.12 : o.alpha) * 50) / 50)); put(el, 'zIndex', String(2000 - Math.round(o.near * 2))); stem(el, o.stem);
    }
    for (const g of roadNow.current.gates) { const el = gates.current.get(g.era); if (!el) continue; if (!s.gate(g.s, o)) { put(el, 'visibility', 'hidden'); continue; } put(el, 'visibility', ''); move(el, o); const half = g.name.length * 27 * o.scale; el.style.opacity = (o.x - half < quiet.current.x && o.y - 118 * o.scale < quiet.current.y ? o.alpha * 0.1 : o.alpha).toFixed(2); el.style.zIndex = String(2000 - Math.round(o.near * 10)); }
  }, [byId, signs]);
  const placeRef = useRef(place); useEffect(() => { placeRef.current = place; }, [place]);
  useLayoutEffect(() => { place(); }, [shown, veiled, told, place]);

  useEffect(() => {
    if (!active || !box.current) return;
    let last = -1e9; setDrawn(false);
    const host = box.current;
    let off = () => {};
    // building the 3D road takes a second or more: the tab is shown first, with its words, and the road comes after
    const build = () => {
      const s = createTimeScene(host, {
        frame: () => { if (last < -1e8) setDrawn(true); placeRef.current(); const x = scene.current?.at ?? 0; if (Math.abs(x - last) > 0.5) { last = x; setAt(x); } },
        lost: () => window.setTimeout(() => { if (++losses.current > 3) setFlat(true); else setTake(t => t + 1); }, 600), // lost again and again: the plain list, not a dead picture
      });
      if (!s) { setFlat(true); return; }
      scene.current = s; s.setRoad(roadNow.current); seenBefore.add(engine);
      s.travel(keptPlace(roadNow.current), true);
      s.start();
      const keepIt = () => keepPlace(roadNow.current, s.at);
      window.addEventListener('pagehide', keepIt);
      off = () => { window.removeEventListener('pagehide', keepIt); keepIt(); scene.current = null; s.dispose(); };
    };
    let later = 0, raf = 0;
    // a browser without 3D gets the plain list, and there is nothing to wait for
    if (typeof WebGL2RenderingContext === 'undefined') build();
    else raf = requestAnimationFrame(() => { later = window.setTimeout(build, 0); });
    return () => { cancelAnimationFrame(raf); window.clearTimeout(later); off(); };
  }, [active, take, engine]);
  useEffect(() => { roadNow.current = road; scene.current?.setRoad(road); }, [road]);
  // opening an exhibit from elsewhere travels to it
  // not on arrival: the last thing made on the bench is often a very old one, and the player would be pushed back to the start each time
  useEffect(() => { if (heard.current === focusId) return; heard.current = focusId; const p = focusId ? byId.get(focusId) : undefined; if (active && p) scene.current?.travel(Math.max(0, p.s - 2.4)); }, [active, focusId]); // eslint-disable-line react-hooks/exhaustive-deps -- only a new exhibit moves the traveller

  const span = Math.max(1, road.length - 3), x = Math.min(1, at / span), here = at + 2;
  const date = yearAtRoad(road, Math.min(here, road.length)), year = yearOn(date), says = plain(periodAt(date).says);
  useDoors('when sudoku', active);
  useSight('road', active && (drawn || flat) && date > -32_000 && date < -19_000);
  const found = road.stops.length, all = found + road.ahead.length;
  const gate = [...road.gates].reverse().find(g => g.s <= here) ?? road.gates[0];
  useLayoutEffect(() => { const el = head.current; if (!el) return; const read = () => { const t = el.querySelector('h2')!, r = document.createRange(); r.selectNodeContents(t); const w = r.getBoundingClientRect?.().width ?? 0; quiet.current = { x: el.offsetLeft + Math.max(w, Math.min(330, el.offsetWidth)) + 8, y: el.offsetTop + el.offsetHeight + 4 }; }; read(); window.addEventListener('resize', read); return () => window.removeEventListener('resize', read); }, [gate?.era, says, active, found]);
  const stops = useMemo(() => fitStops(road.gates.map(g => ({ at: Math.min(1, Math.max(0, g.s - 2.4) / span), text: g.name, era: g.era })).concat(road.length > 0 && road.years.length && road.years[road.years.length - 1].year > 2060 ? [{ at: Math.max(0, (road.years.find(q => q.year >= 2026)!.s - 2.4) / span), text: 'Today', era: 'today' }] : []).sort((a, b) => (a.era === 'today' ? -1 : b.era === 'today' ? 1 : a.at - b.at)), 'The beginning', 'Latest'), [road, span]);

  return (
    <section className={`view${active ? ' on' : ''} ${css.root}`} id="v-time" role="tabpanel" aria-label="Timeline" data-flat={flat || undefined}>
      <div ref={box} className={css.stage}>
        <div className={css.cards}>
          {gatesShown.map(g => <div key={g.era} className={css.gate} aria-hidden="true" ref={el => { if (el) gates.current.set(g.era, el); else gates.current.delete(g.era); }}><span>{g.name}</span></div>)}
          {told.map(p => <Told key={p.id} p={p} keep={keep} />)}
          {veiled.map(p => <Veil key={p.id} p={p} keep={keep} />)}
          {shown.map(p => <Card key={p.id} p={p} major={engine.isMajor(p.id)} sel={p.id === focusId} keep={keep} onOpen={open} />)}
        </div>
      </div>
      {!flat && !drawn && <p className={css.wait} role="status" data-back={back || undefined}>Laying out three million years…</p>}
      <header ref={head} className={css.read}>
        <h2>{gate?.name ?? 'Timeline'}</h2>
        {!flat && <p className={css.says}>{says}</p>}
        {found > 0 && !flat && <span className={css.meter} aria-hidden="true"><u style={{ width: `${(found / Math.max(1, all)) * 100}%` }} /></span>}
        <p>{found ? <Count key={found} text={`${found} of ${all} great finds`} run={active} /> : 'No great finds yet'}</p>
      </header>
      {!flat && <TimeBar value={x} stops={stops} first="The beginning" last="Latest" away solid bubble={year} label="Travel along the road of time" valueText={`${year}. ${gate?.name ?? ''}`} onChange={v => { scene.current?.travel(v * span); }} />}
    </section>
  );
}
