/* The Earth tab, as the crew sees it: where the world is on screen and how big. Only reads the page (the view's own "Earth,
   12,700 km across" line and its canvas), so the tab needs to know nothing about the crew, and without the tab this is null. */

export interface EarthOnScreen {
  canvas: HTMLElement;
  /** middle of the world in viewport px, and its radius */
  cx: number; cy: number; r: number;
  /** real width of the view, km, and what it looks at */
  km: number; focus: string;
  /** `globe`: the whole ball fits, there is a top to stand on. `space`: planets far apart. `ground`: so close that it is a landscape. */
  scene: 'globe' | 'space' | 'ground';
}

const RADIUS_KM: Record<string, number> = { Earth: 6371, Moon: 1737, 'The Moon': 1737, Mercury: 2440, Venus: 6052, Mars: 3390, Jupiter: 69911, Saturn: 58232, Uranus: 25362, Neptune: 24622, Pluto: 1188, Sun: 696000, 'The Sun': 696000 };
const UNIT: Record<string, number> = { m: 0.001, km: 1, 'million km': 1e6, 'billion km': 1e9 };

/** "Earth, 40,100 km across" → what and how wide. Pure. */
export function parseSpan(text: string): { focus: string; km: number } | null {
  const m = /^(.*), ([\d.,]+) (m|km|million km|billion km) across$/.exec(text.trim());
  if (!m) return null;
  const n = Number(m[2].replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? { focus: m[1], km: n * UNIT[m[3]] } : null;
}

const TAN = Math.tan((20 * Math.PI) / 180); // the tab's camera sees 40° from top to bottom
const ramp = (x: number) => { const t = Math.max(0, Math.min(1, (x - 0.5) / 5.5)); return t * t * (3 - 2 * t); };
/** Radius of the ball on screen, px, from the width of the view. The line under the picture gives the width at the ground when close and
 *  through the middle when far (components/kardashev/scene, `viewKm`), so the height is found first, by halving. Pure. */
export function ballRadius(km: number, radiusKm: number, W: number, H: number): number {
  if (!radiusKm) return 0;
  const want = km / radiusKm / (2 * TAN * (W / H));
  let lo = 0, hi = want + 1;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (m + ramp(m) < want) lo = m; else hi = m; }
  const up = Math.max(1e-6, lo);
  return (Math.tan(Math.asin(1 / (1 + up))) / TAN) * (H / 2);
}

/** How far round from the top (radians) a creature of size `S` has to stand to be wholly on the screen. Pure. */
export const headroom = (e: { cy: number; r: number }, S: number): number => Math.acos(Math.max(-1, Math.min(1, (e.cy - 6) / (e.r + S))));

/** Which of the three it is, from the size of the ball on screen. Pure. */
export function sceneOf(focus: string, r: number, H: number): EarthOnScreen['scene'] {
  if (focus === 'Solar system' || r < H * 0.09) return 'space';
  return r > H * 0.47 ? 'ground' : 'globe';
}

export function readEarth(root: Document = document): EarthOnScreen | null {
  const view = root.getElementById('kardashev-view'), canvas = view?.querySelector('canvas');
  if (!view || !canvas) return null;
  const b = canvas.getBoundingClientRect();
  if (b.width < 80 || b.height < 80) return null;
  for (const p of Array.from(view.querySelectorAll('p'))) {
    const span = parseSpan(p.textContent ?? ''); if (!span) continue;
    const r = ballRadius(span.km, RADIUS_KM[span.focus] ?? 0, b.width, b.height);
    return { canvas, cx: b.left + b.width / 2, cy: b.top + b.height / 2, r, ...span, scene: sceneOf(span.focus, r, b.height) };
  }
  return null;
}
