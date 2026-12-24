/* Chiều sâu cho hình nhóm craft: cùng ngôn ngữ với lib/ai-gen/art/system/depth.ts (nét dày/mỏng, đậm/nhạt, cạnh khuất sáng, vân chất liệu),
   thêm hai việc: (1) vật kín nét ở lớp gần che nét của mọi lớp xa hơn; (2) hình có viền hở vẫn được tô khối theo bóng ngoài của nó. */
import { area, boxOf, dOf, inside, parseMarkup, r1, simplify, type Pt, type Shape } from '../../../lib/ai-gen/art/system/geom';
import type { Material } from '../../../lib/ai-gen/art/system/depth';

const L: Pt = [0.62, 0.785], BAND = 7.5;
const attr = (w: number, o: number) => `stroke-width="${r1(w)}"${o < 0.985 ? ` opacity="${Math.round(o * 100) / 100}"` : ''}`;
const len = (p: Pt[]) => p.reduce((t, q, i) => (i ? t + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
type Poly = { p: Pt[]; b: number[] };
const poly = (p: Pt[]): Poly => ({ p, b: [Math.min(...p.map(q => q[0])), Math.min(...p.map(q => q[1])), Math.max(...p.map(q => q[0])), Math.max(...p.map(q => q[1]))] });
const hit = (q: Pt, c: Poly) => q[0] > c.b[0] && q[0] < c.b[2] && q[1] > c.b[1] && q[1] < c.b[3] && inside(q, c.p);

function shadowEdge(p: Pt[]): Pt[][] {
  const s = area(p) > 0 ? 1 : -1, out: Pt[][] = []; let cur: Pt[] | null = null;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = [p[i], p[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy); if (n < 1e-6) continue;
    if (((dy * s) / n) * L[0] + ((-dx * s) / n) * L[1] > 0.35) { if (cur) cur.push(b); else out.push((cur = [a, b])); } else cur = null;
  }
  return out;
}
/** Phần của đường gãy không bị vật nào che. */
function visible(p: Pt[], cover: Poly[], min = 1.2): Pt[][] {
  if (!cover.length) return [p];
  const out: Pt[][] = []; let cur: Pt[] = []; const flush = () => { if (cur.length > 1 && len(cur) > min) out.push(cur); cur = []; };
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b] = [p[i], p[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6));
    for (let k = i ? 1 : 0; k <= n; k++) { const q: Pt = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; if (cover.some(c => hit(q, c))) flush(); else cur.push(q); }
  }
  flush(); return out;
}
type Run = [Pt, Pt];
function hatch(b: number[], deg: number, gap: number, keep: (p: Pt) => boolean, min = 1.6): Run[] {
  const t = (deg * Math.PI) / 180, u: Pt = [Math.cos(t), Math.sin(t)], v: Pt = [-u[1], u[0]], c: Pt = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], R = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2, out: Run[] = [];
  for (let k = -R; k <= R; k += gap) {
    let a: Pt | null = null, e: Pt | null = null;
    for (let s = -R; s <= R + 0.7; s += 0.7) {
      const p: Pt = [c[0] + u[0] * s + v[0] * k, c[1] + u[1] * s + v[1] * k];
      if (s <= R && keep(p)) { a ??= p; e = p; } else { if (a && e && Math.hypot(e[0] - a[0], e[1] - a[1]) >= min) out.push([a, e]); a = e = null; }
    }
  }
  return out;
}
const half = (n: number) => Math.round(n * 2) / 2;
const runs = (r: Run[]) => r.map(([a, b]) => `M${half(a[0])} ${half(a[1])}l${half(b[0] - a[0])} ${half(b[1] - a[1])}`).join('');
function texture(P: Poly, others: Poly[], m: Material, seed: number, size: number): string {
  const free = (p: Pt) => hit(p, P) && !others.some(o => hit(p, o)), K = Math.max(0.45, Math.min(1, size / 60));
  const band = (d: number) => (p: Pt) => free(p) && !inside([p[0] + L[0] * d * K, p[1] + L[1] * d * K], P.p), j = (seed % 7) / 10, b = P.b;
  switch (m) {
    case 'metal': return runs(hatch(b, 52, 2.4 + j * 0.4, band(BAND)));
    case 'wood': return runs(hatch(b, b[2] - b[0] > b[3] - b[1] ? 2 : 88, 3 + j, band(BAND + 5), 4));
    case 'cloth': return runs([...hatch(b, 45, 3.8 + j, band(BAND)), ...hatch(b, -45, 3.8 + j, band(BAND))]);
    case 'mesh': return runs([...hatch(b, 0, 4.6 + j, band(BAND + 6)), ...hatch(b, 60, 4.6 + j, band(BAND + 6)), ...hatch(b, 120, 4.6 + j, band(BAND + 6))]);
    case 'glass': return runs(hatch(b, -58, 5, p => free(p) && !inside([p[0] - L[0] * 13, p[1] - L[1] * 13], P.p) && inside([p[0] - L[0] * 3, p[1] - L[1] * 3], P.p), 4).slice(0, 4));
    case 'plant': return runs(hatch(b, 112, 3.4 + j, band(BAND + 2), 2.2));
    case 'circuit': return runs(hatch(b, 0, 4.4 + j, band(BAND + 4), 3));
    case 'fur': case 'stone': case 'clay': {
      const st = m === 'fur' ? 4.4 : m === 'stone' ? 4.4 : 3.8, keep = band(m === 'clay' ? BAND : BAND + 3); let d = '', k = seed >>> 0 || 7;
      const rnd = () => ((k = (Math.imul(k, 1103515245) + 12345) >>> 0) % 1000) / 1000;
      for (let y = b[1]; y < b[3]; y += st) for (let x = b[0]; x < b[2]; x += st) {
        const p: Pt = [x + rnd() * st * 0.8, y + rnd() * st * 0.8]; if (!keep(p)) continue;
        d += m === 'fur' ? `M${half(p[0])} ${half(p[1])}l-1 2.5` : m === 'stone' && rnd() > 0.55 ? `M${half(p[0])} ${half(p[1])}l1.7-1` : `M${half(p[0])} ${half(p[1])}l.4.2`;
      }
      return d;
    }
    default: return runs(hatch(b, 45, 3.1 + j * 0.5, band(BAND - 0.5)));
  }
}

/** Bóng ngoài của hình viền hở: tô lưới, khép khe nhỏ, dò viền. Trả về các đa giác lớn nhất. */
function silhouettes(shapes: Shape[], gap = 2.6): Pt[][] {
  const N = 124, S = 1.2, off = 24, g = new Uint8Array(N * N), T = gap / S;           // lưới 1,2 đơn vị, chừa lề
  const put = (x: number, y: number) => { const X = x / S + off / S, Y = y / S + off / S; for (let i = Math.floor(X - T); i <= X + T; i++) for (let j = Math.floor(Y - T); j <= Y + T; j++) if (i >= 0 && j >= 0 && i < N && j < N && Math.hypot(i - X, j - Y) <= T) g[j * N + i] = 1; };
  for (const s of shapes) for (const u of s.subs) for (let i = 0; i < u.pts.length - 1; i++) { const [a, b] = [u.pts[i], u.pts[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k <= n; k++) put(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n); }
  const outer = new Uint8Array(N * N), q = [0]; outer[0] = 1;
  while (q.length) { const c = q.pop()!, x = c % N, y = (c / N) | 0; for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (i >= 0 && j >= 0 && i < N && j < N && !outer[j * N + i] && !g[j * N + i]) { outer[j * N + i] = 1; q.push(j * N + i); } }
  // co lại đúng bằng bề dày đã tô để viền trùng với nét gốc
  const body = new Uint8Array(N * N), R = Math.round(T);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (outer[y * N + x]) continue; let ok = 1; for (let j = -R; j <= R && ok; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= T * T) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= N || outer[Y * N + X]) { ok = 0; break; } } body[y * N + x] = ok; }
  const seen = new Uint8Array(N * N), out: Pt[][] = [];
  const at = (x: number, y: number) => x >= 0 && y >= 0 && x < N && y < N && body[y * N + x] === 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!at(x, y) || at(x, y - 1) || seen[y * N + x]) continue;
    // dò theo cạnh ô vuông, giữ thân hình bên phải
    const p: Pt[] = []; let X = x, Y = y, d = 0, n = 0; const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    do {
      p.push([X * S - off, Y * S - off]); if (d === 0) seen[Y * N + X] = 1;
      const [dx, dy] = D[d]; X += dx; Y += dy;
      const cell = (dir: number, side: number): boolean => { const [a, b] = D[dir], [c, e] = D[(dir + 1) % 4]; const cx = X + (a + (side > 0 ? c : -c) - 1) / 2, cy = Y + (b + (side > 0 ? e : -e) - 1) / 2; return at(cx, cy); };
      if (!cell(d, 1)) d = (d + 1) % 4; else if (cell(d, -1)) d = (d + 3) % 4;
    } while ((X !== x || Y !== y || d !== 0) && ++n < 4000);
    // làm mượt bậc thang
    let m = p; for (let r = 0; r < 3; r++) m = m.map((q0, i) => { const a = m[(i + m.length - 1) % m.length], b = m[(i + 1) % m.length]; return [(a[0] + 2 * q0[0] + b[0]) / 4, (a[1] + 2 * q0[1] + b[1]) / 4] as Pt; });
    if (m.length > 8 && Math.abs(area([...m, m[0]])) > 90) out.push([...m, m[0]]);
  }
  return out.sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))).slice(0, 4);
}

/** Viết đường nét gọn: tọa độ tương đối, một số lẻ; đưa phép dời/thu (không xoay, không lật) thẳng vào tọa độ. */
const n1 = (v: number) => { const t = String(Math.round(v * 10) / 10); return t === '-0' ? '0' : t.replace(/^(-?)0\./, '$1.'); };
const join = (v: string[]) => v.reduce((t, x) => t + (t && x[0] !== '-' ? ' ' : '') + x, '');
function tight(d: string, k = 1, dx = 0, dy = 0): string | null {
  const T = d.match(/[a-zA-Z]|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/g) ?? []; let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, tx = 0, ty = 0, out = '', last = '';
  const N = () => parseFloat(T[i++]), R = (v: number) => Math.round(v * 10) / 10;
  while (i < T.length) {
    if (/[a-zA-Z]/.test(T[i])) c = T[i++]; const C = c.toUpperCase(), rel = c !== C;
    if (C === 'Z') { out += 'z'; last = 'z'; x = sx; y = sy; px = tx; py = ty; continue; }
    if (!'MLHVCQT'.includes(C)) return null;
    const q: [number, number][] = [], cnt = C === 'C' ? 3 : C === 'Q' ? 2 : 1;
    if (C === 'H') { const v = N(); q.push([rel ? x + v : v, y]); } else if (C === 'V') { const v = N(); q.push([x, rel ? y + v : v]); }
    else for (let j = 0; j < cnt; j++) { const a = N(), b = N(); q.push([rel ? x + a : a, rel ? y + b : b]); }
    [x, y] = q[q.length - 1]; const ab = q.map(([a, b]) => [R(a * k + dx), R(b * k + dy)]);
    const e = ab[ab.length - 1], cmd = C === 'M' ? 'M' : C === 'H' || C === 'V' ? 'L' : C, low = cmd.toLowerCase();
    let v: string;
    if (cmd === 'M') { const first = !out; v = first ? join([n1(e[0]), n1(e[1])]) : join([n1(e[0] - px), n1(e[1] - py)]); out += (first ? 'M' : 'm') + v; sx = x; sy = y; tx = e[0]; ty = e[1]; last = first ? '' : 'l'; }
    else if (cmd === 'L' && e[1] === py) { out += 'h' + n1(e[0] - px); last = 'h'; } else if (cmd === 'L' && e[0] === px) { out += 'v' + n1(e[1] - py); last = 'v'; }
    else { v = join(ab.flatMap(([a, b]) => [n1(a - px), n1(b - py)])); out += low === last ? (v[0] === '-' ? v : ' ' + v) : low + v; last = low; }
    [px, py] = e; if (C === 'M') c = rel ? 'l' : 'L';
  }
  return out;
}
/** Phần hình của một nét, đã đưa phép biến hình vào nếu được. */
function geoOf(s: Shape): { geo: string; tf: string; scale: number } {
  let k = 1, dx = 0, dy = 0, ok = true;
  for (const [, f, q] of s.tf.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const a = q.trim().split(/[\s,]+/).map(Number);
    if (f === 'translate') { dx += k * a[0]; dy += k * (a[1] ?? 0); } else if (f === 'scale' && a[0] > 0 && Math.abs((a[1] ?? a[0]) - a[0]) < 1e-6) k *= a[0]; else ok = false;
  }
  const raw = { geo: s.geo, tf: s.tf, scale: s.scale };
  if (s.tag === 'path') { const d = /d="([^"]*)"/.exec(s.geo)![1], t = ok ? tight(d, k, dx, dy) : tight(d); return t ? { geo: `d="${t}"`, tf: ok ? '' : s.tf, scale: ok ? 1 : s.scale } : raw; }
  if (!ok || !s.tf) return raw;
  const g = (n: string) => Number(new RegExp(`\\b${n}="([^"]*)"`).exec(s.geo)?.[1] ?? 0), R = (v: number) => r1(v);
  if (s.tag === 'circle') return { geo: `cx="${R(g('cx') * k + dx)}" cy="${R(g('cy') * k + dy)}" r="${R(g('r') * k)}"`, tf: '', scale: 1 };
  if (s.tag === 'ellipse') return { geo: `cx="${R(g('cx') * k + dx)}" cy="${R(g('cy') * k + dy)}" rx="${R(g('rx') * k)}" ry="${R(g('ry') * k)}"`, tf: '', scale: 1 };
  return raw;
}
const pathOf = (d: string) => tight(d) ?? d;

function compact(list: string[]): string {
  const wrap = (items: string[], re: RegExp, next: (x: string[]) => string): string => {
    let out = '';
    for (let i = 0; i < items.length; ) { const t = re.exec(items[i])?.[0]; let j = i + 1; while (j < items.length && re.exec(items[j])?.[0] === t) j++; const part = items.slice(i, j); out += t && part.length > 1 ? `<g${t}>${next(part.map(x => x.replace(t, '')))}</g>` : next(part); i = j; }
    return out;
  };
  return wrap(list, / transform="[^"]*"/, x => wrap(x, / stroke-width="[^"]*"/, y => y.join('')));
}

export interface CraftOptions { material?: Material; seed?: number; /** che nét giữa mọi lớp (thân hình mới vẽ theo quy ước này) */ hide?: boolean; /** viền hở: tô khối theo bóng ngoài */ silhouette?: boolean }

export function craftDepth(markup: string, opt: CraftOptions = {}): string {
  const shapes = parseMarkup(markup); if (!shapes.length) return markup;
  const b = boxOf(shapes.filter(s => s.o >= 0.5 && s.z > -4).length ? shapes.filter(s => s.o >= 0.5 && s.z > -4) : shapes), ref = Math.max(1, (b[2] - b[0]) * (b[3] - b[1])), dim = Math.max(b[2] - b[0], b[3] - b[1]);
  const isBig = (s: Shape) => !s.filled && s.o >= 0.7 && s.subs.some(q => q.closed) && (s.box[2] - s.box[0]) * (s.box[3] - s.box[1]) > ref * 0.12;
  if (new Set(shapes.map(s => s.z)).size === 1) for (const s of shapes) if (!isBig(s)) s.z += 4;
  const zs = shapes.map(s => s.z), lo = Math.min(...zs), span = Math.max(1, Math.max(...zs) - lo);
  const solids = shapes.filter(s => !s.filled && s.o >= 0.7).flatMap(s => s.subs.filter(q => q.closed && Math.abs(area(q.pts)) > 3).map(q => ({ z: s.z, s, a: Math.abs(area(q.pts)), P: poly(q.pts) })));
  const cover = (z: number, from = z) => solids.filter(c => c.z > from).map(c => c.P);
  const G = new Map<number, string[]>(), put = (z: number, s: string) => { const g = G.get(z); if (g) g.push(s); else G.set(z, [s]); };
  // hình viền hở: tìm bóng ngoài, nét nằm trên bóng ngoài thành nét viền
  const sil = opt.silhouette ? silhouettes(shapes.filter(s => s.z >= -3 && !s.filled && s.o >= 0.5)) : [];
  const onEdge = (s: Shape) => { if (!sil.length) return false; const P = s.subs.flatMap(u => u.pts); let n = 0; for (const q of P) if (sil.some(c => c.some(e => Math.abs(e[0] - q[0]) < 2.4 && Math.abs(e[1] - q[1]) < 2.4))) n++; return n / P.length > 0.55 && s.subs.reduce((t, u) => t + len(u.pts), 0) > dim * 0.22; };
  for (const s of shapes) {
    const near = (s.z - lo) / span, big = isBig(s) || (s.o >= 0.7 && onEdge(s)), back = s.z < 0, size = Math.min(1, Math.max(s.box[2] - s.box[0], s.box[3] - s.box[1]) / (dim * 0.7 || 1));
    const cv = opt.hide ? cover(s.z) : s.z <= -5 ? cover(s.z, s.z + 3) : [];
    if (s.filled && s.tag === 'circle') { const c: Pt = [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]; if (cv.some(p => hit(c, p))) continue; const e = geoOf(s); put(s.z, `<circle ${e.geo}${e.tf ? ` transform="${e.tf}"` : ''} fill="currentColor" stroke="none"${s.o < 0.985 ? ` opacity="${Math.round(s.o * 100) / 100}"` : ''}/>`); continue; }
    let w = big ? 1.75 + near * 0.35 : s.o >= 0.7 ? 1 + size * 0.5 + near * 0.3 : 0.75 + near * 0.25, o = big ? 1 : s.o >= 0.7 ? 0.86 + near * 0.14 : 0.46 + near * 0.2;
    if (back) { w *= 0.78; o *= 0.66; }
    if (cv.length && !s.filled) {
      const parts = s.subs.flatMap(u => visible(u.closed && len([u.pts[0], u.pts[u.pts.length - 1]]) > 0.01 ? [...u.pts, u.pts[0]] : u.pts, cv)), whole = s.subs.reduce((t, u) => t + len(u.pts), 0);
      if (!parts.length) continue;
      if (parts.reduce((t, p) => t + len(p), 0) < whole * 0.985) { put(s.z, `<path d="${pathOf(parts.map(q => dOf(simplify(q, 0.2))).join(''))}" ${attr(w, o)}/>`); continue; }
    }
    const e = geoOf(s); put(s.z, `<${s.tag} ${e.geo}${e.tf ? ` transform="${e.tf}"` : ''}${s.filled ? ' fill="currentColor"' : ''} ${attr(w / e.scale, o)}/>`);
  }
  let main = solids.filter(x => isBig(x.s) && x.z >= 0 && x.a > 60).map(x => ({ z: x.z, a: x.a, P: x.P })).sort((x, y) => y.a - x.a).slice(0, 5);
  if (!main.length || (sil.length && main[0].a < Math.abs(area(sil[0])) * 0.5)) main = [...main.slice(0, 2), ...sil.map(p => ({ z: 0, a: Math.abs(area(p)), P: poly(p) }))];
  for (const x of main) {
    const above = opt.hide ? cover(x.z) : [], edge = shadowEdge(x.P.p).flatMap(e => visible(e, above)).map(e => simplify(e, 0.4)).filter(e => len(e) > 4);
    if (edge.length) put(x.z, `<path d="${pathOf(edge.map(dOf).join(''))}" ${attr(3.5, 0.38)}/>`);
    const others = solids.filter(c => c.P.p !== x.P.p && (c.z > x.z || c.a < x.a * 0.96) && c.z >= 0).map(c => c.P), t = texture(x.P, others, opt.material ?? 'plain', opt.seed ?? 1, Math.min(x.P.b[2] - x.P.b[0], x.P.b[3] - x.P.b[1]));
    if (t) put(x.z, `<path d="${pathOf(t)}" ${attr(0.7, 0.42)}/>`);
  }
  return [...G.keys()].sort((p, q) => p - q).map(z => `<g data-z="${Math.round(z * 10) / 10}">${compact(G.get(z)!)}</g>`).join('');
}
