'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { svg } from '@/lib/glyphs';
import { createGraphScene, type GraphEye, type GraphScene, type GraphTag } from './graph3d/scene';
import { nextTry, UNSTEADY_MS } from './graph3d/again';
import { canDraw3D } from './space/stage';
import { spaceOf, traceOf, usedRoutes, usesOf } from './graph3d/model';
import css from './graph3d/Graph.module.css';
import { useCoarsePointer } from '@/lib/useCoarsePointer';

/* ============================================================================
   GRAPH — every discovery as a place in space. The first materials stand in
   the middle and time runs outwards, ring by ring; crafting lines join each
   find to what it was made from. From afar only the great inventions and
   their lines show, so it never turns into a ball of string; fly in and the
   lines around you light up. Open a find and only its own story is left:
   what it came from, and what it led to.

   A button lights up everything still to be found, as nameless points and
   without lines. Entries that are not found are never named. The engine is only read.

   The graph is always there. When the browser has no 3D to give (the driver was
   reset, too many pictures are open, hardware acceleration is off) the same graph
   is drawn with a pen (graph3d/flat.ts), and the 3D picture is asked for again and
   again (graph3d/again.ts) until it comes back, with the eye where it was.
   ========================================================================== */

const RAR = { common: 0, uncommon: 1, rare: 2, hidden: 3 } as const;
const names = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const STARS = 'evo.graph.stars', NO_ROUTES: ReturnType<typeof usedRoutes> = new Map();

export function GraphView({
  engine, version, active, fitSignal, focusId, onTrace, onOpen,
}: {
  engine: Engine;
  /** The engine's change counter. */
  version: number;
  active: boolean;
  /** Bumped by the parent to ask for "frame the current selection" (the ending does this). */
  fitSignal: number;
  /** The open exhibit: its origins and descendants are traced on the graph. */
  focusId: string | null;
  /** A find was chosen here, and its routes are lit. */
  onTrace?: () => void;
  onOpen: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null), scene = useRef<GraphScene | null>(null), fresh = useRef(true), /** made anew under the player's eyes: the view does not move */ stay = useRef(false);
  const touch = useCoarsePointer();
  /** how it is drawn: by the graphics card or by hand. A new object = the picture is made anew. */
  const [how, setHow] = useState<{ byHand: boolean }>({ byHand: false });
  /** when the picture was lost, how often 3D was asked for in vain, and where the eye was */
  const luck = useRef<{ lost: number[]; tries: number; eye: GraphEye | null }>({ lost: [], tries: 0, eye: null });
  /** Whether the unfound show as points of light. */
  const [stars, setStars] = useState(() => { try { return localStorage.getItem(STARS) === '1'; } catch { return false; } });
  const space = useMemo(() => spaceOf(engine), [engine, version]); // eslint-disable-line react-hooks/exhaustive-deps
  // worked out when it is looked at, not at every craft elsewhere: with a full collection it takes a second
  const routes = useMemo(() => (active ? usedRoutes(engine) : NO_ROUTES), [engine, active, active ? version : 0]); // eslint-disable-line react-hooks/exhaustive-deps
  const uses = useMemo(() => usesOf(routes), [routes]);
  /** What the player chose here; the open exhibit until then. Null = nothing traced. */
  const [picked, setPicked] = useState<string | null>(focusId);
  const [seenFocus, setSeenFocus] = useState(focusId);
  if (seenFocus !== focusId) { setSeenFocus(focusId); if (focusId) setPicked(focusId); }
  const chosen = picked && engine.has(picked) && space.at.has(picked) ? picked : null;
  const trace = useMemo(() => (chosen ? traceOf(chosen, routes, uses) : null), [chosen, routes, uses]);
  const open = useRef((id: string) => { onTrace?.(); onOpen(id); }); useEffect(() => { open.current = id => { onTrace?.(); onOpen(id); }; }, [onOpen, onTrace]);

  // the place itself
  useEffect(() => {
    if (!active || !box.current || !layer.current) return;
    const host = layer.current, pool = new Map<string, HTMLElement>(), idle: HTMLElement[] = [];
    const tags = (list: GraphTag[]) => {
      const keep = new Set<string>();
      for (const t of list) {
        const key = `${t.kind}:${t.id}:${t.tile ? 1 : 0}`; keep.add(key);
        let el = pool.get(key);
        if (!el) {
          el = idle.pop() ?? document.createElement('span'); pool.set(key, el); if (!el.parentNode) host.append(el);
          const n = t.kind === 'item' ? engine.get(t.id) : null; el.dataset.kind = t.kind;
          el.innerHTML = t.tile && n ? svg(n) : ''; const b = document.createElement('b'); b.textContent = n ? n.n : engine.db.eras.find(e => e.id === t.id)?.name ?? ''; el.append(b); el.style.display = '';
        }
        if (el.dataset.tone !== t.tone) el.dataset.tone = t.tone;
        if (t.tile) { const s = `${Math.round(t.tile)}px`; if (el.style.getPropertyValue('--s') !== s) el.style.setProperty('--s', s); el.dataset.tile = '1'; } else delete el.dataset.tile;
        const o = String(t.dim); if (el.style.opacity !== o) el.style.opacity = o;
        el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
      }
      for (const [k, el] of pool) if (!keep.has(k)) { pool.delete(k); el.style.display = 'none'; idle.push(el); }
    };
    const s = createGraphScene(box.current, space, id => engine.isMajor(id), id => RAR[engine.get(id)?.rar ?? 'common'] ?? 0, {
      tags,
      hover: (id, x, y) => { const el = tip.current; if (!el) return; const show = id && !engine.has(id); el.style.display = show ? 'block' : 'none'; if (show) { el.style.transform = `translate3d(${x + 14}px, ${y + 14}px, 0)`; el.textContent = `Not found yet. ${engine.db.eras.find(e => e.id === engine.get(id)?.era)?.name ?? ''}`; } },
      pick: id => { setPicked(id); if (id) open.current(id); },
      lost: () => { const l = luck.current; l.lost.push(Date.now()); l.eye = scene.current?.eye() ?? l.eye; setHow({ byHand: true }); },
    }, how.byHand);
    // no 3D this time: by hand, then
    if (!s) { if (!how.byHand) queueMicrotask(() => setHow(h => (h === how ? { byHand: true } : h))); return; }
    scene.current = s; const l = luck.current; fresh.current = !l.eye; stay.current = !!l.eye; if (l.eye) s.look(l.eye); l.eye = null; s.start();
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __graph?: unknown }).__graph = s;
    // by hand: ask for the 3D picture again after a while, sooner when the player comes back to the page. In 3D: after a steady while all is forgiven
    let clock = 0; const again = () => { window.clearTimeout(clock); if (document.hidden) return; if (canDraw3D()) { l.eye = s.eye(); setHow({ byHand: false }); } else { l.tries++; wait(); } }, wait = () => { clock = window.setTimeout(again, nextTry(l.tries, l.lost, Date.now())); }, back = () => { if (!document.hidden) { window.clearTimeout(clock); l.tries = 0; wait(); } };
    if (how.byHand) { wait(); document.addEventListener('visibilitychange', back); } else clock = window.setTimeout(() => { l.tries = 0; l.lost = []; }, UNSTEADY_MS);
    return () => { window.clearTimeout(clock); document.removeEventListener('visibilitychange', back); scene.current = null; s.dispose(); host.replaceChildren(); };
  }, [active, engine, space, how]);

  useEffect(() => {
    if (!scene.current) return; const ready = new Set(engine.makeable().filter(n => !n.hidden).map(n => n.id));
    const s = scene.current; if (!s) return;
    s.setFound(engine.found, routes, ready); if (fresh.current) { fresh.current = false; s.fit(false, true); } // first look: what the player has
  }, [engine, version, routes, space, how]);
  useEffect(() => { scene.current?.setTrace(chosen, trace); if (chosen && !stay.current) scene.current?.flyTo(chosen); stay.current = false; }, [chosen, trace, space, how]);
  useEffect(() => { scene.current?.setStars(stars); try { localStorage.setItem(STARS, stars ? '1' : '0'); } catch { /* private window: it simply is not remembered */ } }, [stars, active, space, how]);
  useEffect(() => { if (fitSignal) scene.current?.fit(); }, [fitSignal]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicked(null); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  const n = chosen ? engine.get(chosen) : null;
  const from = trace ? trace.from.map(id => engine.get(id)?.n ?? '').filter(Boolean) : [];
  return (
    <section className={`view${active ? ' on' : ''} ${css.root}`} id="v-graph" role="tabpanel" aria-label="Discovery graph">
      <div ref={box} className={css.stage} />
      <div ref={layer} className={css.tags} aria-hidden="true" />
      <div ref={tip} className={css.tip} />
      {how.byHand && <p className={css.plain} role="status">Drawn by hand for now. The 3D picture comes back by itself.</p>}

      <div className={css.read} aria-live="polite">
        <h2>{n ? n.n : 'Your graph'}</h2>
        {n && trace ? (
          <>
            <p>{from.length ? <>Made from <em>{names(from)}</em></> : 'One of the things you started with, or that came by itself'}</p>
            <p>{trace.into.length ? <>Used directly in <strong>{trace.into.length} {trace.into.length === 1 ? 'find' : 'finds'}</strong>{trace.down.size > trace.into.length && `, and behind ${trace.down.size.toLocaleString('en-US')} in all`}</> : 'Nothing has been made from it yet'}</p>
            {trace.cut && <p>A long story stands behind it. The nearest part is lit, and one thread all the way back.</p>}
          </>
        ) : (
          <p>The first materials stand in the middle and time runs outwards. {touch ? 'Pinch to fly in and the crafting lines light up. Tap a find to see its story.' : 'Scroll to fly in and the crafting lines light up. Click a find to see its story.'}</p>
        )}
      </div>
      <div className={css.ctrl}>
        <button type="button" id="g-stars" aria-pressed={stars} onClick={() => setStars(!stars)}>{stars ? 'Hide' : 'Show'} what is still to be found</button>
        <button type="button" id="g-fit" onClick={() => { setPicked(null); scene.current?.fit(); }}>Whole graph</button>
      </div>
    </section>
  );
}
