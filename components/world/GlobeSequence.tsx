'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useHasMounted } from '@/lib/useHasMounted';
import type { WorldDirector, Sample } from '@/lib/world/director';
import type { WorldPayload, MajorPayload, EraPayload } from '@/lib/world/moments';
import { drawPlainGlobe, drawOverlay, DEFAULT_STYLE, type OverlayScene, type OverlayStyle } from '@/lib/world/overlay';
import { clamp, distFor, FOV } from '@/lib/world/geo';
import { earthModule, loadEarth } from '@/components/kardashev/lazy';
import { getQuality } from '@/lib/perf';
import type { Certainty } from '@/lib/world/types';

/* ============================================================================
   GLOBE SEQUENCE — the picture: a fullscreen layer with the Earth, its
   markers and the card. It owns no game state. The director says what moment
   is playing and where in it we are; this draws that, every frame, and lets
   the visitor skip it.

   Layers, back to front:  scrim · the player's own Earth (the same 3D model as
   the Earth tab, components/kardashev) · overlay (2D: markers, arc, labels) ·
   card. While the model loads, or where it cannot be drawn, the overlay draws
   a plain disc instead, so the moment still lands.

   The card's opacity and position are written straight to the DOM each frame;
   React only re-renders when a moment starts or ends.
   ========================================================================== */

const CERTAINTY_NOTE: Record<Certainty, string | null> = {
  firm: null,
  regional: 'Region-level origin',
  debated: 'Origin debated',
  multiple: 'Several early centres',
  unknown: 'Origin unknown',
  guess: null,
};

/** How many device pixels per CSS pixel each quality tier may spend. */
const MAX_SCALE = { high: 2, medium: 1.5, low: 1 } as const;

export interface GlobeSequenceProps {
  director: WorldDirector<WorldPayload>;
  /** Called after a skip; `all` is true for Escape (the whole queue was dropped). */
  onSkip?: (all: boolean) => void;
  /** What a discovery did to the Kardashev scale, for its card. */
  scaleOf?: (id: string) => { k: number; gain: number } | null;
}

function announcement(p: WorldPayload | null): string {
  if (!p) return '';
  if (p.kind === 'era') return `Era complete: ${p.eraName}.${p.next ? ` ${p.next.name} is now open.` : ''}`;
  const m = p.major;
  return `Major invention: ${m.name}. ${m.region}. ${m.period}. ${m.fact}`;
}

export function GlobeSequence({ director, onSkip, scaleOf }: GlobeSequenceProps) {
  useSyncExternalStore(director.subscribe, director.getVersion, () => 0);
  const current = director.current;
  const payload = current?.payload ?? null;
  const mounted = useHasMounted();

  const rootRef = useRef<HTMLDivElement>(null);
  const earthBox = useRef<HTMLDivElement>(null);
  const ovCanvas = useRef<HTMLCanvasElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const scene = useRef<{ id: number; scene: OverlayScene } | null>(null);
  const size = useRef({ w: 0, h: 0, scale: 1, cap: 0, quality: getQuality() });
  const perf = useRef({ last: 0, avg: 16, frames: 0, dt: 16 });
  const fly = useRef({ lon: NaN, lat: NaN, t: 0, roll: 0, pitch: 0 });

  /** Size the overlay canvas to the screen. (The Earth sizes itself.) */
  const fit = useCallback(() => {
    const root = rootRef.current, c = ovCanvas.current;
    if (!root || !c) return;
    const w = root.clientWidth, h = root.clientHeight;
    const q = getQuality();
    const cap = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, MAX_SCALE[q]);
    const prev = size.current;
    // the adaptive scale only ever moves down from the cap; a new cap (quality or screen change) starts over
    const scale = prev.cap === cap && prev.scale > 0 ? Math.min(prev.scale, cap) : cap;
    size.current = { w, h, scale, cap, quality: q };
    const cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  }, []);

  /** The overlay scene for the playing moment, built once per moment. */
  const sceneFor = (id: number, p: WorldPayload): OverlayScene => {
    if (scene.current?.id === id) return scene.current.scene;
    let s: OverlayScene;
    if (p.kind === 'major') {
      const m = p.major;
      s = {
        mode: 'major',
        to: { lat: m.lat, lon: m.lon, precision: m.precision, marker: m.marker, name: m.name },
        prev: p.previous && p.previous.precision !== 'unlocated' && !p.first ? { lat: p.previous.lat, lon: p.previous.lon, name: p.previous.name } : null,
        alsoAt: m.alsoAt ?? [],
        dots: p.foundBefore.filter(x => x.precision !== 'unlocated' && x.id !== m.id).map(x => ({ lat: x.lat, lon: x.lon })),
        eraPoints: [],
      };
    } else {
      s = { mode: 'era', to: null, prev: null, alsoAt: [], dots: [], eraPoints: p.points.filter(x => x.precision !== 'unlocated').map(x => ({ lat: x.lat, lon: x.lon })) };
    }
    scene.current = { id, scene: s };
    return s;
  };

  /** One frame. */
  const draw = useCallback((now: number, s: Sample<WorldPayload> | null) => {
    const root = rootRef.current;
    if (!root) return;
    if (!s) { root.dataset.on = 'false'; earthModule()?.hideEarth('reveal'); return; }
    root.dataset.on = 'true';
    if (size.current.w === 0) fit();
    const { w, h } = size.current;
    if (w === 0 || h === 0) return;
    const f = s.frame;
    const p = s.moment.payload;
    const flat = p.flat;

    // adaptive resolution: if frames are slow, spend fewer pixels
    const pf = perf.current;
    if (pf.last) {
      const dt = now - pf.last;
      pf.avg = pf.avg * 0.9 + Math.min(dt, 100) * 0.1;
      if (++pf.frames % 24 === 0 && pf.avg > 30 && size.current.scale > 0.65) { size.current.scale = Math.max(0.65, size.current.scale * 0.8); fit(); }
    }
    pf.dt = pf.last ? now - pf.last : 16;
    pf.last = now;

    // the scrim and the card
    if (scrimRef.current) scrimRef.current.style.opacity = String(f.veil);
    const card = cardRef.current;
    if (card) {
      const a = p.kind === 'era' ? f.title : f.card;
      card.style.opacity = String(a);
      card.style.transform = `translate3d(0, ${((1 - a) * 14).toFixed(1)}px, 0)`;
    }
    const showHint = s.canSkip && !s.skipping ? 1 : 0;
    if (hintRef.current) hintRef.current.style.opacity = String(showHint * f.veil * 0.9);
    if (skipRef.current) skipRef.current.style.opacity = String(showHint * f.veil);

    if (flat) {
      const ctx = ovCanvas.current?.getContext('2d');
      ctx?.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      return;
    }

    const n = p.kind === 'era' ? Math.max(1, p.points.length) : 1;
    const lift = p.kind === 'era' ? clamp(f.light / n, 0, 1) * (0.5 + 0.5 * f.title) * f.veil : 0;
    const vp = { w, h };
    const sc = sceneFor(s.moment.id, p);
    const earth = earthModule();
    const model = earth?.earthHost().scene ?? null;
    const ctx = ovCanvas.current?.getContext('2d') ?? null;
    if (ctx) ctx.setTransform(size.current.scale, 0, 0, size.current.scale, 0, 0);
    const style: OverlayStyle = { ...DEFAULT_STYLE, quality: size.current.quality };

    if (earth && model && earthBox.current) {
      earth.showEarth('reveal', earthBox.current);
      earthBox.current.style.opacity = String(f.veil);
      // the Sun stands a little to the east of the place, so it is in daylight and the relief shows
      const noon = p.kind === 'major' && p.major.precision !== 'unlocated' ? p.major.lon : s.plan.camEnd.lon;
      model.reveal(now / 1000, Math.min(0.5, pf.dt / 1000), { lat: f.cam.lat, lon: f.cam.lon, dist: distFor(f.cam.zoom, vp), fovDeg: (FOV * 180) / Math.PI, shift: f.cam.shift ?? 0, sunLon: noon + 38 });
      if (ctx) drawOverlay(ctx, vp, f.cam, f, sc, style);
    } else if (ctx) {
      drawPlainGlobe(ctx, vp, f.cam, f.veil);
      drawOverlay(ctx, vp, f.cam, f, sc, style, false);
    }

    if (glowRef.current) glowRef.current.style.opacity = String(p.kind === 'era' ? lift * 0.55 : 0);

    // fly-through: bank into the turn, push in as the veil lifts, drift with the pointer.
    // The Earth and the overlay share one transform so the markers stay locked to the globe.
    const fl = fly.current;
    const dtS = Math.max(0.001, Math.min(0.1, (now - fl.t) / 1000));
    let vLon = 0, vLat = 0;
    if (!Number.isNaN(fl.lon) && fl.t) {
      let d = f.cam.lon - fl.lon;
      if (d > 180) d -= 360; else if (d < -180) d += 360;
      vLon = d / dtS; vLat = (f.cam.lat - fl.lat) / dtS;
    }
    fl.lon = f.cam.lon; fl.lat = f.cam.lat; fl.t = now;
    const k = 1 - Math.exp(-dtS * 5);
    fl.roll += (Math.max(-1, Math.min(1, vLon / 60)) * 4.5 - fl.roll) * k;
    fl.pitch += (Math.max(-1, Math.min(1, vLat / 40)) * 1.6 - fl.pitch) * k;
    const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const cs = typeof document !== 'undefined' ? document.getElementById('ground')?.style ?? null : null; // written by components/fx/Cursor
    const mx = still || !cs ? 0 : parseFloat(cs.getPropertyValue('--mx')) || 0;
    const my = still || !cs ? 0 : parseFloat(cs.getPropertyValue('--my')) || 0;
    const dolly = still ? 1 : 1 + (1 - f.veil) * 0.22;
    const tf = still ? '' : `translate3d(${(mx * -10).toFixed(1)}px, ${(my * -7 + fl.pitch * 3).toFixed(1)}px, 0) rotate(${fl.roll.toFixed(2)}deg) scale(${dolly.toFixed(4)})`;
    if (earthBox.current) earthBox.current.style.transform = tf;
    if (ovCanvas.current) ovCanvas.current.style.transform = tf;
  }, [fit]);

  // the clock
  useEffect(() => {
    let raf = 0;
    const loop = (t: number) => {
      raf = 0;
      director.tick(t);
      draw(t, director.sample(t));
      if (director.busy) raf = requestAnimationFrame(loop);
      else draw(t, null);
    };
    const kick = () => {
      if (director.busy) void loadEarth();
      if (!raf && director.busy) raf = requestAnimationFrame(loop);
    };
    const un = director.subscribe(kick);
    kick();
    return () => { un(); if (raf) cancelAnimationFrame(raf); };
  }, [director, draw, mounted]);

  // keep the canvases the size of the screen
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (typeof ResizeObserver === 'undefined') { fit(); return; }
    const ro = new ResizeObserver(() => fit());
    ro.observe(root);
    fit();
    return () => ro.disconnect();
  }, [fit, mounted]);

  // give the Earth back when the page goes
  useEffect(() => () => { earthModule()?.hideEarth('reveal'); }, []);

  // skipping: Space or Enter (this moment), Escape (this moment and everything queued)
  useEffect(() => {
    const doSkip = (all: boolean) => {
      const did = director.skip(performance.now(), all);
      if (did) onSkip?.(all);
      return did;
    };
    const onKey = (ev: KeyboardEvent) => {
      if (!director.playing) return;
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const k = ev.key;
      if (k !== ' ' && k !== 'Enter' && k !== 'Escape' && k !== 'Spacebar') return;
      // the globe is on top: these keys are for it, whatever has focus underneath
      ev.preventDefault(); ev.stopImmediatePropagation();
      doSkip(k === 'Escape');
    };
    const onKeyUp = (ev: KeyboardEvent) => {
      // a button that had focus would otherwise "click" on Space's key-up
      if (director.playing && (ev.key === ' ' || ev.key === 'Spacebar')) { ev.preventDefault(); ev.stopImmediatePropagation(); }
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKeyUp, true); };
  }, [director, onSkip]);

  const onClick = () => {
    if (director.skip(performance.now(), false)) onSkip?.(false);
  };

  const major = payload?.kind === 'major' ? payload : null;
  const era = payload?.kind === 'era' ? payload : null;

  return (
    <>
      <div className="sr" role="status" aria-live="polite">{announcement(payload)}</div>
      {/* on <body>: the merge pane is transformed, which would trap this "fixed" layer under the title bar */}
      {mounted && createPortal(
      <div ref={rootRef} className="wg" data-on="false" data-kind={payload?.kind ?? 'none'} onClick={onClick} aria-hidden={payload ? undefined : true}>
        <div ref={scrimRef} className="wg-scrim" style={{ opacity: 0 }} />
        <div ref={earthBox} className="wg-canvas" aria-hidden="true" />
        <canvas ref={ovCanvas} className="wg-canvas" aria-hidden="true" />
        <div ref={glowRef} className="wg-glow" style={{ opacity: 0 }} aria-hidden="true" />

        {major && <MajorCard key={current!.id} innerRef={cardRef} p={major} scale={major.inspect ? null : scaleOf?.(major.major.id) ?? null} />}
        {era && <EraCard key={current!.id} innerRef={cardRef} p={era} />}

        <button ref={skipRef} type="button" className="wg-skip mono" style={{ opacity: 0 }}
          onClick={e => { e.stopPropagation(); onClick(); }} aria-label="Skip this scene">Skip</button>
        <div ref={hintRef} className="wg-hint mono" style={{ opacity: 0 }} aria-hidden="true">
          Click or press Space to skip · Esc skips all
        </div>
      </div>, document.body)}
    </>
  );
}

function MajorCard({ p, innerRef, scale }: { p: MajorPayload; innerRef: React.RefObject<HTMLDivElement | null>; scale: { k: number; gain: number } | null }) {
  const m = p.major;
  const note = CERTAINTY_NOTE[m.certainty];
  const kicker = p.inspect ? 'World origins' : p.first ? 'First major invention' : 'Major invention';
  const who = [m.period, m.civ].filter(Boolean).join(' · ');
  return (
    <div ref={innerRef} className="wg-card" data-tier={p.tier} style={{ opacity: 0 }}>
      <p className="wg-kicker mono"><i className="wg-pip" aria-hidden="true" />{kicker}</p>
      <h2 className="wg-name">{m.name}</h2>
      <p className="wg-where mono">{m.region}</p>
      <p className="wg-when mono">{who}</p>
      {note && <p className="wg-note mono">{note}</p>}
      <p className="wg-fact">{m.fact}</p>
      {scale && <p className="wg-k mono">Kardashev {scale.k.toFixed(4)} <b>+{scale.gain.toFixed(5)}</b></p>}
      <div className="wg-foot mono">
        <span>{p.eraRequired ? `${p.eraRequired.done} / ${p.eraRequired.required} required · ${p.eraRequired.eraName}` : m.hidden ? 'Hidden major' : 'Optional major'}</span>
        <span>{p.inspect ? 'From your archive' : `Registered · ${p.registered} / ${p.total}`}</span>
      </div>
    </div>
  );
}

function EraCard({ p, innerRef }: { p: EraPayload; innerRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={innerRef} className="wg-card wg-era" style={{ opacity: 0 }}>
      <i className="wg-rays" aria-hidden="true" />
      <p className="wg-kicker mono"><i className="wg-pip" aria-hidden="true" />Era complete</p>
      <h2 className="wg-name wg-era-name">{p.eraName}</h2>
      <i className="wg-rule" aria-hidden="true" />
      {p.blurb && <p className="wg-fact">{p.blurb}</p>}
      <p className="wg-next mono">
        {p.next ? <><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="7" width="10" height="7" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0" /></svg>Unlocked · {p.next.name}</> : 'The last era is complete'}
      </p>
      <div className="wg-foot mono">
        <span>{p.required} / {p.required} required inventions</span>
        <span>{p.regionsRepresented} / {p.regionsTotal} regions</span>
      </div>
    </div>
  );
}
