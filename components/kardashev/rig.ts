/* THE CAMERA, as pure numbers: no three.js, no DOM, so its feel can be tested.
   It always orbits something (`focus`), at a height measured in that thing's own radii and kept on a log scale, so one turn of
   the wheel feels the same at the ground and between the planets. Everything the hand does moves a target; the picture follows it
   by a critically damped spring, and a drag that is let go keeps turning and dies away. Nothing ever jumps. */

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** One step of a critically damped spring: smooth start, smooth stop, no overshoot, the same at any frame rate. */
export function damp(x: number, v: number, to: number, time: number, dt: number): [number, number] {
  const w = 2 / Math.max(1e-4, time), e = Math.exp(-w * dt), c = x - to, k = (v + w * c) * dt;
  return [to + (c + k) * e, (v - w * k) * e];
}

export interface Focus { id: string; r: number; /** lowest and highest height, in radii */ min: number; max: number }

export class Rig {
  /** direction from the centre to the eye, radians */
  az = 0; el = 0.35;
  /** ln of the height above the surface, in radii of the focus */
  lh = 0.85;
  focus: Focus;
  private vAz = 0; private vEl = 0; private vLh = 0;
  private tAz = 0; private tEl = 0.35; private tLh = 0.85;
  /** what a flick leaves behind, radians per second */
  private spinAz = 0; private spinEl = 0;
  dragging = false;
  /** 0 → 1 while the eye travels from one world to the next */
  flight = 1;
  from: { id: string; dist: number } | null = null;
  private flightTime = 1;
  hump = 0;

  constructor(focus: Focus) { this.focus = focus; }

  get height(): number { return Math.exp(this.lh); }
  get dist(): number { return this.focus.r * (1 + this.height); }
  get targetHeight(): number { return Math.exp(this.tLh); }
  private lim(l: number): number { return clamp(l, Math.log(this.focus.min), Math.log(this.focus.max)); }

  /** factor > 1 comes closer */
  zoom(factor: number): void { this.tLh = this.lim(this.tLh - Math.log(factor)); }
  zoomTo(height: number): void { this.tLh = this.lim(Math.log(height)); }
  /** turn by an angle; near the ground the same hand movement covers less of it */
  turn(dAz: number, dEl: number): void { this.tAz += dAz; this.tEl = clamp(this.tEl + dEl, -1.5, 1.5); }
  /** the hand let go while moving at this speed (radians a second) */
  release(vAz: number, vEl: number): void { this.dragging = false; this.spinAz = clamp(vAz, -6, 6); this.spinEl = clamp(vEl, -6, 6); }
  grab(): void { this.dragging = true; this.spinAz = this.spinEl = 0; }
  aim(az: number, el: number, height?: number): void { this.tAz = this.tAz + wrap(az - this.tAz); this.tEl = clamp(el, -1.5, 1.5); if (height !== undefined) this.zoomTo(height); this.spinAz = this.spinEl = 0; }
  /** carried round by a turning ground: no lag, no swing */
  carry(dAz: number): void { this.az += dAz; this.tAz += dAz; }
  snap(): void { this.az = this.tAz; this.el = this.tEl; this.lh = this.tLh; this.vAz = this.vEl = this.vLh = 0; this.flight = 1; this.from = null; }

  /** Fly to another world. `gap` = how far apart the two are, model units. */
  go(to: Focus, height: number, gap: number): void {
    if (to.id === this.focus.id) { this.zoomTo(height); return; }
    const d = this.dist;
    this.from = { id: this.focus.id, dist: d };
    this.focus = to;
    this.lh = this.lim(Math.log(Math.max(1e-3, d / to.r - 1))); this.vLh = 0;
    this.tLh = this.lim(Math.log(height));
    this.flight = 0; this.flightTime = clamp(1.2 + Math.log10(1 + gap / Math.max(1, d)) * 1.1, 1.2, 3.2);
    this.hump = clamp(Math.log((gap * 0.7) / Math.max(d, to.r * (1 + height))), 0, 3);
  }

  /** Keep the eye where it is but orbit something else from now on: used when zooming in on what is under the hand. */
  swap(to: Focus): void {
    if (to.id === this.focus.id) return;
    const d = this.dist, td = this.focus.r * (1 + this.targetHeight);
    this.from = { id: this.focus.id, dist: d }; this.focus = to;
    this.lh = this.lim(Math.log(Math.max(1e-3, d / to.r - 1))); this.tLh = this.lim(Math.log(Math.max(1e-3, td / to.r - 1)));
    this.flight = 0; this.flightTime = 1.1; this.hump = 0;
  }
  /** Distance from the centre, on the way included: it starts exactly where the last world was left. */
  get seen(): number {
    if (this.flight >= 1 || !this.from) return this.dist;
    const e = ease(this.flight), up = Math.sin(Math.PI * this.flight) ** 2;
    return Math.exp(Math.log(this.from.dist) * (1 - e) + Math.log(this.dist) * e + this.hump * up);
  }

  /** The settling is over and the next frame would look the same. */
  get still(): boolean { return this.flight >= 1 && !this.dragging && Math.abs(this.tLh - this.lh) < 1e-3 && Math.abs(this.tAz - this.az) + Math.abs(this.tEl - this.el) < 2e-4 * Math.min(1, this.height * 4) && Math.abs(this.spinAz) + Math.abs(this.spinEl) < 1e-3; }

  step(dt: number): void {
    if (!this.dragging && (this.spinAz || this.spinEl)) {
      this.turn(this.spinAz * dt, this.spinEl * dt);
      const k = Math.exp(-dt * 2.6); this.spinAz *= k; this.spinEl *= k;
      if (Math.abs(this.spinAz) + Math.abs(this.spinEl) < 1e-4) this.spinAz = this.spinEl = 0;
    }
    if (this.flight < 1) this.flight = Math.min(1, this.flight + dt / this.flightTime);
    const slow = this.flight < 1 ? this.flightTime * 0.42 : 0.17;
    [this.lh, this.vLh] = damp(this.lh, this.vLh, this.tLh, slow, dt);
    [this.az, this.vAz] = damp(this.az, this.vAz, this.tAz, this.dragging ? 0.05 : 0.12, dt);
    [this.el, this.vEl] = damp(this.el, this.vEl, this.tEl, this.dragging ? 0.05 : 0.12, dt);
  }
}

export const ease = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
export const wrap = (a: number): number => { const t = Math.PI * 2; return ((((a + Math.PI) % t) + t) % t) - Math.PI; };
