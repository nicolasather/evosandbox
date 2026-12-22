import { createHash } from 'node:crypto';
import grammar from '@/data/visual-grammar.json';
import type { Palette } from './palette';
import { rngFrom, seedOf, type Rng } from './rng';
import { circle, ellipse, line, path, polygon, rect, smoothClosed, OUTLINE, type Style } from './shapes';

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
};
const blobPts = (r: Rng, cx: number, cy: number, rad: number, k: number): [number, number][] => {
  const pts: [number, number][] = [];
  for (let i = 0; i < k; i++) { const a = (i / k) * Math.PI * 2; const rr = rad * r.range(0.8, 1.05); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]); }
  return pts;
};
const polyline = (v: Variant, p: Palette, pts: [number, number][]) =>
  path(`M${pts.map(([x, y]) => `${x} ${y}`).join(' L')}`, line2({ ...styleOf(v, p), width: v.w + 1 }));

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
  return `<g transform="${tf}" data-z="${part.z}" data-f="${String(part.f).padStart(3, '0')}">${kids.join('')}</g>`;
}

const h = (s: string) => createHash('sha256').update(s).digest();

/** Formula: which parts an item gets, from its name and its two ingredient names (deterministic). */
export function partsFor(name: string, ingredients: readonly string[]): Part[] {
  const words = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, ' ').split(' ').filter(w => w.length >= 2);
  const famOf = (s: string) => (h(s)[0] * 256 + h(s)[1]) % FAMILY_COUNT + 1;
  const order: number[] = [];
  const add = (f: number) => { if (!order.includes(f) && order.length < 10) order.push(f); };
  add(famOf(`name|${name.toLowerCase()}`));
  for (const w of [...new Set(words)]) add(famOf(`word|${w}`));
  for (const ing of ingredients) add(famOf(`ing|${ing.toLowerCase()}`));
  const rng = rngFrom(seedOf(`layout|${name.toLowerCase()}|${ingredients.map(i => i.toLowerCase()).sort().join('|')}`));
  while (order.length < 2) add(Math.floor(rng.next() * FAMILY_COUNT) + 1);
  const n = order.length;
  return order.map((f, i) => ({
    f,
    t: Math.floor(rng.next() * 8),
    cx: n === 1 ? 50 : 50 + rng.range(-16, 16),
    cy: n === 1 ? 50 : 50 + rng.range(-16, 16),
    s: i === 0 ? rng.range(0.85, 1) : rng.range(0.4, 0.7) * (n > 4 ? 0.8 : 1),
    z: (i % 3) * 4,
  }));
}

export function drawParts(parts: readonly Part[], p: Palette): string {
  return parts.map(x => drawPart(x, p)).join('');
}
