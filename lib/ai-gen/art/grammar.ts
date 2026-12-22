import { createHash } from 'node:crypto';
import grammar from '@/data/visual-grammar.json';
import type { Palette } from './palette';
import { rngFrom, seedOf, type Rng } from './rng';
import { circle, ellipse, line, path, polygon, rect, smoothClosed, type Style } from './shapes';

/* D18: no colour in grammar art; the page colours currentColor. */
const OUTLINE = 'currentColor';

/* 300 composable families = 30 primitives x 10 variants (data/visual-grammar.json is the spec).
   An item = 2..10 parts. Each part: family, symmetry (8 transforms), position, size, depth.
   Everything is drawn in a 100x100 box with the item palette; no colour outside the palette. */

export interface Part { f: number; t: number; cx: number; cy: number; s: number; z: number }

type Mat = [number, number, number, number, number, number];
const SYM: Mat[] = [
  [1, 0, 0, 1, 0, 0],        // id
  [0, 1, -1, 0, 100, 0],     // rot90
  [-1, 0, 0, -1, 100, 100],  // rot180
  [0, -1, 1, 0, 0, 100],     // rot270
  [-1, 0, 0, 1, 100, 0],     // flipH
  [1, 0, 0, -1, 0, 100],     // flipV
  [0, 1, 1, 0, 0, 0],        // transpose
  [0, -1, -1, 0, 100, 100],  // rot90 then flipH
];

/** A ∘ B (apply B first). */
const mul = (A: Mat, B: Mat): Mat => [
  A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1],
  A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
  A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5],
];

const PRIMS = (grammar as { families: { primitive: string }[] }).families
  .map(f => f.primitive).filter((v, i, a) => a.indexOf(v) === i);

/* Variant slot 0..9: fill mode, repeat count, scale and stroke weight. */
const FILLS = ['base', 'hollow', 'accent', 'light', 'paper'] as const;
interface Variant { fill: typeof FILLS[number]; k: number; s: number; w: number }
const variantOf = (slot: number): Variant => ({
  fill: FILLS[slot % 5],
  k: 1 + (slot % 4),
  s: [1, 0.9, 0.8, 0.7, 1, 0.85, 0.75, 0.6, 1, 0.95][slot],
  w: 1.6 + (slot % 3) * 0.4,
});
const styleOf = (v: Variant, p: Palette): Style => ({
  fill: v.fill === 'hollow' ? 'none' : p[v.fill === 'base' ? 'base' : v.fill === 'accent' ? 'accent' : v.fill === 'light' ? 'light' : 'paper'],
  width: v.w,
});
const line2 = (s: Style) => ({ ...s, fill: 'none' });

const C = 50;
type Draw = (r: Rng, p: Palette, v: Variant, R: number) => string[];

/* 30 primitives. Each draws in local coordinates around (50,50) with radius R. */
const DRAW: Record<string, Draw> = {
  circle: (_r, p, v, R) => [circle(C, C, R, styleOf(v, p)), circle(C, C, R * 0.45, line2({ ...styleOf(v, p), width: v.w })).replace('fill="none"', `fill="${p.light}"`)].slice(0, v.k > 1 ? 2 : 1),
  ring: (_r, p, v, R) => Array.from({ length: v.k + 1 }, (_, i) => circle(C, C, R * (1 - i * 0.28), i === 0 ? styleOf(v, p) : line2(styleOf(v, p)))),
  arc: (_r, p, v, R) => [path(`M${C - R} ${C + R * 0.2} A${R} ${R} 0 0 1 ${C + R} ${C + R * 0.2}`, line2({ ...styleOf(v, p), width: v.w + 1.5 }))],
  rect: (_r, p, v, R) => [rect(C - R, C - R * 0.6, 2 * R, 1.2 * R, styleOf(v, p), 3), ...Array.from({ length: v.k - 1 }, (_, i) => line(C - R + (i + 1) * 2 * R / v.k, C - R * 0.6, C - R + (i + 1) * 2 * R / v.k, C + R * 0.6, { stroke: p.dark, width: 1.2 }))],
  plate: (_r, p, v, R) => [rect(C - R, C - R, 2 * R, 2 * R, styleOf(v, p), 6), ...Array.from({ length: v.k + 1 }, (_, i) => line(C - R + 6, C - R + (i + 1) * 2 * R / (v.k + 2), C + R - 6, C - R + (i + 1) * 2 * R / (v.k + 2), { stroke: p.shade, width: 1.2 }))],
  triangle: (_r, p, v, R) => Array.from({ length: v.k }, (_, i) => { const q = R * (1 - i * 0.3); return polygon([[C, C - q], [C + q, C + q * 0.8], [C - q, C + q * 0.8]], i === 0 ? styleOf(v, p) : line2(styleOf(v, p))); }),
  star: (_r, p, v, R) => { const pts: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? R * 0.45 : R; pts.push([C + Math.cos(a) * rr, C + Math.sin(a) * rr]); } return [polygon(pts, styleOf(v, p))].concat(v.k > 2 ? [circle(C, C, R * 0.2, line2(styleOf(v, p)))] : []); },
  cross: (_r, p, v, R) => [rect(C - R, C - R * 0.2, 2 * R, R * 0.4, styleOf(v, p), 2), rect(C - R * 0.2, C - R, R * 0.4, 2 * R, styleOf(v, p), 2)],
  line_bundle: (_r, p, v, R) => Array.from({ length: v.k + 2 }, (_, i) => { const y = C - R + (i + 0.5) * 2 * R / (v.k + 2); return line(C - R, y, C + R, y, { stroke: i % 2 ? p.shade : OUTLINE, width: v.w }); }),
  spiral: (_r, p, v, R) => { let d = ''; for (let i = 0; i <= 48; i++) { const t = (i / 48) * Math.PI * 2 * (1.5 + v.k * 0.4); const rr = R * (i / 48); d += `${i ? 'L' : 'M'}${(C + Math.cos(t) * rr).toFixed(2)} ${(C + Math.sin(t) * rr).toFixed(2)} `; } return [path(d, line2({ ...styleOf(v, p), width: v.w }))]; },
  helix: (_r, p, v, R) => { let a = '', b = ''; for (let i = 0; i <= 40; i++) { const x = C - R + (i / 40) * 2 * R; const y = Math.sin((i / 40) * Math.PI * (v.k + 1)) * R * 0.5; a += `${i ? 'L' : 'M'}${x.toFixed(2)} ${(C + y).toFixed(2)} `; b += `${i ? 'L' : 'M'}${x.toFixed(2)} ${(C - y).toFixed(2)} `; } return [path(a, line2({ ...styleOf(v, p), width: v.w + 0.8 })), path(b, line2({ stroke: p.shade, width: v.w }))]; },
  wave: (_r, p, v, R) => { let d = ''; for (let i = 0; i <= 40; i++) { const x = C - R + (i / 40) * 2 * R; d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${(C + Math.sin((i / 40) * Math.PI * 2 * (v.k)) * R * 0.45).toFixed(2)} `; } return [path(d, line2({ ...styleOf(v, p), width: v.w + 1 }))]; },
  zigzag: (_r, p, v, R) => { const n = 2 * (v.k + 1); const pts: [number, number][] = []; for (let i = 0; i <= n; i++) pts.push([C - R + (i / n) * 2 * R, C + (i % 2 ? R * 0.4 : -R * 0.4)]); return [polygon(pts, line2({ ...styleOf(v, p), width: v.w + 1 }))]; },
  lattice: (_r, _p, v, R) => { const n = v.k + 2; const out: string[] = []; for (let i = 0; i <= n; i++) { const o = C - R + (i / n) * 2 * R; out.push(line(o, C - R, o, C + R, { stroke: OUTLINE, width: v.w })); out.push(line(C - R, o, C + R, o, { stroke: OUTLINE, width: v.w })); } return out; },
  hex_grid: (_r, p, v, R) => Array.from({ length: v.k }, (_, i) => { const cx = C - R * 0.6 + i * R * 1.2 / Math.max(1, v.k - 1 || 1); return polygon(Array.from({ length: 6 }, (__, j) => { const a = (j * Math.PI) / 3; return [cx + Math.cos(a) * R * 0.32, C + Math.sin(a) * R * 0.32] as [number, number]; }), styleOf(v, p)); }),
  dot_cluster: (_r, p, v, R) => Array.from({ length: 4 + v.k * 2 }, (_, i) => { const a = (i / (4 + v.k * 2)) * Math.PI * 2; return circle(C + Math.cos(a) * R * 0.6, C + Math.sin(a) * R * 0.6, R * 0.12 + 1, styleOf(v, p)); }),
  tube: (_r, p, v, R) => [rect(C - R, C - R * 0.3, 2 * R, R * 0.6, styleOf(v, p), R * 0.3), ellipse(C - R, C, R * 0.3, R * 0.3, styleOf(v, p)), ...(v.k > 2 ? [ellipse(C + R, C, R * 0.3, R * 0.3, line2(styleOf(v, p)))] : [])],
  cone: (_r, p, v, R) => [polygon([[C - R * 0.8, C - R], [C + R * 0.8, C - R], [C + R * 0.3, C + R], [C - R * 0.3, C + R]], styleOf(v, p))],
  funnel: (_r, p, v, R) => [polygon([[C - R, C - R], [C + R, C - R], [C + R * 0.2, C + R * 0.1], [C - R * 0.2, C + R * 0.1]], styleOf(v, p)), rect(C - R * 0.2, C + R * 0.1, R * 0.4, R * 0.9, styleOf(v, p))],
  comb: (_r, p, v, R) => [rect(C - R, C - R * 0.8, 2 * R, R * 0.4, styleOf(v, p)), ...Array.from({ length: v.k + 2 }, (_, i) => rect(C - R + (i + 0.3) * 2 * R / (v.k + 2), C - R * 0.4, R * 0.12, R * 1.2, styleOf(v, p)))],
  blade: (_r, p, v, R) => [path(`M${C - R} ${C + R * 0.5} Q${C} ${C - R * 0.7} ${C + R} ${C - R * 0.8} Q${C} ${C + R * 0.2} ${C - R} ${C + R * 0.5} Z`, styleOf(v, p))],
  dome: (_r, p, v, R) => [path(`M${C - R} ${C + R * 0.4} A${R} ${R} 0 0 1 ${C + R} ${C + R * 0.4} Z`, styleOf(v, p)), line(C - R * 1.1, C + R * 0.4, C + R * 1.1, C + R * 0.4, { width: v.w + 1 })],
  cylinder: (_r, p, v, R) => [rect(C - R * 0.6, C - R * 0.7, R * 1.2, R * 1.4, styleOf(v, p)), ellipse(C, C - R * 0.7, R * 0.6, R * 0.2, styleOf(v, p)), ellipse(C, C + R * 0.7, R * 0.6, R * 0.2, styleOf(v, p))],
  gear: (_r, p, v, R) => { const pts: [number, number][] = []; const n = 8 + v.k * 2; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2; const rr = i % 2 ? R * 0.75 : R; pts.push([C + Math.cos(a) * rr, C + Math.sin(a) * rr]); } return [polygon(pts, styleOf(v, p)), circle(C, C, R * 0.3, line2(styleOf(v, p)))]; },
  chevron: (_r, p, v, R) => Array.from({ length: v.k + 1 }, (_, i) => { const y = C - R + i * 2 * R / (v.k + 1); return polygon([[C - R, y + R * 0.4], [C, y], [C + R, y + R * 0.4], [C + R, y + R * 0.4 + 5], [C, y + 5], [C - R, y + R * 0.4 + 5]], styleOf(v, p)); }),
  arrow: (_r, p, v, R) => [line(C - R, C, C + R * 0.3, C, { width: v.w + 1 }), polygon([[C + R * 0.2, C - R * 0.5], [C + R, C], [C + R * 0.2, C + R * 0.5]], styleOf(v, p))],
  hook: (_r, p, v, R) => [path(`M${C - R * 0.5} ${C - R} L${C - R * 0.5} ${C + R * 0.4} Q${C - R * 0.5} ${C + R} ${C + R * 0.4} ${C + R * 0.6}`, line2({ ...styleOf(v, p), width: v.w + 1.5 }))],
  bracket: (_r, p, v, R) => [polyline(v, p, [[C - R, C - R], [C - R, C + R], [C + R, C + R]])],
  rail: (_r, p, v, R) => [line(C - R, C - R * 0.3, C + R, C - R * 0.3, { width: v.w }), line(C - R, C + R * 0.3, C + R, C + R * 0.3, { width: v.w }), ...Array.from({ length: v.k + 1 }, (_, i) => line(C - R + (i + 0.5) * 2 * R / (v.k + 1), C - R * 0.3, C - R + (i + 0.5) * 2 * R / (v.k + 1), C + R * 0.3, { stroke: p.shade, width: 1.2 }))],
  mesh: (_r, _p, v, R) => Array.from({ length: v.k + 2 }, (_, i) => { const y = C - R + (i / (v.k + 1)) * 2 * R; return path(`M${C - R} ${y.toFixed(2)} Q${C} ${(y + R * 0.4).toFixed(2)} ${C + R} ${y.toFixed(2)}`, line2({ stroke: OUTLINE, width: v.w })); }),
  blob: (r, p, v, R) => [path(smoothClosed(blobPts(r, C, C, R, 8 + v.k)), styleOf(v, p))],
  pebble_pair: (r, p, v, R) => [path(smoothClosed(blobPts(r, C - R * 0.35, C + R * 0.2, R * 0.6, 7)), styleOf(v, p)), path(smoothClosed(blobPts(r, C + R * 0.4, C - R * 0.3, R * 0.5, 7)), line2(styleOf(v, p)))],
  drop: (_r, p, v, R) => [path(`M${C} ${C - R} Q${C + R * 0.9} ${C + R * 0.1} ${C} ${C + R} Q${C - R * 0.9} ${C + R * 0.1} ${C} ${C - R} Z`, styleOf(v, p))],
  crescent: (_r, p, v, R) => [path(`M${C - R * 0.2} ${C - R} A${R} ${R} 0 1 0 ${C - R * 0.2} ${C + R} A${R * 0.75} ${R * 0.75} 0 1 1 ${C - R * 0.2} ${C - R} Z`, styleOf(v, p))],
  leaf: (_r, p, v, R) => [path(`M${C - R} ${C} Q${C} ${C - R * 0.9} ${C + R} ${C} Q${C} ${C + R * 0.9} ${C - R} ${C} Z`, styleOf(v, p)), line(C - R * 0.8, C, C + R * 0.8, C, { stroke: p.shade, width: 1.2 })],
  bowl: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.2} Q${C} ${C + R * 1.1} ${C + R} ${C - R * 0.2} Z`, styleOf(v, p)), ellipse(C, C - R * 0.2, R, R * 0.22, line2(styleOf(v, p)))],
  shard: (_r, p, v, R) => [polygon([[C - R * 0.6, C - R], [C + R * 0.8, C - R * 0.5], [C + R, C + R * 0.4], [C + R * 0.1, C + R], [C - R * 0.9, C + R * 0.3]], styleOf(v, p))],
  flame: (_r, p, v, R) => [path(`M${C} ${C - R} C${C + R * 0.7} ${C - R * 0.2} ${C + R * 0.6} ${C + R * 0.8} ${C} ${C + R} C${C - R * 0.6} ${C + R * 0.8} ${C - R * 0.7} ${C - R * 0.2} ${C} ${C - R} Z`, styleOf(v, p)), path(`M${C} ${C} C${C + R * 0.3} ${C + R * 0.3} ${C + R * 0.25} ${C + R * 0.6} ${C} ${C + R * 0.7} C${C - R * 0.25} ${C + R * 0.6} ${C - R * 0.3} ${C + R * 0.3} ${C} ${C}`, { fill: p.paper, width: 1.2 })],
  coil: (_r, p, v, R) => Array.from({ length: v.k + 3 }, (_, i) => ellipse(C, C - R + i * 2 * R / (v.k + 2), R * 0.8, R * 0.18, i === 0 ? styleOf(v, p) : line2({ ...styleOf(v, p), width: v.w }))),
  pinwheel: (_r, p, v, R) => Array.from({ length: 4 }, (_, i) => { const a = (i * Math.PI) / 2; const pts: [number, number][] = [[C, C], [C + Math.cos(a) * R, C + Math.sin(a) * R], [C + Math.cos(a + 0.8) * R * 0.9, C + Math.sin(a + 0.8) * R * 0.9]]; return polygon(pts, i % 2 ? styleOf(v, p) : { ...styleOf(v, p), fill: p.accent }); }),
  sprocket: (_r, p, v, R) => { const out: string[] = [circle(C, C, R, styleOf(v, p))]; for (let i = 0; i < 6 + v.k; i++) { const a = (i / (6 + v.k)) * Math.PI * 2; out.push(circle(C + Math.cos(a) * R * 0.55, C + Math.sin(a) * R * 0.55, R * 0.12, { fill: p.paper, width: 1.2 })); } return out; },
  wheel: (_r, p, v, R) => [circle(C, C, R, line2(styleOf(v, p))), ...Array.from({ length: 3 + v.k }, (_, i) => { const a = (i / (3 + v.k)) * Math.PI * 2; return line(C, C, C + Math.cos(a) * R, C + Math.sin(a) * R, { stroke: p.dark, width: 1.4 }); }), circle(C, C, R * 0.15, styleOf(v, p))],
  knot: (_r, p, v, R) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = (i / 60) * Math.PI * 2; const x = C + Math.sin(t) * R; const y = C + Math.sin(2 * t) * R * 0.5 * (v.k / 2 + 0.5); d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)} `; } return [path(d + 'Z', line2({ ...styleOf(v, p), width: v.w + 1 }))]; },
  pod: (_r, p, v, R) => [rect(C - R, C - R * 0.4, 2 * R, R * 0.8, styleOf(v, p), R * 0.4), ...Array.from({ length: v.k + 1 }, (_, i) => circle(C - R * 0.6 + i * R * 1.2 / (v.k + 1), C, R * 0.1, { fill: p.paper, width: 1 }))],
  bulb: (_r, p, v, R) => [circle(C, C - R * 0.2, R * 0.75, styleOf(v, p)), rect(C - R * 0.35, C + R * 0.5, R * 0.7, R * 0.5, styleOf(v, p), 2)],
  sheet_holes: (_r, p, v, R) => { const out: string[] = [rect(C - R, C - R, 2 * R, 2 * R, styleOf(v, p), 3)]; const n = v.k + 2; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push(circle(C - R + (i + 0.5) * 2 * R / n, C - R + (j + 0.5) * 2 * R / n, R / (n * 3), { fill: p.dark, width: 0.8 })); return out; },
  pillar: (_r, p, v, R) => [rect(C - R * 0.8, C - R * 0.6, R * 1.6, R * 1.2, { fill: p.base, width: v.w }), rect(C - R, C - R, 2 * R, R * 0.4, styleOf(v, p), 1), rect(C - R, C + R * 0.6, 2 * R, R * 0.4, styleOf(v, p), 1)],
  arch: (_r, p, v, R) => [path(`M${C - R} ${C + R} L${C - R} ${C} A${R} ${R} 0 0 1 ${C + R} ${C} L${C + R} ${C + R} L${C + R * 0.6} ${C + R} L${C + R * 0.6} ${C} A${R * 0.6} ${R * 0.6} 0 0 0 ${C - R * 0.6} ${C} L${C - R * 0.6} ${C + R} Z`, styleOf(v, p))],
  bridge_span: (_r, p, v, R) => [path(`M${C - R} ${C + R * 0.2} Q${C} ${C - R} ${C + R} ${C + R * 0.2}`, line2({ ...styleOf(v, p), width: v.w + 1.5 })), rect(C - R, C + R * 0.2, 2 * R, R * 0.2, styleOf(v, p), 1), ...Array.from({ length: v.k }, (_, i) => line(C - R * 0.6 + i * R * 1.2 / v.k, C + R * 0.2, C - R * 0.6 + i * R * 1.2 / v.k, C - R * 0.1, { stroke: p.dark, width: 1 }))],
  hook_loop: (_r, p, v, R) => [path(`M${C - R * 0.6} ${C - R} L${C - R * 0.6} ${C + R * 0.3} C${C - R * 0.6} ${C + R * 1.1} ${C + R * 0.8} ${C + R * 1.1} ${C + R * 0.8} ${C + R * 0.3} C${C + R * 0.8} ${C - R * 0.2} ${C + R * 0.2} ${C - R * 0.2} ${C + R * 0.2} ${C + R * 0.3}`, line2({ ...styleOf(v, p), width: v.w + 1.5 }))],
  ribbon: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.3} Q${C} ${C - R * 0.9} ${C + R} ${C - R * 0.3} L${C + R} ${C + R * 0.3} Q${C} ${C - R * 0.3} ${C - R} ${C + R * 0.3} Z`, styleOf(v, p)), path(`M${C - R} ${C + R * 0.4} Q${C} ${C - R * 0.2} ${C + R} ${C + R * 0.4}`, { stroke: p.dark, width: 1 })],
  bead_string: (_r, p, v, R) => [line(C - R, C, C + R, C, { stroke: p.dark, width: 1.2 }), ...Array.from({ length: 3 + v.k * 2 }, (_, i) => circle(C - R + (i + 0.5) * 2 * R / (3 + v.k * 2), C, R * 0.12 + 1.5, styleOf(v, p)))],
  flower: (_r, p, v, R) => [...Array.from({ length: 5 + v.k }, (_, i) => { const a = (i / (5 + v.k)) * Math.PI * 2; return ellipse(C + Math.cos(a) * R * 0.5, C + Math.sin(a) * R * 0.5, R * 0.35, R * 0.2, styleOf(v, p), (a * 180) / Math.PI); }), circle(C, C, R * 0.18, { fill: p.paper, width: 1.2 })],
  seedling: (_r, p, v, R) => [line(C, C + R, C, C - R * 0.2, { stroke: p.dark, width: v.w + 0.5 }), path(`M${C} ${C - R * 0.1} Q${C - R} ${C - R * 0.2} ${C - R * 0.8} ${C - R} Q${C - R * 0.2} ${C - R * 0.9} ${C} ${C - R * 0.1} Z`, styleOf(v, p)), path(`M${C} ${C - R * 0.3} Q${C + R} ${C - R * 0.4} ${C + R * 0.8} ${C - R * 0.9} Q${C + R * 0.2} ${C - R * 0.8} ${C} ${C - R * 0.3} Z`, { ...styleOf(v, p), fill: p.accent })],
  burst: (_r, p, v, R) => { const pts: [number, number][] = []; const n = 10 + v.k * 2; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2; const rr = i % 2 ? R * 0.6 : R; pts.push([C + Math.cos(a) * rr, C + Math.sin(a) * rr]); } return [polygon(pts, styleOf(v, p))]; },
  cloud_blob: (_r, p, v, R) => [circle(C - R * 0.4, C + R * 0.1, R * 0.5, styleOf(v, p)), circle(C + R * 0.25, C - R * 0.1, R * 0.6, styleOf(v, p)), circle(C + R * 0.6, C + R * 0.3, R * 0.4, styleOf(v, p)), rect(C - R * 0.4, C + R * 0.1, R * 1.0, R * 0.4, { fill: p.base, width: 0 })],
  jar: (_r, p, v, R) => [rect(C - R * 0.7, C - R * 0.1, R * 1.4, R * 1.1, styleOf(v, p), R * 0.5), rect(C - R * 0.35, C - R, R * 0.7, R * 0.9, styleOf(v, p), 2), rect(C - R * 0.45, C - R * 1.05, R * 0.9, R * 0.15, { fill: p.accent, width: v.w })],
  ingot: (_r, p, v, R) => [polygon([[C - R, C + R * 0.4], [C - R * 0.7, C - R * 0.2], [C + R * 0.7, C - R * 0.2], [C + R, C + R * 0.4]], styleOf(v, p)), ellipse(C, C - R * 0.2, R * 0.7, R * 0.15, { fill: p.light, width: 1.2 })],
  ring_gap: (_r, p, v, R) => [path(`M${C - R} ${C} A${R} ${R} 0 0 1 ${C} ${C - R}`, line2({ ...styleOf(v, p), width: v.w + 2 })), path(`M${C + R * 0.6} ${C + R * 0.8} A${R} ${R} 0 0 1 ${C - R * 0.8} ${C + R * 0.6}`, line2({ ...styleOf(v, p), width: v.w + 2 }))],
  net: (_r, p, v, R) => [polygon([[C, C - R], [C + R, C], [C, C + R], [C - R, C]], styleOf(v, p)), ...Array.from({ length: v.k + 1 }, (_, i) => line(C - R + i * 2 * R / (v.k + 1), C - R, C + R - i * 2 * R / (v.k + 1), C + R, { stroke: p.dark, width: 0.9 }))],
  mountain: (_r, p, v, R) => [polygon([[C - R, C + R * 0.7], [C - R * 0.1, C - R], [C + R, C + R * 0.7]], styleOf(v, p)), ...(v.k > 2 ? [polygon([[C - R * 0.1, C - R], [C + R * 0.15, C - R * 0.2], [C - R * 0.1, C - R * 0.4], [C - R * 0.3, C - R * 0.1]], { fill: p.paper, width: 1 })] : [])],
  mountain_range: (_r, p, v, R) => [polygon([[C - R, C + R * 0.6], [C - R * 0.5, C - R * 0.2], [C - R * 0.1, C + R * 0.3], [C + R * 0.3, C - R * 0.8], [C + R, C + R * 0.6]], styleOf(v, p))],
  snowcap: (_r, p, v, R) => [polygon([[C - R * 0.8, C + R * 0.6], [C, C - R * 0.8], [C + R * 0.8, C + R * 0.6]], styleOf(v, p)), polygon([[C - R * 0.3, C - R * 0.3], [C, C - R * 0.8], [C + R * 0.3, C - R * 0.3], [C, C - R * 0.45]], { fill: p.paper, width: 1.2 })],
  hill_mound: (_r, p, v, R) => [path(`M${C - R} ${C + R * 0.6} Q${C} ${C - R * 0.8} ${C + R} ${C + R * 0.6} Z`, styleOf(v, p))],
  lake_ripple: (_r, p, v, R) => [ellipse(C, C, R, R * 0.4, styleOf(v, p)), ...Array.from({ length: v.k }, (_, i) => ellipse(C, C, R * (0.3 + i * 0.2), R * (0.12 + i * 0.05), line2({ stroke: p.dark, width: 1 })))],
  tree_pine: (_r, p, v, R) => [polygon([[C, C - R], [C + R * 0.6, C + R * 0.2], [C - R * 0.6, C + R * 0.2]], styleOf(v, p)), rect(C - R * 0.1, C + R * 0.2, R * 0.2, R * 0.7, { fill: p.shade, width: 1.2 })],
  tree_round: (_r, p, v, R) => [circle(C, C - R * 0.2, R * 0.7, styleOf(v, p)), rect(C - R * 0.12, C + R * 0.4, R * 0.24, R * 0.6, { fill: p.shade, width: 1.2 })],
  cactus: (_r, p, v, R) => [rect(C - R * 0.2, C - R, R * 0.4, 2 * R, styleOf(v, p), R * 0.2), rect(C - R * 0.7, C - R * 0.2, R * 0.5, R * 0.2, styleOf(v, p), R * 0.1), rect(C + R * 0.2, C + R * 0.1, R * 0.5, R * 0.2, styleOf(v, p), R * 0.1)],
  root_system: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => { const x = C - R + (i + 0.5) * 2 * R / (3 + v.k); return path(`M${C} ${C - R} Q${x} ${C} ${x} ${C + R}`, line2({ ...styleOf(v, p), width: v.w })); }),
  branch_fork: (_r, p, v, R) => [line(C, C + R, C, C, { stroke: p.dark, width: v.w + 1.5 }), line(C, C, C - R * 0.7, C - R, { stroke: p.dark, width: v.w + 1 }), line(C, C, C + R * 0.7, C - R, { stroke: p.dark, width: v.w + 1 }), ...(v.k > 2 ? [line(C - R * 0.35, C - R * 0.5, C - R * 0.8, C - R * 0.5, { stroke: p.dark, width: v.w })] : [])],
  shell_spiral: (_r, p, v, R) => [ellipse(C, C, R, R * 0.8, styleOf(v, p)), path(`M${C} ${C} Q${C + R * 0.5} ${C - R * 0.5} ${C + R * 0.2} ${C - R * 0.2} Q${C} ${C + R * 0.1} ${C - R * 0.3} ${C - R * 0.1}`, line2({ stroke: p.dark, width: 1.2 }))],
  feather: (_r, p, v, R) => [path(`M${C} ${C - R} Q${C + R * 0.5} ${C} ${C} ${C + R} Q${C - R * 0.5} ${C} ${C} ${C - R} Z`, styleOf(v, p)), line(C, C - R, C, C + R, { stroke: p.dark, width: 1 })],
  rock_stack: (_r, p, v, R) => [ellipse(C, C + R * 0.6, R * 0.9, R * 0.3, styleOf(v, p)), ellipse(C, C, R * 0.65, R * 0.3, styleOf(v, p)), ellipse(C, C - R * 0.55, R * 0.4, R * 0.25, styleOf(v, p))],
  cave_arch: (_r, p, v, R) => [path(`M${C - R} ${C + R} L${C - R} ${C} Q${C - R} ${C - R} ${C} ${C - R} Q${C + R} ${C - R} ${C + R} ${C} L${C + R} ${C + R} Z`, styleOf(v, p)), path(`M${C - R * 0.4} ${C + R} Q${C} ${C + R * 0.1} ${C + R * 0.4} ${C + R}`, { fill: p.dark, width: 1 })],
  cloud_puff: (_r, p, v, R) => [circle(C - R * 0.5, C, R * 0.4, styleOf(v, p)), circle(C, C - R * 0.2, R * 0.55, styleOf(v, p)), circle(C + R * 0.5, C, R * 0.4, styleOf(v, p)), line(C - R * 0.9, C + R * 0.4, C + R * 0.9, C + R * 0.4, { stroke: p.shade, width: 1.2 })],
  staff_lines: (_r, _p, v, R) => Array.from({ length: 5 + v.k }, (_, i) => line(C - R, C - R * 0.5 + i * R / (4 + v.k), C + R, C - R * 0.5 + i * R / (4 + v.k), { stroke: OUTLINE, width: 1 })),
  note_head: (_r, p, v, R) => [ellipse(C, C + R * 0.5, R * 0.3, R * 0.22, styleOf(v, p), -20), line(C + R * 0.25, C + R * 0.45, C + R * 0.25, C - R, { stroke: OUTLINE, width: v.w })],
  note_beam: (_r, p, v, R) => [polygon([[C - R, C - R], [C + R, C - R * 0.6], [C + R, C - R * 0.2], [C - R, C - R * 0.6 + R * 0.4]], styleOf(v, p)), line(C - R * 0.6, C - R * 0.4, C - R * 0.6, C + R * 0.5, { stroke: OUTLINE, width: v.w })],
  bar_line: (_r, _p, v, R) => [line(C - R * 0.5, C - R, C - R * 0.5, C + R, { stroke: OUTLINE, width: v.w }), line(C + R * 0.1, C - R, C + R * 0.1, C + R, { stroke: OUTLINE, width: v.w + 1.2 })],
  clef_loop: (_r, p, v, R) => [path(`M${C} ${C + R} Q${C - R * 0.9} ${C + R * 0.2} ${C - R * 0.2} ${C - R * 0.2} Q${C + R * 0.8} ${C - R * 0.7} ${C} ${C - R} Q${C + R * 0.6} ${C - R * 0.7} ${C + R * 0.2} ${C - R * 0.1} Q${C - R * 0.2} ${C + R * 0.3} ${C + R * 0.3} ${C + R * 0.6}`, line2({ ...styleOf(v, p), width: v.w + 1 }))],
  chip: (_r, p, v, R) => [rect(C - R * 0.7, C - R * 0.7, R * 1.4, R * 1.4, styleOf(v, p), 2), ...Array.from({ length: 4 }, (_, i) => line(C - R, C - R * 0.5 + i * R * 0.35, C - R * 0.7, C - R * 0.5 + i * R * 0.35, { stroke: OUTLINE, width: 1.5 }))],
  resistor: (_r, p, v, R) => [path(`M${C - R} ${C} L${C - R * 0.7} ${C} L${C - R * 0.55} ${C - R * 0.4} L${C - R * 0.25} ${C + R * 0.4} L${C} ${C - R * 0.4} L${C + R * 0.25} ${C + R * 0.4} L${C + R * 0.55} ${C - R * 0.4} L${C + R * 0.7} ${C} L${C + R} ${C}`, line2({ ...styleOf(v, p), width: v.w + 1 }))],
  capacitor: (_r, _p, v, R) => [line(C - R, C, C - R * 0.12, C, { stroke: OUTLINE, width: v.w }), line(C + R * 0.12, C, C + R, C, { stroke: OUTLINE, width: v.w }), line(C - R * 0.12, C - R * 0.6, C - R * 0.12, C + R * 0.6, { stroke: OUTLINE, width: v.w + 1 }), line(C + R * 0.12, C - R * 0.6, C + R * 0.12, C + R * 0.6, { stroke: OUTLINE, width: v.w + 1 })],
  trace_circuit: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.6} L${C} ${C - R * 0.6} L${C} ${C + R * 0.4} L${C + R} ${C + R * 0.4}`, line2({ stroke: p.accent, width: v.w + 1 })), circle(C - R, C - R * 0.6, 2.2, { fill: p.dark, width: 0.8 }), circle(C + R, C + R * 0.4, 2.2, { fill: p.dark, width: 0.8 })],
  pcb_pad: (_r, p, v, R) => Array.from({ length: v.k + 1 }, (_, i) => circle(C - R + i * 2 * R / (v.k + 1), C, R * 0.2, styleOf(v, p))),
  window_grid: (_r, p, v, R) => [rect(C - R * 0.8, C - R, R * 1.6, 2 * R, styleOf(v, p), 1), line(C, C - R, C, C + R, { stroke: OUTLINE, width: 1.5 }), line(C - R * 0.8, C, C + R * 0.8, C, { stroke: OUTLINE, width: 1.5 })],
  column: (_r, p, v, R) => [rect(C - R * 0.3, C - R * 0.7, R * 0.6, R * 1.4, styleOf(v, p)), rect(C - R * 0.6, C - R * 0.8, R * 1.2, R * 0.15, styleOf(v, p), 1), rect(C - R * 0.6, C + R * 0.65, R * 1.2, R * 0.15, styleOf(v, p), 1)],
  stair: (_r, p, v, R) => [polygon([[C - R, C + R], [C - R, C + R * 0.5], [C - R * 0.4, C + R * 0.5], [C - R * 0.4, C], [C + R * 0.2, C], [C + R * 0.2, C - R * 0.5], [C + R, C - R * 0.5], [C + R, C + R], ], styleOf(v, p))],
  door_arch: (_r, p, v, R) => [path(`M${C - R * 0.6} ${C + R} L${C - R * 0.6} ${C - R * 0.2} A${R * 0.6} ${R * 0.6} 0 0 1 ${C + R * 0.6} ${C - R * 0.2} L${C + R * 0.6} ${C + R} Z`, styleOf(v, p)), circle(C + R * 0.3, C + R * 0.2, 1.8, { fill: p.dark, width: 0.8 })],
  gable_roof: (_r, p, v, R) => [polygon([[C - R, C], [C, C - R], [C + R, C]], styleOf(v, p)), rect(C - R * 0.8, C, R * 1.6, R * 0.9, styleOf(v, p))],
  tower: (_r, p, v, R) => [rect(C - R * 0.5, C - R * 0.2, R, R * 1.2, styleOf(v, p)), polygon([[C - R * 0.6, C - R * 0.2], [C, C - R], [C + R * 0.6, C - R * 0.2]], styleOf(v, p)), rect(C - R * 0.12, C + R * 0.2, R * 0.24, R * 0.4, { fill: p.dark, width: 0.8 })],
  book: (_r, p, v, R) => [path(`M${C} ${C - R * 0.6} Q${C - R * 0.5} ${C - R * 0.9} ${C - R} ${C - R * 0.7} L${C - R} ${C + R * 0.6} Q${C - R * 0.5} ${C + R * 0.4} ${C} ${C + R * 0.8} Z`, styleOf(v, p)), path(`M${C} ${C - R * 0.6} Q${C + R * 0.5} ${C - R * 0.9} ${C + R} ${C - R * 0.7} L${C + R} ${C + R * 0.6} Q${C + R * 0.5} ${C + R * 0.4} ${C} ${C + R * 0.8} Z`, { fill: p.light, width: v.w })],
  cup: (_r, p, v, R) => [path(`M${C - R * 0.8} ${C - R * 0.8} L${C + R * 0.8} ${C - R * 0.8} L${C + R * 0.5} ${C + R * 0.5} Q${C} ${C + R * 0.9} ${C - R * 0.5} ${C + R * 0.5} Z`, styleOf(v, p)), path(`M${C + R * 0.8} ${C - R * 0.4} Q${C + R * 1.2} ${C - R * 0.2} ${C + R * 0.8} ${C + R * 0.2}`, line2({ ...styleOf(v, p), width: v.w + 1 }))],
  key: (_r, p, v, R) => [circle(C - R * 0.6, C, R * 0.4, line2({ ...styleOf(v, p), width: v.w + 1 })), rect(C - R * 0.2, C - R * 0.12, R * 1.2, R * 0.24, styleOf(v, p), 1), rect(C + R * 0.6, C + R * 0.1, R * 0.2, R * 0.3, styleOf(v, p), 1)],
  padlock: (_r, p, v, R) => [path(`M${C - R * 0.5} ${C - R * 0.2} L${C - R * 0.5} ${C - R * 0.6} A${R * 0.5} ${R * 0.5} 0 0 1 ${C + R * 0.5} ${C - R * 0.6} L${C + R * 0.5} ${C - R * 0.2}`, line2({ ...styleOf(v, p), width: v.w + 1.5 })), rect(C - R * 0.7, C - R * 0.2, R * 1.4, R * 1.1, styleOf(v, p), 2), circle(C, C + R * 0.2, R * 0.15, { fill: p.dark, width: 0.8 })],
  bell: (_r, p, v, R) => [path(`M${C - R * 0.8} ${C + R * 0.5} Q${C - R * 0.8} ${C - R} ${C} ${C - R} Q${C + R * 0.8} ${C - R} ${C + R * 0.8} ${C + R * 0.5} L${C + R} ${C + R * 0.7} L${C - R} ${C + R * 0.7} Z`, styleOf(v, p)), circle(C, C + R * 0.9, R * 0.15, styleOf(v, p))],
  lamp: (_r, p, v, R) => [polygon([[C - R * 0.8, C - R * 0.6], [C + R * 0.8, C - R * 0.6], [C + R * 0.4, C - R * 0.1], [C - R * 0.4, C - R * 0.1]], styleOf(v, p)), line(C, C - R * 0.1, C, C + R * 0.6, { stroke: OUTLINE, width: v.w }), ellipse(C, C + R * 0.7, R * 0.4, R * 0.1, styleOf(v, p))],
  bottle: (_r, p, v, R) => [path(`M${C - R * 0.3} ${C - R} L${C - R * 0.3} ${C - R * 0.5} Q${C - R * 0.9} ${C - R * 0.2} ${C - R * 0.9} ${C + R * 0.5} Q${C - R * 0.9} ${C + R} ${C} ${C + R} Q${C + R * 0.9} ${C + R} ${C + R * 0.9} ${C + R * 0.5} Q${C + R * 0.9} ${C - R * 0.2} ${C + R * 0.3} ${C - R * 0.5} L${C + R * 0.3} ${C - R} Z`, styleOf(v, p)), rect(C - R * 0.36, C - R * 1.1, R * 0.72, R * 0.15, { fill: p.accent, width: v.w })],
  hammer: (_r, p, v, R) => [rect(C - R * 0.08, C - R * 0.2, R * 0.16, R * 1.3, { fill: p.shade, width: v.w }), rect(C - R * 0.8, C - R, R * 1.6, R * 0.5, styleOf(v, p), 2)],
  nail: (_r, p, v, R) => [rect(C - R * 0.8, C - R * 0.8, R * 1.6, R * 0.25, styleOf(v, p), 1), polygon([[C - R * 0.3, C - R * 0.55], [C + R * 0.3, C - R * 0.55], [C, C + R]], styleOf(v, p))],
  bolt: (_r, p, v, R) => [polygon([[C - R * 0.2, C - R], [C + R * 0.2, C - R], [C + R * 0.2, C + R * 0.5], [C - R * 0.2, C + R * 0.5]], styleOf(v, p)), polygon([[C - R * 0.8, C + R * 0.5], [C + R * 0.8, C + R * 0.5], [C + R * 0.6, C + R], [C - R * 0.6, C + R]], { fill: p.accent, width: v.w })],
  pipe_elbow: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.3} L${C + R * 0.3} ${C - R * 0.3} Q${C + R * 0.6} ${C - R * 0.3} ${C + R * 0.6} ${C + R * 0.0} L${C + R * 0.6} ${C + R}`, line2({ ...styleOf(v, p), width: v.w + 4 })), path(`M${C - R} ${C - R * 0.3} L${C + R * 0.3} ${C - R * 0.3} Q${C + R * 0.6} ${C - R * 0.3} ${C + R * 0.6} ${C + R * 0.0} L${C + R * 0.6} ${C + R}`, line2({ stroke: p.light, width: 1.2 }))],
  valve_wheel: (_r, p, v, R) => [circle(C, C, R, line2({ ...styleOf(v, p), width: v.w + 1 })), ...Array.from({ length: 4 }, (_, i) => { const a = (i * Math.PI) / 2; return line(C, C, C + Math.cos(a) * R, C + Math.sin(a) * R, { stroke: OUTLINE, width: v.w + 1 }); }), circle(C, C, R * 0.2, styleOf(v, p))],
  chain_links: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => ellipse(C - R + i * 2 * R / (3 + v.k), C + (i % 2 ? 0 : 0), R * 0.22, R * 0.45, line2({ ...styleOf(v, p), width: v.w + 0.5 }), i % 2 ? 90 : 0)),
  hourglass: (_r, p, v, R) => [polygon([[C - R * 0.7, C - R], [C + R * 0.7, C - R], [C, C], [C + R * 0.7, C + R], [C - R * 0.7, C + R], [C, C]], styleOf(v, p)), line(C - R * 0.8, C - R, C + R * 0.8, C - R, { stroke: OUTLINE, width: v.w + 1 }), line(C - R * 0.8, C + R, C + R * 0.8, C + R, { stroke: OUTLINE, width: v.w + 1 })],
  globe_grid: (_r, p, v, R) => [circle(C, C, R, styleOf(v, p)), ellipse(C, C, R, R * 0.35, line2({ stroke: p.dark, width: 0.9 })), ellipse(C, C, R * 0.35, R, line2({ stroke: p.dark, width: 0.9 })), line(C - R, C, C + R, C, { stroke: p.dark, width: 0.9 })],
  compass_rose: (_r, p, v, R) => [polygon([[C, C - R], [C + R * 0.2, C], [C, C + R], [C - R * 0.2, C]], styleOf(v, p)), polygon([[C - R, C], [C, C + R * 0.2], [C + R, C], [C, C - R * 0.2]], { fill: p.accent, width: 1 }), circle(C, C, R * 0.1, { fill: p.paper, width: 0.8 })],
  sail: (_r, p, v, R) => [path(`M${C} ${C - R} Q${C + R} ${C} ${C + R * 0.5} ${C + R * 0.5} L${C - R * 0.8} ${C + R * 0.5} Q${C - R * 0.2} ${C} ${C} ${C - R} Z`, styleOf(v, p)), line(C, C - R, C, C + R * 0.8, { stroke: OUTLINE, width: 1.5 })],
  boat_hull: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.3} L${C + R} ${C - R * 0.3} Q${C + R * 0.5} ${C + R * 0.7} ${C - R * 0.5} ${C + R * 0.7} Z`, styleOf(v, p)), line(C, C - R * 0.3, C, C - R, { stroke: OUTLINE, width: 1.5 })],
  anchor: (_r, p, v, R) => [circle(C, C - R * 0.6, R * 0.2, line2({ ...styleOf(v, p), width: v.w + 1 })), line(C, C - R * 0.4, C, C + R * 0.8, { stroke: OUTLINE, width: v.w + 1 }), line(C - R * 0.5, C - R * 0.2, C + R * 0.5, C - R * 0.2, { stroke: OUTLINE, width: v.w + 1 }), path(`M${C - R * 0.8} ${C + R * 0.3} Q${C - R * 0.8} ${C + R * 0.9} ${C} ${C + R * 0.8} Q${C + R * 0.8} ${C + R * 0.9} ${C + R * 0.8} ${C + R * 0.3}`, line2({ ...styleOf(v, p), width: v.w + 1 }))],
  paddle: (_r, p, v, R) => [ellipse(C, C - R * 0.5, R * 0.45, R * 0.6, styleOf(v, p)), rect(C - R * 0.08, C + R * 0.05, R * 0.16, R * 1.0, { fill: p.shade, width: v.w })],
  bar_chart: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => { const h = R * (0.4 + ((i * 37) % 60) / 100); return rect(C - R + i * 2 * R / (3 + v.k), C + R - h, 2 * R / (3 + v.k) * 0.7, h, styleOf(v, p)); }),
  pie_slice: (_r, p, v, R) => [path(`M${C} ${C} L${C + R} ${C} A${R} ${R} 0 0 0 ${C - R * 0.5} ${C - R * 0.87} Z`, styleOf(v, p)), path(`M${C} ${C} L${C - R * 0.5} ${C - R * 0.87} A${R} ${R} 0 0 0 ${C - R * 0.5} ${C + R * 0.87} Z`, { fill: p.accent, width: v.w }), path(`M${C} ${C} L${C - R * 0.5} ${C + R * 0.87} A${R} ${R} 0 0 0 ${C + R} ${C} Z`, { fill: p.light, width: v.w })],
  arrow_loop: (_r, p, v, R) => [path(`M${C - R} ${C} A${R} ${R} 0 1 1 ${C + R * 0.2} ${C + R * 0.97}`, line2({ ...styleOf(v, p), width: v.w + 1.5 })), polygon([[C + R * 0.2, C + R * 0.97], [C + R * 0.5, C + R * 0.6], [C - R * 0.2, C + R * 0.7]], styleOf(v, p))],
  crosshatch: (_r, p, v, R) => [rect(C - R, C - R, 2 * R, 2 * R, styleOf(v, p), 2), ...Array.from({ length: v.k + 2 }, (_, i) => line(C - R + i * 2 * R / (v.k + 2), C - R, C - R + i * 2 * R / (v.k + 2) + 2 * R * 0.5, C + R, { stroke: p.dark, width: 0.9 }))],
  diamond_lattice: (_r, p, v, R) => [polygon([[C, C - R], [C + R, C], [C, C + R], [C - R, C]], styleOf(v, p)), ...Array.from({ length: v.k + 1 }, (_, i) => line(C - R + i * R * 2 / (v.k + 1), C, C, C - R + i * R * 2 / (v.k + 1), { stroke: p.dark, width: 0.9 }))],
  orb_rings: (_r, p, v, R) => [circle(C, C, R * 0.5, styleOf(v, p)), ellipse(C, C, R, R * 0.3, line2({ stroke: p.accent, width: v.w })), ellipse(C, C, R * 0.3, R, line2({ stroke: p.accent, width: v.w }))],
  hex_panel: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => { const cx = C - R + i * 2 * R / (3 + v.k); return polygon(Array.from({ length: 6 }, (__, j) => { const a = (j * Math.PI) / 3; return [cx + Math.cos(a) * R * 0.25, C + Math.sin(a) * R * 0.25] as [number, number]; }), styleOf(v, p)); }),
  crystal_facets: (_r, p, v, R) => [polygon([[C, C - R], [C + R * 0.6, C - R * 0.1], [C, C + R], [C - R * 0.6, C - R * 0.1]], styleOf(v, p)), line(C, C - R, C, C + R, { stroke: p.dark, width: 1 }), line(C - R * 0.6, C - R * 0.1, C + R * 0.6, C - R * 0.1, { stroke: p.dark, width: 1 })],
  drone_quad: (_r, p, v, R) => [line(C - R, C - R, C + R, C + R, { stroke: OUTLINE, width: 2 }), line(C + R, C - R, C - R, C + R, { stroke: OUTLINE, width: 2 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy]) => circle(C + dx * R, C + dy * R, R * 0.3, styleOf(v, p))), circle(C, C, R * 0.2, { fill: p.dark, width: 0.8 })],
  lens: (_r, p, v, R) => [ellipse(C, C, R, R * 0.5, styleOf(v, p)), circle(C, C, R * 0.3, { fill: p.light, width: 1.2 })],
  portal_ring: (_r, p, v, R) => [ellipse(C, C, R, R * 1.1, line2({ ...styleOf(v, p), width: v.w + 2 })), ellipse(C, C, R * 0.7, R * 0.85, line2({ stroke: p.accent, width: 1.2 }))],
  dish_antenna: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.3} Q${C} ${C + R * 0.8} ${C + R} ${C - R * 0.3}`, styleOf(v, p)), line(C, C + R * 0.2, C, C + R, { stroke: OUTLINE, width: v.w + 1 }), line(C - R * 0.4, C + R, C + R * 0.4, C + R, { stroke: OUTLINE, width: v.w + 1 })],
  data_cube: (_r, p, v, R) => [polygon([[C - R * 0.6, C - R * 0.2], [C, C - R * 0.6], [C + R * 0.6, C - R * 0.2], [C, C + R * 0.2]], styleOf(v, p)), polygon([[C - R * 0.6, C - R * 0.2], [C, C + R * 0.2], [C, C + R * 0.9], [C - R * 0.6, C + R * 0.5]], { fill: p.shade, width: v.w }), polygon([[C, C + R * 0.2], [C + R * 0.6, C - R * 0.2], [C + R * 0.6, C + R * 0.5], [C, C + R * 0.9]], { fill: p.light, width: v.w })],
  prism: (_r, p, v, R) => [polygon([[C - R, C + R * 0.6], [C - R * 0.2, C - R * 0.6], [C + R * 0.3, C + R * 0.6]], styleOf(v, p)), line(C - R * 1.1, C, C - R * 0.4, C, { stroke: p.accent, width: 1.2 }), line(C + R * 0.4, C - R * 0.1, C + R * 1.0, C - R * 0.4, { stroke: p.accent, width: 1.2 })],
  cell_membrane: (_r, p, v, R) => [circle(C, C, R, styleOf(v, p)), ...Array.from({ length: 6 + v.k * 2 }, (_, i) => { const a = (i / (6 + v.k * 2)) * Math.PI * 2; return circle(C + Math.cos(a) * R, C + Math.sin(a) * R, 1.8, { fill: p.dark, width: 0.6 }); })],
  capsule_bacteria: (_r, p, v, R) => [rect(C - R, C - R * 0.35, 2 * R, R * 0.7, styleOf(v, p), R * 0.35), ...Array.from({ length: v.k }, (_, i) => line(C - R * 0.6 + i * R * 0.5, C - R * 0.35, C - R * 0.6 + i * R * 0.5 + R * 0.2, C - R * 0.35 - R * 0.3, { stroke: p.dark, width: 0.9 }))],
  letter_block: (_r, p, v, R) => [rect(C - R * 0.8, C - R, R * 1.6, R * 2, styleOf(v, p), 3), path(`M${C - R * 0.4} ${C + R * 0.6} L${C} ${C - R * 0.5} L${C + R * 0.4} ${C + R * 0.6} M${C - R * 0.2} ${C + R * 0.1} L${C + R * 0.2} ${C + R * 0.1}`, { stroke: p.dark, width: v.w })],
  braces: (_r, p, v, R) => [path(`M${C - R * 0.3} ${C - R} Q${C - R * 0.8} ${C - R} ${C - R * 0.8} ${C - R * 0.4} L${C - R * 0.8} ${C - R * 0.1} Q${C - R * 0.8} ${C} ${C - R} ${C} Q${C - R * 0.8} ${C} ${C - R * 0.8} ${C + R * 0.1} L${C - R * 0.8} ${C + R * 0.4} Q${C - R * 0.8} ${C + R} ${C - R * 0.3} ${C + R}`, line2({ ...styleOf(v, p), width: v.w + 1.5 })), path(`M${C + R * 0.3} ${C - R} Q${C + R * 0.8} ${C - R} ${C + R * 0.8} ${C - R * 0.4} L${C + R * 0.8} ${C - R * 0.1} Q${C + R * 0.8} ${C} ${C + R} ${C} Q${C + R * 0.8} ${C} ${C + R * 0.8} ${C + R * 0.1} L${C + R * 0.8} ${C + R * 0.4} Q${C + R * 0.8} ${C + R} ${C + R * 0.3} ${C + R}`, line2({ ...styleOf(v, p), width: v.w + 1.5 }))],
  moon_phase: (_r, p, v, R) => [circle(C, C, R, styleOf(v, p)), path(`M${C} ${C - R} A${R} ${R} 0 0 0 ${C} ${C + R} A${R * 0.5} ${R} 0 0 1 ${C} ${C - R} Z`, { fill: p.dark, width: 0.8, opacity: 0.35 })],
  sun_rays: (_r, p, v, R) => [circle(C, C, R * 0.5, styleOf(v, p)), ...Array.from({ length: 8 + v.k * 2 }, (_, i) => { const a = (i / (8 + v.k * 2)) * Math.PI * 2; return line(C + Math.cos(a) * R * 0.65, C + Math.sin(a) * R * 0.65, C + Math.cos(a) * R, C + Math.sin(a) * R, { stroke: OUTLINE, width: v.w }); })],
  raindrop_grid: (_r, p, v, R) => Array.from({ length: 2 + v.k }, (_, i) => path(`M${C - R + i * 2 * R / (2 + v.k)} ${C - R * 0.2} Q${C - R + i * 2 * R / (2 + v.k) + R * 0.1} ${C + R * 0.4} ${C - R + i * 2 * R / (2 + v.k)} ${C + R * 0.4} Q${C - R + i * 2 * R / (2 + v.k) - R * 0.1} ${C + R * 0.4} ${C - R + i * 2 * R / (2 + v.k)} ${C - R * 0.2} Z`, styleOf(v, p))),
  snowflake: (_r, p, v, R) => Array.from({ length: 6 }, (_, i) => { const a = (i * Math.PI) / 3; return line(C, C, C + Math.cos(a) * R, C + Math.sin(a) * R, { stroke: OUTLINE, width: v.w }); }).concat([circle(C, C, R * 0.12, styleOf(v, p))]),
  ember_dots: (_r, p, v, R) => Array.from({ length: 5 + v.k * 2 }, (_, i) => { const a = i * 2.4; const d = R * (0.3 + (i % 5) * 0.15); return circle(C + Math.cos(a) * d, C - Math.abs(Math.sin(a)) * d * 0.5, 1.4 + (i % 3) * 0.6, { fill: p.accent, width: 0.6 }); }),
  wind_swirl: (_r, p, v, R) => [path(`M${C - R} ${C - R * 0.3} Q${C} ${C - R} ${C + R * 0.4} ${C - R * 0.3} Q${C + R * 0.8} ${C + R * 0.1} ${C} ${C + R * 0.4} Q${C - R * 0.4} ${C + R * 0.6} ${C - R * 0.6} ${C + R * 0.3}`, line2({ ...styleOf(v, p), width: v.w + 1.5 }))],
  lightning_bolt: (_r, p, v, R) => [polygon([[C + R * 0.2, C - R], [C - R * 0.5, C + R * 0.1], [C, C + R * 0.1], [C - R * 0.2, C + R], [C + R * 0.5, C - R * 0.1], [C, C - R * 0.1]], styleOf(v, p))],
  star_field: (_r, p, v, R) => Array.from({ length: 6 + v.k * 2 }, (_, i) => { const a = i * 2.7; const d = R * (0.2 + ((i * 37) % 80) / 100); return circle(C + Math.cos(a) * d, C + Math.sin(a) * d, 1.6 + (i % 3) * 0.7, { fill: p.paper, width: 0.8 }); }),
  comet: (_r, p, v, R) => [circle(C + R * 0.5, C - R * 0.5, R * 0.3, styleOf(v, p)), path(`M${C + R * 0.3} ${C - R * 0.3} Q${C - R * 0.2} ${C + R * 0.1} ${C - R} ${C + R * 0.8}`, line2({ stroke: p.accent, width: v.w + 2 }))],
  planet_ring: (_r, p, v, R) => [circle(C, C, R * 0.6, styleOf(v, p)), path(`M${C - R} ${C + R * 0.1} Q${C} ${C - R * 0.5} ${C + R} ${C + R * 0.1}`, line2({ stroke: p.accent, width: v.w + 1.5 }))],
  rocket_fin: (_r, p, v, R) => [path(`M${C} ${C - R} Q${C + R * 0.4} ${C - R * 0.2} ${C + R * 0.35} ${C + R * 0.6} L${C - R * 0.35} ${C + R * 0.6} Q${C - R * 0.4} ${C - R * 0.2} ${C} ${C - R} Z`, styleOf(v, p)), polygon([[C + R * 0.35, C + R * 0.3], [C + R * 0.75, C + R * 0.8], [C + R * 0.35, C + R * 0.6]], { fill: p.accent, width: v.w }), polygon([[C - R * 0.35, C + R * 0.3], [C - R * 0.75, C + R * 0.8], [C - R * 0.35, C + R * 0.6]], { fill: p.accent, width: v.w })],
  turbine_blades: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => { const a = (i / (3 + v.k)) * Math.PI * 2; return path(`M${C} ${C} Q${C + Math.cos(a + 0.4) * R * 0.7} ${C + Math.sin(a + 0.4) * R * 0.7} ${C + Math.cos(a) * R} ${C + Math.sin(a) * R} Q${C + Math.cos(a - 0.3) * R * 0.4} ${C + Math.sin(a - 0.3) * R * 0.4} ${C} ${C} Z`, styleOf(v, p)); }),
  gear_train: (_r, p, v, R) => [circle(C - R * 0.45, C, R * 0.55, styleOf(v, p)), circle(C + R * 0.45, C, R * 0.4, styleOf(v, p)), circle(C - R * 0.45, C, R * 0.15, { fill: p.paper, width: 0.8 }), circle(C + R * 0.45, C, R * 0.12, { fill: p.paper, width: 0.8 })],
  spring_zigzag: (_r, p, v, R) => [path(`M${C - R} ${C} ${Array.from({ length: 2 * (v.k + 3) }, (_, i) => `L${(C - R + (i + 1) * 2 * R / (2 * (v.k + 3))).toFixed(2)} ${(C + (i % 2 ? R * 0.35 : -R * 0.35)).toFixed(2)}`).join(' ')}`, line2({ ...styleOf(v, p), width: v.w + 1 }))],
  scroll: (_r, p, v, R) => [rect(C - R * 0.7, C - R * 0.8, R * 1.4, R * 1.6, styleOf(v, p), 2), ellipse(C, C - R * 0.8, R * 0.7, R * 0.15, styleOf(v, p)), ellipse(C, C + R * 0.8, R * 0.7, R * 0.15, styleOf(v, p))],
  ribbon_bow: (_r, p, v, R) => [path(`M${C} ${C} Q${C - R} ${C - R} ${C - R * 0.9} ${C + R * 0.1} Q${C - R * 0.6} ${C + R * 0.6} ${C} ${C} Z`, styleOf(v, p)), path(`M${C} ${C} Q${C + R} ${C - R} ${C + R * 0.9} ${C + R * 0.1} Q${C + R * 0.6} ${C + R * 0.6} ${C} ${C} Z`, { fill: p.light, width: v.w }), circle(C, C, R * 0.15, styleOf(v, p))],
  teapot_spout: (_r, p, v, R) => [ellipse(C, C + R * 0.1, R * 0.7, R * 0.6, styleOf(v, p)), path(`M${C + R * 0.5} ${C} Q${C + R} ${C - R * 0.8} ${C + R * 1.1} ${C - R}`, line2({ ...styleOf(v, p), width: v.w + 2 }))],
  mug_handle: (_r, p, v, R) => [rect(C - R * 0.7, C - R * 0.6, R * 1.2, R * 1.4, styleOf(v, p), 2), path(`M${C + R * 0.5} ${C - R * 0.2} Q${C + R * 1.1} ${C - R * 0.2} ${C + R * 1.1} ${C + R * 0.3} Q${C + R * 1.1} ${C + R * 0.7} ${C + R * 0.5} ${C + R * 0.5}`, line2({ ...styleOf(v, p), width: v.w + 2 }))],
  ladder: (_r, _p, v, R) => [line(C - R * 0.5, C - R, C - R * 0.5, C + R, { stroke: OUTLINE, width: v.w + 1 }), line(C + R * 0.5, C - R, C + R * 0.5, C + R, { stroke: OUTLINE, width: v.w + 1 }), ...Array.from({ length: 3 + v.k }, (_, i) => line(C - R * 0.5, C - R + (i + 1) * 2 * R / (4 + v.k), C + R * 0.5, C - R + (i + 1) * 2 * R / (4 + v.k), { stroke: OUTLINE, width: v.w }))],
  fence_pickets: (_r, p, v, R) => [rect(C - R, C - R * 0.2, 2 * R, 0.25 * R, styleOf(v, p)), ...Array.from({ length: 3 + v.k }, (_, i) => polygon([[C - R + i * 2 * R / (3 + v.k) + 1, C - R * 0.8], [C - R + i * 2 * R / (3 + v.k) + 2 * R / (3 + v.k) * 0.6, C - R * 0.8], [C - R + i * 2 * R / (3 + v.k) + 2 * R / (3 + v.k) * 0.6, C + R], [C - R + i * 2 * R / (3 + v.k) + 1, C + R]], styleOf(v, p)))],
  wall_bricks: (_r, p, v, R) => Array.from({ length: 3 + v.k }, (_, row) => { const h = 2 * R / (3 + v.k); const off = row % 2 ? R * 0.3 : 0; return rect(C - R + off - R * 0.3, C - R + row * h, R * 0.9, h - 1, styleOf(v, p), 1); }).concat(Array.from({ length: 3 + v.k }, (_, row) => { const h = 2 * R / (3 + v.k); const off = row % 2 ? R * 0.3 : 0; return rect(C - R + off + R * 0.6, C - R + row * h, R * 0.9, h - 1, styleOf(v, p), 1); })),
  human_figure: (_r, p, v, R) => [circle(C, C - R * 0.7, R * 0.25, styleOf(v, p)), path(`M${C - R * 0.4} ${C - R * 0.35} L${C + R * 0.4} ${C - R * 0.35} L${C + R * 0.3} ${C + R * 0.4} L${C + R * 0.2} ${C + R} L${C - R * 0.2} ${C + R} L${C - R * 0.3} ${C + R * 0.4} Z`, styleOf(v, p))],
  fish: (_r, p, v, R) => [path(`M${C - R} ${C} Q${C - R * 0.2} ${C - R * 0.6} ${C + R * 0.5} ${C} Q${C - R * 0.2} ${C + R * 0.6} ${C - R} ${C} Z`, styleOf(v, p)), polygon([[C + R * 0.4, C], [C + R, C - R * 0.5], [C + R, C + R * 0.5]], styleOf(v, p))],
  garment: (_r, p, v, R) => [path(`M${C - R * 0.4} ${C - R} L${C - R} ${C - R * 0.6} L${C - R * 0.7} ${C - R * 0.1} L${C - R * 0.6} ${C - R * 0.1} L${C - R * 0.6} ${C + R} L${C + R * 0.6} ${C + R} L${C + R * 0.6} ${C - R * 0.1} L${C + R * 0.7} ${C - R * 0.1} L${C + R} ${C - R * 0.6} L${C + R * 0.4} ${C - R} Q${C} ${C - R * 0.6} ${C - R * 0.4} ${C - R} Z`, styleOf(v, p))],
  shield: (_r, p, v, R) => [path(`M${C - R * 0.8} ${C - R * 0.8} Q${C} ${C - R} ${C + R * 0.8} ${C - R * 0.8} L${C + R * 0.8} ${C} Q${C + R * 0.8} ${C + R * 0.7} ${C} ${C + R} Q${C - R * 0.8} ${C + R * 0.7} ${C - R * 0.8} ${C} Z`, styleOf(v, p))],
  speech_bubble: (_r, p, v, R) => [rect(C - R, C - R * 0.8, 2 * R, R * 1.2, styleOf(v, p), R * 0.4), polygon([[C - R * 0.5, C + R * 0.35], [C - R * 0.8, C + R], [C, C + R * 0.4]], styleOf(v, p))],
  grass_tuft: (_r, p, v, R) => Array.from({ length: 5 + v.k * 2 }, (_, i) => { const x = C - R + i * 2 * R / (5 + v.k * 2); const h = R * (0.6 + ((i * 41) % 50) / 100); return path(`M${x.toFixed(2)} ${C + R} Q${(x + R * 0.1).toFixed(2)} ${(C + R - h * 0.6).toFixed(2)} ${(x + (i % 2 ? R * 0.15 : -R * 0.1)).toFixed(2)} ${(C + R - h).toFixed(2)}`, line2({ ...styleOf(v, p), width: v.w + 0.8 })); }),
  wind_streaks: (_r, _p, v, R) => Array.from({ length: 3 + v.k }, (_, i) => { const y = C - R + i * 2 * R / (3 + v.k); return line(C - R, y + R * 0.25, C + R, y - R * 0.25, { stroke: OUTLINE, width: v.w }); }),
  water_dashes: (_r, p, v, R) => Array.from({ length: 2 + v.k }, (_, i) => path(`M${C - R} ${C - R + i * 2 * R / (2 + v.k)} Q${C - R * 0.5} ${C - R + i * 2 * R / (2 + v.k) - R * 0.2} ${C} ${C - R + i * 2 * R / (2 + v.k)} T${C + R} ${C - R + i * 2 * R / (2 + v.k)}`, line2({ stroke: p.dark, width: v.w }))),
};
const blobPts = (r: Rng, cx: number, cy: number, rad: number, k: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2; const rr = rad * r.range(0.8, 1.05); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]); }
  return pts;
};
const polyline = (v: Variant, p: Palette, pts: [number, number][]) =>
  path(`M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`, line2({ ...styleOf(v, p), width: v.w + 1 }));

/** Monochrome palette (D18): every line uses currentColor, the page sets the colour. */
export const MONO: Palette = { base: 'currentColor', light: 'currentColor', shade: 'currentColor', dark: 'currentColor', accent: 'currentColor', paper: 'none' };

export const FAMILY_COUNT: number = (grammar as { count: number }).count;
export const primitiveOf = (f: number) => PRIMS[Math.floor((f - 1) / 10)];
export const slotOf = (f: number) => (f - 1) % 10;

/** Markup of one family alone, in its own 100x100 box, drawn with a given symmetry and placement. */
export function drawPart(part: Part, p: Palette): string {
  const prim = primitiveOf(part.f);
  const v = variantOf(slotOf(part.f));
  const r = rngFrom(seedOf(`fam|${part.f}`));
  const R = 28 * part.s * v.s;
  const kids = DRAW[prim](r, p, v, R);
  const place: Mat = [part.s, 0, 0, part.s, 50 * (1 - part.s) + (part.cx - 50), 50 * (1 - part.s) + (part.cy - 50)];
  const m = mul(place, SYM[part.t]);
  const tf = `matrix(${m.map(x => (Math.round(x * 100) / 100).toString()).join(' ')})`;
  // shapes.ts defaults a missing stroke to a hex outline; D18 allows no hex colour, so every colour becomes currentColor.
  const body = kids.join('').replace(/#[0-9A-Fa-f]{3,8}\b/g, 'currentColor');
  return `<g transform="${tf}" data-z="${part.z}" data-f="${String(part.f).padStart(3, '0')}">${body}</g>`;
}

const h = (s: string) => createHash('sha256').update(s).digest();

/** Formula: which parts an item gets, from its name and its two ingredient names (deterministic). */
const STOP = new Set(['the', 'and', 'của', 'và', 'là', 'các', 'một', 'có', 'cho', 'với', 'trong', 'the', 'for', 'with', 'from', 'that', 'this', 'are', 'was']);
/** Words of a text, lowercased, without accents or punctuation. */
const wordsOf = (text: string) => text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length >= 3 && !STOP.has(w));

export function partsFor(name: string, ingredients: readonly string[], description = ''): Part[] {
  const words = wordsOf(name).length ? wordsOf(name) : name.toLowerCase().split(' ').filter(w => w.length >= 2);
  const descWords = wordsOf(description).slice(0, 12);
  const famOf = (s: string) => (h(s)[0] * 256 + h(s)[1]) % FAMILY_COUNT + 1;
  const order: number[] = [];
  const add = (f: number) => { if (!order.includes(f) && order.length < 10) order.push(f); };
  add(famOf(`name|${name.toLowerCase()}`));
  for (const w of [...new Set(words)]) add(famOf(`word|${w}`));
  // Description: up to 12 content words, after the name and before the ingredients (they fill the remaining slots).
  for (const w of [...new Set(descWords)]) add(famOf(`desc|${w}`));
  for (const ing of ingredients) add(famOf(`ing|${ing.toLowerCase()}`));
  const rng = rngFrom(seedOf(`layout|${name.toLowerCase()}|${description.toLowerCase()}|${ingredients.map(i => i.toLowerCase()).sort().join('|')}`));
  while (order.length < 2) add(Math.floor(rng.next() * FAMILY_COUNT) + 1);
  const n = order.length;
  return order.map((f, i) => ({
    f,
    t: Math.floor(rng.next() * 8),
    cx: n === 1 ? 50 : 50 + rng.range(-10, 10),
    cy: n === 1 ? 50 : 50 + rng.range(-10, 10),
    // Main part is large; extra parts shrink with the count so the drawing stays readable.
    s: i === 0 ? rng.range(0.9, 1) : rng.range(0.45, 0.65) * Math.min(1, 4 / n),
    z: (i % 3) * 4,
  }));
}

export function drawParts(parts: readonly Part[], p: Palette): string {
  return parts.map(x => drawPart(x, p)).join('');
}
