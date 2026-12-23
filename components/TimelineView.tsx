'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Glyph } from './Glyph';
import type { Engine } from '@/lib/engine';
import { yearText } from '@/lib/kardashev';
import { fitStops, TimeBar } from './space/TimeBar';
import { buildRoad, yearAtRoad } from './timeline3d/model';
import { createTimeScene, type Placed, type TimeScene } from './timeline3d/scene';
import css from './timeline3d/Timeline.module.css';

/* ============================================================================
   TIMELINE — a road through time. The land is the land of its age: ice, then
   grass, fields, towns, lamps. Every find stands beside the road at its real
   recorded date, oldest first, by the central comparator (lib/chronology.ts);
   never one era after another, because real eras overlap. A gate stands where
   an era first appears. What is not found yet is an unnamed post.

   The cards are ordinary buttons, so they can be read and reached without the
   3D picture; without it they simply stand in order.
   ========================================================================== */

const BEHIND = 0.4, SEEN = 21, MOST = 46;

export function TimelineView({
  engine, version, active, focusId, onOpen,
}: {
  engine: Engine; version: number; active: boolean; focusId: string | null; onOpen: (id: string) => void;
}) {
  const road = useMemo(() => buildRoad(engine.db.nodes, id => engine.has(id), id => engine.isMajor(id), engine.db.eras),
    // version: the road fills in as the player finds more
    [engine, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const box = useRef<HTMLDivElement>(null), scene = useRef<TimeScene | null>(null), cards = useRef(new Map<string, HTMLElement>()), gates = useRef(new Map<string, HTMLElement>()), roadNow = useRef(road), head = useRef<HTMLElement>(null), /* cards passing behind the heading step back */ quiet = useRef({ x: 0, y: 0 }), first = useRef(true);
  const [at, setAt] = useState(() => Math.max(0, road.end - 5));
  const [flat, setFlat] = useState(false);
  const [take, setTake] = useState(0);
  const [touched, setTouched] = useState(false);

  /* the cards in sight: great inventions first when there are too many */
  const shown = useMemo(() => {
    if (flat) return road.stops;
    const near = road.stops.filter(p => p.s > at - BEHIND && p.s < at + SEEN);
    return near.length <= MOST ? near : near.filter((p, i) => p.major || i < MOST);
  }, [road, at, flat]);
  const gatesShown = road.gates.filter(g => flat || (g.s > at && g.s < at + SEEN + 3));
  const byId = useMemo(() => new Map(road.stops.map(p => [p.id, p])), [road]);

  const place = useCallback(() => {
    const s = scene.current; if (!s) return; const o: Placed = { x: 0, y: 0, scale: 1, stem: 0, alpha: 1, near: 1 };
    for (const [id, el] of cards.current) {
      const p = byId.get(id); if (!p || !s.project(p.s, p.side, p.lane, p.up, p.major, o)) { if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden'; continue; }
      el.style.visibility = ''; el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) scale(${o.scale.toFixed(4)})`; const half = (p.major ? 112 : 74) * o.scale, tall = (p.major ? 210 : 150) * o.scale; el.style.opacity = (o.x - half < quiet.current.x && o.y - tall < quiet.current.y ? o.alpha * 0.12 : o.alpha).toFixed(2); el.style.zIndex = String(2000 - Math.round(o.near * 10)); el.style.setProperty('--stem', `${o.stem.toFixed(0)}px`);
    }
    for (const g of roadNow.current.gates) { const el = gates.current.get(g.era); if (!el) continue; if (!s.gate(g.s, o)) { el.style.visibility = 'hidden'; continue; } el.style.visibility = ''; el.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0) scale(${o.scale.toFixed(4)})`; const half = g.name.length * 27 * o.scale; el.style.opacity = (o.x - half < quiet.current.x && o.y - 118 * o.scale < quiet.current.y ? o.alpha * 0.1 : o.alpha).toFixed(2); el.style.zIndex = String(2000 - Math.round(o.near * 10)); }
  }, [byId]);
  const placeRef = useRef(place); useEffect(() => { placeRef.current = place; }, [place]);
  useLayoutEffect(() => { place(); }, [shown, place]);

  useEffect(() => {
    if (!active || !box.current) return;
    let last = -1e9;
    const s = createTimeScene(box.current, {
      frame: () => { placeRef.current(); const x = scene.current?.at ?? 0; if (Math.abs(x - last) > 0.3) { last = x; setAt(x); } },
      lost: () => window.setTimeout(() => setTake(t => (t < 3 ? t + 1 : t)), 600),
      idle: () => setTouched(true),
    });
    if (!s) { setFlat(true); return; }
    scene.current = s; s.setRoad(roadNow.current); const end = roadNow.current.end;
    s.travel(Math.max(0, end - 9), true); if (first.current) { first.current = false; s.travel(Math.max(0, end - 5)); }
    s.start();
    return () => { scene.current = null; s.dispose(); };
  }, [active, take]);
  useEffect(() => { roadNow.current = road; scene.current?.setRoad(road); }, [road]);
  // opening an exhibit from elsewhere travels to it
  useEffect(() => { const p = focusId ? byId.get(focusId) : undefined; if (active && p) scene.current?.travel(Math.max(0, p.s - 2.4)); }, [active, focusId]); // eslint-disable-line react-hooks/exhaustive-deps -- only a new exhibit moves the traveller

  const span = Math.max(1, road.end - 2), x = Math.min(1, at / span), here = at + 2;
  const year = yearText(yearAtRoad(road, Math.min(here, road.length)));
  const found = road.stops.length, ahead = road.ahead.length;
  const gate = [...road.gates].reverse().find(g => g.s <= here) ?? road.gates[0];
  useLayoutEffect(() => { const el = head.current; if (!el) return; const read = () => { const t = el.querySelector('h2')!, r = document.createRange(); r.selectNodeContents(t); const w = r.getBoundingClientRect?.().width ?? 0; quiet.current = { x: el.offsetLeft + Math.max(w, Math.min(330, el.offsetWidth)) + 8, y: el.offsetTop + el.offsetHeight + 4 }; }; read(); window.addEventListener('resize', read); return () => window.removeEventListener('resize', read); }, [gate?.era, active, found]);
  const stops = useMemo(() => fitStops(road.gates.map(g => ({ at: Math.min(1, Math.max(0, g.s - 2.4) / span), text: g.name, era: g.era })), 'The beginning', 'Latest'), [road, span]);

  return (
    <section className={`view${active ? ' on' : ''} ${css.root}`} id="v-time" role="tabpanel" aria-label="Timeline" data-flat={flat || undefined}>
      <div ref={box} className={css.stage}>
        <div className={css.cards}>
          {gatesShown.map(g => <div key={g.era} className={css.gate} aria-hidden="true" ref={el => { if (el) gates.current.set(g.era, el); else gates.current.delete(g.era); }}><span>{g.name}</span></div>)}
          {shown.map(p => (
            <button key={p.id} type="button" data-id={p.id} className={css.card} data-major={p.major || undefined} data-sel={p.id === focusId || undefined} onClick={() => { setTouched(true); onOpen(p.id); }}
              ref={el => { if (el) cards.current.set(p.id, el); else cards.current.delete(p.id); }}
              aria-label={`${p.node.n}, ${p.node.date}${p.major ? ', major world invention' : ''}`}>
              <span className={css.face}><Glyph node={p.node} /><b>{p.node.n}</b><i>{p.node.date.length > 44 || /not yet sourced/i.test(p.node.date) ? 'Date not yet certain' : p.node.date}</i></span>
            </button>
          ))}
        </div>
      </div>
      <header ref={head} className={css.read}>
        <h2>{gate?.name ?? 'Timeline'}</h2>
        <p>{found <= 4 ? 'Make something, and it will take its place beside the road.' : `${found.toLocaleString('en-US')} finds along the road, ${ahead.toLocaleString('en-US')} still unnamed`}</p>
      </header>
      {!flat && <TimeBar value={x} stops={stops} first="The beginning" last="Latest" away={x < 0.985} bubble={year} label="Travel along the road of time" valueText={`${year}. ${gate?.name ?? ''}`} onChange={v => { setTouched(true); scene.current?.travel(v * span); }} />}
      {!flat && <p className={css.hint} data-off={touched || undefined}>Scroll to travel through time. Click a card to open it.</p>}
    </section>
  );
}
