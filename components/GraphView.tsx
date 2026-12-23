'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Engine } from '@/lib/engine';
import { svg } from '@/lib/glyphs';
import { createGraphScene, type GraphScene, type GraphTag } from './graph3d/scene';
import { buildSpace, traceOf, usedRoutes, usesOf } from './graph3d/model';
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
   ========================================================================== */

const RAR = { common: 0, uncommon: 1, rare: 2, hidden: 3 } as const;
const names = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

const STARS = 'evo.graph.stars';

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
  const box = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null), scene = useRef<GraphScene | null>(null), fresh = useRef(true);
  const touch = useCoarsePointer();
  const [state, setState] = useState<'ready' | 'none'>('ready');
  const [take, setTake] = useState(0);
  /** Whether the unfound show as points of light. */
  const [stars, setStars] = useState(() => { try { return localStorage.getItem(STARS) === '1'; } catch { return false; } });
  const space = useMemo(() => buildSpace(engine.db.nodes.filter(n => !n.hidden || engine.has(n.id)), engine.db.eras, id => engine.isMajor(id)), [engine, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const routes = useMemo(() => usedRoutes(engine), [engine, version]); // eslint-disable-line react-hooks/exhaustive-deps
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
          const n = t.kind === 'item' ? engine.byId[t.id] : null; el.dataset.kind = t.kind;
          el.innerHTML = t.tile && n ? svg(n) : ''; const b = document.createElement('b'); b.textContent = n ? n.n : engine.db.eras.find(e => e.id === t.id)?.name ?? ''; el.append(b); el.style.display = '';
        }
        if (el.dataset.tone !== t.tone) el.dataset.tone = t.tone;
        if (t.tile) { const s = `${Math.round(t.tile)}px`; if (el.style.getPropertyValue('--s') !== s) el.style.setProperty('--s', s); el.dataset.tile = '1'; } else delete el.dataset.tile;
        const o = String(t.dim); if (el.style.opacity !== o) el.style.opacity = o;
        el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`;
      }
      for (const [k, el] of pool) if (!keep.has(k)) { pool.delete(k); el.style.display = 'none'; idle.push(el); }
    };
    const s = createGraphScene(box.current, space, id => engine.isMajor(id), id => RAR[engine.byId[id]?.rar ?? 'common'] ?? 0, {
      tags,
      hover: (id, x, y) => { const el = tip.current; if (!el) return; const show = id && !engine.has(id); el.style.display = show ? 'block' : 'none'; if (show) { el.style.transform = `translate3d(${x + 14}px, ${y + 14}px, 0)`; el.textContent = `Not found yet. ${engine.db.eras.find(e => e.id === engine.byId[id]?.era)?.name ?? ''}`; } },
      pick: id => { setPicked(id); if (id) open.current(id); },
      lost: () => window.setTimeout(() => setTake(t => (t < 3 ? t + 1 : t)), 600),
    });
    if (!s) { setState('none'); return; }
    scene.current = s; fresh.current = true; s.start();
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __graph?: unknown }).__graph = s;
    return () => { scene.current = null; s.dispose(); host.replaceChildren(); };
  }, [active, engine, space, take]);

  useEffect(() => {
    const ready = new Set(engine.db.nodes.filter(n => !engine.found.has(n.id) && !n.hidden && n.rec?.some(r => r.every(i => engine.holds(i)))).map(n => n.id));
    const s = scene.current; if (!s) return;
    s.setFound(engine.found, routes, ready); if (fresh.current) { fresh.current = false; s.fit(false, true); } // first look: what the player has
  }, [engine, version, routes, space, take]);
  useEffect(() => { scene.current?.setTrace(chosen, trace); if (chosen) scene.current?.flyTo(chosen); }, [chosen, trace, space, take]);
  useEffect(() => { scene.current?.setStars(stars); try { localStorage.setItem(STARS, stars ? '1' : '0'); } catch { /* private window: it simply is not remembered */ } }, [stars, active, space, take]);
  useEffect(() => { if (fitSignal) scene.current?.fit(); }, [fitSignal]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPicked(null); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  const n = chosen ? engine.get(chosen) : null, hidden = space.nodes.length - space.nodes.filter(x => engine.has(x.id)).length;
  const from = trace ? trace.from.map(id => engine.get(id)?.n ?? '').filter(Boolean) : [];
  return (
    <section className={`view${active ? ' on' : ''} ${css.root}`} id="v-graph" role="tabpanel" aria-label="Discovery graph">
      <div ref={box} className={css.stage} />
      <div ref={layer} className={css.tags} aria-hidden="true" />
      <div ref={tip} className={css.tip} />
      {state === 'none' && <p className={css.none} role="alert">The 3D graph could not start. Turn on hardware acceleration in your browser settings, then reload the page. Your finds are safe, and the Archive lists them all.</p>}

      <div className={css.read} aria-live="polite">
        <h2>{n ? n.n : 'Your graph'}</h2>
        {n && trace ? (
          <>
            <p>{from.length ? <>Made from <em>{names(from)}</em></> : 'One of the things you started with, or that came by itself'}</p>
            <p>{trace.into.length ? <>Used directly in <strong>{trace.into.length} {trace.into.length === 1 ? 'find' : 'finds'}</strong>{trace.down.size > trace.into.length && `, and behind ${trace.down.size.toLocaleString('en-US')} in all`}</> : 'Nothing has been made from it yet'}</p>
          </>
        ) : (
          <p>The first materials stand in the middle and time runs outwards. {touch ? 'Pinch to fly in and the crafting lines light up. Tap a find to see its story.' : 'Scroll to fly in and the crafting lines light up. Click a find to see its story.'}</p>
        )}
      </div>
      <div className={css.ctrl}>
        <button type="button" id="g-stars" aria-pressed={stars} onClick={() => setStars(!stars)}>{stars ? 'Hide' : 'Show'} the {hidden.toLocaleString('en-US')} still to be found</button>
        <button type="button" id="g-fit" onClick={() => { setPicked(null); scene.current?.fit(); }}>Whole graph</button>
      </div>
    </section>
  );
}
