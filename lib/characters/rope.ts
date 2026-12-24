/* A rope: a row of points that fall, keep their distance and come to rest on the ground. Both ends are always somewhere: in a claw, on a
   thing, or lying on the ground. It is never a line drawn between two places. */
export interface Q { x: number; y: number }
interface Node extends Q { px: number; py: number }

export class Rope {
  readonly nodes: Node[]; private left = 0;
  /** `len` px long, all of it at `at` for now (coiled up in the claw) */
  constructor(at: Q, public len: number, private ground: number, n = 18) { this.nodes = Array.from({ length: n }, (_, i) => ({ x: at.x + i * 0.4, y: at.y, px: at.x, py: at.y })); }
  /** one frame: `a` holds the first end, `b` the last (null: nobody does) */
  step(dt: number, a: Q, b: Q | null): void {
    this.left = Math.min(0.06, this.left + dt); const h = 1 / 120, N = this.nodes, k = this.len / (N.length - 1);
    while (this.left >= h) {
      this.left -= h;
      for (const p of N) { const lying = p.y >= this.ground - 0.5, keep = lying ? 0.8 : 0.992, vx = (p.x - p.px) * keep, vy = (p.y - p.py) * 0.992; p.px = p.x; p.py = p.y; p.x += vx; p.y = Math.min(this.ground, p.y + vy + 1500 * h * h); }
      for (let i = 0; i < 16; i++) {
        N[0].x = a.x; N[0].y = a.y; if (b) { N[N.length - 1].x = b.x; N[N.length - 1].y = b.y; }
        for (let j = 0; j < N.length - 1; j++) { const p = N[j], q = N[j + 1], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1e-6; if (d <= k) continue; /* a rope can be slack, never stretched */ const m = ((d - k) / d) * 0.5, wp = j === 0 ? 0 : 1, wq = j === N.length - 2 && b ? 0 : 1, s = wp + wq || 1; p.x += dx * m * 2 * (wp / s); p.y += dy * m * 2 * (wp / s); q.x -= dx * m * 2 * (wq / s); q.y -= dy * m * 2 * (wq / s); }
      }
      for (const p of N) if (p.y > this.ground) p.y = this.ground;
    }
  }
  get end(): Q { return this.nodes[this.nodes.length - 1]; }
  /** a smooth curve through the points */
  path(): string { const N = this.nodes; let d = `M${N[0].x.toFixed(1)} ${N[0].y.toFixed(1)}`; for (let i = 1; i < N.length - 1; i++) d += ` Q${N[i].x.toFixed(1)} ${N[i].y.toFixed(1)} ${((N[i].x + N[i + 1].x) / 2).toFixed(1)} ${((N[i].y + N[i + 1].y) / 2).toFixed(1)}`; const e = N[N.length - 1]; return `${d} L${e.x.toFixed(1)} ${e.y.toFixed(1)}`; }
}
