/* THE GROUND UNDER THEIR FEET. A strip of land that has a height at every point, seen a little from above: rows from the back to the front, each
   lower on the screen than the one behind it. It is uneven, feet follow it (physics.ts), and it can be dug: a pit is a pit, what is thrown out
   lands beside it and lies there as a heap, too steep a side slides down, and in a minute or so the wind has made it level again.
   Drawn in the manner of the land behind it: lines of equal height, and hatching where it turns away from the light. The rows behind the crew
   and the rows in front of it go on two canvases, so that whoever stands in a pit is really in it.
   All the numbers are pure and work without a canvas (tests). Screen px; heights upwards. */

export const DX = 4, ROWS = 27, CREW = 14, RELAX = 1.15;
/** how far a row lies below (+) or above (-) the line the crew walks on */
export const rowY = (j: number): number => (j <= CREW ? (j - CREW) * 2.5 : (j - CREW) * 2.9);
export type Kind = 'earth' | 'sand' | 'grass' | 'snow' | 'paved';
interface Bit { x: number; j: number; h: number; vx: number; vh: number; vj: number; r: number; spin: number; a: number }
interface Thing { x: number; j: number; kind: 0 | 1 | 2 | 3; s: number; seed: number }
interface Buried { x: number; j: number; deep: number; kind: 0 | 1 | 2 | 3 | 4; a: number }

const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const h2 = (a: number, b: number) => h1(a * 1.37 + b * 57.31);
const sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const noise = (x: number, y: number) => { const i = Math.floor(x), k = Math.floor(y), u = sm(x - i), v = sm(y - k); return (h2(i, k) * (1 - u) + h2(i + 1, k) * u) * (1 - v) + (h2(i, k + 1) * (1 - u) + h2(i + 1, k + 1) * u) * v; };
/** the lie of the land where nobody has dug: long swells, dips and lumps */
export const lie = (x: number, y: number): number => (noise(x / 150 + 3, y / 60) - 0.5) * 13 + (noise(x / 47 + 9, y / 21 + 4) - 0.5) * 9 + (noise(x / 15, y / 9 + 7) - 0.5) * 3.4;

export class Soil {
  readonly nx: number; readonly base: Float32Array; readonly dug: Float32Array; private bits: Bit[] = []; private things: Thing[] = []; private buried: Buried[] = [];
  /** how fast it becomes level again, per second; 0 while somebody is at work */ heal = 0.045; private raf = 0; private last = 0; private tint = '#888'; private back: CanvasRenderingContext2D | null = null; private front: CanvasRenderingContext2D | null = null; private lo = 1e9; private hi = -1e9;
  constructor(readonly W: number, readonly floor: number, readonly kind: Kind = 'earth') {
    this.nx = Math.ceil(W / DX) + 2; const n = this.nx * ROWS, k = kind === 'paved' ? 0.12 : kind === 'snow' ? 0.8 : 1; this.base = new Float32Array(n); this.dug = new Float32Array(n);
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < this.nx; i++) this.base[j * this.nx + i] = lie(i * DX, rowY(j) * 2.6) * k * (j < 5 ? 0.35 + j * 0.13 : 1);
    if (kind !== 'paved') { for (let i = 0; i < W / 15; i++) { const r = h1(i + 0.3); this.things.push({ x: h1(i * 3.1) * W, j: Math.floor(1 + h1(i * 7.7) * (ROWS - 6)), kind: r < (kind === 'grass' ? 0.7 : 0.4) ? 0 : r < 0.9 ? 1 : r < 0.96 ? 2 : 3, s: 0.7 + h1(i * 5.3) * 0.9, seed: i }); } this.things.sort((a, b) => a.j - b.j); for (let i = 0; i < W / 26; i++) this.buried.push({ x: i * 26 + h1(i + 9) * 20, j: CREW - 5 + Math.floor(h1(i * 2.9) * 6), deep: 9 + h1(i * 4.1) * 20, kind: Math.floor(h1(i * 6.7) * 5) as 0, a: h1(i * 8.3) * 6 }); }
  }
  private at2(i: number, j: number) { const q = Math.max(0, Math.min(this.nx - 1, i)) + Math.max(0, Math.min(ROWS - 1, j)) * this.nx; return this.base[q] + this.dug[q]; }
  /** the height under a point, in the row the crew walks in */
  at(x: number, j = CREW): number { const u = x / DX, i = Math.floor(u), t = u - i; return this.at2(i, j) * (1 - t) + this.at2(i + 1, j) * t; }
  /** the edge of the ground in front of the crew: what is below this line on the screen cannot be seen */
  rim(x: number): number { let y = 1e9; for (let j = CREW + 1; j < ROWS; j++) y = Math.min(y, this.floor + rowY(j) - this.at(x, j)); return y; }
  /** a pit, at least this deep in the middle; `R` wide to either side */
  pit(x: number, R: number, deep: number) {
    this.wake(x - R * 1.8, x + R * 1.8); const ry = R * 0.36;
    for (let j = 0; j < ROWS; j++) for (let i = Math.max(0, Math.floor((x - R * 1.7) / DX)); i < Math.min(this.nx, (x + R * 1.7) / DX); i++) { const a = (i * DX - x) / R, b = rowY(j) / ry, r = Math.hypot(a, b) * (1 + 0.13 * (noise(i * 0.55, j * 0.5 + x) - 0.5) * 2); if (r >= 1) continue; const q = j * this.nx + i, to = -deep * (1 - r ** 2.6) - this.base[q] * 0.6; if (this.dug[q] > to) this.dug[q] = to; }
  }
  /** earth that comes to lie here, `v` high */
  heap(x: number, v: number, R = 11, j = CREW) { this.wake(x - R * 2, x + R * 2); for (let k = Math.max(0, j - 5); k < Math.min(ROWS, j + 6); k++) for (let i = Math.max(0, Math.floor((x - R * 2) / DX)); i < Math.min(this.nx, (x + R * 2) / DX); i++) { const a = (i * DX - x) / R, b = (rowY(k) - rowY(j)) / (R * 0.42); this.dug[k * this.nx + i] += v * Math.exp(-(a * a + b * b)); } }
  /** the back of whoever runs under the ground: at least this high, broken on top */
  ridge(x: number, v: number, R = 17) { this.wake(x - R * 2.5, x + R * 2.5); for (let j = CREW - 6; j < CREW + 6; j++) for (let i = Math.max(0, Math.floor((x - R * 2.4) / DX)); i < Math.min(this.nx, (x + R * 2.4) / DX); i++) { const a = (i * DX - x) / R, b = rowY(j) / (R * 0.44), h = v * Math.exp(-(a * a + b * b)) * (0.72 + 0.56 * h2(i * 0.9, j)); const q = j * this.nx + i; if (this.dug[q] < h && h > 0.6) this.dug[q] = h; } }
  /** a clod is thrown up; where it comes down there is a little more ground */
  fling(x: number, h: number, dir: number, hard = 1) { this.wake(x - 160, x + 160); for (let k = 0; k < 3; k++) this.bits.push({ x: x + (Math.random() - 0.5) * 10, j: CREW + (Math.random() - 0.5) * 8, h, vx: dir * (30 + Math.random() * 100) * hard, vh: (110 + Math.random() * 150) * hard, vj: (Math.random() - 0.5) * 16, r: 1.6 + Math.random() * 3.4, spin: (Math.random() - 0.5) * 14, a: Math.random() * 6 }); }
  /** something heavy has come down: a dent with a rim */
  dent(x: number, R: number, deep: number) { this.pit(x, R, deep); for (const s of [-1, 1]) this.heap(x + s * R * 1.12, deep * 0.55, R * 0.3); for (let i = 0; i < 6; i++) this.fling(x + (i % 2 ? 1 : -1) * R * 0.7, 2, i % 2 ? 1 : -1, 0.7); }
  /** one step of time. Says whether anything still moves. */
  step(dt: number): boolean {
    const n = this.nx; let busy = this.bits.length > 0;
    this.bits = this.bits.filter(b => { b.vh -= 900 * dt; b.x += b.vx * dt; b.h += b.vh * dt; b.j = Math.max(1, Math.min(ROWS - 2, b.j + b.vj * dt)); b.a += b.spin * dt; if (b.vh < 0 && b.h <= this.at(b.x, Math.round(b.j))) { this.heap(b.x, b.r * 0.34, 5 + b.r, Math.round(b.j)); return false; } return b.h > -200; });
    if (this.lo > this.hi) return busy;
    const a = Math.max(1, Math.floor(this.lo / DX)), z = Math.min(n - 2, Math.ceil(this.hi / DX)), keep = Math.exp(-this.heal * dt); let most = 0;
    // loose earth cannot be steeper than its own slope: the surplus slides to the lower neighbour
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < ROWS; j++) for (let i = a; i <= z; i++) { const q = j * n + i; for (const [r, lim] of [[q + 1, DX * RELAX], [j < ROWS - 1 ? q + n : q, 2.7 * 2.6 * RELAX]] as const) { if (r === q) continue; const d = this.base[q] + this.dug[q] - this.base[r] - this.dug[r], over = Math.abs(d) - lim; if (over > 0) { const m = Math.sign(d) * over * 0.22; this.dug[q] -= m; this.dug[r] += m; } } }
    for (let j = 0; j < ROWS; j++) for (let i = a; i <= z; i++) { const q = j * n + i; this.dug[q] *= keep; const v = Math.abs(this.dug[q]); if (v > most) most = v; }
    if (most > 0.25) busy = true; else { for (let j = 0; j < ROWS; j++) for (let i = a; i <= z; i++) this.dug[j * n + i] = 0; this.lo = 1e9; this.hi = -1e9; }
    return busy;
  }

  /* ── drawing ── */
  attach(back: HTMLCanvasElement, front: HTMLCanvasElement) {
    const dpr = Math.min(2, window.devicePixelRatio || 1); for (const c of [back, front]) { c.width = Math.round(this.W * dpr); c.height = Math.round(150 * dpr); c.style.width = `${this.W}px`; c.style.height = '150px'; c.style.transform = `translateY(${this.floor - 90}px)`; }
    this.back = back.getContext('2d'); this.front = front.getContext('2d'); for (const g of [this.back, this.front]) g?.setTransform(dpr, 0, 0, dpr, 0, (90 - this.floor) * dpr); this.dress(back);
  }
  /** the theme has changed */
  dress(el: Element) { this.tint = getComputedStyle(el).color || '#888'; this.paint(0, this.W); }
  private wake(a: number, b: number) { this.lo = Math.min(this.lo, a); this.hi = Math.max(this.hi, b); if (!this.back || this.raf) return; this.last = performance.now(); const go = (now: number) => { const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000)); this.last = now; const [lo, hi] = [this.lo, this.hi], on = this.step(dt); this.paint(lo - 60, hi + 60); this.raf = on ? requestAnimationFrame(go) : 0; }; this.raf = requestAnimationFrame(go); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.back = this.front = null; }
  private paint(x0: number, x1: number) {
    if (!this.back || !this.front) return; const a = Math.max(0, Math.floor(x0 / DX)), z = Math.min(this.nx - 2, Math.ceil(x1 / DX)); if (z <= a) return;
    for (const g of [this.back, this.front]) { g.save(); g.beginPath(); g.rect(a * DX, this.floor - 90, (z - a) * DX, 150); g.clip(); g.clearRect(a * DX, this.floor - 90, (z - a) * DX, 150); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = this.tint; }
    this.rows(this.back, 0, CREW, a, z); this.rows(this.front, CREW + 1, ROWS - 1, a, z); this.back.restore(); this.front.restore();
  }
  private rows(g: CanvasRenderingContext2D, j0: number, j1: number, a: number, z: number) {
    const F = this.floor, Y = (i: number, j: number) => F + rowY(j) - this.at2(i, j), LEVEL = 3.6;
    for (let j = j0; j <= j1; j++) {
      const n = j * this.nx, y0 = rowY(j), edge = Math.min(1, (j + 1) / 6) * (j > CREW ? Math.max(0.12, 1 - (j - CREW) / 9) : 1);
      // whatever lies behind this row and lower than it is hidden by it
      g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.beginPath(); g.moveTo(a * DX, F + 60); for (let i = a; i <= z; i++) g.lineTo(i * DX, Y(i, j)); g.lineTo(z * DX, F + 60); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over';
      // the dark of a pit, and hatching on the side that is turned away from the light (which comes from the upper left)
      const shade: Path2D[] = [], hatch: Path2D[] = [], rings: Path2D[] = [new Path2D(), new Path2D()];
      for (let i = a; i < z; i++) {
        const d = this.dug[n + i], h = this.at2(i, j), e = this.at2(i + 1, j), slope = (e - h) / DX, back = (this.at2(i, j - 1) - h) / 6.5, turned = -slope * 0.9 + back * 0.75, x = i * DX, y = F + y0 - h, y2 = F + y0 - e, own = Math.abs(d) > 1.2;
        if (d < -2.5) { const k = Math.min(7, Math.floor(Math.min(1, -d / 34) * 7.99)); (shade[k] ??= new Path2D()).rect(x, y - 0.4, DX + 0.3, 3.4); }
        const t = Math.min(1, Math.max(0, turned) * (own ? 1.25 : 0.75)); if (t > 0.13) { const k = Math.min(5, Math.floor(t * 6)); const p = (hatch[k] ??= new Path2D()); p.moveTo(x, y); p.lineTo(x + DX, y2); }
        if (j > 0) { // lines of equal height between this row and the one behind it
          const A = this.at2(i, j - 1), B = this.at2(i + 1, j - 1), yb = F + rowY(j - 1), lo = Math.min(A, B, h, e), hi = Math.max(A, B, h, e);
          for (let l = Math.ceil(lo / LEVEL) * LEVEL; l < hi; l += LEVEL) { const c: [number, number][] = [], cut = (p: number, q: number, xa: number, ya: number, xb: number, yc: number) => { if ((p < l) !== (q < l)) { const s = (l - p) / (q - p); c.push([xa + (xb - xa) * s, ya + (yc - ya) * s - l]); } }; cut(A, B, x, yb, x + DX, yb); cut(B, e, x + DX, yb, x + DX, F + y0); cut(h, e, x, F + y0, x + DX, F + y0); cut(A, h, x, yb, x, F + y0); if (c.length > 1) { const p = rings[own ? 1 : 0]; p.moveTo(...c[0]); p.lineTo(...c[1]); } }
        }
      }
      shade.forEach((p, k) => { g.globalAlpha = 0.09 + k * 0.075; g.fill(p); });
      hatch.forEach((p, k) => { g.globalAlpha = Math.min(0.85, (0.12 + k * 0.15) * edge); g.lineWidth = 0.9; g.stroke(p); });
      g.lineWidth = 1; g.globalAlpha = 0.3 * edge; g.stroke(rings[0]); g.globalAlpha = 0.72; g.lineWidth = 1.1; g.stroke(rings[1]);
      for (const b of this.buried) if (b.j === j && this.dug[n + Math.round(b.x / DX)] < -b.deep) this.find(g, b, Y(Math.round(b.x / DX), j));
      for (const t of this.things) if (t.j === j && t.x > a * DX - 12 && t.x < z * DX + 12) { const i = Math.round(t.x / DX); if (Math.abs(this.dug[n + i]) < 3) this.thing(g, t, Y(i, j), edge); }
      for (const b of this.bits) if (Math.round(b.j) === j) { g.save(); g.translate(b.x, F + y0 - b.h); g.rotate(b.a); g.beginPath(); for (let k = 0; k < 6; k++) { const q = (k / 6) * 6.283, r = b.r * (0.8 + 0.4 * h1(k + b.r * 9)); if (k) g.lineTo(Math.cos(q) * r, Math.sin(q) * r); else g.moveTo(r, 0); } g.closePath(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.16; g.fill(); g.globalAlpha = 0.9; g.lineWidth = 1.1; g.stroke(); g.restore(); }
    }
    g.globalAlpha = 1;
  }
  /** grass, stones, a twig, a shell */
  private thing(g: CanvasRenderingContext2D, t: Thing, y: number, edge: number) {
    g.save(); g.translate(t.x, y); g.scale(t.s, t.s); g.lineWidth = 1 / t.s; g.globalAlpha = 0.62 * Math.max(0.3, edge); g.beginPath();
    if (t.kind === 0) for (let k = 0; k < 5; k++) { const l = (h1(t.seed + k * 3) - 0.5) * 9; g.moveTo((k - 2) * 1.3, 0); g.quadraticCurveTo((k - 2) * 1.5, -5, (k - 2) * 1.6 + l, -7 - h1(t.seed * 2 + k) * 7); }
    else if (t.kind === 1) { const w = 4 + h1(t.seed) * 4; g.moveTo(-w, 1); g.lineTo(-w * 0.8, -2.6); g.lineTo(-w * 0.1, -4.4); g.lineTo(w * 0.75, -3); g.lineTo(w, 0.6); g.lineTo(w * 0.3, 2); g.closePath(); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fill(); g.restore(); g.moveTo(-w * 0.1, -4.4); g.lineTo(w * 0.2, -1); g.lineTo(w, 0.6); g.moveTo(w * 0.2, -1); g.lineTo(-w, 1); g.moveTo(w * 0.35, 0.2); g.lineTo(w * 0.7, -2.4); g.moveTo(w * 0.55, 0.5); g.lineTo(w * 0.85, -1.4); }
    else if (t.kind === 2) { g.moveTo(-7, 1); g.lineTo(6, -1); g.moveTo(0, 0); g.lineTo(4, -4); g.moveTo(-3, 0.5); g.lineTo(-5, -3); }
    else { g.moveTo(-3, 1); g.quadraticCurveTo(0, -6, 3, 1); g.closePath(); for (const k of [-1, 0, 1]) { g.moveTo(0, 1); g.lineTo(k * 1.6, -2.6); } }
    g.stroke(); g.restore();
  }
  /** what has been lying in the ground: a bone, an ammonite, a root, a potsherd, a stone */
  private find(g: CanvasRenderingContext2D, b: Buried, y: number) {
    g.save(); g.translate(b.x, y); g.rotate(b.kind === 2 ? 0 : (b.a - 3) * 0.3); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 0.75; g.beginPath(); g.ellipse(0, 0, 5.5, 4, 0, 0, 7); if (b.kind !== 2) g.fill(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.95; g.lineWidth = 1.1; g.beginPath();
    if (b.kind === 0) { g.moveTo(-4, 0.8); g.lineTo(4, 0.8); g.moveTo(-4, -0.8); g.lineTo(4, -0.8); for (const s of [-1, 1]) { g.moveTo(s * 4 + 1.6, -1.6); g.arc(s * 4, -1.6, 1.6, 0, 7); g.moveTo(s * 4 + 1.6, 1.6); g.arc(s * 4, 1.6, 1.6, 0, 7); } }
    else if (b.kind === 1) for (let k = 0; k < 30; k++) { const q = k * 0.5, r = 0.4 + k * 0.15; if (k) g.lineTo(Math.cos(q) * r, Math.sin(q) * r); else g.moveTo(0.4, 0); }
    else if (b.kind === 2) { g.moveTo(-9, -3); g.bezierCurveTo(-3, 4, 1, -3, 9, 3); g.moveTo(-1, 0); g.quadraticCurveTo(1, 4, 0, 7); g.moveTo(4, 0.8); g.quadraticCurveTo(6, 4, 7, 6); }
    else if (b.kind === 3) { g.moveTo(-5, 2); g.lineTo(-3, -3); g.lineTo(4, -2); g.lineTo(5, 2.4); g.closePath(); g.moveTo(-3.6, -0.6); g.lineTo(-1, 0.8); g.lineTo(1, -0.8); g.lineTo(4, 0.6); }
    else { g.moveTo(-4, 1); g.lineTo(-1, -3); g.lineTo(4, -1); g.lineTo(2, 3); g.closePath(); }
    g.stroke(); g.restore();
  }
}

let here: Soil | null = null;
/** the ground there is at this moment, for the feet (physics.ts) and for whoever digs */
export const soilNow = (): Soil | null => here;
export const setSoil = (s: Soil | null): void => { if (here !== s) here?.stop(); here = s; };
const KIND: Readonly<Record<string, Kind>> = { savanna: 'grass', firecamp: 'snow', rivervillage: 'grass', fields: 'grass', observatory: 'grass', forge: 'earth', ancientcity: 'paved', harbor: 'paved', industry: 'paved', nightcity: 'paved', digital: 'grass' };
export const kindOf = (place: string | undefined): Kind => KIND[place ?? ''] ?? 'earth';
