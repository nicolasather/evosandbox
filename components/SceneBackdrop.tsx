'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ALL_ERAS, LAST_KNOWN } from '@/lib/ages';
import type { EraId } from '@/lib/types';
import { overlaysFor } from '@/lib/scenefx/discoveryOverlays';
import { sceneState } from '@/lib/scenefx/state';
import { lowDetail, setQualityPref, subscribeQuality } from '@/lib/perf';
import { retentionBus } from '@/lib/retention/bus';
import { PLACE_IDS } from './scene3d/ids';
import { Scene3D } from './scene3d/Scene3D';

/* ============================================================================
   SCENE BACKDROP — engraved line-art landscapes behind the craft screen.

   Eleven scenes (data/scenes.json), one per stage of the story: savanna, night
   camp, river village, first fields, ancient city, harbour, forge valley,
   observatory, industrial age, electric city, digital frontier. By default the
   scene follows the furthest era reached; the player can also pick one.

   Each scene is stroke-only SVG in the same language as the discovery plates,
   split into <g data-depth> layers that drift with the mouse (parallax) and
   small <g class="drift|sway|twinkle|flicker|rise|flow|spin|blink|bob"> groups
   animated in CSS (app/_fx.css). The JSON is loaded lazily, in its own chunk,
   only once the workspace is on screen.

   `discovered` (optional — the engine's own found-ids set) adds a second,
   much smaller layer on top: marks gated on a specific discovery rather than
   an era, so they keep appearing in every later scene too (lib/scenefx/
   discoveryOverlays.ts). The era picture itself is untouched by this.
   ========================================================================== */

export interface Scene { id: string; name: string; eras: EraId[]; svg: string }

export const SCENE_KEY = 'evo.scene';
export const SCENE_EVENT = 'evo:scene';

let loaded: Scene[] | null = null;
let loading: Promise<Scene[]> | null = null;
export function loadScenes(): Promise<Scene[]> {
  if (loaded) return Promise.resolve(loaded);
  loading ??= import('@/data/scenes.json').then(m => {
    loaded = (m.default as unknown as Scene[]);
    return loaded;
  });
  return loading;
}

/* The 42 additive retention scenes (3 per era, hand-drawn in data/retention/scenes). They are appended AFTER the
   eleven originals, which stay untouched: sceneForEra() still resolves to an original, so nothing changes until the
   player picks one of the new ones in the scene picker. Loaded lazily in their own chunk. */
let loadedAll: Scene[] | null = null;
let loadingAll: Promise<Scene[]> | null = null;
export function loadAllScenes(): Promise<Scene[]> {
  if (loadedAll) return Promise.resolve(loadedAll);
  loadingAll ??= Promise.all([
    loadScenes(),
    import('@/lib/retention/art/scenes.generated'),
    import('@/data/retention/scenes-extra.json'),
  ]).then(([base, art, meta]) => {
    const extra: Scene[] = [];
    for (const m of meta.default as Array<{ id: string; name: string; eras: EraId[] }>) {
      const a = art.ART[m.id];
      if (a) extra.push({ id: m.id, name: m.name, eras: m.eras, svg: a.b });
    }
    loadedAll = [...base, ...extra];
    return loadedAll;
  });
  return loadingAll;
}

export function readScenePref(): string {
  try { return window.localStorage.getItem(SCENE_KEY) || 'auto'; } catch { return 'auto'; }
}
export function saveScenePref(v: string) {
  try { window.localStorage.setItem(SCENE_KEY, v); } catch { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent(SCENE_EVENT, { detail: v }));
}

const subscribePref = (cb: () => void) => {
  window.addEventListener(SCENE_EVENT, cb);
  return () => window.removeEventListener(SCENE_EVENT, cb);
};
/** 'draw' = the player wants the flat drawings instead of the 3D places. */
export const SCENE_MODE_KEY = 'evo.scene.mode';
const readDraw = (): boolean => { try { return window.localStorage.getItem(SCENE_MODE_KEY) === 'draw'; } catch { return false; } };
export const useDrawn = (): boolean => useSyncExternalStore(subscribePref, readDraw, () => false);
function saveDraw(on: boolean) { try { window.localStorage.setItem(SCENE_MODE_KEY, on ? 'draw' : '3d'); } catch { /* storage blocked */ } window.dispatchEvent(new CustomEvent(SCENE_EVENT)); }
/** The player put the background away altogether. */
export const SCENE_OFF_KEY = 'evo.scene.off';
const readOff = (): boolean => { try { return window.localStorage.getItem(SCENE_OFF_KEY) === '1'; } catch { return false; } };
export const useSceneOff = (): boolean => useSyncExternalStore(subscribePref, readOff, () => false);
function saveOff(off: boolean) { try { window.localStorage.setItem(SCENE_OFF_KEY, off ? '1' : '0'); } catch { /* storage blocked */ } window.dispatchEvent(new CustomEvent(SCENE_EVENT)); }
/** Low detail, chosen by the player (lib/perf.ts). */
export const useLowDetail = (): boolean => useSyncExternalStore(subscribeQuality, lowDetail, () => false);
/** The player's scene choice: 'auto' (follow the era) or a scene id. */
function useScenePref(): string {
  return useSyncExternalStore(subscribePref, readScenePref, () => 'auto');
}

export function sceneForEra(scenes: Scene[], era: EraId): Scene {
  // the ages ahead keep the last scene of today
  return scenes.find(s => s.eras.includes(era)) ?? (ALL_ERAS.indexOf(era) >= 0 ? scenes.find(s => s.eras.includes(LAST_KNOWN)) : undefined) ?? scenes[0];
}

/** Deterministic jitter so every animated group runs out of phase. */
function stagger(root: Element, seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  root.querySelectorAll<SVGGElement>('g[class]').forEach((g, i) => {
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0;
    const r = (h % 1000) / 1000;
    g.style.animationDelay = `${-(r * 12 + i * 0.37).toFixed(2)}s`;
    g.style.animationDuration = '';
    if (g.classList.contains('twinkle') || g.classList.contains('blink')) {
      g.style.animationDuration = `${(2.2 + r * 3).toFixed(2)}s`;
    }
  });
}

export function SceneBackdrop({ era, active: open, discovered, shown: visible = true }: {
  era: EraId; active: boolean; discovered?: ReadonlySet<string>;
  /** false: the ground is still bare (a new player before the first find). Turning true draws the land in. */
  shown?: boolean;
}) {
  const off = useSceneOff(), low = useLowDetail();
  const active = open && visible && !off;
  const [scenes, setScenes] = useState<Scene[] | null>(loadedAll);
  const pref = useScenePref();
  const hostRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState<{ a: Scene | null; b: Scene | null; front: 'a' | 'b' }>({ a: null, b: null, front: 'a' });

  useEffect(() => {
    if (!active || scenes) return;
    let alive = true;
    loadAllScenes().then(s => { if (alive) setScenes(s); }).catch(() => { /* backdrop is decoration */ });
    return () => { alive = false; };
  }, [active, scenes]);

  const target = scenes
    ? (pref !== 'auto' && scenes.find(s => s.id === pref)) || sceneForEra(scenes, era)
    : null;

  // crossfade: the new scene goes on the other layer, which becomes the front
  // one (state adjusted during render — React's pattern for derived state)
  const frontScene = shown.front === 'a' ? shown.a : shown.b;
  if (target && frontScene?.id !== target.id) {
    setShown(!frontScene ? { a: target, b: null, front: 'a' }
      : shown.front === 'a' ? { a: shown.a, b: target, front: 'b' } : { a: target, b: shown.b, front: 'a' });
  }

  // the pointer-reactive layer needs to know which picture is in front
  const targetId = target?.id;
  useEffect(() => { if (targetId) sceneState.id = targetId; }, [targetId]);

  // stagger animations whenever a scene is mounted
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    host.querySelectorAll('.scene-layer').forEach(el => stagger(el, el.getAttribute('data-scene') || ''));
    // depth layers: each gets its own travel speed (near = faster, far = slower + hazier)
    host.querySelectorAll<SVGGElement>('g[data-depth]').forEach(g => {
      const d = Math.max(0, Math.min(1.5, parseFloat(g.getAttribute('data-depth') || '0') || 0));
      g.style.setProperty('--d', d.toFixed(2));
    });
  }, [shown]);

  // mouse parallax — layers slide by their depth, eased every frame
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !active || low) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const fine = window.matchMedia?.('(pointer: fine)').matches ?? true;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.08; y += (ty - y) * 0.08;
      sceneState.px = x; sceneState.py = y;
      host.querySelectorAll<SVGGElement>('g[data-depth]').forEach(g => {
        const d = parseFloat(g.getAttribute('data-depth') || '0');
        // moving the pointer up pushes the camera forward: near layers rush past, far ones barely move
        const push = 1 + d * 0.05 * Math.max(0, -y) + d * 0.02 * Math.abs(x);
        g.style.transform = `translate(${(-x * d * 26).toFixed(2)}px, ${(-y * d * 12).toFixed(2)}px) scale(${push.toFixed(4)})`;
      });
      if (Math.abs(tx - x) > 0.002 || Math.abs(ty - y) > 0.002) raf = requestAnimationFrame(tick);
    };
    if (fine) window.addEventListener('pointermove', onMove, { passive: true });
    return () => { window.removeEventListener('pointermove', onMove); if (raf) cancelAnimationFrame(raf); };
  }, [active, low]);

  // the eleven places of the story also exist in 3D; the other drawings do not
  const drawn = useDrawn(), solid = !!target && !drawn && !low && PLACE_IDS.has(target.id);
  const [ready, setReady] = useState(false);
  // a full picture behind them: the pieces and the loose lines of text get a little ground of their own (app/_open-world.css)
  useEffect(() => { document.documentElement.classList.toggle('scene-solid', active && solid && ready); return () => document.documentElement.classList.remove('scene-solid'); }, [active, solid, ready]);
  const layer = (s: Scene | null, which: 'a' | 'b') => s && (
    <svg
      key={`${which}-${s.id}`}
      className={'scene-layer' + (shown.front === which ? ' front' : '')}
      data-scene={s.id}
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" focusable="false"
      // stroke-only markup from our own data file plus our own generated overlay marks — no external input
      dangerouslySetInnerHTML={{ __html: s.svg + (discovered ? overlaysFor(s.id, discovered) : '') }}
    />
  );

  return (
    <div id="scene" ref={hostRef} className={(active ? 'on' : '') + (solid && ready ? ' is3d' : '')} aria-hidden="true">
      {layer(shown.a, 'a')}
      {layer(shown.b, 'b')}
      {(solid || ready) && target && <Scene3D place={solid ? target.id : 'savanna'} active={active && solid} found={discovered} onReady={setReady} />}
    </div>
  );
}

/** Small control on the bench: step through the scenes, or let them follow the era. */
export function ScenePicker({ era }: { era: EraId }) {
  const [scenes, setScenes] = useState<Scene[] | null>(loadedAll);
  const pref = useScenePref(), drawn = useDrawn(), off = useSceneOff(), low = useLowDetail();
  useEffect(() => {
    if (!loadedAll) loadAllScenes().then(setScenes).catch(() => {});
  }, []);
  if (!scenes) return null;

  const ids = ['auto', ...scenes.map(s => s.id)];
  const i = Math.max(0, ids.indexOf(pref));
  const step = (d: number) => {
    const next = ids[(i + d + ids.length) % ids.length];
    saveScenePref(next);
    const sc = scenes.find(x => x.id === next);
    // a manual choice is a real event for the retention layer (auto-follow is not)
    if (sc) retentionBus.emit({ t: 'scene', id: sc.id, era: sc.eras[0], auto: false });
  };
  const current = pref === 'auto' ? sceneForEra(scenes, era) : scenes.find(s => s.id === pref) ?? scenes[0];

  const solid = PLACE_IDS.has(current.id);

  return (
    <div className="scene-pick mono" role="group" aria-label="Background scene">
      {!off && <>
      <button className="sp-btn" onClick={() => step(-1)} aria-label="Previous background">‹</button>
      <span className="sp-name" aria-live="polite">
        <span className="sp-k">{pref === 'auto' ? 'Scene · auto' : 'Scene'}</span>
        <span className="sp-v">{current.name}</span>
      </span>
      <button className="sp-btn" onClick={() => step(1)} aria-label="Next background">›</button>
      {solid && !low && <button className="sp-btn sp-3d" aria-pressed={!drawn} onClick={() => saveDraw(!drawn)} title={drawn ? 'Show this place in 3D' : 'Show the flat drawing (lighter for slow machines)'} aria-label="3D background">3D</button>}
      </>}
      <button className="sp-btn sp-word" aria-pressed={low} onClick={() => setQualityPref(low ? 'auto' : 'low')} title="Low detail: a still, flat background and plainer 3D views. For slow machines." aria-label="Low detail">Low detail</button>
      <button className="sp-btn sp-word" aria-pressed={!off} onClick={() => saveOff(!off)} title={off ? 'Show the background' : 'Hide the background'} aria-label="Background">{off ? 'Background off' : 'Background on'}</button>
    </div>
  );
}
