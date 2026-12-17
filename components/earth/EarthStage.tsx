'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { EarthAsset } from '@/lib/earth/manifest';
import type { NewsGeo } from '@/lib/news/types';
import { autoRotate, degPerPixel, HOME, layerLayout, lerpView, normalise, pinInLayer, rotateBy, TRANSITION_MS, zoomBy, focusOn, type EarthView } from '@/lib/earth/view';
import css from './Earth.module.css';

/* Shows ONE supplied picture or video, or says honestly that none was supplied. It never draws a stand-in Earth.
   For a flat world map (projection "equirectangular") it adds: slow auto-rotation, drag to rotate, wheel / buttons / keys to zoom,
   an animated "fly to" when `focus` changes, and a cross-fade when the picture changes. Everything respects reduced motion. */

export interface EarthFocus { key: string; lat: number; lon: number; zoom?: number }
const FADE_MS = 600;
const prefersReducedMotion = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function EarthStage({ asset, pins, focus }: { asset: EarthAsset | null; pins: readonly NewsGeo[]; focus?: EarthFocus | null }) {
  // cross-fade: keep the previous picture on screen, fading out, for a moment after the picture changes
  const [shown, setShown] = useState<{ cur: EarthAsset | null; prev: EarthAsset | null }>({ cur: asset, prev: null });
  useEffect(() => {
    if (asset?.id === shown.cur?.id) return;
    queueMicrotask(() => setShown(s => ({ cur: asset, prev: prefersReducedMotion() ? null : s.cur })));
  }, [asset, shown.cur?.id]);
  const prevId = shown.prev?.id;
  useEffect(() => {
    if (!prevId) return;
    const t = window.setTimeout(() => setShown(s => ({ ...s, prev: null })), FADE_MS);
    return () => window.clearTimeout(t);
  }, [prevId]);

  if (!asset && !shown.prev) {
    return (
      <div className={css.stage} role="img" aria-label="No Earth picture has been supplied yet">
        <p className={css.empty}><b>No Earth picture or video has been supplied yet.</b><br />Add files to <code>public/earth/</code> and list them in <code>data/earth/assets.manifest.json</code>. Nothing here is ever generated.</p>
      </div>
    );
  }
  const cur = asset ?? shown.cur;
  return (
    <>
      <div className={css.stageWrap}>
        {shown.prev && shown.prev.id !== cur?.id && <div className={`${css.layerFade}`} aria-hidden="true"><Picture asset={shown.prev} pins={pins} focus={null} interactive={false} /></div>}
        {cur && <Picture key={cur.id} asset={cur} pins={pins} focus={focus ?? null} interactive />}
      </div>
      {cur && <p className={css.caption}>{cur.title}{cur.credit ? ` · ${cur.credit}` : ''}{cur.license ? ` · ${cur.license}` : ''}</p>}
    </>
  );
}

function Picture({ asset, pins, focus, interactive }: { asset: EarthAsset; pins: readonly NewsGeo[]; focus: EarthFocus | null; interactive: boolean }) {
  if (asset.kind === 'video') {
    return <div className={css.stage}><video src={asset.src} poster={asset.poster} controls muted loop playsInline preload="metadata" aria-label={asset.title} /></div>;
  }
  if (asset.projection === 'equirectangular') return <Panorama asset={asset} pins={pins} focus={focus} interactive={interactive} />;
  // eslint-disable-next-line @next/next/no-img-element -- owner-supplied files of unknown size; no remote optimiser involved
  return <div className={css.stage}><img src={asset.src} alt={asset.alt} /></div>;
}

function Panorama({ asset, pins, focus, interactive }: { asset: EarthAsset; pins: readonly NewsGeo[]; focus: EarthFocus | null; interactive: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const view = useRef<EarthView>(HOME);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const flight = useRef<{ from: EarthView; to: EarthView; t0: number } | null>(null);
  const [spinning, setSpinning] = useState(() => !prefersReducedMotion());
  const spin = useRef(spinning);
  const [zoomLabel, setZoomLabel] = useState(1);

  const apply = useCallback(() => {
    const el = layer.current;
    if (!el) return;
    const L = layerLayout(view.current);
    el.style.width = `${L.widthPct}%`;
    el.style.height = `${L.heightPct}%`;
    el.style.transform = `translate(${L.txPct}%, ${L.tyPct}%)`;
  }, []);
  const set = useCallback((v: EarthView) => { view.current = normalise(v); apply(); }, [apply]);

  useEffect(() => { spin.current = spinning; }, [spinning]);
  useEffect(() => { apply(); }, [apply]);

  // the animation loop: auto-rotation and fly-to share one requestAnimationFrame
  useEffect(() => {
    if (!interactive) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const f = flight.current;
      if (f) {
        const t = (now - f.t0) / TRANSITION_MS;
        set(lerpView(f.from, f.to, t));
        if (t >= 1) { flight.current = null; setZoomLabel(Math.round(view.current.zoom * 10) / 10); }
      } else if (spin.current && !drag.current && !document.hidden) {
        set(autoRotate(view.current, dt));
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [interactive, set]);

  // fly to a new focus (a news place). Reduced motion: jump.
  useEffect(() => {
    if (!interactive || !focus) return;
    const to = focusOn(focus.lat, focus.lon, focus.zoom ?? 3);
    if (prefersReducedMotion()) { set(to); queueMicrotask(() => setZoomLabel(Math.round(to.zoom * 10) / 10)); return; }
    flight.current = { from: view.current, to, t0: performance.now() };
  }, [focus, interactive, set]);

  // wheel zoom needs a non-passive listener to stop the page from scrolling
  useEffect(() => {
    const el = stage.current;
    if (!el || !interactive) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); flight.current = null; set(zoomBy(view.current, e.deltaY < 0 ? 1.15 : 1 / 1.15)); setZoomLabel(Math.round(view.current.zoom * 10) / 10); };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [interactive, set]);

  const zoom = (f: number) => { flight.current = null; set(zoomBy(view.current, f)); setZoomLabel(Math.round(view.current.zoom * 10) / 10); };
  const onKey = (e: React.KeyboardEvent) => {
    const step = 10 / view.current.zoom;
    const k = e.key;
    if (k === 'ArrowLeft') set(rotateBy(view.current, -step));
    else if (k === 'ArrowRight') set(rotateBy(view.current, step));
    else if (k === 'ArrowUp') set(rotateBy(view.current, 0, step));
    else if (k === 'ArrowDown') set(rotateBy(view.current, 0, -step));
    else if (k === '+' || k === '=') zoom(1.25);
    else if (k === '-' || k === '_') zoom(1 / 1.25);
    else if (k === '0') { flight.current = null; set(HOME); setZoomLabel(1); }
    else return;
    e.preventDefault();
  };

  const tiles: (0 | 1 | 2)[] = [0, 1, 2];
  return (
    <div className={css.panoStage}>
      <div ref={stage} className={css.stage} role="group" aria-label={`${asset.title}. Drag to rotate, scroll or use plus and minus to zoom.`} tabIndex={interactive ? 0 : -1}
        data-testid="earth-pano" style={{ touchAction: 'none', cursor: interactive ? 'grab' : undefined }}
        onKeyDown={interactive ? onKey : undefined}
        onPointerDown={interactive ? e => { drag.current = { x: e.clientX, y: e.clientY }; flight.current = null; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); } : undefined}
        onPointerMove={interactive ? e => {
          const d = drag.current; const box = stage.current;
          if (!d || !box) return;
          const r = box.getBoundingClientRect();
          const dp = degPerPixel(r.width, r.height, view.current.zoom);
          set(rotateBy(view.current, -(e.clientX - d.x) * dp.lon, (e.clientY - d.y) * dp.lat));
          drag.current = { x: e.clientX, y: e.clientY };
        } : undefined}
        onPointerUp={interactive ? () => { drag.current = null; } : undefined}
        onPointerCancel={interactive ? () => { drag.current = null; } : undefined}>
        <div ref={layer} className={css.pano} style={{ backgroundImage: `url(${asset.src})` }} role="img" aria-label={asset.alt}>
          {tiles.flatMap(tile => pins.map((p, i) => {
            const { leftPct, topPct } = pinInLayer(p.lat, p.lon, tile);
            return <span key={`${tile}-${i}`} className={css.pin} style={{ left: `${leftPct}%`, top: `${topPct}%` }} title={p.region ?? ''} />;
          }))}
        </div>
      </div>
      {interactive && (
        <div className={css.controls} role="toolbar" aria-label="Earth view">
          <button type="button" onClick={() => zoom(1.25)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => zoom(1 / 1.25)} aria-label="Zoom out">−</button>
          <button type="button" onClick={() => setSpinning(s => !s)} aria-pressed={spinning}>{spinning ? 'Pause' : 'Rotate'}</button>
          <button type="button" onClick={() => { flight.current = { from: view.current, to: HOME, t0: performance.now() }; }}>Reset</button>
          <span className={css.zoomLabel} aria-live="off">×{zoomLabel}</span>
        </div>
      )}
    </div>
  );
}
