import { reducedMotion } from '@/components/space/stage';

/* A TREE THAT SPREADS (owner, 31/12/2026): where every branch stands while it moves, and the eye over it. A branch that is opened grows out of the one it
   belongs to; one that is shut goes back into it. The page asks for places, this moves things there, picture by picture. */
export interface Place { x: number; y: number; a: number }
export interface View { x: number; y: number; k: number }
export interface Snap { at: ReadonlyMap<string, Place>; v: View }
const MS = 620, soft = (t: number) => 1 - (1 - t) ** 3;
export class Spread {
  private from = new Map<string, Place>(); private to = new Map<string, Place>(); private cur = new Map<string, Place>(); private v: View = { x: 0, y: 0, k: 1 }; private v0: View = this.v; private v1: View = this.v; private t0 = 0; private tv = 0; private raf = 0;
  constructor(private readonly on: (s: Snap) => void) {}
  private start(): void { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this.step); }
  private readonly step = (now: number): void => {
    const p = reducedMotion() ? 1 : Math.min(1, (now - this.t0) / MS), q = reducedMotion() ? 1 : Math.min(1, (now - this.tv) / MS), e = soft(Math.max(0, p)), f = soft(Math.max(0, q));
    this.cur = new Map(); for (const [id, b] of this.to) { const a = this.from.get(id) ?? b; if (p >= 1 && !b.a) continue; this.cur.set(id, { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, a: a.a + (b.a - a.a) * e }); }
    this.v = { x: this.v0.x + (this.v1.x - this.v0.x) * f, y: this.v0.y + (this.v1.y - this.v0.y) * f, k: this.v0.k + (this.v1.k - this.v0.k) * f }; this.on({ at: this.cur, v: this.v }); if (p < 1 || q < 1) this.raf = requestAnimationFrame(this.step);
  };
  /** new places; `up` says which branch each belongs to */
  aim(places: ReadonlyMap<string, { x: number; y: number }>, up: (id: string) => string | null): void {
    const near = (id: string, m: ReadonlyMap<string, { x: number; y: number }>) => { for (let u = up(id); u; u = up(u)) { const p = m.get(u); if (p) return p; } return null; }, was = this.cur, to = new Map<string, Place>(), from = new Map<string, Place>();
    for (const [id, p] of places) { to.set(id, { ...p, a: 1 }); const w = was.get(id), n = near(id, was) ?? p; from.set(id, w ?? { x: n.x, y: n.y, a: was.size ? 0 : 1 }); }
    for (const [id, w] of was) if (!places.has(id)) { const n = near(id, places) ?? w; to.set(id, { x: n.x, y: n.y, a: 0 }); from.set(id, w); }
    this.from = from; this.to = to; this.t0 = performance.now(); this.start();
  }
  look(v: View, now = false): void { this.v0 = now ? v : this.v; this.v1 = v; this.tv = now ? 0 : performance.now(); this.start(); }
  zoom(f: number, x: number, y: number, now = false): void { const b = this.v1, k = Math.min(1.8, Math.max(0.22, b.k * f)), r = k / b.k; this.look({ k, x: x - (x - b.x) * r, y: y - (y - b.y) * r }, now); }
  pan(dx: number, dy: number): void { this.look({ ...this.v1, x: this.v1.x + dx, y: this.v1.y + dy }, true); }
  stop(): void { cancelAnimationFrame(this.raf); }
}
/** so much room for these places, and the eye that shows them all */
export function fit(p: readonly { x: number; y: number }[], w: number, h: number, name: number, most = 1.1): View {
  const x0 = Math.min(...p.map(q => q.x)) - 24, x1 = Math.max(...p.map(q => q.x)) + name, y0 = Math.min(...p.map(q => q.y)) - 34, y1 = Math.max(...p.map(q => q.y)) + 34, k = Math.max(0.22, Math.min(most, w / (x1 - x0), h / (y1 - y0))); return { k, x: (w - (x0 + x1) * k) / 2, y: (h - (y0 + y1) * k) / 2 };
}
