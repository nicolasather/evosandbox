/* ============================================================================
   3D PLATE MODEL — turns a flat line drawing into an extruded wireframe.

   Every discovery's drawing (data/art.json) is SVG line art in a 100x100 box.
   To float it in 3D we let the browser do the geometry: the markup is mounted
   in a hidden <svg>, every stroke is sampled along its length with
   getPointAtLength() and mapped through getCTM() (so transforms, arcs and
   curves all come out right), then the drawing is made solid. The same four
   rules hold for every drawing, authored or made while playing:
     1. every stroke gets thickness, hairline drawings included;
     2. how deep depends on what the thing is (lib/form3d.ts): a house is
        deep, a coin is thin;
     3. a round thing is turned about its upright axis: hoops and meridians
        follow its outline and its details lie on that surface;
     4. a drawing with a single layer has its inner parts brought forward.
   `data-z` on a group still pushes that part forward or back.

   Browser-only: call from an effect, never during render.
   ========================================================================== */

import type { Form } from './form3d';

/** One 3D polyline: xyz triples, relative opacity, relative stroke weight. */
export interface Line3 { p: Float32Array; a: number; w: number }
/** A filled accent dot from the drawing (fill="currentColor"). */
export interface Dot3 { x: number; y: number; z: number; r: number; a: number }

export interface Model {
  lines: Line3[];
  dots: Dot3[];
  /** Bounding radius about the centre, in drawing units. */
  radius: number;
  /** Total vertex count — used to scale down effects on very dense drawings. */
  verts: number;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SHAPES = 'path,circle,ellipse,rect,line,polyline,polygon';
/** Front-to-back thickness of the main shapes: a share of the drawing's size, kept between two limits (drawing units). */
const DEPTH: Record<Form, { k: number; min: number; max: number }> = {
  flat: { k: 0.045, min: 3, max: 4.5 }, solid: { k: 0.15, min: 7, max: 13 }, box: { k: 0.3, min: 12, max: 26 }, round: { k: 0.18, min: 8, max: 16 },
};
/** Thickness of a detail lying on a main shape. */
const DETAIL = 2.4;
/** How far each nesting step of a one-layer drawing comes forward. */
const LIFT = 2.6;
/** Hard budget of sampled 2D points per drawing. */
const MAX_POINTS = 5200;

const cache = new Map<string, Model>();

function num(v: string | null, d: number): number {
  if (v == null || v === '') return d;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : d;
}

/** Walk from an element up to the root <svg>, summing data-z and multiplying opacity. */
function inherited(el: Element, root: Element): { z: number; a: number; w: number } {
  let z = 0, a = 1, w = NaN;
  for (let e: Element | null = el; e && e !== root; e = e.parentElement) {
    z += num(e.getAttribute('data-z'), 0);
    a *= num(e.getAttribute('opacity'), 1);
    if (Number.isNaN(w) && e.hasAttribute('stroke-width')) w = num(e.getAttribute('stroke-width'), 2);
  }
  return { z, a: Math.max(0.05, Math.min(1, a)), w: Number.isNaN(w) ? 2 : w };
}

/** Indices along a 2D polyline where a strut should join front and back. */
function strutIndices(xs: number[], ys: number[], closed: boolean): number[] {
  const n = xs.length;
  const out: number[] = [];
  if (n < 2) return out;
  if (!closed) out.push(0);
  let since = 0, run = 0;
  for (let i = 1; i < n - 1; i++) {
    const ax = xs[i] - xs[i - 1], ay = ys[i] - ys[i - 1];
    const bx = xs[i + 1] - xs[i], by = ys[i + 1] - ys[i];
    run += Math.hypot(ax, ay);
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    since++;
    if (la < 1e-6 || lb < 1e-6) continue;
    const cos = (ax * bx + ay * by) / (la * lb);
    // a real corner (> ~38°), or a long smooth stretch without any strut
    if ((cos < 0.79 && since > 2) || run > 24) { out.push(i); since = 0; run = 0; }
  }
  if (!closed) out.push(n - 1);
  else if (out.length < 3) {
    // smooth closed loops (wheels, rims, bowls): four evenly spaced struts
    for (let k = 0; k < 4; k++) out.push(Math.floor((k * n) / 4));
  }
  return out;
}

interface Poly { xs: number[]; ys: number[]; z: number; a: number; w: number; closed: boolean; x0: number; x1: number; y0: number; y1: number }

/** Middle and half-width of an outline by height: enough to turn it about its own upright (slightly bent, for a potato) axis. */
interface Profile { y0: number; y1: number; z: number; a: number; w: number; mid: (y: number) => number; half: (y: number) => number; body: ReadonlySet<Poly> }
const ROWS = 48;

/** Strokes that together draw one outline: each stroke alone, then strokes whose ends meet, then a left and a right side. */
function outlines(polys: Poly[]): Poly[][] {
  const out = polys.map(q => [q]), open = polys.filter(q => !q.closed), used = new Set<Poly>();
  const ends = (q: Poly) => { const k = q.xs.length - 1; return [[q.xs[0], q.ys[0]], [q.xs[k], q.ys[k]]]; };
  for (const q of open) {
    if (used.has(q)) continue;
    const chain = [q]; used.add(q);
    for (let grew = true; grew;) {
      grew = false;
      for (const o of open) if (!used.has(o) && chain.some(c => ends(c).some(u => ends(o).some(v => Math.hypot(u[0] - v[0], u[1] - v[1]) < 3)))) { chain.push(o); used.add(o); grew = true; }
    }
    if (chain.length > 1) out.push(chain);
  }
  for (let i = 0; i < open.length && i < 40; i++) for (let j = i + 1; j < open.length && j < 40; j++) {
    const p = open[i], q = open[j], h = Math.max(p.y1 - p.y0, q.y1 - q.y0);
    if (h > 8 && Math.abs(p.y0 - q.y0) < 0.1 * h && Math.abs(p.y1 - q.y1) < 0.1 * h && (p.x1 < q.x0 || q.x1 < p.x0)) out.push([p, q]);
  }
  return out;
}

function profileOf(polys: Poly[], W: number, H: number): Profile | null {
  let best: Profile | null = null, bestArea = 0;
  for (const set of outlines(polys)) {
    const x0 = Math.min(...set.map(q => q.x0)), x1 = Math.max(...set.map(q => q.x1)), y0 = Math.min(...set.map(q => q.y0)), y1 = Math.max(...set.map(q => q.y1));
    const w = x1 - x0, h = y1 - y0, area = w * h;
    // the body carries a good part of the drawing and is not a rim or a base seen from above
    if (area <= bestArea * 1.02 || w < 0.25 * W || h < 0.25 * H || h < 0.36 * w) continue;
    const lo = new Array<number>(ROWS + 1).fill(Infinity), hi = new Array<number>(ROWS + 1).fill(-Infinity);
    for (const q of set) for (let i = 1; i < q.xs.length; i++) {
      const steps = Math.max(1, Math.ceil((Math.abs(q.ys[i] - q.ys[i - 1]) / h) * ROWS * 2));
      for (let k = 0; k <= steps; k++) {
        const x = q.xs[i - 1] + ((q.xs[i] - q.xs[i - 1]) * k) / steps, y = q.ys[i - 1] + ((q.ys[i] - q.ys[i - 1]) * k) / steps;
        const r = Math.round(((y - y0) / h) * ROWS);
        if (x < lo[r]) lo[r] = x; if (x > hi[r]) hi[r] = x;
      }
    }
    const axis = (x0 + x1) / 2;
    let off = 0, seen = 0, wide = 0;
    for (let r = 0; r <= ROWS; r++) if (hi[r] >= lo[r]) { off += Math.abs((lo[r] + hi[r]) / 2 - axis); wide += hi[r] - lo[r]; seen++; }
    // both sides must be there (a single slanted stroke has no width), and the shape must stand roughly upright
    if (seen < ROWS * 0.8 || off / seen > 0.13 * w || wide / seen < 0.42 * w) continue;
    const mid = lo.map((l, r) => (hi[r] >= l ? (l + hi[r]) / 2 : NaN)), width = lo.map((l, r) => (hi[r] >= l ? (hi[r] - l) / 2 : NaN));
    for (const v of [mid, width]) {
      for (let r = 1; r <= ROWS; r++) if (Number.isNaN(v[r])) v[r] = v[r - 1];
      for (let r = ROWS - 1; r >= 0; r--) if (Number.isNaN(v[r])) v[r] = v[r + 1];
    }
    const at = (v: number[]) => (y: number) => { const t = Math.max(0, Math.min(ROWS, ((y - y0) / h) * ROWS)), i = Math.min(ROWS - 1, Math.floor(t)); return v[i] + (v[i + 1] - v[i]) * (t - i); };
    bestArea = area;
    best = { y0, y1, z: set[0].z, a: Math.max(...set.map(q => q.a)), w: Math.max(...set.map(q => q.w)), mid: at(mid), half: at(width), body: new Set(set) };
  }
  return best;
}

/** Build (or fetch from cache) the 3D model for a drawing. Returns null when
 *  the browser cannot measure SVG geometry (tests, very old engines). */
export function buildModel(key: string, markup: string, form: Form = 'solid'): Model | null {
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;

  const host = document.createElementNS(SVG_NS, 'svg');
  host.setAttribute('viewBox', '0 0 100 100');
  host.setAttribute('width', '100');
  host.setAttribute('height', '100');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:100px;height:100px;visibility:hidden;pointer-events:none';
  host.innerHTML = markup;
  document.body.appendChild(host);

  try {
    const els = Array.from(host.querySelectorAll<SVGGeometryElement>(SHAPES));
    if (!els.length || typeof els[0].getTotalLength !== 'function') return null;

    const lens = els.map(el => { try { return el.getTotalLength(); } catch { return 0; } });
    const total = lens.reduce((s, l) => s + l, 0);
    const step = Math.max(1.1, total / MAX_POINTS);

    const polys: Poly[] = [];
    const dots: Dot3[] = [];

    els.forEach((el, idx) => {
      const L = lens[idx];
      const inh = inherited(el, host);
      const tag = el.tagName.toLowerCase();
      const fill = el.getAttribute('fill');
      const m = el.getCTM();
      const map = (x: number, y: number): [number, number] =>
        m ? [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f] : [x, y];

      // small filled circles are accents (eyes, rivets, seeds): keep them as dots
      if (tag === 'circle' && fill === 'currentColor') {
        const [x, y] = map(num(el.getAttribute('cx'), 0), num(el.getAttribute('cy'), 0));
        const scale = m ? Math.hypot(m.a, m.b) : 1;
        dots.push({ x, y, z: inh.z, r: num(el.getAttribute('r'), 1.5) * scale, a: inh.a });
        return;
      }
      if (!(L > 0.2)) return;

      const n = Math.max(2, Math.min(600, Math.ceil(L / step)));
      const seg = L / n;
      // points are compared after the transform, so an enlarged drawing has longer steps between them
      const grow = m ? Math.max(1, Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) : 1;
      const jump = seg * 1.08 * grow + 0.35;
      const fresh = (): Poly => ({ xs: [], ys: [], z: inh.z, a: inh.a, w: inh.w, closed: false, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
      let cur = fresh();
      for (let i = 0; i <= n; i++) {
        const p = el.getPointAtLength((L * i) / n);
        const [x, y] = map(p.x, p.y);
        const k = cur.xs.length;
        // a sudden gap means the path lifted the pen (a new "M" subpath)
        if (k && Math.hypot(x - cur.xs[k - 1], y - cur.ys[k - 1]) > jump) {
          if (cur.xs.length > 1) polys.push(cur);
          cur = fresh();
        }
        cur.xs.push(x); cur.ys.push(y);
      }
      if (cur.xs.length > 1) polys.push(cur);
    });

    // close detection + centre of the whole drawing
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const q of polys) {
      const k = q.xs.length - 1;
      q.closed = k > 2 && Math.hypot(q.xs[0] - q.xs[k], q.ys[0] - q.ys[k]) < 0.6;
      for (let i = 0; i <= k; i++) {
        if (q.xs[i] < q.x0) q.x0 = q.xs[i]; if (q.xs[i] > q.x1) q.x1 = q.xs[i];
        if (q.ys[i] < q.y0) q.y0 = q.ys[i]; if (q.ys[i] > q.y1) q.y1 = q.ys[i];
      }
      minX = Math.min(minX, q.x0); maxX = Math.max(maxX, q.x1); minY = Math.min(minY, q.y0); maxY = Math.max(maxY, q.y1);
      if (q.z < minZ) minZ = q.z; if (q.z > maxZ) maxZ = q.z;
    }
    for (const d of dots) {
      minX = Math.min(minX, d.x); maxX = Math.max(maxX, d.x);
      minY = Math.min(minY, d.y); maxY = Math.max(maxY, d.y);
    }
    if (!Number.isFinite(minX)) return null;
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const cz = Number.isFinite(minZ) ? (minZ + maxZ) / 2 : 0;

    const lines: Line3[] = [];
    let radius = 1, verts = 0;
    const W = maxX - minX, H = maxY - minY;
    const line = (n: number, at: (i: number) => [number, number, number], alpha: number, w: number) => {
      const p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        const [x, y, z] = at(i);
        p[i * 3] = x - cx; p[i * 3 + 1] = y - cy; p[i * 3 + 2] = z - cz;
        const r = Math.hypot(x - cx, y - cy, z - cz);
        if (r > radius) radius = r;
      }
      lines.push({ p, a: alpha, w });
      return p;
    };

    // "faint" and "thin" are relative to this drawing: one made only of hairlines is as solid as any other
    const strongest = polys.reduce((m, q) => Math.max(m, q.a), 0.05), heaviest = polys.reduce((m, q) => Math.max(m, q.a >= 0.55 * strongest ? q.w : 0), 0.1);
    const solidStroke = (q: Poly) => q.a >= 0.55 * strongest && q.w >= Math.min(1.4, 0.5 * heaviest);
    const isMain = (q: Poly) => solidStroke(q) && (q.x1 - q.x0 >= 0.42 * W || q.y1 - q.y0 >= 0.42 * H);
    const inside = (q: Poly, o: Poly) => q !== o && o.closed && q.x0 >= o.x0 - 0.5 && q.x1 <= o.x1 + 0.5 && q.y0 >= o.y0 - 0.5 && q.y1 <= o.y1 + 0.5
      && (q.x1 - q.x0) * (q.y1 - q.y0) < 0.9 * (o.x1 - o.x0) * (o.y1 - o.y0);
    const oneLayer = maxZ - minZ < 0.5;
    const d = DEPTH[form], half = Math.max(d.min, Math.min(d.max, d.k * Math.max(W, H))) / 2;
    const turned = form === 'round' ? profileOf(polys.filter(solidStroke), W, H) : null;

    /** Rule 3: how far the turned surface stands in front of the axis at (x, y); 0 outside it. */
    const bulge = (x: number, y: number) => {
      if (!turned || y < turned.y0 || y > turned.y1) return 0;
      const h = turned.half(y), dx = x - turned.mid(y);
      return h > Math.abs(dx) ? Math.sqrt(h * h - dx * dx) : 0;
    };
    if (turned) {
      const { y0, y1, half: h, mid, z, a } = turned, tall = y1 - y0, w = turned.w / 2;
      for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) {      // hoops
        const y = y0 + tall * t, r = h(y), m = mid(y);
        if (r > 1) { line(41, i => [m + r * Math.cos((i * Math.PI) / 20), y, z + r * Math.sin((i * Math.PI) / 20)], a * (t === 0.5 ? 0.42 : 0.26), w * 0.7); verts += 41; }
      }
      for (const th of [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]) for (const side of [1, -1]) {      // meridians: the outline seen from other sides
        line(ROWS + 1, i => { const y = y0 + (tall * i) / ROWS, r = h(y) * side; return [mid(y) + r * Math.cos(th), y, z + r * Math.sin(th)]; }, a * (th === Math.PI / 2 ? 0.6 : 0.32), w * 0.8);
        verts += ROWS + 1;
      }
    }

    for (const q of polys) {
      const n = q.xs.length, w = q.w / 2;
      verts += n;
      if (turned) {
        if (turned.body.has(q)) { line(n, i => [q.xs[i], q.ys[i], turned.z], q.a, w); continue; }
        const mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2, r = (q.x1 - q.x0) / 2, at = turned.half(my);
        // a rim, a base or a band drawn as a flat oval is really a level hoop: its lower half is the near side
        if (q.closed && q.y1 - q.y0 < 0.5 * (q.x1 - q.x0) && my > turned.y0 - 6 && my < turned.y1 + 6 && Math.abs(mx - turned.mid(my)) < 0.12 * r && r > 0.4 * at && r < 1.3 * at + 2) {
          line(n, i => { const dx = q.xs[i] - mx; return [q.xs[i], my, turned.z + (q.ys[i] >= my ? 1 : -1) * Math.sqrt(Math.max(0, r * r - dx * dx))]; }, q.a, w); continue;
        }
        if (Math.abs(mx - turned.mid(my)) < at && my > turned.y0 && my < turned.y1 && r <= at * 1.05) { line(n, i => [q.xs[i], q.ys[i], turned.z + bulge(q.xs[i], q.ys[i]) * 1.01], q.a, w); continue; }
      }

      const main = isMain(q);
      const owner = polys.some(o => isMain(o) && inside(q, o));
      let steps = 0;
      if (oneLayer && owner) for (const o of polys) if (solidStroke(o) && inside(q, o)) steps++;      // rule 4
      // a main shape is centred on its layer; a detail sits on the front of the shape that holds it
      const front = q.z + (main ? half : owner ? half + DETAIL / 2 : DETAIL) + Math.min(3, steps) * LIFT;
      const back = main ? q.z - half : front - (owner ? DETAIL : 2 * DETAIL);
      const f = line(n, i => [q.xs[i], q.ys[i], front], q.a, w);
      // the back contour and the struts are what make it read as a solid; faint background strokes stay single
      if (!solidStroke(q)) continue;
      const bk = line(n, i => [q.xs[i], q.ys[i], back], q.a * (main ? 0.5 : 0.34), w * 0.8);
      for (const i of strutIndices(q.xs, q.ys, q.closed)) {
        lines.push({ p: new Float32Array([f[i * 3], f[i * 3 + 1], f[i * 3 + 2], bk[i * 3], bk[i * 3 + 1], bk[i * 3 + 2]]), a: q.a * 0.42, w: w * 0.7 });
      }
    }
    for (const o of dots) {
      // a dot rides on whatever is under it
      const b = bulge(o.x, o.y);
      if (b && turned) o.z = turned.z + b * 1.02;
      else if (polys.some(q => isMain(q) && q.closed && o.x > q.x0 && o.x < q.x1 && o.y > q.y0 && o.y < q.y1)) o.z += half + (oneLayer ? LIFT : 0);
    }
    for (const d of dots) { d.x -= cx; d.y -= cy; d.z -= cz; }

    const model: Model = { lines, dots, radius, verts };
    cache.set(key, model);
    return model;
  } catch {
    return null;
  } finally {
    host.remove();
  }
}
