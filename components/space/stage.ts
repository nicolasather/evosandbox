import * as THREE from 'three';
import { lowDetail } from '@/lib/perf';
import { Pace } from './pace';
import { damp, clamp } from '@/components/kardashev/rig';

/* What the 3D views share: a canvas that fits its box, a picture that gives up sharpness before smoothness, a clock, and a clean end. */
export interface Stage { renderer: THREE.WebGLRenderer; canvas: HTMLCanvasElement; size: { w: number; h: number }; keep<X extends { dispose(): void }>(x: X): X; start(): void; stop(): void; dispose(): void }

export function createStage(box: HTMLElement, frame: (t: number, dt: number) => void, opts: { onLost?: () => void; clear?: string; label: string; /** which view it is: its sharpness is remembered while the page is open */ name?: string; /** asked first when the picture is too slow: drop something costly and say true, or false to have it drawn less sharply */ ease?: (sharp: number) => boolean; /** asked after a long quiet time at full sharpness: take something back and say true */ more?: () => boolean }): Stage | null {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
  let gl: WebGL2RenderingContext | null = null;
  try { gl = canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' }); } catch { /* none */ }
  if (!gl) return null;
  canvas.tabIndex = 0; canvas.setAttribute('role', 'application'); canvas.setAttribute('aria-label', opts.label);
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true });
  renderer.setClearColor(opts.clear ?? '#050506');
  box.prepend(canvas);
  const trash: { dispose(): void }[] = [], size = { w: 1, h: 1 };
  const top = lowDetail() ? 0.67 : 1; // low detail starts less sharp and stays so
  // what this machine managed last time: a slow one does not have to stumble again every time a view opens
  const memo = `evo.sharp.${opts.name ?? 'view'}`, known = (() => { try { return Number(sessionStorage.getItem(memo)) || 1; } catch { return 1; } })();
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
