import { area, dOf, inside, parseMarkup, r1, simplify, type Pt } from './geom';

/* MATERIAL MOTIFS for new items. When the name says what a thing is made of ("Stone Lantern", "Ice Lantern") the material must be
   seen at a glance, not only as a shading band: masonry, icicles, rivets, paper ribs... Lines are clipped to the main outlines and
   stay off the smaller parts on top of them. */

export type Motif = 'metal' | 'gold' | 'wood' | 'stone' | 'clay' | 'cloth' | 'paper' | 'glass' | 'ice' | 'plant' | 'fur' | 'mesh' | 'circuit';
const WORDS: Record<Motif, string> = {
  gold: 'gold golden gilded silver platinum',
  metal: 'iron copper bronze tin steel metal metallic alloy lead brass titanium aluminium aluminum chrome nickel zinc',
  wood: 'wood wooden timber oak bamboo cedar birch pine walnut mahogany log plank',
  stone: 'stone rock granite basalt limestone sandstone marble slate concrete brick cobblestone flint obsidian',
  clay: 'clay mud ceramic earthenware terracotta porcelain adobe',
  cloth: 'cloth linen wool woolen cotton fabric silk felt canvas woven knitted quilted velvet lace denim',
  paper: 'paper parchment papyrus cardboard origami',
  glass: 'glass crystal lens diamond quartz transparent',
  ice: 'ice frost frozen icy',
  plant: 'leaf grass reed straw vine herbal moss floral ivy flower wicker',
  fur: 'fur furry feather feathered hide wolf sheepskin',
  mesh: 'graphene nanotube carbon mesh net lattice wire',
  circuit: 'digital electronic smart quantum circuit robotic cyber neural',
};
const OF = new Map<string, Motif>();
for (const [m, w] of Object.entries(WORDS)) for (const t of w.split(' ')) if (!OF.has(t)) OF.set(t, m as Motif);
/** Which word it was: two metals must not look the same. */
export const motifWord = (tokens: readonly string[]): string => tokens.find(t => OF.has(t)) ?? '';
export const motifOf = (tokens: readonly string[]): Motif | null => { for (const t of tokens) { const m = OF.get(t); if (m) return m; } return null; };

const poly = (q: Pt[]) => dOf(simplify(q, 0.15));

export function motifMarkup(body: string, kind: Motif, seed: number, sub = 0): string {
  const shapes = parseMarkup(body).filter(s => !s.filled && s.o >= 0.7 && s.z >= -2);
  const closed = shapes.flatMap(s => s.subs.filter(q => q.closed).map(q => ({ z: s.z, p: q.pts, a: Math.abs(area(q.pts)) }))).filter(x => x.a > 40).sort((x, y) => y.a - x.a);
  const main = closed.filter(x => x.a >= closed[0].a * 0.12).slice(0, 5);
  if (!main.length) return '';
  let k = seed >>> 0 || 7;
  const rnd = () => ((k = (Math.imul(k, 1103515245) + 12345) >>> 0) >>> 8) % 1000 / 1000;
  const out: { d: string; w: number; o: number }[] = [], put = (d: string, w = 1, o = 0.72) => { if (d) out.push({ d, w, o }); };
  const all = main.map(m => m.p), top = Math.max(...main.map(m => m.z)) + 1;

  main.forEach((m, mi) => {
    const others = closed.filter(c => c.p !== m.p && c.a < m.a * 0.96).map(c => c.p);
    const keep = (p: Pt) => inside(p, m.p) && !others.some(o => inside(p, o));
    const xs = m.p.map(p => p[0]), ys = m.p.map(p => p[1]), [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], w = x1 - x0, h = y1 - y0;
    /** keeps the part of a line that lies on this outline */
    const clip = (q: Pt[], min = 2): string => {
      const parts: Pt[][] = []; let cur: Pt[] = [];
      const flush = () => { if (cur.length > 1 && Math.hypot(cur[0][0] - cur[cur.length - 1][0], cur[0][1] - cur[cur.length - 1][1]) >= min) parts.push(cur); cur = []; };
      for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let t = 0; t <= n; t++) { const p: Pt = [a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n]; if (keep(p)) cur.push(p); else flush(); } }
      flush(); return parts.map(poly).join(' ');
    };
    /** evenly spaced points on the outline with the inward normal */
    const walk = (gap: number): { p: Pt; n: Pt }[] => {
      const r: { p: Pt; n: Pt }[] = [], s = area(m.p) > 0 ? 1 : -1; let left = gap / 2;
      for (let i = 0; i < m.p.length - 1; i++) { const [a, b] = [m.p[i], m.p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue; const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; let t = left; while (t <= L) { r.push({ p: [a[0] + u[0] * t, a[1] + u[1] * t], n: [-u[1] * s, u[0] * s] }); t += gap; } left = t - L; }
      return r;
    };
    const wavy = (y: number, amp: number): Pt[] => Array.from({ length: 25 }, (_, i) => [x0 + w * i / 24, y + Math.sin(i * 0.75 + mi + y) * amp] as Pt);
    switch (kind) {
      case 'metal': case 'gold': {
        if (Math.min(w, h) < 11) break;
        if (kind === 'gold') {                                      // precious metal is polished: a curved sheen, no rivets
          for (const f of sub % 2 ? [0.2, 0.28] : [0.2, 0.5, 0.8]) put(clip(Array.from({ length: 13 }, (_, i) => [x0 + w * f - Math.sin(Math.PI * i / 12) * w * 0.09, y0 + h * (0.08 + 0.84 * i / 12)] as Pt), 4), sub % 2 ? 1.6 : 1, 0.8);
          break;
        }
        const way = sub % 3;                                        // bronze, iron and copper things differ from one another
        if (way === 1) for (const f of [0.33, 0.66]) { put(clip([[x0, y0 + h * f], [x1, y0 + h * f]], 4), 1.1, 0.75); put(clip([[x0, y0 + h * f + 2.4], [x1, y0 + h * f + 2.4]], 4), 0.8, 0.6); }
        if (way === 2) { let d = ''; for (let y = y0 + 6; y < y1; y += 8) for (let x = x0 + 5 + (y % 16 > 8 ? 4 : 0); x < x1; x += 9) if (keep([x, y]) && keep([x + 4, y])) d += `M${r1(x)} ${r1(y)}q2 2 4 0`; put(d, 1, 0.7); break; }
        put(walk(Math.max(9, (w + h) / 9)).map(({ p, n }) => [p[0] + n[0] * 3.6, p[1] + n[1] * 3.6] as Pt).filter(keep).map(p => `M${r1(p[0] - 1.1)} ${r1(p[1])}a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0`).join(' '), 1, 0.9);
        break;
      }
      case 'wood': {
        const across = w >= h, n = Math.max(2, Math.round((across ? h : w) / 5.5));
        for (let i = 1; i < n; i++) put(clip(across ? wavy(y0 + h * i / n, 0.9) : Array.from({ length: 25 }, (_, t) => [x0 + w * i / n + Math.sin(t * 0.7 + i) * 0.9, y0 + h * t / 24] as Pt), 4), 0.9, 0.62);
        break;
      }
      case 'stone': {
        const row = Math.max(6, Math.min(11, h / 3));
        for (let y = y0 + row, r = 0; y < y1 + row; y += row, r++) {
          if (y < y1 - 1.5) put(clip([[x0, y + rnd() - 0.5], [x0 + w / 2, y + rnd() - 0.5], [x1, y + rnd() - 0.5]]), 1.1, 0.75);
          for (let x = x0 + (r % 2 ? 5 : 11) + rnd() * 3; x < x1; x += 11 + rnd() * 4) put(clip([[x, y - row], [x + rnd() * 1.6 - 0.8, y]]), 1.1, 0.75);
        }
        break;
      }
      case 'clay': {   // a painted zigzag band between two rings, and grit
        const c = y0 + h * 0.5, a = Math.min(4, h * 0.12), zig: Pt[] = [];
        for (let x = x0, t = 0; x <= x1; x += 4, t++) zig.push([x, c + (t % 2 ? a : -a)]);
        put(clip(zig, 1), 1.2, 0.85); put(clip([[x0, c - a - 2.6], [x1, c - a - 2.6]], 3), 1, 0.7); put(clip([[x0, c + a + 2.6], [x1, c + a + 2.6]], 3), 1, 0.7);
        let d = ''; for (let t = 0; t < w * h / 45; t++) { const p: Pt = [x0 + rnd() * w, y0 + rnd() * h]; if (keep(p) && Math.abs(p[1] - c) > a + 4) d += `M${r1(p[0])} ${r1(p[1])}l.3.2`; } put(d, 1.3, 0.7);
        break;
      }
      case 'cloth': { const q = walk(4.4); put(q.map(({ p, n }) => { const a: Pt = [p[0] + n[0] * 3, p[1] + n[1] * 3], t: Pt = [n[1], -n[0]]; return keep(a) ? `M${r1(a[0] - t[0] * 1.2)} ${r1(a[1] - t[1] * 1.2)}l${r1(t[0] * 2.4)} ${r1(t[1] * 2.4)}` : ''; }).join(''), 1, 0.85); break; }
      case 'paper': for (let y = y0 + 4.5; y < y1 - 1; y += 4.8) put(clip(Array.from({ length: 13 }, (_, i) => [x0 + w * i / 12, y + Math.sin(Math.PI * i / 12) * 1.6] as Pt), 4), 0.9, 0.7); break;
      case 'glass': for (const [f, g] of [[0.18, 1.5], [0.3, 0.9], [0.72, 1.2]] as const) put(clip([[x0 + w * f + h * 0.22, y0], [x0 + w * f - h * 0.22, y1]], 5), g, 0.7); break;
      case 'ice': {
        for (let i = 0; i < 3; i++) { const a = x0 + w * (0.15 + 0.3 * i); put(clip([[a, y0], [a + w * 0.16, y0 + h * 0.45], [a - w * 0.05, y1]], 3), 0.9, 0.55); }
        // icicles hang from every edge whose outside is below
        const drip = walk(4.2).filter(({ n }) => n[1] < -0.75);
        put(drip.map(({ p }, i) => { const l = 4 + ((i * 7 + seed) % 5) * 1.7; const tip: Pt = [p[0], p[1] + l]; return all.some(o => inside([p[0], p[1] + 1.5], o)) && l > 6 ? '' : `M${r1(p[0] - 1.7)} ${r1(p[1])}L${r1(tip[0])} ${r1(tip[1])}L${r1(p[0] + 1.7)} ${r1(p[1])}`; }).join(''), 1.2, 0.95);
        break;
      }
      case 'plant': put(walk(13).filter(({ p, n }) => !all.some(o => inside([p[0] - n[0] * 3, p[1] - n[1] * 3], o))).map(({ p, n }) => { const t: Pt = [n[1], -n[0]], e: Pt = [p[0] - n[0] * 5 + t[0] * 4, p[1] - n[1] * 5 + t[1] * 4]; return `M${r1(p[0])} ${r1(p[1])}Q${r1(p[0] - n[0] * 5)} ${r1(p[1] - n[1] * 5)} ${r1(e[0])} ${r1(e[1])}Q${r1(p[0] + t[0] * 5)} ${r1(p[1] + t[1] * 5)} ${r1(p[0])} ${r1(p[1])}`; }).join(''), 1.1, 0.85); break;
      case 'fur': put(walk(3.6).filter(({ p, n }) => !all.some(o => inside([p[0] - n[0] * 2, p[1] - n[1] * 2], o))).map(({ p, n }, i) => `M${r1(p[0])} ${r1(p[1])}l${r1(-n[0] * (3 + i % 3) + n[1] * 1.4)} ${r1(-n[1] * (3 + i % 3) - n[0] * 1.4)}`).join(''), 1, 0.8); break;
      case 'mesh': for (const g of [0, 60, 120]) { const t = g * Math.PI / 180, R = Math.hypot(w, h) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; for (let s = -R; s < R; s += 6.5) put(clip([[cx - Math.sin(t) * s - Math.cos(t) * R, cy + Math.cos(t) * s - Math.sin(t) * R], [cx - Math.sin(t) * s + Math.cos(t) * R, cy + Math.cos(t) * s + Math.sin(t) * R]], 3), 0.8, 0.5); } break;
      case 'circuit': for (let i = 0, y = y0 + 6; y < y1 - 3; y += 8, i++) { const l = w * (0.25 + 0.35 * rnd()), a: Pt = i % 2 ? [x0, y] : [x1, y], s = i % 2 ? 1 : -1, b: Pt = [a[0] + s * l, y], e: Pt = [b[0] + s * 3, y + 3]; put(clip([a, b, e], 4), 1, 0.75); if (keep(e)) put(`M${r1(e[0] - 1.3)} ${r1(e[1] + 1.3)}a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0`, 1, 0.85); } break;
    }
  });
  let extra = '';
  if (kind === 'gold') extra = '<path d="M88 6l1.8 5 5 1.8-5 1.8-1.8 5-1.8-5-5-1.8 5-1.8Z M10 70l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3-3.3-1.2 3.3-1.2Z" stroke-width="1.1"/>';
  // one path per style keeps the drawing small
  const by = new Map<string, string[]>();
  for (const o of out) { const s = `stroke-width="${o.w}" opacity="${o.o}"`; const g = by.get(s); if (g) g.push(o.d); else by.set(s, [o.d]); }
  const paths = [...by].map(([s, d]) => `<path d="${d.join(' ')}" ${s}/>`).join('') + extra;
  return paths ? `<g data-z="${top}">${paths}</g>` : '';
}
