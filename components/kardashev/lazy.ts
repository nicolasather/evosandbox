/* The Earth is heavy (three.js and 3.5 MB of maps): this is the only door to it that ordinary game code uses. */
type Host = typeof import('./host');
let mod: Host | null = null;
let asked: Promise<boolean> | null = null;

/** Whether this browser could draw it at all. */
export const earthPossible = (): boolean => typeof window !== 'undefined' && 'WebGL2RenderingContext' in window;
let hurry = false;
/** Load it once. Resolves to false when it cannot be drawn. `ahead`: nobody waits for it, so it is built in small pieces (quiet.ts). */
export function loadEarth(ahead = false): Promise<boolean> {
  if (!earthPossible()) return Promise.resolve(false);
  if (!ahead) { hurry = true; mod?.hurryEarth(); }
  return (asked ??= import('./host').then(async m => { if (!mod) m.onEarthLost(() => { asked = null; }); mod = m; return (await m.earthHost(!hurry).ready) !== null; }).catch(() => false).then(ok => { if (!ok) asked = null; return ok; }));
}
/** The module once the Earth is ready to be drawn, else null. */
export const earthModule = (): Host | null => (mod && mod.earthHost().scene ? mod : null);
export function preloadEarth(then?: () => void): void {
  if (!earthPossible()) return;
  const go = () => { void loadEarth(true).then(ok => { if (ok) then?.(); }); };
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(go, { timeout: 4000 }); else window.setTimeout(go, 1500);
}
