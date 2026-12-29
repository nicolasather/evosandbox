/* Is the machine keeping up? Pictures are counted over a little more than a second, not one by one: a graphics card that is far
   behind hands over a few quick pictures between two long stops, and one by one those look fine. */
const WINDOW = 1200; // ms looked at together
const LOST = 1500;   // one gap this long is the page building something or a hidden tab: it says nothing about the card
export type Verdict = 'far behind' | 'behind' | 'room' | null;

export class Pace {
  private quiet = 0; private n = 0; private sum = 0; private bad = 0; private calm = 0; private rest: number; private since = Infinity;
  /** `limit`: the average time for one picture, in ms, that still counts as smooth; `rest`: calm windows before more is tried */
  constructor(private readonly limit = 24, rest = 8) { this.rest = rest; }
  /** Told how long each picture took to come; answers once a window is full. */
  tick(ms: number): Verdict {
    if (this.quiet > 0) { this.quiet -= Math.min(ms, LOST); return null; }
    if (ms > LOST) { this.n = this.sum = 0; return null; }
    this.n++; this.sum += ms; if (this.sum < WINDOW) return null;
    const mean = this.sum / this.n; this.n = this.sum = 0; this.since++;
    if (mean > this.limit) {
      this.calm = 0; const far = mean > this.limit * 2;
      if (!far && ++this.bad < 2) return null;
      this.bad = 0; if (this.since < 6) { this.rest = Math.min(400, this.rest * 3); } this.since = Infinity; // what was just tried is too much: wait longer before the next try
      return far ? 'far behind' : 'behind';
    }
    this.bad = 0; if (++this.calm < this.rest) return null;
    this.calm = 0; return 'room';
  }
  /** A view has just opened: its programs are being made and its things built, and that says nothing about the card. */
  settle(ms = 2500): void { this.quiet = ms; }
  /** More was asked of the machine just now. */
  tried(): void { this.since = 0; }
}
