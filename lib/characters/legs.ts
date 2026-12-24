/* LEGS THAT STAND ON SOMETHING. A foot is put down at one spot of the ground and stays there, whatever the body does above it; when the
   body has gone too far on, the foot is lifted, swung ahead and put down again. The joints between hip and foot follow from that (inverse
   kinematics), so a crouch bends the knees, a push-off stretches them, and nothing ever slides. No clip poses a leg.
   Everything is pure except LegRig, which is told once per frame where the body is. Rig units: the picture of a creature is 100 x 100. */

export interface P { x: number; y: number }
export type Side = 'L' | 'R';
/** a leg as it is drawn at rest: hip, joints, foot. Three parts for Kip, two and a flat foot for Vex. */
export interface LegDef { id: string; part: 'k_legUL' | 'k_legLL' | 'k_legUR' | 'k_legLR' | 'v_legL' | 'v_legR'; /** its place in the rig: left, top, width */ at: [number, number, number]; /** in the pixels of the picture */ px: { hip: P; a: P; b: P; tip: P; ra: number; rb: number }; /** legs of one group are off the ground together */ group: 0 | 1; /** a sole that stays level */ flat?: boolean }

export const LEGS: Partial<Record<string, readonly LegDef[]>> = {
  kip: [
    { id: 'UL', part: 'k_legUL', at: [5, 58, 30], px: { hip: { x: 110, y: 50 }, a: { x: 62, y: 17 }, b: { x: 15, y: 80 }, tip: { x: 15, y: 145 }, ra: 18, rb: 16 }, group: 0 },
    { id: 'UR', part: 'k_legUR', at: [65, 58, 30], px: { hip: { x: 13, y: 50 }, a: { x: 60, y: 18 }, b: { x: 108, y: 80 }, tip: { x: 108, y: 145 }, ra: 18, rb: 16 }, group: 1 },
    { id: 'LL', part: 'k_legLL', at: [24, 69, 20], px: { hip: { x: 83, y: 36 }, a: { x: 44, y: 14 }, b: { x: 15, y: 70 }, tip: { x: 20, y: 125 }, ra: 16, rb: 13 }, group: 1 },
    { id: 'LR', part: 'k_legLR', at: [56, 69, 20], px: { hip: { x: 13, y: 36 }, a: { x: 51, y: 14 }, b: { x: 80, y: 70 }, tip: { x: 75, y: 125 }, ra: 16, rb: 13 }, group: 0 },
  ],
  vex: [
    { id: 'L', part: 'v_legL', at: [30, 61, 17], px: { hip: { x: 62, y: 16 }, a: { x: 16, y: 62 }, b: { x: 46, y: 164 }, tip: { x: 46, y: 178 }, ra: 17, rb: 0 }, group: 0, flat: true },
    { id: 'R', part: 'v_legR', at: [53, 61, 17], px: { hip: { x: 16, y: 16 }, a: { x: 62, y: 62 }, b: { x: 32, y: 164 }, tip: { x: 32, y: 178 }, ra: 17, rb: 0 }, group: 1, flat: true },
  ],
};

export interface Bones { hip: P; a: P; b: P; tip: P }
const WIDTH: Record<LegDef['part'], number> = { k_legUL: 125, k_legLL: 96, k_legUR: 118, k_legLR: 96, v_legL: 80, v_legR: 80 };
/** the same leg in rig units */
export const restOf = (d: LegDef): Bones => { const k = d.at[2] / WIDTH[d.part], u = (p: P): P => ({ x: d.at[0] + p.x * k, y: d.at[1] + p.y * k }); return { hip: u(d.px.hip), a: u(d.px.a), b: u(d.px.b), tip: u(d.px.tip) }; };
const len = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y), clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Two bones between `from` and `to`: where the joint between them goes. `side` says to which side it bends. Pure. */
export function bend(from: P, to: P, l1: number, l2: number, side: 1 | -1): P {
  const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, len(from, to) || 0.01)), dx = (to.x - from.x) / (len(from, to) || 1), dy = (to.y - from.y) / (len(from, to) || 1);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), out = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  return { x: from.x + dx * along - dy * out * side, y: from.y + dy * along + dx * out * side };
}

/** The whole leg for a hip and a foot. If the foot is out of reach it comes along as far as it has to (`off` says by how much). Pure. */
export function solveLeg(d: LegDef, rest: Bones, hip: P, foot: P): Bones & { off: number } {
  const l1 = len(rest.hip, rest.a), l2 = len(rest.a, rest.b), l3 = len(rest.b, rest.tip), side: 1 | -1 = (rest.b.x - rest.hip.x) * (rest.a.y - rest.hip.y) - (rest.b.y - rest.hip.y) * (rest.a.x - rest.hip.x) > 0 ? 1 : -1;
  // the last part stands nearly upright and leans half as far as the foot has gone; a flat foot is simply above its sole
  const lean = d.flat ? 0 : clamp((foot.x - rest.tip.x - (hip.x - rest.hip.x)) * 0.5, -l3 * 0.62, l3 * 0.62), sx = clamp(rest.b.x - rest.tip.x - lean, -l3 * 0.9, l3 * 0.9);
  let b: P = { x: foot.x + sx, y: foot.y - Math.sqrt(l3 * l3 - sx * sx) }; const reach = (l1 + l2) * 0.985, near = Math.abs(l1 - l2) * 1.08 + 0.4, q = len(hip, b), k = q > reach ? reach / q : q < near && q > 1e-3 ? near / q : 1;
  const b1: P = { x: hip.x + (b.x - hip.x) * k, y: hip.y + (b.y - hip.y) * k }, tip: P = { x: foot.x + b1.x - b.x, y: foot.y + b1.y - b.y }; b = b1;
  return { hip, a: bend(hip, b, l1, l2, side), b, tip, off: Math.abs(q - q * k) };
}

/** how a drawn part gets from its place at rest to the place of its bone */
export function place(p: P, q: P, p1: P, q1: P): string { const r = ((Math.atan2(q1.y - p1.y, q1.x - p1.x) - Math.atan2(q.y - p.y, q.x - p.x)) * 180) / Math.PI; return `translate(${p1.x.toFixed(2)} ${p1.y.toFixed(2)}) rotate(${r.toFixed(2)}) translate(${(-p.x).toFixed(2)} ${(-p.y).toFixed(2)})`; }

interface Foot { d: LegDef; rest: Bones; /** where it stands, screen px */ at: P; /** on its way: from where, for how long (s) */ from: P | null; t: number; T: number; high: number }
export interface Ground {
  /** where a point of the rig at rest is on the screen, on the ground the creature stands on */ home(p: P): P;
  /** screen → rig, as the legs are drawn right now */ toRig(p: P): P;
  /** where a hip has got to: the body moves without the legs */ hip(p: P): P;
  /** px per rig unit */ unit: number; /** how fast the ground goes by, px/s */ vx: number; vy: number; /** nothing under it */ air: boolean; /** how the legs hang then, degrees outwards */ hang: number; /** how high the ground is at a place, px over the level it stands on */ relief?(x: number): number;
}

/** The feet of one creature. `step(dt)` once a frame; it says how the body should ride on them. */
export class LegRig {
  readonly feet: Foot[]; private up = false; private quiet = 0; private fresh = true;
  /** a foot has come down: where, and how hard (0 … 1) */
  onDown: ((p: P, hard: number) => void) | null = null;
  constructor(readonly defs: readonly LegDef[]) { this.feet = defs.map(d => ({ d, rest: restOf(d), at: { x: 0, y: 0 }, from: null, t: 0, T: 0.15, high: 0 })); }
  /** forget where the feet were: it has been put somewhere else */
  lift() { this.fresh = true; }
  step(g: Ground, dt: number): { pose: (Bones & { off: number })[]; bob: number; roll: number } {
    const spot = (p: P): P => { const h = g.home(p); return g.relief ? { x: h.x, y: h.y - g.relief(h.x) } : h; };
    const v = Math.hypot(g.vx, g.vy), run = clamp(v / (g.unit * 420), 0, 1), out: (Bones & { off: number })[] = [];
    if (this.fresh || (this.up && !g.air)) { for (const f of this.feet) { f.at = spot(f.rest.tip); f.from = null; } if (!this.fresh) for (const f of this.feet) this.onDown?.(f.at, 1); this.fresh = false; }
    this.up = g.air;
    // a stride is as long as the legs allow; to go faster they take more of them. While one pair swings the other one stands, so each foot
    // is put down as far ahead of the body as it will be left behind it.
    const pace = v / g.unit, T = clamp(12.5 / Math.max(pace, 1), 0.075, 0.2), far = g.unit * clamp(pace * T * 0.55, 3.2, 9), ahead = v > 6 ? Math.min(T * 0.55, (g.unit * 15) / v) : 0;
    if (!g.air) {
      const off = this.feet.map(f => { const h = spot(f.rest.tip); const x = h.x - f.at.x, y = h.y - f.at.y; /* ahead of the body is where it should be: only what is left behind counts */ return v > 6 ? Math.max(0, (x * g.vx + y * g.vy) / v) : Math.hypot(x, y); }), swinging = [0, 1].map(k => this.feet.some(f => f.from && f.d.group === k));
      this.quiet = v < 6 ? this.quiet + dt : 0;
      if (!swinging[0] && !swinging[1]) {
        const worst = off.indexOf(Math.max(...off)), k = this.feet[worst].d.group;
        if (off[worst] > (Math.min(...off) > off[worst] * 0.6 ? Math.min(far, g.unit * 2) : far)) this.feet.forEach((f, i) => { if (f.d.group === k && off[i] > far * 0.3) { f.from = { ...f.at }; f.t = 0; f.T = T; f.high = g.unit * (5 + 6 * run); } });
        // it has stopped: one foot after the other goes back under the body
        else if (this.quiet > 0.12 && off[worst] > g.unit * 1.2) { const f = this.feet[worst]; f.from = { ...f.at }; f.t = 0; f.T = 0.17; f.high = g.unit * 3; }
      }
    }
    let bob = 0, roll = 0;
    for (const f of this.feet) {
      const h = g.hip(f.rest.hip); let p: P;
      if (g.air) { const s = f.rest.tip.x < f.rest.hip.x ? 1 : -1, a = (s * g.hang * Math.PI) / 180, x = (f.rest.tip.x - f.rest.hip.x) * 0.86, y = (f.rest.tip.y - f.rest.hip.y) * 0.9; p = { x: h.x + x * Math.cos(a) - y * Math.sin(a), y: h.y + x * Math.sin(a) + y * Math.cos(a) }; }
      else {
        let w = f.at;
        if (f.from) {
          f.t += dt * Math.max(1, f.T / T); const u = Math.min(1, f.t / f.T), e = u * u * (3 - 2 * u), home = g.home(f.rest.tip), to = { x: home.x + g.vx * ahead, y: home.y + g.vy * ahead }; if (g.relief) to.y -= g.relief(to.x);
          w = { x: f.from.x + (to.x - f.from.x) * e, y: f.from.y + (to.y - f.from.y) * e - Math.sin(Math.PI * Math.pow(u, 0.8)) * f.high };
          const lift = Math.sin(Math.PI * u); bob += lift; roll += lift * (f.d.group ? 1 : -1) * (f.rest.tip.x < 50 ? 1 : 1);
          if (u >= 1) { f.from = null; f.at = to; w = to; this.onDown?.(to, run); }
        }
        p = g.toRig(w);
      }
      out.push(solveLeg(f.d, f.rest, h, p));
    }
    const n = Math.max(1, this.feet.length / 2); return { pose: out, bob: (-bob / n) * (1.1 + 1.6 * run) - (g.relief && !g.air ? this.feet.reduce((s, f) => s + g.relief!(g.home(f.rest.tip).x), 0) / this.feet.length / g.unit : 0), roll: (roll / n) * (1.5 + 1.2 * run) };
  }
}
