/* ============================================================================
   THE HAND — the pointer of the crafting tab. One drawing in the line of the
   things on the ground (the text colour of the theme, filled with its ground),
   with five fingers that really bend. A pose is only a set of numbers; each
   number runs after its goal on a spring of its own, so the hand opens over a
   thing finger by finger, closes round it, and leans into the way it is moved.
   Nothing is ever swapped for another picture, and it rests when it is still.
   ========================================================================== */

export type Pose = 'point' | 'open' | 'grab';
/** four fingers and the thumb: how far each is bent (0 to 1) and which way it leans, in degrees */
export interface Shape { bend: readonly number[]; lean: readonly number[]; /** the spot of the pointer, in the drawing */ x: number; y: number; turn: number }
export const POSES: Record<Pose, Shape> = {
  point: { bend: [0, 0.86, 0.92, 0.95, 0.62], lean: [-3, 2, 5, 9, -20], x: 12.3, y: 6.2, turn: -14 },
  open: { bend: [0.05, 0, 0.05, 0.1, 0], lean: [-13, -3, 7, 18, -52], x: 20, y: 15, turn: -4 },
  grab: { bend: [0.7, 0.66, 0.7, 0.76, 0.5], lean: [-3, 0, 3, 7, -8], x: 20, y: 19, turn: -4 },
};
/** index, middle, ring, little finger, thumb: where each begins and how long it is */
const ROOT: readonly (readonly [number, number, number])[] = [[13, 25.5, 16.5], [18.6, 24, 18], [24.2, 24.6, 16.6], [29.3, 26.8, 13], [12.6, 35, 14.5]];
export interface Line { x1: number; y1: number; x2: number; y2: number }
/** Where the fingers are. A bent finger is seen from the back: it gets short, and its tip comes down over the knuckle. */
export function handAt(bend: readonly number[], lean: readonly number[]): Line[] {
  return ROOT.map(([x, y, long], i) => { const c = Math.min(1.15, Math.max(-0.1, bend[i])), a = ((lean[i] - 90) * Math.PI) / 180, l = long * (1 - (i === 4 ? 0.62 : 0.8) * c); return { x1: x, y1: y, x2: x + Math.cos(a) * l, y2: y + Math.sin(a) * l }; });
}

const PALM = 'M12.8 27.5 Q12 34 14.6 38.6 L15.6 47 H26.6 L27.6 39.5 Q30.8 34 29.6 28.4 Q21 24.6 12.8 27.5 Z';
const finger = '<g class="hd-f"><line class="hd-o"/><line class="hd-i"/></g>';
/** outline of the palm, the four fingers over it, the inside of the palm over their roots, the thumb, two creases */
const DRAWING = `<svg viewBox="0 0 42 50" width="42" height="50" aria-hidden="true"><path class="hd-palm-o" d="${PALM}"/>${finger.repeat(4)}<path class="hd-palm-i" d="${PALM}"/>${finger}<g class="hd-crease"><path d="M16.6 31.4 Q19.6 30 22.6 30.8"/><path d="M25.4 31.6 Q27 32.4 27.4 34.4"/></g></svg>`;

const STIFF = [330, 300, 270, 240, 290], DAMP = [25, 23, 21, 19.5, 23];

export class Hand {
  private readonly fingers: { o: SVGLineElement; i: SVGLineElement }[]; private readonly svg: SVGSVGElement;
  // bend and lean of each finger, then: spot x, spot y, turn, size
  private at: number[]; private v: number[]; private to: number[]; private raf = 0; private last = 0; private sway = 0; private pressed = false; private name: Pose = 'point';
  constructor(private readonly host: HTMLElement) {
    host.innerHTML = DRAWING; this.svg = host.firstElementChild as SVGSVGElement;
    this.fingers = [...host.querySelectorAll('.hd-f')].map(g => ({ o: g.children[0] as SVGLineElement, i: g.children[1] as SVGLineElement }));
    this.to = this.goal(); this.at = this.to.slice(); this.v = this.to.map(() => 0); this.paint();
  }
  private goal(): number[] { const p = POSES[this.name], k = this.pressed && this.name === 'point'; return [...p.bend.map((b, i) => (k && i === 0 ? b + 0.2 : b)), ...p.lean, p.x, p.y, p.turn + this.sway, this.pressed ? 0.93 : 1]; }
  pose(name: Pose) { if (name !== this.name) { this.name = name; this.wake(); } }
  press(on: boolean) { if (on !== this.pressed) { this.pressed = on; this.wake(); } }
  /** how fast it goes sideways, px a second: the hand leans into it */
  move(speed: number) { const s = Math.max(-13, Math.min(13, speed * 0.011)); if (Math.abs(s - this.sway) > 0.4) { this.sway = s; this.wake(); } }
  private wake() { this.to = this.goal(); if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.step); } }
  private step = (now: number) => {
    const dt = Math.min(0.034, (now - this.last) / 1000); this.last = now; this.sway *= Math.exp(-dt * 7); this.to = this.goal(); let still = Math.abs(this.sway) < 0.15;
    for (let k = 0; k < 2; k++) for (let i = 0; i < this.at.length; i++) { const f = i % 5, n = i < 10, s = n ? STIFF[f] : 260, d = n ? DAMP[f] : 27; this.v[i] += ((this.to[i] - this.at[i]) * s - this.v[i] * d) * (dt / 2); this.at[i] += this.v[i] * (dt / 2); }
    for (let i = 0; i < this.at.length; i++) if (Math.abs(this.to[i] - this.at[i]) > 0.004 * (i < 5 || i === 13 ? 1 : 12) || Math.abs(this.v[i]) > 0.06) still = false;
    this.paint(); this.raf = still ? 0 : requestAnimationFrame(this.step);
  };
  private paint() {
    const a = this.at; handAt(a.slice(0, 5), a.slice(5, 10)).forEach((l, i) => { for (const e of [this.fingers[i].o, this.fingers[i].i]) { e.setAttribute('x1', l.x1.toFixed(2)); e.setAttribute('y1', l.y1.toFixed(2)); e.setAttribute('x2', l.x2.toFixed(2)); e.setAttribute('y2', l.y2.toFixed(2)); } });
    this.svg.style.transform = `translate(${(-a[10]).toFixed(2)}px,${(-a[11]).toFixed(2)}px) rotate(${a[12].toFixed(2)}deg) scale(${a[13].toFixed(3)})`; this.svg.style.transformOrigin = `${a[10].toFixed(2)}px ${a[11].toFixed(2)}px`;
  }
  dispose() { cancelAnimationFrame(this.raf); this.raf = 0; this.host.textContent = ''; }
}
