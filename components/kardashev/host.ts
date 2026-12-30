import { prefersReducedMotion } from '@/lib/perf';
import type { Calm } from './quiet';
import { createEarthScene, type EarthScene, type FrameInfo, type TextureUrls } from './scene';

/* ONE Earth for the whole game: one canvas, one GPU context, one set of maps. The Earth tab and the globe reveal take turns showing
   it, so the world a discovery lands on is always the player's own world. */

export const EARTH_TEXTURES: TextureUrls = { day: '/kardashev/day.jpg', water: '/kardashev/water.jpg', elevation: '/kardashev/elevation.jpg', lights: '/kardashev/lights.jpg', clouds: '/kardashev/clouds.jpg' };

interface Holder { id: string; box: HTMLElement; gained?: () => void; lost?: () => void }
const holders: Holder[] = [];

export interface EarthHost {
  canvas: HTMLCanvasElement;
  scene: EarthScene | null;
  /** null when this browser cannot draw it */
  ready: Promise<EarthScene | null>;
  loaded: { n: number; of: number };
  onFrame: ((f: FrameInfo) => void) | null;
  onLoad: ((n: number, of: number) => void) | null;
  onPick: ((origin: string) => void) | null;
  /** going out past the edge of the solar system */
  onEdge: ((az: number, el: number) => void) | null;
  /** what the hand points at on the map of people */
  onPoint: ((at: { lat: number; lon: number; x: number; y: number } | null) => void) | null;
}

let host: EarthHost | null = null;
/** Is the Earth being built ahead of time, with nobody waiting for it? */
const calm: Calm = { on: false };
/** Somebody waits for it now: build the rest in one go. */
export const hurryEarth = (): void => { calm.on = false; };
const lostListeners = new Set<() => void>();
/** Called when the graphics driver dropped the Earth: ask for it again. */
export function onEarthLost(fn: () => void): () => void { lostListeners.add(fn); return () => { lostListeners.delete(fn); }; }
/** The GPU context is gone (driver reset, memory). Throw this Earth away; the next one to need it makes a new one. */
function dropHost(h: EarthHost): void {
  if (host !== h) return;
  host = null; holders.length = 0; h.canvas.remove();
  const s = h.scene; h.scene = null; s?.dispose();
  lostListeners.forEach(fn => fn());
}

/** `ahead`: it is made before anybody asked, so it takes its time. */
export function earthHost(ahead = false): EarthHost {
  if (host) return host;
  calm.on = ahead;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  const h: EarthHost = { canvas, scene: null, ready: Promise.resolve(null), loaded: { n: 0, of: 5 }, onFrame: null, onLoad: null, onPick: null, onEdge: null, onPoint: null };
  h.ready = createEarthScene(canvas, EARTH_TEXTURES, {
    onFrame: f => h.onFrame?.(f),
    onLoad: (n, of) => { h.loaded = { n, of }; h.onLoad?.(n, of); },
    onLost: () => dropHost(h),
    reducedMotion: prefersReducedMotion(),
    onPick: id => h.onPick?.(id),
    onEdge: (az, el) => h.onEdge?.(az, el),
    onPoint: at => h.onPoint?.(at),
    solarMaps: '/kardashev/solar/', calm,
  }).then(s => { if (host !== h) { s.dispose(); return null; } h.scene = s; if (process.env.NODE_ENV !== 'production') (window as unknown as { __earth?: unknown }).__earth = s; return s; }).catch(() => { host = null; return null; }); // a later visit may try again
  host = h;
  return h;
}

/* who shows the canvas: the last to ask has it, and it goes back to the one before when they are done */
export function showEarth(id: string, box: HTMLElement, on: { gained?: () => void; lost?: () => void } = {}): void {
  const top = holders[holders.length - 1];
  if (top?.id === id && top.box === box) return;
  const at = holders.findIndex(x => x.id === id); if (at >= 0) holders.splice(at, 1);
  holders[holders.length - 1]?.lost?.();
  holders.push({ id, box, ...on });
  box.prepend(earthHost().canvas); earthHost().scene?.resize(); on.gained?.();
}
export function hideEarth(id: string): void {
  const at = holders.findIndex(x => x.id === id); if (at < 0) return;
  const wasTop = at === holders.length - 1;
  const [gone] = holders.splice(at, 1); if (!wasTop) return;
  gone.lost?.();
  const next = holders[holders.length - 1];
  if (next && host) { next.box.prepend(host.canvas); host.scene?.resize(); next.gained?.(); } else host?.canvas.remove();
}
