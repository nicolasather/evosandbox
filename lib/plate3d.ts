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
  /** Closed parts as plates, front and back (for a solid body, timeline3d/shows.ts): xy pairs in drawing units about the centre. */
  plates: { p: Float32Array; front: number; back: number; main: boolean }[];
  /** Round parts, turned about their axis: middle and half-width at even steps from y0 to y1; `flip` = lying on their side. */
  drums: { flip: boolean; y0: number; y1: number; z: number; mid: number[]; half: number[] }[];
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
interface Profile { /** lying on its side: x and y change places */ flip: boolean; y0: number; y1: number; z: number; a: number; w: number; mid: (y: number) => number; half: (y: number) => number; body: ReadonlySet<Poly> }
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

const flipped = (q: Poly): Poly => ({ ...q, xs: q.ys, ys: q.xs, x0: q.y0, x1: q.y1, y0: q.x0, y1: q.x1 });

/** `sets` are candidate outlines; `free` accepts one of any size (one bead of a string). */
function profileOf(sets: Poly[][], W: number, H: number, flip = false, free = false): Profile | null {
  let best: Profile | null = null, bestArea = 0;
  for (const orig of sets) {
    const set = flip ? orig.map(flipped) : orig;
    const x0 = Math.min(...set.map(q => q.x0)), x1 = Math.max(...set.map(q => q.x1)), y0 = Math.min(...set.map(q => q.y0)), y1 = Math.max(...set.map(q => q.y1));
    const w = x1 - x0, h = y1 - y0, area = w * h;
    // the body carries a good part of the drawing and is not a rim or a base seen from above
    if (area <= bestArea * 1.02 || h < 0.12 * w || (!free && (w < 0.25 * W || h < 0.12 * H))) continue;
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
    const fill = wide / seen / w;
    // a wide, low shape is a drum when its sides are upright; an oval that low is a rim or a plate seen from above
    if ((h < 0.36 * w || (!free && h < 0.25 * H)) && fill < 0.85) continue;
    // a long closed body with straight sides lies on its side (torpedo, pod)
    if (!flip && set.length === 1 && set[0].closed && w > 1.6 * h && fill >= 0.82) continue;
    if (flip && !(set.length === 1 && set[0].closed && h > 1.6 * w && fill >= 0.82)) continue;
    const mid = lo.map((l, r) => (hi[r] >= l ? (l + hi[r]) / 2 : NaN)), width = lo.map((l, r) => (hi[r] >= l ? (hi[r] - l) / 2 : NaN));
    for (const v of [mid, width]) {
      for (let r = 1; r <= ROWS; r++) if (Number.isNaN(v[r])) v[r] = v[r - 1];
      for (let r = ROWS - 1; r >= 0; r--) if (Number.isNaN(v[r])) v[r] = v[r + 1];
    }
    const at = (v: number[]) => (y: number) => { const t = Math.max(0, Math.min(ROWS, ((y - y0) / h) * ROWS)), i = Math.min(ROWS - 1, Math.floor(t)); return v[i] + (v[i + 1] - v[i]) * (t - i); };
    bestArea = area;
    best = { flip, y0, y1, z: set[0].z, a: Math.max(...set.map(q => q.a)), w: Math.max(...set.map(q => q.w)), mid: at(mid), half: at(width), body: new Set(orig) };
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
    const plates: Model['plates'] = [], drums: Model['drums'] = [];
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
    /** A closed oval lying flat in the drawing is a level circle seen from above: a rim, a plate, a pool. */
    const oval = (q: Poly) => {
      const w = q.x1 - q.x0, h = q.y1 - q.y0;
      if (!q.closed || h > 0.5 * w || w < 5) return false;
      let area = 0;
      for (let i = 1; i < q.xs.length; i++) area += q.xs[i - 1] * q.ys[i] - q.xs[i] * q.ys[i - 1];
      return Math.abs(Math.abs(area) / 2 / (w * h) - Math.PI / 4) < 0.05;
    };
    const strong = form === 'round' ? polys.filter(solidStroke) : [], sets = outlines(strong);
    const upright = profileOf(sets, W, H), lying = profileOf(sets, H, W, true);
    const size = (p: Profile | null) => (p ? [...p.body].reduce((m, q) => Math.max(m, (q.x1 - q.x0) * (q.y1 - q.y0)), 0) : 0);
    const turned = size(lying) > size(upright) ? lying : upright;
    // a string of beads, a row of cans, a cluster of berries: every closed part is a small round body of its own
    const parts = new Map<Poly, Profile>();
    for (const q of strong) {
      const w = q.x1 - q.x0, h = q.y1 - q.y0;
      if (!q.closed || oval(q) || turned?.body.has(q) || Math.min(w, h) < 5 || (turned && inside(q, [...turned.body][0]))) continue;
      if ([...parts.keys()].some(o => inside(q, o))) continue;
      const f = profileOf([[q]], W, H, false, true) ?? profileOf([[q]], H, W, true, true);
      if (f) parts.set(q, f);
    }

    /** Rule 3: how far the turned surface stands in front of the axis at (x, y); 0 outside it. */
    const bulge = (x: number, y: number) => {
      if (!turned) return 0;
      if (turned.flip) [x, y] = [y, x];
      if (y < turned.y0 || y > turned.y1) return 0;
      const h = turned.half(y), dx = x - turned.mid(y);
      return h > Math.abs(dx) ? Math.sqrt(h * h - dx * dx) : 0;
    };
    const turn = (t: Profile, hoops: readonly number[], sides: readonly number[]) => {
      const { y0, y1, half: h, mid, z, a, flip } = t, tall = y1 - y0, w = t.w / 2;
      const at = Array.from({ length: 25 }, (_, i) => y0 + (tall * i) / 24), ax = flip ? cy : cx, ay = flip ? cx : cy;
      drums.push({ flip, y0: y0 - ay, y1: y1 - ay, z: z - cz, mid: at.map(y => mid(y) - ax), half: at.map(h) });
      const put = (x: number, y: number, dz: number): [number, number, number] => (flip ? [y, x, z + dz] : [x, y, z + dz]);
      for (const k of hoops) {
        const y = y0 + tall * k, r = h(y), m = mid(y);
        if (r > 1) { line(41, i => put(m + r * Math.cos((i * Math.PI) / 20), y, r * Math.sin((i * Math.PI) / 20)), a * (k === 0.5 ? 0.42 : 0.26), w * 0.7); verts += 41; }
      }
      for (const th of sides) for (const side of [1, -1]) {      // meridians: the outline seen from other sides
        line(ROWS + 1, i => { const y = y0 + (tall * i) / ROWS, r = h(y) * side; return put(mid(y) + r * Math.cos(th), y, r * Math.sin(th)); }, a * (th === Math.PI / 2 ? 0.6 : 0.32), w * 0.8);
        verts += ROWS + 1;
      }
    };
    if (turned) turn(turned, [0.1, 0.3, 0.5, 0.7, 0.9], [Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4]);
    for (const [q, t] of parts) { if (parts.size <= 24) turn(t, Math.max(q.x1 - q.x0, q.y1 - q.y0) > 16 ? [0.15, 0.5, 0.85] : [0.5], [Math.PI / 2]); }

    for (const q of polys) {
      const n = q.xs.length, w = q.w / 2;
      verts += n;
      if (parts.has(q)) { line(n, i => [q.xs[i], q.ys[i], q.z], q.a, w); continue; }
      if (form === 'round' && oval(q) && solidStroke(q) && !(turned?.body.has(q) && turned.flip)) {      // its lower half is the near side
        const mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2, r = (q.x1 - q.x0) / 2, z = turned ? turned.z : q.z;
        line(n, i => { const dx = q.xs[i] - mx; return [q.xs[i], my, z + (q.ys[i] >= my ? 1 : -1) * Math.sqrt(Math.max(0, r * r - dx * dx))]; }, q.a, w);
        continue;
      }
      if (turned) {
        if (turned.body.has(q)) { line(n, i => [q.xs[i], q.ys[i], turned.z], q.a, w); continue; }
        const o = turned.flip ? flipped(q) : q, mx = (o.x0 + o.x1) / 2, my = (o.y0 + o.y1) / 2, r = (o.x1 - o.x0) / 2, at = turned.half(my);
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
      if (q.closed) { const p = new Float32Array(n * 2); for (let i = 0; i < n; i++) { p[i * 2] = q.xs[i] - cx; p[i * 2 + 1] = q.ys[i] - cy; } plates.push({ p, front: front - cz, back: back - cz, main }); }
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

    const model: Model = { lines, dots, plates, drums, radius, verts };
    cache.set(key, model);
    return model;
  } catch {
    return null;
  } finally {
    host.remove();
  }
}
