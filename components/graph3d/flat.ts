import * as THREE from 'three';

/* THE GRAPH WITHOUT A GRAPHICS CARD. A browser may refuse 3D for a while: the driver was reset, too many pictures are open, hardware
   acceleration is off. The graph is still there then. Same places, same eye, same lines and names; only the drawing is done with a
   pen on a plain canvas. scene.ts keeps everything else, so a click, a drag and a trace work as they always do. */

export interface FlatView {
  pen: CanvasRenderingContext2D; w: number; h: number; camera: THREE.PerspectiveCamera; /** how far the picture is moved aside, share of the width */ side: number;
  pos: Float32Array; /** four numbers for each: found, major, a dice throw of its own, can be made now */ look: Float32Array; tint: Float32Array; mark: Float32Array; found: readonly number[]; isFound: Uint8Array;
  ends: readonly (readonly [number, number])[]; lineMark: Float32Array; rings: readonly { r: number; y: number; colour: string }[];
  at: THREE.Vector3; reach: number; near: number; far: number; trace: number; stars: number; open: number; R: number; /** the height of the disc under a thing */ floor(i: number): number;
}
/** so many unfound things at most: a pen is not a graphics card */
export const MOST_STARS = 7000;
const MOST_LINES = 2600;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x)), step = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const css = (r: number, g: number, b: number) => `rgb(${Math.round(clamp01(r) * 255)},${Math.round(clamp01(g) * 255)},${Math.round(clamp01(b) * 255)})`;

/** Where a point of the world is on the screen; null = behind the eye. Pure. */
export function project(camera: THREE.PerspectiveCamera, w: number, h: number, side: number, x: number, y: number, z: number): { x: number; y: number; z: number } | null {
  const e = camera.matrixWorldInverse.elements, vz = -(e[2] * x + e[6] * y + e[10] * z + e[14]); if (vz < 0.4) return null;
  const px = h / (2 * Math.tan((camera.fov * Math.PI) / 360));
  return { x: w / 2 - side * w + ((e[0] * x + e[4] * y + e[8] * z + e[12]) * px) / vz, y: h / 2 - ((e[1] * x + e[5] * y + e[9] * z + e[13]) * px) / vz, z: vz };
}

export function drawFlat(k: FlatView): void {
  const { pen: g, w, h, pos, look, tint, mark } = k, px = h / (2 * Math.tan((k.camera.fov * Math.PI) / 360)), P = (x: number, y: number, z: number) => project(k.camera, w, h, k.side, x, y, z), of = (i: number) => P(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), tr = k.trace;
  const colour = (i: number, m = 0) => css(tint[i * 3] + (1 - tint[i * 3]) * m, tint[i * 3 + 1] + (0.93 - tint[i * 3 + 1]) * m, tint[i * 3 + 2] + (0.82 - tint[i * 3 + 2]) * m);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050506'; g.fillRect(0, 0, w, h); g.lineCap = 'round';

  // a warm light where it all began
  const mid = P(0, 0, 0); if (mid) { const r = Math.min(w, (k.R * 0.5 * px) / mid.z), f = g.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, Math.max(1, r)); f.addColorStop(0, 'rgba(255,170,90,.2)'); f.addColorStop(0.35, 'rgba(150,100,70,.09)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h); }

  // the ages, ring by ring
  g.lineWidth = 1;
  for (const e of k.rings) {
    g.strokeStyle = e.colour; g.globalAlpha = 0.3 * (1 - 0.5 * tr); g.beginPath(); let on = false;
    for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2, q = P(Math.cos(a) * e.r, e.y, Math.sin(a) * e.r); if (!q) { on = false; continue; } if (on) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); on = true; }
    g.stroke();
  }

  // what is still to be found: points of light. A great catalogue is thinned out, always the same ones, so nothing flickers
  const N = look.length / 4, every = Math.max(1, Math.ceil(N / MOST_STARS)); let last = '';
  for (let i = 0; i < N; i++) {
    const can = look[i * 4 + 3] > 0.5; if (k.isFound[i] || (i % every && !can)) continue; const q = of(i); if (!q || q.x < 0 || q.x > w || q.y < 0 || q.y > h) continue;
    const c = colour(i, 0.34); if (c !== last) { g.fillStyle = c; last = c; } g.globalAlpha = (0.14 + 0.62 * k.stars) * (1 - 0.7 * tr); const r = Math.min(5, Math.max(1.1 + 0.9 * k.stars, (0.17 * px) / q.z)) * (can ? 1.35 : 1); g.fillRect(q.x - r / 2, q.y - r / 2, r, r);
  }

  // stems down to the disc
  g.lineWidth = 1; for (const i of k.found) { const a = of(i), b = P(pos[i * 3], k.floor(i), pos[i * 3 + 2]); if (!a || !b) continue; g.strokeStyle = colour(i); g.globalAlpha = 0.16 * (1 - 0.6 * tr); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }

  // crafting lines, in the colour of what they led to
  const d = (i: number) => Math.hypot(pos[i * 3] - k.at.x, pos[i * 3 + 1] - k.at.y, pos[i * 3 + 2] - k.at.z); let drawn = 0;
  for (let i = 0; i < k.ends.length && drawn < MOST_LINES; i++) {
    const [a, b] = k.ends[i], m = k.lineMark[i] ?? 0, grown = clamp01((k.open - (Math.hypot(pos[b * 3], pos[b * 3 + 2]) / k.R) * 2.6) / 0.9); if (!grown) continue;
    const close = Math.min(d(a), d(b)), near = k.near * (1 - step(k.reach * 0.35, k.reach, close)) * (0.1 + 0.9 * (1 - step(k.reach * 0.3, k.reach * 0.8, close))) * (1 - 0.78 * step(150, 3000, k.found.length)) * (1 - 0.9 * step(26, 120, Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 2] - pos[b * 3 + 2]))), great = look[a * 4 + 1] && look[b * 4 + 1] ? 1 : look[b * 4 + 1] ? 0.45 : 0, base = Math.max(near * 0.7, great * 0.42 * k.far), al = base + ((m ? (m < 1.5 ? 0.95 : 0.62) : base * 0.05) - base) * tr; if (al < 0.02) continue;
    const l = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]), A = of(a), B = of(b), M = P((pos[a * 3] + pos[b * 3]) / 2, (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2 + l * 0.2 + 0.3, (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2); if (!A || !B || !M) continue;
    drawn++; g.globalAlpha = al * grown; g.strokeStyle = m && tr > 0.3 ? (m < 1.5 ? '#ffa854' : '#c4d8f8') : colour(b, 0.12); g.lineWidth = m && tr > 0.3 ? 2.4 : 1.3; g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo(M.x, M.y, B.x, B.y); g.stroke();
  }

  // the finds, far ones first: a cut gem for a great invention, a bead for the rest
  const list: { i: number; x: number; y: number; z: number }[] = []; for (const i of k.found) { const q = of(i); if (q && q.x > -40 && q.x < w + 40 && q.y > -40 && q.y < h + 40) list.push({ i, ...q }); } list.sort((p, q) => q.z - p.z);
  for (const { i, x, y, z } of list) {
    const great = look[i * 4 + 1] > 0.5, m = mark[i], r = Math.min(32, Math.max(((great ? 0.8 : 0.46) * px) / z, great ? 6 : 3.2) * (m ? 1 + 0.35 * tr : 1)) / 2; g.globalAlpha = 1 - (m ? 0 : 0.82) * tr;
    if (great) { const v = (p: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b], n) => (n ? g.lineTo(x + a * r, y + b * r * 1.2) : g.moveTo(x + a * r, y + b * r * 1.2))); g.fill(); }; v([[0, -1], [-0.95, 0], [0, 1]], m > 2.5 ? '#fff' : colour(i, 0.75)); v([[0, -1], [0.95, 0], [0, 1]], colour(i, 0.15)); }
    else { g.fillStyle = m > 2.5 ? '#fff' : colour(i); g.beginPath(); g.arc(x, y, r, 0, 6.284); g.fill(); if (r > 2.5) { g.globalAlpha *= 0.7; g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.32, y - r * 0.36, r * 0.24, 0, 6.284); g.fill(); } }
  }
  g.globalAlpha = 1;
}
