/* WHAT IS NEAR. The whole catalogue is over three hundred thousand things and twice as many crafting lines: nobody can see them at once, and no graphics
   card should be asked to draw them. The ground is cut into squares, so that whoever asks "what stands round this point" looks into a few of them only. */

export class Near {
  private readonly start: Uint32Array; private readonly item: Uint32Array; private readonly n: number; private readonly low: number;
  /** `pos`: x, y, z of each; the height does not count */
  constructor(private readonly pos: Float32Array, count: number, half: number, private readonly cell = 19) {
    this.low = -half - cell; this.n = Math.max(1, Math.ceil((half * 2) / cell) + 2); const s = (this.start = new Uint32Array(this.n * this.n + 1)), at = new Uint32Array(count);
    for (let i = 0; i < count; i++) { at[i] = this.row(pos[i * 3 + 2]) * this.n + this.row(pos[i * 3]); s[at[i] + 1]++; }
    for (let k = 0; k < this.n * this.n; k++) s[k + 1] += s[k];
    const next = s.slice(), item = (this.item = new Uint32Array(count)); for (let i = 0; i < count; i++) item[next[at[i]]++] = i;
  }
  private row(v: number): number { return Math.min(this.n - 1, Math.max(0, Math.floor((v - this.low) / this.cell))); }
  /** Everything within `r` of a point, and how far it is (squared). */
  around(x: number, z: number, r: number, tell: (i: number, d2: number) => void): void {
    const { pos, n } = this, x0 = this.row(x - r), x1 = this.row(x + r), z0 = this.row(z - r), z1 = this.row(z + r), rr = r * r;
    for (let j = z0; j <= z1; j++) for (let k = this.start[j * n + x0], end = this.start[j * n + x1 + 1]; k < end; k++) { const i = this.item[k], dx = pos[i * 3] - x, dz = pos[i * 3 + 2] - z, d = dx * dx + dz * dz; if (d <= rr) tell(i, d); }
  }
  /** The nearest one that is wanted, or -1 when there is none within `far`. */
  nearest(x: number, z: number, far: number, want: (i: number) => boolean): number {
    for (let r = this.cell; ; r *= 2) { let best = -1, bd = Infinity; this.around(x, z, Math.min(r, far), (i, d) => { if (d < bd && want(i)) { bd = d; best = i; } }); if (best >= 0 || r >= far) return best; }
  }
}

/** The crafting lines, and which of them touch a thing. */
export class Lines {
  readonly n: number; readonly a: Uint32Array; readonly b: Uint32Array; private readonly start: Uint32Array; private readonly list: Uint32Array;
  constructor(ends: ArrayLike<number>, things: number) {
    const n = (this.n = ends.length >> 1); this.a = new Uint32Array(n); this.b = new Uint32Array(n); const s = (this.start = new Uint32Array(things + 1));
    for (let i = 0; i < n; i++) { s[(this.a[i] = ends[i * 2]) + 1]++; s[(this.b[i] = ends[i * 2 + 1]) + 1]++; }
    for (let i = 0; i < things; i++) s[i + 1] += s[i]; const next = s.slice(); this.list = new Uint32Array(n * 2); for (let i = 0; i < n; i++) { this.list[next[this.a[i]]++] = i; this.list[next[this.b[i]]++] = i; }
  }
  of(thing: number, tell: (line: number) => void): void { for (let k = this.start[thing]; k < this.start[thing + 1]; k++) tell(this.list[k]); }
}
