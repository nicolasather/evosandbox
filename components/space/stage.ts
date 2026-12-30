import * as THREE from 'three';
import { lowDetail } from '@/lib/perf';
import { Pace } from './pace';
import { damp, clamp } from '@/components/kardashev/rig';

/* What the 3D views share: a canvas that fits its box, a picture that gives up sharpness before smoothness, a clock, and a clean end. */
export interface Stage { renderer: THREE.WebGLRenderer; canvas: HTMLCanvasElement; size: { w: number; h: number }; keep<X extends { dispose(): void }>(x: X): X; start(): void; stop(): void; dispose(): void }

/** The best context the card will give right now. A card that says no to the fast one often still has a plainer one. */
const WAYS: readonly WebGLContextAttributes[] = [{ antialias: true, powerPreference: 'high-performance' }, { antialias: true }, { antialias: false, powerPreference: 'low-power' }];
export function contextOf(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
  for (const how of WAYS) { try { const gl = canvas.getContext('webgl2', how); if (gl) return gl.isContextLost() ? null : gl; } catch { /* the next one */ } }
  return null;
}
/** Would there be a 3D picture if one asked now? The context that is made to find out is given back at once. */
export function canDraw3D(): boolean { const gl = contextOf(document.createElement('canvas')); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return !!gl; }

/** The same stage without a graphics card: a plain canvas and a pen, thirty pictures a second. */
export interface FlatStage extends Omit<Stage, 'renderer'> { pen: CanvasRenderingContext2D }
export function createFlatStage(box: HTMLElement, frame: (t: number, dt: number) => void, opts: { label: string }): FlatStage | null {
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d', { alpha: false }); if (!pen) return null;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); canvas.setAttribute('aria-label', opts.label); canvas.dataset.flat = '';
  box.prepend(canvas);
  const trash: { dispose(): void }[] = [], size = { w: 1, h: 1 }; let raf = 0, last = 0;
  const fit = () => { size.w = box.clientWidth || 1; size.h = box.clientHeight || 1; const d = Math.min(window.devicePixelRatio || 1, lowDetail() ? 1 : 1.5); canvas.width = Math.round(size.w * d); canvas.height = Math.round(size.h * d); pen.setTransform(d, 0, 0, d, 0, 0); };
  const ro = new ResizeObserver(fit); ro.observe(box); fit();
  const loop = (now: number) => { raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; } const ms = now - last; if (ms < 30) return; last = now; frame(now / 1000, Math.min(0.1, ms / 1000)); };
  const api: FlatStage = {
    canvas, size, pen, keep: x => { trash.push(x); return x; },
    start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() { api.stop(); ro.disconnect(); for (const x of trash) x.dispose(); canvas.remove(); },
  };
  return api;
}

/** A graphics part inside the processor: it can draw the 3D views, but not at full size with everything on. */
export function smallCard(gl: WebGL2RenderingContext): boolean {
  try { const x = gl.getExtension('WEBGL_debug_renderer_info'), name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); return /U?HD Graphics|Iris|Vega|Radeon\(TM\) Graphics|Mali|Adreno|PowerVR|SwiftShader|Basic Render/i.test(name); } catch { return false; }
}

export function createStage(box: HTMLElement, frame: (t: number, dt: number) => void, opts: { onLost?: () => void; clear?: string; label: string; /** which view it is: its sharpness is remembered while the page is open */ name?: string; /** begin less sharp on a small graphics card; what it then shows it can do is remembered */ gentle?: boolean; /** asked first when the picture is too slow: drop something costly and say true, or false to have it drawn less sharply */ ease?: (sharp: number) => boolean; /** asked after a long quiet time at full sharpness: take something back and say true */ more?: () => boolean }): Stage | null {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  const gl = contextOf(canvas); if (!gl) return null;
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); canvas.setAttribute('aria-label', opts.label);
  // a card that is just being reset may hand out a context that is dead already: three.js stumbles over it
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true }); } catch { gl.getExtension('WEBGL_lose_context')?.loseContext(); return null; }
  renderer.setClearColor(opts.clear ?? '#050506');
  box.prepend(canvas);
  const trash: { dispose(): void }[] = [], size = { w: 1, h: 1 };
  const top = lowDetail() ? 0.67 : 1; // low detail starts less sharp and stays so
  // what this machine managed last time: a slow one does not have to stumble again every time a view opens
  const memo = `evo.sharp.${opts.name ?? 'view'}`, known = (() => { try { return Number(sessionStorage.getItem(memo)) || (opts.gentle && smallCard(gl) ? 0.55 : 1); } catch { return 1; } })();
  let scale = Math.min(top, Math.max(0.45, known / 0.82 /* one step better than it ended: what was slow may be over */)), raf = 0, last = 0;
  const pace = new Pace(opts.ease ? 30 : 26);
  /* One picture at a time: the next is begun when the card has finished the last. Otherwise a slow card is handed several, and then
     everything stands still until it has caught up. */
  let done: WebGLSync | null = null, since = 0;
  const busy = (now: number) => { if (!done) return false; const s = gl.getSyncParameter(done, gl.SYNC_STATUS); if (s !== gl.SIGNALED && now - since < 250) return true; gl.deleteSync(done); done = null; return false; };
  const fit = () => { size.w = box.clientWidth || 1; size.h = box.clientHeight || 1; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowDetail() ? 1 : 2) * scale); renderer.setSize(size.w, size.h, false); };
  const ro = new ResizeObserver(fit); ro.observe(box); fit();
  const lost = (e: Event) => { e.preventDefault(); api.stop(); opts.onLost?.(); };
  canvas.addEventListener('webglcontextlost', lost);
  const note = () => { try { sessionStorage.setItem(memo, String(scale)); } catch { /* storage blocked */ } };
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
    // a screen of 120 or 144 pictures a second gets every second one: as smooth to the eye, half the work
    if (now - last < 1000 / 95) return;
    if (busy(now)) return;
    const ms = now - last; last = now;
    const how = pace.tick(ms);
    if (how === 'room') { if (scale < top) { pace.tried(); scale = Math.min(top, scale / 0.82); note(); fit(); } else if (opts.more?.()) pace.tried(); }
    else if (how) for (let k = how === 'far behind' ? 3 : 1; k > 0; k--) if (!opts.ease?.(scale) && scale > 0.5) { scale *= 0.82; note(); fit(); }
    frame(now / 1000, Math.min(0.1, ms / 1000));
    if (gl.fenceSync) { done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); since = now; gl.flush(); }
  };
  const api: Stage = {
    renderer, canvas, size, keep: x => { trash.push(x); return x; },
    start() { if (!raf) { pace.settle(); last = performance.now(); raf = requestAnimationFrame(loop); } },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    dispose() { api.stop(); ro.disconnect(); canvas.removeEventListener('webglcontextlost', lost); for (const x of trash) x.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); },
  };
  return api;
}

/** A number that glides to where it is sent. */
export class Glide { v = 0; to: number; constructor(public x: number, public time = 0.18) { this.to = x; } step(dt: number): number { [this.x, this.v] = damp(this.x, this.v, this.to, this.time, dt); return this.x; } set(x: number): void { this.x = this.to = x; this.v = 0; } get still(): boolean { return Math.abs(this.x - this.to) < 1e-4 * (1 + Math.abs(this.to)); } }
export const reducedMotion = (): boolean => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export { clamp };
