/* Pure SVG geometry for the art system: no DOM, so it runs on the server, in scripts and in tests.
   Markup (the closed grammar of data/art.json) -> shapes with sampled points in the 100x100 box. */

export type Pt = [number, number];
type Mat = [number, number, number, number, number, number];
const ID: Mat = [1, 0, 0, 1, 0, 0];
const mul = (a: Mat, b: Mat): Mat => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];
const at = (m: Mat, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

export interface Shape {
  tag: string;
  /** geometry attributes only, ready to be written back */
  geo: string;
  /** transform chain from the root, '' when none */
  tf: string;
  scale: number;
  z: number;
  o: number;
  w: number;
  filled: boolean;
  /** sampled subpaths in drawing units */
  subs: { pts: Pt[]; closed: boolean }[];
  box: [number, number, number, number];
}

function parseTransform(s: string): Mat {
  let m: Mat = ID;
  for (const [, fn, args] of s.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = args.split(/[\s,]+/).filter(Boolean).map(Number);
    if (fn === 'translate') m = mul(m, [1, 0, 0, 1, a[0], a[1] ?? 0]);
    else if (fn === 'scale') m = mul(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    else if (fn === 'rotate') {
      const r = (a[0] * Math.PI) / 180, c = Math.cos(r), q = Math.sin(r), x = a[1] ?? 0, y = a[2] ?? 0;
      m = mul(m, [c, q, -q, c, x - c * x + q * y, y - q * x - c * y]);
    } else if (fn === 'matrix') m = mul(m, a as Mat);
  }
  return m;
}

function arc(p0: Pt, rx: number, ry: number, phi: number, large: number, sweep: number, p1: Pt): Pt[] {
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry) return [p1];
  const f = (phi * Math.PI) / 180, c = Math.cos(f), s = Math.sin(f);
  const dx = (p0[0] - p1[0]) / 2, dy = (p0[1] - p1[1]) / 2;
  const x = c * dx + s * dy, y = -s * dx + c * dy;
  const k = (x * x) / (rx * rx) + (y * y) / (ry * ry);
  if (k > 1) { rx *= Math.sqrt(k); ry *= Math.sqrt(k); }
  const num = Math.max(0, rx * rx * ry * ry - rx * rx * y * y - ry * ry * x * x);
  const co = (large === sweep ? -1 : 1) * Math.sqrt(num / (rx * rx * y * y + ry * ry * x * x || 1));
  const cx = (co * rx * y) / ry, cy = (-co * ry * x) / rx;
  const mx = c * cx - s * cy + (p0[0] + p1[0]) / 2, my = s * cx + c * cy + (p0[1] + p1[1]) / 2;
  const a0 = Math.atan2((y - cy) / ry, (x - cx) / rx);
  let da = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - a0;
  if (sweep && da < 0) da += 2 * Math.PI; else if (!sweep && da > 0) da -= 2 * Math.PI;
  const n = Math.max(4, Math.ceil(Math.abs(da) / 0.22)), out: Pt[] = [];
  for (let i = 1; i <= n; i++) {
    const a = a0 + (da * i) / n;
    out.push([mx + rx * Math.cos(a) * c - ry * Math.sin(a) * s, my + rx * Math.cos(a) * s + ry * Math.sin(a) * c]);
  }
  return out;
}

/** Tokeniser that understands packed arc flags ("a5 5 0 01 10 0"). */
function pathSubs(d: string): { pts: Pt[]; closed: boolean }[] {
  const subs: { pts: Pt[]; closed: boolean }[] = [];
  let i = 0, cur: Pt = [0, 0], start: Pt = [0, 0], cmd = '', lc: Pt | null = null, lq: Pt | null = null;
  let sub: { pts: Pt[]; closed: boolean } | null = null;
  const ws = () => { while (i < d.length && /[\s,]/.test(d[i])) i++; };
  const num = (): number => {
    ws();
    const m = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(d.slice(i, i + 40));
    if (!m) { i = d.length; return NaN; }
    i += m[0].length; return parseFloat(m[0]);
  };
  const flag = (): number => { ws(); return Number(d[i++]); };
  const push = (p: Pt) => { if (!sub) { sub = { pts: [cur], closed: false }; subs.push(sub); } sub.pts.push(p); cur = p; };
  while (true) {
    ws(); if (i >= d.length) break;
    if (/[a-z]/i.test(d[i])) cmd = d[i++]; else if (!cmd) break;
    const C = cmd.toUpperCase(), rel = cmd !== C;
    const P = (): Pt => { const x = num(), y = num(); return rel ? [cur[0] + x, cur[1] + y] : [x, y]; };
    if (C === 'Z') { if (sub) { (sub as { pts: Pt[]; closed: boolean }).closed = true; } cur = start; sub = null; lc = lq = null; cmd = ''; continue; }
    if (C === 'M') { cur = P(); if (Number.isNaN(cur[0])) break; start = cur; sub = { pts: [cur], closed: false }; subs.push(sub); cmd = rel ? 'l' : 'L'; lc = lq = null; continue; }
    if (C === 'L') { const p = P(); if (Number.isNaN(p[1])) break; push(p); lc = lq = null; continue; }
    if (C === 'H') { const x = num(); if (Number.isNaN(x)) break; push([rel ? cur[0] + x : x, cur[1]]); lc = lq = null; continue; }
    if (C === 'V') { const y = num(); if (Number.isNaN(y)) break; push([cur[0], rel ? cur[1] + y : y]); lc = lq = null; continue; }
    if (C === 'C' || C === 'S') {
      const base = cur; const c1: Pt = C === 'C' ? P() : lc ? [2 * cur[0] - lc[0], 2 * cur[1] - lc[1]] : cur; const c2 = P(), e = P(); if (Number.isNaN(e[1])) break;
      for (let k = 1; k <= 14; k++) { const t = k / 14, u = 1 - t; push([u * u * u * base[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * e[0], u * u * u * base[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * e[1]]); }
      lc = c2; lq = null; continue;
    }
    if (C === 'Q' || C === 'T') {
      const base = cur; const q: Pt = C === 'Q' ? P() : lq ? [2 * cur[0] - lq[0], 2 * cur[1] - lq[1]] : cur; const e = P(); if (Number.isNaN(e[1])) break;
      for (let k = 1; k <= 10; k++) { const t = k / 10, u = 1 - t; push([u * u * base[0] + 2 * u * t * q[0] + t * t * e[0], u * u * base[1] + 2 * u * t * q[1] + t * t * e[1]]); }
      lq = q; lc = null; continue;
    }
    if (C === 'A') { const rx = num(), ry = num(), ph = num(), l = flag(), s = flag(), e = P(); if (Number.isNaN(e[1])) break; for (const p of arc(cur, rx, ry, ph, l, s, e)) push(p); lc = lq = null; continue; }
    break;
  }
  for (const s of subs) { const a = s.pts[0], b = s.pts[s.pts.length - 1]; if (s.pts.length > 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5) s.closed = true; }
  return subs.filter(s => s.pts.length > 1);
}

const ring = (cx: number, cy: number, rx: number, ry: number): Pt[] => Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 2 * Math.PI; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });

export function parseMarkup(markup: string): Shape[] {
  const out: Shape[] = [];
  const st: { m: Mat; tf: string; z: number; o: number; w: number; fill: boolean }[] = [{ m: ID, tf: '', z: 0, o: 1, w: 2, fill: false }];
  for (const [, close, tag, body, self] of markup.matchAll(/<(\/)?([a-z]+)([^>]*?)(\/)?>/g)) {
    if (close) { if (tag === 'g') st.pop(); continue; }
    const a: Record<string, string> = {};
    for (const [, k, v] of body.matchAll(/([\w-]+)="([^"]*)"/g)) a[k] = v;
    const p = st[st.length - 1];
    const m = a.transform ? mul(p.m, parseTransform(a.transform)) : p.m;
    const n = {
      m, tf: [p.tf, a.transform ?? ''].filter(Boolean).join(' '), z: p.z + Number(a['data-z'] ?? 0), o: p.o * Number(a.opacity ?? 1), w: Number(a['stroke-width'] ?? p.w),
      fill: a.fill ? a.fill === 'currentColor' : p.fill,
    };
    if (tag === 'g') { if (!self) st.push(n); continue; }
    const N = (k: string) => Number(a[k] ?? 0);
    let subs: { pts: Pt[]; closed: boolean }[] = [];
    let keys: string[] = [];
    if (tag === 'path') { subs = pathSubs(a.d ?? ''); keys = ['d']; }
    else if (tag === 'circle') { subs = [{ pts: ring(N('cx'), N('cy'), N('r'), N('r')), closed: true }]; keys = ['cx', 'cy', 'r']; }
    else if (tag === 'ellipse') { subs = [{ pts: ring(N('cx'), N('cy'), N('rx'), N('ry')), closed: true }]; keys = ['cx', 'cy', 'rx', 'ry']; }
    else if (tag === 'rect') { const x = N('x'), y = N('y'), w = N('width'), h = N('height'); subs = [{ pts: [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], closed: true }]; keys = ['x', 'y', 'width', 'height', 'rx']; }
    else if (tag === 'line') { subs = [{ pts: [[N('x1'), N('y1')], [N('x2'), N('y2')]], closed: false }]; keys = ['x1', 'y1', 'x2', 'y2']; }
    else if (tag === 'polygon' || tag === 'polyline') {
      const v = (a.points ?? '').split(/[\s,]+/).filter(Boolean).map(Number); const pts: Pt[] = [];
      for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]);
      if (tag === 'polygon' && pts.length) pts.push(pts[0]);
      subs = [{ pts, closed: tag === 'polygon' }]; keys = ['points'];
    } else continue;
    subs = subs.map(s => ({ closed: s.closed, pts: s.pts.map(q => at(m, q)) })).filter(s => s.pts.length > 1 && s.pts.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1])));
    if (!subs.length) continue;
    const all = subs.flatMap(s => s.pts), xs = all.map(q => q[0]), ys = all.map(q => q[1]);
    out.push({
      tag, geo: keys.filter(k => a[k] !== undefined).map(k => `${k}="${a[k]}"`).join(' '), tf: n.tf, scale: Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1,
      z: n.z, o: n.o, w: n.w, filled: n.fill, subs, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    });
  }
  return out;
}

export function inside(p: Pt, poly: Pt[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
export const area = (p: Pt[]): number => { let s = 0; for (let i = 0; i < p.length - 1; i++) s += p[i][0] * p[i + 1][1] - p[i + 1][0] * p[i][1]; return s / 2; };
export const boxOf = (s: readonly Shape[]): [number, number, number, number] => [Math.min(...s.map(x => x.box[0])), Math.min(...s.map(x => x.box[1])), Math.max(...s.map(x => x.box[2])), Math.max(...s.map(x => x.box[3]))];

/** Ramer-Douglas-Peucker: fewer points, same look. */
export function simplify(p: Pt[], eps = 0.25): Pt[] {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let k = 0, best = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = L < 1e-6 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L;
    if (d > best) { best = d; k = i; }
  }
  return best <= eps ? [a, b] : [...simplify(p.slice(0, k + 1), eps).slice(0, -1), ...simplify(p.slice(k), eps)];
}
export const r1 = (n: number): string => String(Math.round(n * 10) / 10);
export const dOf = (p: Pt[]): string => p.map((q, i) => `${i ? 'L' : 'M'}${r1(q[0])} ${r1(q[1])}`).join(' ');
