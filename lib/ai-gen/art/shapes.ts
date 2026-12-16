/* Tiny SVG helpers. Only the elements the art validator allows are produced:
   g, path, circle, ellipse, line, polyline, polygon, rect. Numbers are rounded and checked for finiteness. */

const n = (v: number) => {
  if (!Number.isFinite(v)) throw new Error('non-finite coordinate');
  return (Math.round(v * 100) / 100).toString();
};

export const OUTLINE = '#271F2C';

export interface Style { fill?: string; stroke?: string; width?: number; opacity?: number }

const attrs = (s: Style = {}) => {
  const parts: string[] = [];
  parts.push(`fill="${s.fill ?? 'none'}"`);
  parts.push(`stroke="${s.stroke ?? OUTLINE}"`);
  parts.push(`stroke-width="${n(s.width ?? 2)}"`);
  parts.push('stroke-linejoin="round"', 'stroke-linecap="round"');
  if (s.opacity !== undefined) parts.push(`opacity="${n(s.opacity)}"`);
  return parts.join(' ');
};

export const path = (d: string, s?: Style) => `<path d="${d}" ${attrs(s)}/>`;
export const circle = (cx: number, cy: number, r: number, s?: Style) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" ${attrs(s)}/>`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number, s?: Style, rot = 0) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})" ${attrs(s)}/>`;
export const rect = (x: number, y: number, w: number, h: number, s?: Style, rx = 0, rot = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(rx)}" transform="rotate(${n(rot)} ${n(x + w / 2)} ${n(y + h / 2)})" ${attrs(s)}/>`;
export const line = (x1: number, y1: number, x2: number, y2: number, s?: Style) =>
  `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" ${attrs({ fill: 'none', ...s })}/>`;
export const polygon = (pts: readonly [number, number][], s?: Style) =>
  `<polygon points="${pts.map(([x, y]) => `${n(x)},${n(y)}`).join(' ')}" ${attrs(s)}/>`;
export const group = (children: readonly string[], opacity?: number) =>
  `<g${opacity !== undefined ? ` opacity="${n(opacity)}"` : ''}>${children.join('')}</g>`;

/** Closed smooth outline through points (Catmull-Rom converted to cubic Béziers). */
export function smoothClosed(pts: readonly [number, number][]): string {
  const m = pts.length;
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 0; i < m; i++) {
    const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${n(c1[0])} ${n(c1[1])} ${n(c2[0])} ${n(c2[1])} ${n(p2[0])} ${n(p2[1])}`;
  }
  return d + ' Z';
}
