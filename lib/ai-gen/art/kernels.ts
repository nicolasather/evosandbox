import type { Rng } from './rng';
import type { Palette } from './palette';
import { circle, ellipse, group, line, path, polygon, rect, smoothClosed } from './shapes';

/* One drawing kernel per visual family (40). A kernel returns SVG children in a 100x100 box.
   Kernels vary proportions and placement with the seed, but the family decides the silhouette and parts.
   Style: flat fills from the item palette, dark outline, one highlight and one shade per form. */

type Kernel = (r: Rng, p: Palette) => string[];

const jitter = (r: Rng, v: number, amt: number) => v + r.range(-amt, amt);
const S = (fill: string, width = 2) => ({ fill, width });

/** A lumpy irregular outline around (cx, cy) with radius ~rad. */
function blob(r: Rng, cx: number, cy: number, rad: number, k = 8): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2;
    const rr = rad * r.range(0.78, 1.08);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86]);
  }
  return pts;
}

/* ---- stone, earth, tools ---- */
const k01: Kernel = (r, p) => {
  const body = blob(r, 50, 52, 34, 9);
  return [
    path(smoothClosed(body), S(p.base, 2.4)),
    path(`M${(30).toFixed(1)} 48 Q50 ${jitter(r, 42, 4).toFixed(1)} 70 ${jitter(r, 50, 4).toFixed(1)}`, { stroke: p.shade, width: 1.4, opacity: 0.8 }),
    path(`M24 64 Q48 ${jitter(r, 60, 3).toFixed(1)} 78 60`, { stroke: p.shade, width: 1.2, opacity: 0.6 }),
    ellipse(jitter(r, 60, 6), jitter(r, 45, 5), 4, 3, S(p.accent, 1.2), r.range(-40, 40)),
    ellipse(jitter(r, 40, 6), jitter(r, 62, 5), 3, 2, S(p.paper, 1), r.range(-40, 40)),
  ];
};

const k02: Kernel = (r, p) => {
  const tip: [number, number] = [jitter(r, 86, 4), jitter(r, 30, 6)];
  const a: [number, number] = [14, 74], b: [number, number] = [30, 60];
  return [
    path(`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${tip[0]} ${tip[1]} L${jitter(r, 70, 4)} ${jitter(r, 84, 4)} Z`, S(p.base, 2.4)),
    path(`M${b[0]} ${b[1]} Q52 ${jitter(r, 52, 3)} ${tip[0]} ${tip[1]}`, { stroke: p.light, width: 1.6 }),
    path(`M34 70 Q48 ${jitter(r, 66, 3)} 60 62`, { stroke: p.shade, width: 1.2, opacity: 0.7 }),
    path(`M22 72 Q28 ${jitter(r, 80, 2)} 32 84`, { stroke: p.paper, width: 1.2, opacity: 0.7 }),
    path(`M${tip[0] - 6} ${tip[1] + 10} Q${tip[0] - 10} ${tip[1] + 22} ${jitter(r, 64, 3)} 78`, { stroke: p.dark, width: 1.2, opacity: 0.6 }),
  ];
};

const k03: Kernel = (r, p) => {
  const x0 = 16, x1 = 84, y = jitter(r, 50, 4);
  return [
    path(`M${x0} ${y - 6} Q50 ${y - 14} ${x1 - 8} ${y - 8} Q${x1 + 2} ${y} ${x1 - 8} ${y + 8} Q50 ${y + 12} ${x0} ${y + 6} Q${x0 - 4} ${y} ${x0} ${y - 6} Z`, S(p.paper, 2.4)),
    ellipse(x0 + 2, y, 5, 6, S(p.base, 1.8)),
    ellipse(x1 - 6, y, 6, 8, S(p.base, 1.8)),
    ...[30, 42, 54, 66].map(x => circle(jitter(r, x, 2), y + r.range(-3, 3), 0.9, S(p.dark, 0.6))),
    path(`M26 ${y - 4} Q50 ${y - 8} 70 ${y - 3}`, { stroke: p.shade, width: 1.2, opacity: 0.7 }),
  ];
};

const k04: Kernel = (r, p) => {
  const w = jitter(r, 16, 2), y0 = 22, len = 66;
  return [
    rect(18, y0, len, w * 2, S(p.base, 2.4), 3),
    line(20, y0 + w * 0.6, 82, y0 + w * 0.6, { stroke: p.shade, width: 1 }),
    line(24, y0 + w * 1.4, 80, y0 + w * 1.4, { stroke: p.shade, width: 0.9, opacity: 0.7 }),
    ellipse(20, y0 + w, 4, w * 0.9, S(p.paper, 1.4)),
    ellipse(jitter(r, 60, 4), y0 + w * 0.9, 2.2, 1.6, S(p.dark, 1)),
  ];
};

const k05: Kernel = (_r, p) => {
  const out: string[] = [];
  for (let s = 0; s < 3; s++) {
    const off = (s - 1) * 6;
    out.push(path(`M14 ${50 + off} C30 ${34 + off} 44 ${66 + off} 58 ${50 + off} S78 ${34 + off} 86 ${50 + off}`, { stroke: s === 1 ? p.base : p.shade, width: 6, opacity: 1 }));
    out.push(path(`M14 ${50 + off} C30 ${34 + off} 44 ${66 + off} 58 ${50 + off} S78 ${34 + off} 86 ${50 + off}`, { stroke: p.light, width: 1.2, opacity: 0.7 }));
  }
  out.push(path('M14 50 C30 34 44 66 58 50 S78 34 86 50', { stroke: p.dark, width: 0.8, opacity: 0.6 }));
  return out;
};

const k06: Kernel = (r, p) => {
  const x0 = 20, y0 = 20, s = 60, cells = 6, c = s / cells, out = [rect(x0, y0, s, s, S(p.base, 2.2), 2)];
  for (let i = 1; i < cells; i++) {
    out.push(line(x0 + i * c, y0, x0 + i * c, y0 + s, { stroke: p.shade, width: 1 }));
    out.push(line(x0, y0 + i * c, x0 + s, y0 + i * c, { stroke: p.shade, width: 1 }));
  }
  const pick = r.pick([0, 2, 4]);
  out.push(line(x0 + pick * c + 1, y0, x0 + pick * c + 1, y0 + s, { stroke: p.light, width: 2, opacity: 0.8 }));
  out.push(path(`M${x0 - 4} ${y0 + s + 4} Q50 ${y0 + s + 12} ${x0 + s + 4} ${y0 + s + 2}`, { stroke: p.accent, width: 2 }));
  return out;
};

const k07: Kernel = (r, p) => {
  const body = blob(r, 50, 50, 34, 10);
  return [
    path(smoothClosed(body), S(p.base, 2.4)),
    path('M30 36 Q50 30 68 40', { stroke: p.light, width: 1.6, opacity: 0.8 }),
    ...[0, 1, 2, 3, 4].map(i => line(26 + i * 11, 70 + (i % 2) * 2, 30 + i * 11, 76, { stroke: p.dark, width: 1, opacity: 0.7 })),
    circle(jitter(r, 36, 4), 54, 1.2, S(p.dark, 0.8)),
    circle(jitter(r, 62, 4), 60, 1.2, S(p.dark, 0.8)),
  ];
};

/* ---- plants and food ---- */
const k08: Kernel = (r, p) => {
  const lean = r.range(-6, 6);
  return [
    path(`M50 92 Q${50 + lean} 60 50 22`, { stroke: p.dark, width: 2.4 }),
    path(`M50 60 Q30 54 24 40 Q40 42 50 56`, S(p.base, 1.8)),
    path(`M50 48 Q70 40 78 26 Q60 28 50 40`, S(p.light, 1.8)),
    path(`M50 22 Q44 10 50 4 Q56 10 50 22 Z`, S(p.accent, 1.6)),
    path('M50 62 Q36 60 30 52', { stroke: p.dark, width: 0.9, opacity: 0.6 }),
  ];
};

const k09: Kernel = (r, p) => {
  const body = blob(r, 50, 54, 30, 8);
  return [
    path(smoothClosed(body), S(p.base, 2.2)),
    ellipse(jitter(r, 50, 3), 50, 16, 9, S(p.paper, 1.2)),
    ellipse(50, 50, 9, 5, S(p.accent, 1)),
    path('M26 60 Q50 74 72 60', { stroke: p.shade, width: 1.2, opacity: 0.6 }),
  ];
};

/* ---- ceramics and construction ---- */
const k10: Kernel = (r, p) => {
  const h = jitter(r, 60, 3), top = 24;
  const prof: [number, number][] = [[38, top], [62, top], [70, top + 14], [76, 50], [70, 70], [58, 84], [42, 84], [30, 70], [24, 50], [30, top + 14]];
  return [
    path(smoothClosed(prof.map(([x, y]) => [x, y + (h - 60) * 0.1] as [number, number])), S(p.base, 2.4)),
    path(`M32 ${top + 4} Q50 ${top + 8} 68 ${top + 4}`, { stroke: p.dark, width: 1.4 }),
    path('M30 60 Q38 66 46 62', { stroke: p.light, width: 1.4, opacity: 0.8 }),
    path('M34 84 L66 84', { stroke: p.dark, width: 2 }),
  ];
};

const k11: Kernel = (_r, p) => {
  const out: string[] = [];
  for (let row = 0; row < 3; row++) {
    const y = 30 + row * 18, offset = row % 2 ? 10 : 0;
    for (let x = 14 + offset; x < 84; x += 22) out.push(rect(x, y, Math.min(20, 84 - x), 15, S(row === 1 ? p.light : p.base, 1.8), 1));
  }
  out.push(line(14, 78, 86, 78, { stroke: p.shade, width: 2 }));
  return out;
};

const k12: Kernel = (r, p) => {
  const out: string[] = [];
  for (let row = 0; row < 4; row++) {
    const y = 18 + row * 19, offset = row % 2 ? 0 : 12;
    let x = 10 + offset;
    while (x < 88) {
      const w = Math.min(r.range(20, 30), 88 - x);
      out.push(rect(x, y, w, 17, S(row % 2 ? p.light : p.base, 2), 1));
      x += w + 1.5;
    }
  }
  return out;
};

const k13: Kernel = (_r, p) => [
  rect(20, 22, 10, 60, S(p.base, 2.2), 1),
  rect(70, 22, 10, 60, S(p.base, 2.2), 1),
  rect(14, 18, 72, 10, S(p.light, 2), 1),
  rect(16, 66, 68, 8, S(p.shade, 2), 1),
  line(44, 30, 56, 30, { stroke: p.dark, width: 1.4 }),
  circle(25, 52, 1.8, S(p.dark, 1)),
  circle(75, 52, 1.8, S(p.dark, 1)),
  path('M38 36 L62 36 L62 58 L38 58 Z', { fill: 'none', stroke: p.dark, width: 1 }),
];

const k14: Kernel = (_r, p) => [
  rect(18, 46, 64, 36, S(p.base, 2.2), 1),
  polygon([[12, 48], [50, 20], [88, 48]], S(p.accent, 2.2)),
  rect(40, 62, 20, 20, S(p.dark, 1.6), 1),
  rect(24, 54, 10, 10, S(p.light, 1.4), 0),
  rect(66, 54, 10, 10, S(p.light, 1.4), 0),
  line(10, 86, 90, 86, { stroke: p.shade, width: 2 }),
];

/* ---- water, boats, roads ---- */
const k15: Kernel = (r, p) => [
  path('M8 40 Q50 28 92 40 L92 60 Q50 48 8 60 Z', S(p.base, 2.2)),
  path('M8 50 Q50 38 92 50', { stroke: p.accent, width: 3, opacity: 0.8 }),
  path(`M10 ${jitter(r, 70, 3)} Q50 ${jitter(r, 58, 3)} 90 70`, { stroke: p.shade, width: 2 }),
  path('M16 56 Q24 53 32 56', { stroke: p.light, width: 1.2 }),
  path('M60 46 Q68 44 76 46', { stroke: p.light, width: 1.2 }),
];

const k16: Kernel = (r, p) => [
  path(`M14 58 Q50 80 86 58 L76 46 L24 46 Z`, S(p.base, 2.4)),
  line(50, 46, 50, 12, { stroke: p.dark, width: 2.4 }),
  path(`M50 14 L${jitter(r, 74, 3)} 40 L50 40 Z`, S(p.paper, 1.8)),
  line(24, 46, 50, 16, { stroke: p.dark, width: 0.9, opacity: 0.7 }),
  line(76, 46, 50, 16, { stroke: p.dark, width: 0.9, opacity: 0.7 }),
  line(26, 52, 74, 52, { stroke: p.shade, width: 1.2 }),
];

const k17: Kernel = (_r, p) => [
  path('M10 74 Q50 22 90 74', S(p.base, 2.6)),
  path('M18 74 Q50 34 82 74', { stroke: p.shade, width: 1.4, opacity: 0.8 }),
  rect(8, 72, 84, 8, S(p.light, 2), 1),
  ...[24, 50, 76].map(x => rect(x - 3, 62, 6, 10, S(p.dark, 1), 0)),
];

const k18: Kernel = (_r, p) => [
  ellipse(50, 52, 28, 16, S(p.base, 2.2)),
  ellipse(80, 40, 9, 8, S(p.base, 2.2)),
  line(30, 64, 30, 84, { stroke: p.dark, width: 3 }),
  line(44, 64, 44, 84, { stroke: p.dark, width: 3 }),
  line(62, 64, 62, 84, { stroke: p.dark, width: 3 }),
  line(72, 62, 72, 82, { stroke: p.dark, width: 3 }),
  path('M86 36 Q92 30 90 24', { stroke: p.dark, width: 1.6 }),
];

const k19: Kernel = (r, p) => [
  path(`M50 ${jitter(r, 8, 2)} C66 26 74 44 66 66 C62 80 40 80 34 66 C26 46 36 30 50 8 Z`, S(p.accent, 2)),
  path('M50 36 C58 48 60 60 52 72 C46 78 40 70 42 60 C44 50 46 44 50 36 Z', S(p.light, 1.4)),
  rect(22, 80, 56, 8, S(p.dark, 1.6), 2),
];

const k20: Kernel = (r, p) => [
  path(smoothClosed(blob(r, 50, 52, 30, 8)), S(p.base, 2.4)),
  path('M30 44 Q44 36 58 42', { stroke: p.light, width: 2.2 }),
  path('M54 60 L62 56 L66 66', { stroke: p.accent, width: 2 }),
  circle(40, 62, 3, S(p.accent, 1.2)),
  circle(64, 46, 2, S(p.paper, 1)),
];

const k21: Kernel = (_r, p) => [
  path('M50 10 L70 16 L70 58 L50 60 Z', S(p.paper, 2)),
  path('M50 10 L30 16 L30 58 L50 60 Z', S(p.base, 2)),
  rect(46, 60, 8, 30, S(p.accent, 1.8), 2),
  rect(36, 58, 28, 5, S(p.dark, 1.4), 1),
  line(38, 20, 38, 50, { stroke: p.light, width: 1 }),
];

const k22: Kernel = (_r, p) => {
  const teeth = (cx: number, cy: number, R: number, n: number): string[] => {
    const out: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      out.push(rect(cx + Math.cos(a) * R - 3, cy + Math.sin(a) * R - 3, 6, 6, S(p.base, 1.4), 1, (a * 180) / Math.PI));
    }
    return out;
  };
  return [
    ...teeth(36, 46, 22, 8), circle(36, 46, 20, S(p.base, 2)), circle(36, 46, 6, S(p.dark, 1.4)),
    ...teeth(70, 66, 14, 6), circle(70, 66, 12, S(p.light, 1.8)), circle(70, 66, 3.5, S(p.dark, 1.2)),
  ];
};

const k23: Kernel = (r, p) => [
  ellipse(50, 50, 34, 22, S(p.base, 2.2), r.range(-20, 20)),
  ellipse(50, 50, 26, 14, S(p.paper, 1.2), r.range(-20, 20)),
  path('M28 40 Q36 30 48 28', { stroke: '#FFFFFF', width: 2.4, opacity: 0.9 }),
  line(84, 50, 92, 50, { stroke: p.shade, width: 2 }),
];

/* ---- writing, media, measurement ---- */
const k24: Kernel = (_r, p) => [
  path('M50 26 Q34 20 14 26 L14 80 Q34 74 50 80 Z', S(p.paper, 2)),
  path('M50 26 Q66 20 86 26 L86 80 Q66 74 50 80 Z', S(p.light, 2)),
  ...[40, 48, 56, 64, 72].map(y => line(20, y, 44, y - 1, { stroke: p.shade, width: 1 })),
  ...[40, 48, 56, 64, 72].map(y => line(56, y - 1, 80, y, { stroke: p.shade, width: 1 })),
];

const k25: Kernel = (_r, p) => [
  rect(14, 30, 72, 44, S(p.base, 2.2), 6),
  circle(50, 52, 16, S(p.paper, 2)),
  circle(50, 52, 8, S(p.dark, 1.6)),
  rect(22, 36, 10, 6, S(p.accent, 1), 1),
  line(14, 80, 86, 80, { stroke: p.shade, width: 2 }),
];

const k26: Kernel = (r, p) => {
  const out = [circle(50, 50, 34, S(p.paper, 2.2)), circle(50, 50, 28, S('none', 0.8))];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    out.push(line(50 + Math.cos(a) * 24, 50 + Math.sin(a) * 24, 50 + Math.cos(a) * 28, 50 + Math.sin(a) * 28, { stroke: p.dark, width: 1.4 }));
  }
  const a = r.range(0, Math.PI * 2);
  out.push(line(50, 50, 50 + Math.cos(a) * 20, 50 + Math.sin(a) * 20, { stroke: p.accent, width: 2.4 }));
  out.push(circle(50, 50, 3, S(p.dark, 1)));
  return out;
};

const k27: Kernel = (r, p) => {
  const out = [circle(50, 50, 32, S(p.base, 2.2)), circle(50, 50, 20, S(p.paper, 1.4))];
  const a = r.range(-0.6, 0.6);
  out.push(line(14 + a * 10, 50, 86, 50 - a * 10, { stroke: p.dark, width: 1.6 }));
  out.push(line(50, 18, 50, 82, { stroke: p.accent, width: 1.2, opacity: 0.8 }));
  out.push(circle(50, 50, 2.5, S(p.dark, 1)));
  return out;
};

const k28: Kernel = (_r, p) => [
  line(30, 20, 66, 72, { stroke: p.paper, width: 4 }),
  line(70, 20, 34, 72, { stroke: p.paper, width: 4 }),
  circle(30, 20, 5, S(p.base, 1.6)),
  circle(70, 20, 5, S(p.base, 1.6)),
  path('M44 74 L56 74 L56 88 Q50 92 44 88 Z', S(p.accent, 1.6)),
];

const k29: Kernel = (r, p) => [
  path('M42 16 L58 16 L58 36 L74 74 Q76 84 66 84 L34 84 Q24 84 26 74 L42 36 Z', S(p.paper, 2)),
  path(`M31 ${jitter(r, 66, 3)} L69 ${jitter(r, 66, 3)} L74 74 Q76 84 66 84 L34 84 Q24 84 26 74 Z`, S(p.accent, 1.2)),
  line(40, 16, 60, 16, { stroke: p.dark, width: 2.4 }),
  line(20, 90, 80, 90, { stroke: p.shade, width: 2 }),
];

const k30: Kernel = (_r, p) => {
  const pts: [number, number][] = [[24, 30], [74, 22], [80, 66], [36, 78], [56, 50]];
  const out: string[] = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if ((i + j) % 2 === 0) out.push(line(pts[i][0], pts[i][1], pts[j][0], pts[j][1], { stroke: p.shade, width: 1.2 }));
  pts.forEach(([x, y], i) => out.push(circle(x, y, i === 4 ? 8 : 6, S(i === 4 ? p.base : p.paper, 1.8))));
  return out;
};

/* ---- machines, electronics, communications ---- */
const k31: Kernel = (_r, p) => [
  rect(14, 40, 46, 36, S(p.base, 2.2), 3),
  rect(60, 52, 26, 16, S(p.dark, 1.6), 2),
  path('M36 40 Q40 22 56 18 Q70 16 74 28', { stroke: p.shade, width: 3 }),
  circle(78, 60, 12, S(p.light, 1.8)),
  circle(78, 60, 4, S(p.dark, 1)),
];

const k32: Kernel = (_r, p) => {
  const out = [rect(16, 34, 68, 32, S(p.base, 2.2), 4)];
  for (let i = 0; i < 9; i++) out.push(ellipse(22 + i * 7.2, 50, 3.4, 12, S('none', 1.2)));
  out.push(rect(12, 22, 8, 14, S(p.accent, 1.4), 1), rect(80, 66, 8, 14, S(p.accent, 1.4), 1));
  return out;
};

const k33: Kernel = (_r, p) => [
  line(50, 80, 50, 40, { stroke: p.dark, width: 2.2 }),
  path('M50 40 Q30 40 30 22 Q50 10 70 22 Q70 40 50 40 Z', S(p.paper, 1.6)),
  path('M30 60 Q50 54 70 60', S(p.base, 3)),
  path('M24 36 Q18 40 24 50', { stroke: p.shade, width: 1.4 }),
  path('M76 36 Q82 40 76 50', { stroke: p.shade, width: 1.4 }),
  rect(36, 80, 28, 8, S(p.accent, 1.6), 2),
];

const k34: Kernel = (_r, p) => {
  const out = [rect(14, 20, 72, 60, S(p.base, 2.2), 3)];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) out.push(rect(24 + i * 15, 30 + j * 14, 9, 8, S(p.paper, 1), 1));
  for (let i = 0; i < 6; i++) out.push(line(18 + i * 12, 80, 18 + i * 12, 88, { stroke: p.dark, width: 2 }));
  return out;
};

const k35: Kernel = (_r, p) => [
  rect(12, 20, 76, 60, S(p.base, 2.2), 6),
  rect(12, 20, 76, 12, S(p.accent, 1.6), 6),
  line(22, 46, 60, 46, { stroke: p.paper, width: 3 }),
  line(22, 58, 74, 58, { stroke: p.light, width: 2 }),
  line(22, 68, 54, 68, { stroke: p.light, width: 2 }),
  path('M64 66 L72 74 L84 60', { stroke: p.accent, width: 2 }),
];

/* ---- process, knowledge, society, economy, games ---- */
const k36: Kernel = (_r, p) => [
  rect(12, 30, 28, 40, S(p.paper, 1.8), 3),
  rect(60, 30, 28, 40, S(p.base, 1.8), 3),
  path('M42 50 L58 50 L52 44 M58 50 L52 56', { stroke: p.accent, width: 3 }),
  path('M20 80 L80 80', { stroke: p.dark, width: 1.2, opacity: 0.6 }),
];

const k37: Kernel = (_r, p) => {
  const pts: [number, number][] = [[50, 22], [24, 46], [76, 46], [36, 76], [66, 76]];
  const out: string[] = [];
  out.push(line(50, 22, 24, 46, { stroke: p.dark, width: 1.4 }), line(50, 22, 76, 46, { stroke: p.dark, width: 1.4 }));
  out.push(line(24, 46, 36, 76, { stroke: p.dark, width: 1.4 }), line(76, 46, 66, 76, { stroke: p.dark, width: 1.4 }), line(36, 76, 66, 76, { stroke: p.dark, width: 1.4 }));
  pts.forEach(([x, y], i) => out.push(circle(x, y, i === 0 ? 9 : 7, S(i === 0 ? p.accent : p.paper, 1.8))));
  return out;
};

const k38: Kernel = (_r, p) => [
  circle(30, 46, 9, S(p.base, 1.8)), circle(50, 40, 10, S(p.base, 1.8)), circle(70, 46, 9, S(p.base, 1.8)),
  path('M16 80 Q30 62 44 80 Z', S(p.accent, 1.6)),
  path('M36 82 Q50 60 64 82 Z', S(p.light, 1.6)),
  line(84, 26, 90, 70, { stroke: p.dark, width: 1.4 }),
  circle(84, 22, 4, S(p.accent, 1.2)),
];

const k39: Kernel = (_r, p) => {
  const out: string[] = [];
  for (let i = 0; i < 4; i++) out.push(ellipse(36, 74 - i * 9, 22, 6, S(i % 2 ? p.light : p.base, 1.6)));
  out.push(rect(60, 22, 26, 36, S(p.paper, 1.6), 2));
  for (let i = 0; i < 4; i++) out.push(line(66, 30 + i * 8, 82, 30 + i * 8, { stroke: p.shade, width: 1 }));
  out.push(circle(72, 74, 8, S(p.accent, 1.6)));
  return out;
};

const k40: Kernel = (_r, p) => {
  const out = [rect(16, 16, 68, 68, S(p.base, 2.2), 4)];
  for (let i = 1; i < 4; i++) {
    out.push(line(16 + i * 17, 16, 16 + i * 17, 84, { stroke: p.dark, width: 1 }));
    out.push(line(16, 16 + i * 17, 84, 16 + i * 17, { stroke: p.dark, width: 1 }));
  }
  out.push(circle(33, 33, 5, S(p.paper, 1.4)), circle(67, 67, 5, S(p.accent, 1.4)), circle(67, 33, 5, S(p.dark, 1)));
  return out;
};

export const KERNELS: Readonly<Record<string, Kernel>> = {
  '01': k01, '02': k02, '03': k03, '04': k04, '05': k05, '06': k06, '07': k07, '08': k08, '09': k09, '10': k10,
  '11': k11, '12': k12, '13': k13, '14': k14, '15': k15, '16': k16, '17': k17, '18': k18, '19': k19, '20': k20,
  '21': k21, '22': k22, '23': k23, '24': k24, '25': k25, '26': k26, '27': k27, '28': k28, '29': k29, '30': k30,
  '31': k31, '32': k32, '33': k33, '34': k34, '35': k35, '36': k36, '37': k37, '38': k38, '39': k39, '40': k40,
};

export { group };
