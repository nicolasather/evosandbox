/** Turning of the wheel into boards: how many to go on by, usually none or one. One notch of a mouse (about 100) is one board; two never come within APART ms;
    after a while of pushing on they come by twos and fours. What a touchpad sends after the fingers have left it, less and less, counts for little. */
export class Turns {
  private push = 0; private stepped = -1e9; private began = 0; private last = -1e9; private peak = 0;
  constructor(readonly need = 90, readonly apart = 340) {}
  turn(d: number, t: number): number {
    if (t - this.last > 220 || d * this.push < 0) { if (t - this.last > 220) this.peak = 0; this.push = 0; this.began = t; }
    const fresh = t - this.last > 220; this.last = t;
    const size = Math.abs(d), fading = size < this.peak * 0.8; this.peak = Math.max(this.peak * 0.985, size); this.push += d * (fading ? 0.12 : 1);
    if (Math.abs(this.push) < this.need * (fresh ? 0.5 : 1) || t - this.stepped < this.apart) { const cap = this.need * (fading ? 0.3 : 0.95); if (t - this.stepped < this.apart) this.push = Math.min(cap, Math.max(-cap, this.push)); return 0; }
    const way = Math.sign(this.push); this.push = 0; this.stepped = t; return way * (t - this.began < 1800 ? 1 : t - this.began < 4500 ? 2 : 4);
  }
}
