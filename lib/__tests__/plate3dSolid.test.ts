/** @jest-environment jsdom */
import { formOf } from '../form3d';
import { buildModel, type Model } from '../plate3d';

/* jsdom has no SVG geometry, so <polyline> gets just enough of it for the model builder to run. */
const pts = (e: Element) => (e.getAttribute('points') ?? '').trim().split(/\s+/).map(p => p.split(',').map(Number) as [number, number]);
const seg = (p: [number, number][]) => p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
beforeAll(() => {
  Object.assign(SVGElement.prototype, {
    getTotalLength(this: Element) { return seg(pts(this)).reduce((a, b) => a + b, 0); },
    getPointAtLength(this: Element, at: number) {
      const p = pts(this), s = seg(p);
      let i = 0; while (i < s.length - 1 && at > s[i]) at -= s[i++];
      const t = Math.min(1, at / (s[i] || 1));
      return { x: p[i][0] + (p[i + 1][0] - p[i][0]) * t, y: p[i][1] + (p[i + 1][1] - p[i][1]) * t };
    },
    getCTM() { return null; },
  });
});

const circle = (r: number, cx = 50, cy = 50) => Array.from({ length: 41 }, (_, i) => `${(cx + r * Math.cos((i * Math.PI) / 20)).toFixed(2)},${(cy + r * Math.sin((i * Math.PI) / 20)).toFixed(2)}`).join(' ');
const square = (r: number) => `${50 - r},${50 - r} ${50 + r},${50 - r} ${50 + r},${50 + r} ${50 - r},${50 + r} ${50 - r},${50 - r}`;
const poly = (points: string, w = 2) => `<polyline points="${points}" stroke-width="${w}"/>`;
const span = (m: Model) => { let a = Infinity, b = -Infinity; for (const l of m.lines) for (let i = 2; i < l.p.length; i += 3) { a = Math.min(a, l.p[i]); b = Math.max(b, l.p[i]); } return b - a; };

describe('what kind of solid an item is', () => {
  it('reads the head noun, then the description, then the family', () => {
    expect(formOf({ id: 'a', n: 'Clay Storage Jar' })).toBe('round');
    expect(formOf({ id: 'b', n: 'Tomatoes' })).toBe('round');
    expect(formOf({ id: 'c', n: 'Stone House' })).toBe('box');
    expect(formOf({ id: 'd', n: 'Map of the Moon' })).toBe('flat');
    expect(formOf({ id: 'e', n: 'Gold coin' })).toBe('flat');
    expect(formOf({ id: 'f', n: 'Quorvex', l1: 'A small glazed vase for one flower.' })).toBe('round');
    expect(formOf({ id: 'lab' })).toBe('solid');
  });
});

describe('the drawing made solid', () => {
  it('a hairline drawing has thickness too', () => {
    const m = buildModel('t-hair', poly(square(40), 0.8), 'solid')!;
    expect(span(m)).toBeGreaterThanOrEqual(7);
  });
  it('a house is deeper than an ordinary thing, and that is deeper than paper', () => {
    const [flat, solid, box] = (['flat', 'solid', 'box'] as const).map(f => span(buildModel(`t-${f}`, poly(square(40)), f)!));
    expect(flat).toBeLessThan(5); expect(solid).toBeGreaterThan(flat * 2); expect(box).toBeGreaterThan(solid * 1.5);
  });
  it('a ball is as deep as it is wide; the same circle as a coin is not', () => {
    expect(span(buildModel('t-ball', poly(circle(40)), 'round')!)).toBeCloseTo(80, -1);
    expect(span(buildModel('t-coin', poly(circle(40)), 'flat')!)).toBeLessThan(5);
  });
  it('inner parts of a one-layer drawing stand in front of the shape that holds them', () => {
    const m = buildModel('t-layer', poly(square(40)) + poly(circle(8)), 'solid')!;
    const front = (r: number) => Math.max(...m.lines.filter(l => l.p.length > 6 && Math.max(...l.p.filter((_, i) => i % 3 === 0)) < r).map(l => l.p[2]));
    expect(front(10)).toBeGreaterThan(front(1000 - 1) - 0.01);
    expect(front(10)).toBeGreaterThan(m.lines[0].p[2] + 2);
  });
});
