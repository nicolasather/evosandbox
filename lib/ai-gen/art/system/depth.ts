import { area, boxOf, dOf, inside, parseMarkup, r1, simplify, type Pt, type Shape } from './geom';

/* DEPTH: line weight and tone.
   One light, from the upper left. Five cues, all still stroke-only currentColor (D18):
     1. weight  - outlines are heavy, inner detail is fine; what is nearer (higher data-z) is heavier.
     2. tone    - what is behind (data-z < 0) and fine detail is fainter.
     3. edge    - the side of an outline that faces away from the light gets a thick soft second stroke.
     4. texture - a narrow band inside that edge is shaded with the pattern of the item's material.
     5. hiding  - far strokes stop where a nearer body covers them (`occlude`).
   The result is ordinary markup, so the 2D glyph and Plate3D (2.5D) both read it unchanged. */

export type Material = 'plain' | 'metal' | 'wood' | 'stone' | 'clay' | 'cloth' | 'fur' | 'glass' | 'plant' | 'mesh' | 'circuit';
export interface DepthOptions { material?: Material; seed?: number; shade?: boolean; /** cut far strokes (data-z <= -5) where a nearer outline covers them */ occlude?: boolean }

const L: Pt = [0.62, 0.785];
const BAND = 8;

const attr = (w: number, o: number) => `stroke-width="${r1(w)}"${o < 0.985 ? ` opacity="${Math.round(o * 100) / 100}"` : ''}`;

/** Segments of a closed outline that face away from the light. */
function shadowEdge(poly: Pt[]): Pt[][] {
  const s = area(poly) > 0 ? 1 : -1, out: Pt[][] = [];
  let cur: Pt[] | null = null;
  for (let i = 0; i < poly.length - 1; i++) {
    const [a, b] = [poly[i], poly[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy);
    if (n < 1e-6) continue;
    const facing = ((dy * s) / n) * L[0] + ((-dx * s) / n) * L[1];
    if (facing > 0.35) { if (cur) cur.push(b); else out.push((cur = [a, b])); } else cur = null;
  }
  return out.map(p => simplify(p, 0.3)).filter(p => p.reduce((t, q, i) => (i ? t + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0) > 5);
}

type Run = [Pt, Pt];
/** Lines at `deg`, spaced by `gap`, kept where `keep` says so. */
function hatch(box: number[], deg: number, gap: number, keep: (p: Pt) => boolean, min = 1.6): Run[] {
  const t = (deg * Math.PI) / 180, u: Pt = [Math.cos(t), Math.sin(t)], v: Pt = [-u[1], u[0]];
  const c: Pt = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], R = Math.hypot(box[2] - box[0], box[3] - box[1]) / 2, out: Run[] = [];
  for (let k = -R; k <= R; k += gap) {
    let a: Pt | null = null, b: Pt | null = null;
    for (let s = -R; s <= R + 0.7; s += 0.7) {
      const p: Pt = [c[0] + u[0] * s + v[0] * k, c[1] + u[1] * s + v[1] * k];
      if (s <= R && keep(p)) { a ??= p; b = p; } else { if (a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) >= min) out.push([a, b]); a = b = null; }
    }
  }
  return out;
}
const half = (n: number) => Math.round(n * 2) / 2;   // hatch lines need no finer grid; a coarse one keeps the files small
const runs = (r: Run[]) => r.map(([a, b]) => `M${half(a[0])} ${half(a[1])}l${half(b[0] - a[0])} ${half(b[1] - a[1])}`).join('');

/** The shading band: inside the outline, close to the shadow edge, and not on top of another part. */
function texture(poly: Pt[], others: Pt[][], m: Material, seed: number): string {
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  const free = (p: Pt) => inside(p, poly) && !others.some(o => inside(p, o));
  const band = (d: number) => (p: Pt) => free(p) && !inside([p[0] + L[0] * d, p[1] + L[1] * d], poly);
  const j = (seed % 7) / 10;
  switch (m) {
    case 'metal': return runs(hatch(box, 52, 2.3 + j * 0.4, band(BAND - 1)));
    case 'wood': return runs(hatch(box, box[2] - box[0] > box[3] - box[1] ? 2 : 88, 3 + j, band(BAND + 5), 4));
    case 'cloth': return runs([...hatch(box, 45, 3.6 + j, band(BAND)), ...hatch(box, -45, 3.6 + j, band(BAND))]);
    case 'mesh': return runs([...hatch(box, 0, 4.6 + j, band(BAND + 6)), ...hatch(box, 60, 4.6 + j, band(BAND + 6)), ...hatch(box, 120, 4.6 + j, band(BAND + 6))]);
    case 'glass': return runs(hatch(box, -58, 5, p => free(p) && !inside([p[0] - L[0] * 13, p[1] - L[1] * 13], poly) && inside([p[0] - L[0] * 3, p[1] - L[1] * 3], poly), 4).slice(0, 4));
    case 'plant': return runs(hatch(box, 112, 3.4 + j, band(BAND + 2), 2.4));
    case 'circuit': return runs(hatch(box, 0, 4.4 + j, band(BAND + 4), 3));
    case 'fur': case 'stone': case 'clay': {
      const step = m === 'fur' ? 3.6 : m === 'stone' ? 3.8 : 3, keep = band(m === 'clay' ? BAND : BAND + 3); let d = '', k = seed >>> 0 || 7;
      const rnd = () => ((k = (Math.imul(k, 1103515245) + 12345) >>> 0) % 1000) / 1000;
      for (let y = box[1]; y < box[3]; y += step) for (let x = box[0]; x < box[2]; x += step) {
        const p: Pt = [x + rnd() * step * 0.8, y + rnd() * step * 0.8];
        if (!keep(p)) continue;
        d += m === 'fur' ? `M${half(p[0])} ${half(p[1])}l-1 2.5` : m === 'stone' ? (rnd() > 0.55 ? `M${half(p[0])} ${half(p[1])}l1.7-1` : `M${half(p[0])} ${half(p[1])}l.4.2`) : `M${half(p[0])} ${half(p[1])}l.3.2`;
      }
      return d.trim();
    }
    default: return runs(hatch(box, 45, 3.1 + j * 0.5, band(BAND - 1)));
  }
}

/** Pieces of a polyline that no cover polygon hides. */
function visible(pts: Pt[], cover: Pt[][]): Pt[][] {
  const out: Pt[][] = []; let cur: Pt[] = [];
  const flush = () => { if (cur.length > 1) out.push(cur); cur = []; };
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8));
    for (let k = 0; k <= n; k++) { const q: Pt = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (cover.some(c => inside(q, c))) flush(); else cur.push(q); }
  }
  flush();
  return out.filter(p => p.reduce((t, q, i) => (i ? t + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0) > 1.5);
}

const isOutline = (s: Shape, ref: number) => !s.filled && s.o >= 0.7 && s.subs.some(q => q.closed) && (s.box[2] - s.box[0]) * (s.box[3] - s.box[1]) > ref * 0.16;

/** Writes a shared transform or style once: neighbours with the same one go into a wrapper <g>. */
function compact(list: string[]): string {
  const wrap = (items: string[], re: RegExp, next: (x: string[]) => string): string => {
    let out = '';
    for (let i = 0; i < items.length; ) {
      const t = re.exec(items[i])?.[0]; let j = i + 1;
      while (j < items.length && re.exec(items[j])?.[0] === t) j++;
      const part = items.slice(i, j);
      out += t && part.length > 1 ? `<g${t}>${next(part.map(x => x.replace(t, '')))}</g>` : next(part);
      i = j;
    }
    return out;
  };
  return wrap(list, / transform="[^"]*"/, x => wrap(x, / stroke-width="[^"]*"/, y => y.join('')));
}

/** Restyles a drawing with depth. Geometry is never changed; only weights, tones and the two shading strokes. */
export function withDepth(markup: string, opt: DepthOptions = {}): string {
  const shapes = parseMarkup(markup);
  if (!shapes.length) return markup;
  const solid = shapes.filter(s => s.o >= 0.5 && s.z > -4), b = boxOf(solid.length ? solid : shapes), ref = Math.max(1, (b[2] - b[0]) * (b[3] - b[1]));
  // a drawing whose parts all sit on one plane has no depth to show: push its fine detail forward
  const zs0 = new Set(shapes.map(s => s.z));
  if (zs0.size === 1) for (const s of shapes) if (!isOutline(s, ref)) s.z += 4;
  const zs = shapes.map(s => s.z), lo = Math.min(...zs), hi = Math.max(...zs), span = Math.max(1, hi - lo);
  const outlines = shapes.filter(s => isOutline(s, ref));
  const groups = new Map<number, string[]>();
  const put = (z: number, s: string) => { const g = groups.get(z); if (g) g.push(s); else groups.set(z, [s]); };
  for (const s of shapes) {
    if (opt.occlude && s.z <= -5 && !s.filled) {
      const cover = outlines.filter(q => q.z > s.z + 3).flatMap(q => q.subs.filter(u => u.closed).map(u => u.pts));
      const kept = cover.length ? s.subs.flatMap(u => visible(u.pts, cover)) : null;
      if (kept) { if (kept.length) put(s.z, `<path d="${kept.map(q => dOf(simplify(q, 0.2))).join(' ')}" ${attr(0.95, Math.max(0.3, s.o * 0.5))}/>`); continue; }
    }
    const near = (s.z - lo) / span, tf = s.tf ? ` transform="${s.tf}"` : '';
    if (s.filled && s.tag === 'circle') { put(s.z, `<circle ${s.geo}${tf} fill="currentColor" stroke="none"${s.o < 0.985 ? ` opacity="${Math.round(s.o * 100) / 100}"` : ''}/>`); continue; }
    const big = isOutline(s, ref), back = s.z < 0;
    // size matters as much as distance: a rivet never gets the weight of a hull
    const size = Math.min(1, Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]) / (Math.max(b[2] - b[0], b[3] - b[1]) * 0.7 || 1));
    let w = big ? 1.75 + near * 0.35 : s.o >= 0.7 ? 0.95 + size * 0.45 + near * 0.3 : 0.7 + near * 0.25;
    let o = big ? 1 : s.o >= 0.7 ? 0.84 + near * 0.16 : 0.42 + near * 0.2;
    if (back) { w *= 0.75; o *= 0.62; }
    put(s.z, `<${s.tag} ${s.geo}${tf}${s.filled ? ' fill="currentColor"' : ''} ${attr(w / s.scale, o)}/>`);
  }
  if (opt.shade !== false) {
    const closed = shapes.filter(s => s.o >= 0.7 && s.z >= 0).flatMap(s => s.subs.filter(q => q.closed).map(q => ({ s, p: q.pts, a: Math.abs(area(q.pts)) })));
    const main = outlines.filter(s => s.z >= 0).flatMap(s => s.subs.filter(q => q.closed).map(q => ({ s, p: q.pts, a: Math.abs(area(q.pts)) }))).filter(x => x.a > 60).sort((x, y) => y.a - x.a).slice(0, 4);
    for (const x of main) {
      const e = shadowEdge(x.p);
      if (e.length) put(x.s.z, `<path d="${e.map(dOf).join(' ')}" ${attr(3.6, 0.4)}/>`);
      const others = closed.filter(c => c.p !== x.p && c.a < x.a * 0.96).map(c => c.p);
      const t = texture(x.p, others, opt.material ?? 'plain', opt.seed ?? 1);
      if (t) put(x.s.z, `<path d="${t}" ${attr(0.7, 0.42)}/>`);
    }
  }
  return [...groups.keys()].sort((p, q) => p - q).map(z => `<g data-z="${z}">${compact(groups.get(z)!)}</g>`).join('');
}
