/* OFF THE GROUND. The pieces float all the time; now and then one of the crew joins them. It blows itself up like a balloon, goes up in a
   soap bubble, hops from piece to piece as on the moon, hangs on a string under one, or swims between them. What it meets on the way it
   really meets: the piece gives way by its weight, and what kind of thing it is decides the rest (air.ts). Every piece it moved is let go
   again, and none is ever pushed into another: two pieces that meet are the player's business. */
import type { Pt, Thing } from './acts';
import { drift, lift, massOf, meet, radius, rush, touchOf, type Air, type Jet, type Lump, type Room, type Touch, type V2 } from './air';
import type { TrickPort } from './tricks';

export type FloatId = 'balloon' | 'bubble-ride' | 'moon-hop' | 'string-lift' | 'jelly-swim';

const sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, lerp = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** its middle at (x, y), turned by `rot` degrees: where the feet are then */
const middle = (x: number, y: number, rot: number, S: number): Pt & { rot: number } => { const r = (rot * Math.PI) / 180; return { x: x - (S / 2) * Math.sin(r), y: y + (S / 2) * Math.cos(r), rot }; };
const roomOf = (p: TrickPort): Room => ({ left: p.left + 10, right: p.right - 10, top: p.S * 1.3, floor: p.H - 8, cards: p.seen(CARDS, 6).map(({ box: b }) => { const up = p.c === 'vex' ? p.S * 0.32 : 0; return { x: b.x, y: b.y + up / 2, w: b.w, h: b.h + up }; }) }); // Vex carries its head on top of the ball
/** what the player is reading: they fly round it and bounce off it, never behind it */
const CARDS = '[data-next-step] > div, .qc, [data-testid="major-news"]';
const open = (r: Room, q: V2, by = 6): boolean => !(r.cards ?? []).some(c => Math.abs(q.x - c.x) < c.w / 2 + by && Math.abs(q.y - c.y) < c.h / 2 + by);

interface Loose extends Lump { t: Thing; what: Touch; grip: ReturnType<TrickPort['grab']>; calm: number; /** it was met this long ago */ since: number; /** it hangs on to the body, this far from its middle */ stuck: V2 | null }
/** The pieces that float about, for as long as a scene lasts. */
class Pieces {
  readonly all: Loose[]; private room: Room;
  constructor(private p: TrickPort) { const r = (this.room = roomOf(p)); this.all = p.things.filter(t => open(r, t)).map(t => { const what = touchOf(t.cls); return { t, what, x: t.x, y: t.y, vx: 0, vy: 0, r: Math.max(18, t.w * 0.4), mass: massOf(what), grip: null, calm: 0, since: 99, stuck: null }; }); }
  /** take hold of it, if the player has not */
  hold(l: Loose): boolean { if (!l.grip) { l.grip = this.p.grab(l.t); l.calm = 0; } l.fixed = !l.grip; return !!l.grip; }
  /** it really goes: a light one a good way, a heavy one a little */
  shove(l: Loose, n: V2, hit: number) { const v = (62 + Math.min(90, hit) * 0.7) / Math.sqrt(l.mass); l.vx = -n.x * v; l.vy = -n.y * v; l.calm = 0; }
  letGo(l: Loose) { l.grip?.drop(); l.grip = null; l.vx = l.vy = 0; l.stuck = null; }
  /** those that were pushed drift on and come to rest; the others are where the bench has them */
  step(dt: number) {
    for (const l of this.all) {
      l.since += dt; if (!l.grip) { const w = this.p.where(l.t); if (w) { l.x = w.x; l.y = w.y; } continue; } if (l.stuck) continue;
      const k = Math.exp(-0.95 * dt); l.vx *= k; l.vy *= k; const v = Math.hypot(l.vx, l.vy); if (v > 3 && !this.p.free(l.t, l.vx, l.vy, 16)) { l.vx *= -0.35; l.vy *= -0.35; } if (!open(this.room, { x: l.x + l.vx * 0.12, y: l.y + l.vy * 0.12 }, l.r) && open(this.room, l, l.r)) { l.vx *= -0.5; l.vy *= -0.5; }
      l.x = clamp(l.x + l.vx * dt, this.p.left + l.r, this.p.right - l.r); l.y = clamp(l.y + l.vy * dt, l.r + 60, this.p.H - 20 - l.r); if (!l.grip.move(l.x, l.y)) { l.grip = null; l.vx = l.vy = 0; continue; }
      l.calm = v < 9 ? l.calm + dt : 0; if (l.calm > 0.5) this.letGo(l);
    }
  }
  done() { for (const l of this.all) this.letGo(l); }
}

const WORDS: Record<'pop' | 'hot' | 'wet' | 'cling' | 'tickle' | 'glass' | 'burst', Record<'kip' | 'vex' | 'orra', string>> = {
  pop: { kip: 'Ah. That was sharp.', vex: 'WHEEEEEE!', orra: 'Sudden loss of pressure!' }, hot: { kip: 'Warm. Going up.', vex: 'Up! Up! UP!', orra: 'Warm air rises. Confirmed.' }, wet: { kip: 'Getting heavy.', vex: 'Splish splash!', orra: 'Ballast taken on.' },
  cling: { kip: 'It sticks. Hello.', vex: 'New best friend!', orra: 'Static. How charming.' }, tickle: { kip: 'That tickles.', vex: 'Hahaha! Tickly!', orra: 'Ha! Noted: ticklish.' }, glass: { kip: 'Careful, careful…', vex: 'Shhh! Tiny bounces only!', orra: 'Fragile. Very slowly.' }, burst: { kip: 'There it goes.', vex: 'Pop! Best part!', orra: 'Surface tension exceeded.' },
};

/** Three deep breaths. Little strokes of air run into its mouth, and each breath makes it rounder. */
async function inhale(p: TrickPort, to: number, gulps: number): Promise<boolean> {
  const { S, art } = p, a = p.here(), s = art.sheet('crew-land crew-land-front'), G = 0.95, dir: 1 | -1 = a.x < (p.left + p.right) / 2 ? 1 : -1; p.face(dir); p.pose('idle-look-up');
  const lines = [-0.5, -0.2, 0.1, 0.4].map(v => ({ v, e: art.draw(s, 'path', { class: 'fine' }) })); let heard = -1;
  const ok = await p.drive(t => {
    const g = Math.floor(t / G), u = (t % G) / G; if (t > gulps * G + 0.25) return null; const k = Math.min(gulps, g + sm((u - 0.12) / 0.5)), draw = g < gulps && u < 0.62; if (draw && heard !== g) { heard = g; p.noise('puff', 0.3, 1.5 + g * 0.2); }
    for (const l of lines) { const far = lerp(S * 1.25, S * 0.4, (u * 1.9 + l.v * 0.4 + 1) % 1), m = { x: a.x + dir * S * 0.12, y: a.y - S * 0.42 }, c = Math.cos(l.v), q = Math.sin(l.v) * 0.75; l.e.setAttribute('d', draw ? `M${(m.x + dir * c * far).toFixed(1)} ${(m.y + q * far).toFixed(1)}Q${(m.x + dir * c * (far - S * 0.12)).toFixed(1)} ${(m.y + q * (far - S * 0.12) - 5 * Math.sign(l.v)).toFixed(1)} ${(m.x + dir * c * (far - S * 0.26)).toFixed(1)} ${(m.y + q * (far - S * 0.26)).toFixed(1)}` : ''); }
    const back = draw ? Math.sin((u / 0.62) * Math.PI) : 0, over = 0.09 * Math.sin(Math.max(0, u - 0.5) * 16) * Math.exp(-Math.max(0, u - 0.5) * 7) * (g < gulps ? 1 : 0);
    return { x: a.x, y: a.y, rot: -dir * 7 * back, sx: 1 - 0.04 * back, sy: 1 + 0.07 * back, puff: Math.max(0.001, (to * k) / gulps + over) };
  }, { legs: true });
  s.remove(); return ok;
}

/** a body that is squeezed where it is hit, and quivers */
class Jelly { private q = 0; private v = 0; private flat = 1;
  hit(by: number, n: V2) { this.flat = Math.abs(n.x) > Math.abs(n.y) ? 1 : -1; this.v -= Math.min(3.4, by * 0.022); }
  step(dt: number): [number, number] { for (let i = 0; i < 4; i++) { this.v += (-260 * this.q - 7 * this.v) * (dt / 4); this.q += this.v * (dt / 4); } this.q = clamp(this.q, -0.24, 0.24); return [1 + this.q * this.flat, 1 - this.q * this.flat]; } }
/** the pointer stirs the air: how fast it passes near by */
class Stir { private last: Pt | null = null;
  at(p: TrickPort, x: number, y: number, dt: number): V2 & { fast: number } { const q = p.pointer(), o = this.last; this.last = q && { x: q.x, y: q.y }; if (!q || !o || dt <= 0) return { x: 0, y: 0, fast: 0 }; const near = Math.max(0, 1 - Math.hypot(q.x - x, q.y - y) / (p.S * 2.4)), vx = clamp((q.x - o.x) / dt, -900, 900), vy = clamp((q.y - o.y) / dt, -900, 900); return { x: vx * near * 0.9, y: vy * near * 0.9, fast: Math.hypot(vx, vy) * near }; } }

/** Which pieces it visits: a few that are near one another, and if there is something sharp, that comes last. */
function tour(all: readonly Loose[], from: Pt, rnd: () => number, most: number): Loose[] {
  const sharp = all.filter(l => l.what === 'sharp'), rest = all.filter(l => l.what !== 'sharp'), out: Loose[] = []; let at: V2 = from;
  while (out.length < most && rest.length) { rest.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)); const [l] = rest.splice(rest.length > 1 && rnd() < 0.35 ? 1 : 0, 1); out.push(l); at = l; }
  if (sharp.length && rnd() < 0.75) out.push(sharp[Math.floor(rnd() * sharp.length)]); return out;
}

/** The air goes out of it all at once: round and round, bouncing, and then it is empty and comes down like a leaf. */
async function burst(p: TrickPort, a: Air, n: V2, w: Pieces): Promise<boolean> {
  const { S, art } = p, room = roomOf(p), j: Jet = { ...a, air: 1, load: 0, nose: Math.atan2(n.y || -0.6, n.x || 0.2), veer: 4 }, s = art.sheet('crew-land'), trail = art.draw(s, 'path', { class: 'fine', 'stroke-dasharray': '7 6' }), pts: V2[] = [];
  p.noise('pop', 0.8, 0.8); art.ring(a.x - n.x * radius(a), a.y - n.y * radius(a), 46, 1); p.say(WORDS.pop[p.c]); p.pose('idle-startle-ready'); let whim = p.rnd() < 0.5 ? 1 : -1, next = 0.25, hiss = 0, cloud = 0;
  if (!await p.drive((t, dt) => {
    if (t < 0.12) return { ...middle(a.x, a.y, 0, S), sx: 1.12, sy: 0.9, puff: 1 }; // for a moment nothing happens
    if (t > next) { next = t + 0.16 + p.rnd() * 0.34; whim = p.rnd() * 2 - 1; } if (t > hiss) { hiss = t + 0.19; p.noise('hiss', 0.35 + 0.3 * j.air, 0.8 + 0.7 * (1 - j.air)); }
    const h = rush(j, dt, whim, room); if (h.hit > 160) { p.noise('clack', 0.25, 1.4); art.bits(j.x - h.n.x * radius(j), j.y - h.n.y * radius(j), 3, 'star'); }
    w.step(dt); for (const l of w.all) { if (l.stuck) l.stuck = null; if (l.since < 0.35) continue; const m = meet(j, l, 0.5); if (m.hit > 40) { l.since = 0; if (w.hold(l)) { l.vx = clamp(l.vx - m.n.x * 60, -190, 190); l.vy = clamp(l.vy - m.n.y * 60, -190, 190); } j.nose = Math.atan2(j.vy, j.vx); } }
    pts.push({ x: j.x, y: j.y }); if (pts.length > 34) pts.shift(); trail.setAttribute('d', `M${pts.map(q => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L')}`); if (t > cloud) { cloud = t + 0.09; art.bits(j.x - Math.cos(j.nose) * S * 0.4, j.y - Math.sin(j.nose) * S * 0.4, 1); }
    const flap = Math.sin(t * 46) * 0.1 * (1 - j.air); return j.air <= 0.03 ? null : { ...middle(j.x, j.y, (j.nose * 180) / Math.PI + 90, S), sx: (1 - 0.18 * (1 - j.air)) * (1 + flap), sy: (1.12 - 0.1 * (1 - j.air)) * (1 - flap), puff: Math.max(0.001, j.air * 0.95) };
  })) return false;
  void art.fade(s, 700); p.noise('puff', 0.3, 0.6); p.pose('fall-forward-safe');
  // empty: flat as a leaf, from side to side
  const x0 = j.x, y0 = j.y, floor = room.floor, turn0 = (((j.nose * 180) / Math.PI + 90 + 540) % 360) - 180, T = Math.max(0.5, (floor - y0) / 170), way = p.rnd() < 0.5 ? 1 : -1; let x = x0;
  if (!await p.drive((t, dt) => { w.step(dt); const k = Math.min(1, t / T), sway = Math.sin(t * 3.4) * way; x = clamp(x0 + sway * S * 0.55 * Math.min(1, t * 1.5) * (1 - 0.5 * k), room.left + S * 0.5, room.right - S * 0.5); return t >= T ? null : { x, y: lerp(y0 + S * 0.5, floor, k * (0.8 + 0.2 * k)), rot: lerp(turn0, 0, sm(t * 1.6)) + Math.cos(t * 3.4) * 20 * way * (1 - k), sx: lerp(0.85, 1.32, sm(t * 2)), sy: lerp(1, 0.46, sm(t * 2)) }; })) return false;
  p.soil?.dent(x, S * 0.4, 4); art.bits(x, floor, 5); p.pose('silly-dizzy');
  if (!await p.drive((t, dt) => { w.step(dt); return t > 1.15 ? null : { x, y: floor, sx: 1.34 + 0.02 * Math.sin(t * 9), sy: 0.42 }; }, { legs: true })) return false;
  p.noise('pop', 0.5, 1.4); if (!await p.drive((t, dt) => { w.step(dt); const e = Math.exp(-t * 5.5) * Math.cos(t * 19); return t > 0.9 ? null : { x, y: floor, sx: 1 + 0.34 * e, sy: 1 - 0.58 * e }; }, { legs: true })) return false;
  p.status('dizzy', 2400); return await p.play('silly-dizzy') && await p.play('silly-shake-head');
}

async function balloon(p: TrickPort, say: () => void): Promise<void> {
  const { S, art } = p, y = p.H - 8, w = new Pieces(p), stir = new Stir(), jelly = new Jelly(), spark = art.sheet('crew-land crew-land-front');
  const zig = art.draw(spark, 'path', { class: 'fine' }); let room = roomOf(p), looked = 0;
  try {
    const near = [...w.all].sort((a, b) => Math.abs(a.x - p.here().x) - Math.abs(b.x - p.here().x))[0], x0 = clamp(near ? near.x + (near.x > (room.left + room.right) / 2 ? -1 : 1) * (near.r + S) : p.here().x, room.left + S, room.right - S);
    if (!await p.go({ x: x0, y })) return; say(); if (!await inhale(p, 1, 3)) return;
    const a: Air = { x: p.here().x, y: y - S * 0.5, vx: 0, vy: -30, r: S * 0.5, air: 1, load: 0 }, plan = tour(w.all, a, p.rnd, 3); let goal = plan.shift() ?? null, since = 0, poked = false, tilt = 0, full = 1, want = 1, rise = 0, sink = 0, slow = 0, spoke = false, end: 'pop' | 'down' | null = null, prick: V2 = { x: 0, y: -1 }, bounced = 0, hum = 0, next = 0, clip = 'space-drift';
    const word = (k: keyof typeof WORDS) => { if (!spoke) { spoke = true; p.say(WORDS[k][p.c]); } }, mates = p.mates();
    p.trap(1, () => { poked = true; }); p.pose('space-drift');
    /** what this thing does to it */
    const touched = (l: Loose, n: V2, hit: number) => {
      const first = l.since > 3; l.since = 0; if (hit > 14) jelly.hit(hit + 40, n); if (l === goal) { goal = null; since = 0; }
      if (w.hold(l)) w.shove(l, n, hit); if (!first && l.what !== 'sharp') return;
      switch (l.what) {
        case 'sharp': end = 'pop'; prick = n; break;
        case 'hot': rise = 2.6; want = 1.18; word('hot'); p.status('burning', 700); p.noise('hiss', 0.3, 1.2); clip = 'idle-startle-ready'; break;
        case 'wet': sink = 2.4; want = 0.8; word('wet'); p.status('wet', 4200); p.noise('plip', 0.5); art.bits(l.x + n.x * l.r, l.y + n.y * l.r, 5); break;
        case 'cling': if (l.grip) { l.stuck = { x: l.x - a.x, y: l.y - a.y }; l.calm = 0; word('cling'); p.noise('crackle', 0.35, 1.5); } break;
        case 'hard': a.vx += n.x * 90; a.vy += n.y * 90; art.bits(a.x - n.x * radius(a), a.y - n.y * radius(a), 5, 'star'); p.noise('clack', 0.35, 0.7); clip = 'silly-dizzy'; break;
        case 'glass': slow = 1.8; word('glass'); clip = 'dc-hold-breath-check'; break;
        case 'tickle': want = 0.72; word('tickle'); clip = 'emote-laugh'; for (let i = 0; i < 3; i++) p.noise('puff', 0.2, 1.6 + i * 0.2); a.vx += n.x * 60; a.vy -= 50; break;
        case 'zap': a.vx += n.x * 210; a.vy += n.y * 210; p.status('shocked', 900); p.noise('crackle', 0.5, 1); clip = 'idle-startle-ready'; break;
        case 'light': l.vx -= n.x * 30; l.vy -= n.y * 30; break;
      }
      next = 0;
    };
    const ok = await p.drive((t, dt) => {
      if (end === 'pop' || poked || t > 27) return null; since += dt; rise = Math.max(0, rise - dt); sink = Math.max(0, sink - dt); slow = Math.max(0, slow - dt);
      if (t > next) { next = t + 2.6; p.pose(clip); clip = 'space-drift'; }
      if (t > looked) { looked = t + 0.4; room = roomOf(p); } // a card may have come up or gone
      // it paddles towards the next piece; the air does the rest
      if (!goal && !plan.length && t < 10 && since > 1.5) { const again = w.all.filter(l => l.since > 2.5 && !l.stuck); if (again.length) { goal = again[Math.floor(p.rnd() * again.length)]; since = 0; } } const over = t > 17 || (!goal && !plan.length && since > 2.4 && t > 8); if (!goal && plan.length && since > 1.6) { goal = plan.shift()!; since = 0; } if (goal && since > 6.5) { goal = null; since = 0; }
      if (over && !rise) { end = 'down'; want = Math.max(0.12, want - dt * 0.3); if (t > hum) { hum = t + 0.42; p.noise('puff', 0.16, 1.9); art.bits(a.x + p.rnd() * 10, a.y + S * 0.3, 1); } } else if (!rise && !sink) want += (1 - want) * Math.min(1, dt * 0.5);
      full += (want - full) * Math.min(1, dt * 2.2); a.air = clamp(full, 0.1, 1.2);
      const g = goal, d = g ? Math.hypot(g.x - a.x, g.y - a.y) || 1 : 1, pull = slow ? 0 : 125, air = stir.at(p, a.x, a.y, dt), up = rise ? -120 : sink ? 95 : over ? 34 : 0;
      const wind = { x: (g && !rise && !sink && !over ? ((g.x - a.x) / d) * pull : 0) + 16 * Math.sin(t * 0.9) + air.x, y: (rise || sink || over ? 0 : g ? ((g.y - a.y) / d) * pull : -10 * Math.cos(t * 0.7)) + lift(a) + up + 9 * Math.sin(t * 1.7) + air.y };
      if (t < 1.1) { wind.x = 0; wind.y = lift(a) - 95; } if (slow) { a.vx *= Math.exp(-3 * dt); a.vy *= Math.exp(-3 * dt); }
      const h = drift(a, dt, wind, room); if (h.hit > 30) { jelly.hit(h.hit, h.n); if (h.hit > 60) p.noise('puff', 0.12, 2); }
      w.step(dt); let z = '';
      for (const l of w.all) {
        if (l.stuck) { // it clings: carried along, little sparks between them; after a while it comes off
          l.calm += dt; const q = l.stuck, dq = Math.hypot(q.x, q.y) || 1, to = radius(a) + l.r * 0.86; q.x *= 1 + (to / dq - 1) * Math.min(1, dt * 6); q.y *= 1 + (to / dq - 1) * Math.min(1, dt * 6); const nx = a.x + q.x, ny = a.y + q.y;
          if (l.calm > 5 || !p.free(l.t, a.vx, a.vy, 10) || !l.grip?.move(nx, ny)) { l.stuck = null; l.since = 0; l.calm = 0; l.vx = a.vx + (q.x / to) * 55; l.vy = a.vy + (q.y / to) * 55; continue; } l.x = nx; l.y = ny;
          if (Math.sin(t * 31) > 0.2) { const px = -q.y / to, py = q.x / to, r = radius(a); z += `M${(a.x + (q.x / to) * r * 0.86).toFixed(1)} ${(a.y + (q.y / to) * r * 0.86).toFixed(1)}` + [1, 2, 3].map(i => `L${(a.x + (q.x / to) * (r * 0.86 + i * 5) + px * (i % 2 ? 6 : -6)).toFixed(1)} ${(a.y + (q.y / to) * (r * 0.86 + i * 5) + py * (i % 2 ? 6 : -6)).toFixed(1)}`).join(''); } continue;
        }
        const m = meet(a, l); if (m.hit > 0 || (l === goal && Math.hypot(l.x - a.x, l.y - a.y) < radius(a) + l.r + 3)) touched(l, m.n, m.hit);
      }
      zig.setAttribute('d', z);
      // one of the others is standing under it: up you go again
      if (over && bounced < 2 && a.vy > 0 && a.y > room.floor - S * 1.55) { const m = mates.find(q => Math.abs(q.x() - a.x) < S * 0.62); if (m) { bounced++; m.act('object-overhead-lift'); a.vy = -175; a.vx += (p.rnd() - 0.5) * 120; want = Math.max(want, 0.5); jelly.hit(130, { x: 0, y: -1 }); p.noise('pop', 0.25, 0.7); } }
      if (over && a.y + S * 0.5 > room.floor - 3 && full < 0.45) return null;
      const [sx, sy] = jelly.step(dt), big = 1 + 0.12 * Math.min(1, full); tilt += (clamp(a.vx * 0.14, -22, 22) + 5 * Math.sin(t * 1.3) - tilt) * Math.min(1, dt * 3.5);
      const f = middle(a.x, a.y + S * 0.06, tilt, S); return { ...f, y: Math.min(f.y, room.floor), sx: big * sx, sy: big * sy, puff: Math.max(0.001, full) };
    });
    p.trap(0, () => {}); zig.setAttribute('d', ''); if (!ok) return;
    if (end === 'pop' || poked) { if (!await burst(p, a, prick, w)) return; }
    else { const h = p.here(), f0 = full; if (!await p.drive((t, dt) => { w.step(dt); return t > 0.7 ? null : { x: h.x, y: lerp(h.y, y, sm(t * 3)), puff: Math.max(0.001, f0 * (1 - sm(t / 0.6))) }; }, { legs: true })) return; p.soil?.dent(h.x, S * 0.3, 3); if (!await p.play('idle-shell-adjust')) return; await p.play('emotion-proud'); }
    for (let i = 0; i < 10 && w.all.some(l => l.grip); i++) if (!await p.drive((t, dt) => { w.step(dt); return t > 0.12 ? null : p.here(); }, { legs: true })) return;
  } finally { p.trap(0, () => {}); w.done(); spark.remove(); }
}

/** In a bubble: it runs, and the bubble rolls the way it runs. */
async function bubbleRide(p: TrickPort, say: () => void): Promise<void> {
  const { S, art } = p, y = p.H - 8, w = new Pieces(p), R = S * 0.74; let room = roomOf(p), looked = 0; const stir = new Stir(), jelly = new Jelly(); if (!await p.go({ x: clamp(p.here().x, room.left + R * 1.2, room.right - R * 1.2), y })) return;
  const h = p.here(), ball = art.div('crew-bubble-ball', `width:${R * 2}px;height:${R * 2}px`), put = (x: number, yy: number, sx: number, sy: number) => { ball.style.transform = `translate(${(x - R).toFixed(1)}px,${(yy - R).toFixed(1)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`; }; put(h.x, y, 0.01, 0.01);
  try {
    p.pose('bubble-blow'); if (!await p.drive(t => { const k = sm(t / 1.7), q = Math.sin(t * 11) * 0.05 * k; put(h.x, lerp(y - S * 0.34, y - R, k), Math.max(0.04, k) * (1 + q), Math.max(0.04, k) * (1 - q)); return t > 1.9 ? null : h; }, { legs: true })) return; say(); p.noise('pop', 0.25, 0.6);
    const a: Air = { x: h.x, y: y - R, vx: 0, vy: 0, r: R / 0.88, air: 0.68, load: 0 }, plan = tour(w.all, a, p.rnd, 3); let goal = plan.shift() ?? null, since = 0, poked = false, way = 1, run = 0, end = false, rest = 0; p.trap(1, () => { poked = true; });
    if (!await p.drive((t, dt) => {
      if (poked || end || t > 26) return null; if (t > looked) { looked = t + 0.4; room = roomOf(p); } since += dt; if (!goal && plan.length && since > 1.4) { goal = plan.shift()!; since = 0; } if (goal && since > 7) { goal = null; since = 0; } const over = t > 18 || (!goal && !plan.length && since > 2), g = goal, d = g ? Math.hypot(g.x - a.x, g.y - a.y) || 1 : 1, air = stir.at(p, a.x, a.y, dt);
      const push = g && !over ? ((g.x - a.x) / d) * 100 : over ? 40 * way : 0; run += (push - run) * Math.min(1, dt * 2.5); if (Math.abs(run) > 12 && Math.sign(run) !== way) { way = Math.sign(run); p.face(way as 1 | -1); } p.spin(Math.abs(run) > 12 ? Math.round(Math.abs(run) * 1.5) : 0);
      const b = drift(a, dt, { x: run + air.x, y: lift(a) + (over ? 62 : g ? ((g.y - a.y) / d) * 90 : 0) + 10 * Math.sin(t * 1.9) + air.y }, { ...room, top: S * 1.1 }); if (b.hit > 24) jelly.hit(b.hit * 1.4, b.n);
      w.step(dt); for (const l of w.all) { const m = meet(a, l, 0.85); if (m.hit > 0 || (l === goal && Math.hypot(l.x - a.x, l.y - a.y) < radius(a) + l.r + 3)) { l.since = 0; if (l === goal) { goal = null; since = 0; } if (l.what === 'sharp' || l.what === 'hot' || l.what === 'zap') end = true; else { jelly.hit(m.hit * 1.6 + 30, m.n); if (w.hold(l)) w.shove(l, m.n, m.hit); if (m.hit > 30) p.noise('plip', 0.2, 0.7); } } }
      if (over && a.y > room.floor - R - 3) { rest += dt; if (rest > 0.7) return null; } const [sx, sy] = jelly.step(dt), q = 0.02 * Math.sin(t * 4); put(a.x, a.y, sx + q, sy - q); return { x: a.x, y: Math.min(room.floor, a.y + R * 0.78 * sy), rot: clamp(run * 0.08, -9, 9) };
    }, { legs: true })) return;
    p.spin(0); p.trap(0, () => {}); void art.fly(ball, [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '1.3' }], 120); p.noise('pop', 0.7); art.bits(a.x, a.y, 12); art.ring(a.x, a.y, 80, 1);
    if (a.y > room.floor - R - 8) { const h0 = p.here(); if (await p.drive(t => (t > 0.16 ? null : { x: h0.x, y: lerp(h0.y, y, sm(t / 0.13)) }), { legs: true })) await p.play('emote-laugh'); return; }
    // a moment of nothing under it
    p.say(WORDS.burst[p.c]); p.pose('idle-startle-ready'); const f = p.here(); if (!await p.drive((t, dt) => { w.step(dt); return t > 0.26 ? null : f; })) return; if (!await p.leap({ x: f.x, y }, { clear: 0, splat: true })) return; p.soil?.dent(f.x, S * 0.5, 9); for (const q of [-1, 1] as const) p.clod(f.x + q * S * 0.3, y - 4, q); await p.play('silly-shake-head');
  } finally { p.spin(0); p.trap(0, () => {}); w.done(); ball.remove(); }
}

/** One breath makes it light. From piece to piece in long, slow hops, and each one dips when it lands and lifts again. */
async function moonHop(p: TrickPort, say: () => void): Promise<void> {
  const { S } = p, y = p.H - 8, w = new Pieces(p), okay = w.all.filter(l => !['sharp', 'hot', 'zap', 'glass'].includes(l.what) && l.y - l.r > S * 1.5); if (!await p.go({ x: clamp(p.here().x, p.left + S, p.right - S), y })) return; say(); if (!await inhale(p, 0.42, 1)) return;
  const PUFF = 0.42, hop = async (a: Pt, b: Pt, puff1 = PUFF): Promise<boolean> => { const far = Math.hypot(b.x - a.x, b.y - a.y), T = 0.85 + far / 330, up = S * 0.75 + Math.max(0, a.y - b.y) * 0.12, way = Math.sign(b.x - a.x) || 1; p.face(way as 1 | -1); p.pose('leap-air'); p.noise('puff', 0.14, 1.7); return p.drive((t, dt) => { w.step(dt); const k = t / T; return k >= 1 ? null : { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - 4 * up * k * (1 - k), rot: way * 9 * Math.sin(k * 6.28) * -1, sy: 1 + 0.05 * Math.cos(k * 6.28), puff: Math.max(0.001, lerp(PUFF, puff1, k)) }; }); };
  try {
    const room = roomOf(p), clear = (a: V2, b: V2) => Array.from({ length: 11 }, (_, i) => i / 10).every(k => open(room, { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - 4 * S * 0.8 * k * (1 - k) - S * 0.5 }, S * 0.42)), head = (l: Loose) => ({ x: l.x, y: l.y - l.t.h * 0.27 });
    const way: Loose[] = []; let at: V2 = p.here(); while (way.length < 4 && okay.length) { okay.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)); const l = okay.shift()!; if (Math.hypot(l.x - at.x, l.y - at.y) > S * 7 || !clear(at, head(l))) continue; way.push(l); at = head(l); }
    for (const l of way) {
      const top = () => ({ x: l.x, y: l.y - l.t.h * 0.27 }); if (!await hop(p.here(), top())) return; const held = w.hold(l), o = { x: l.x, y: l.y }; p.pose(p.rnd() < 0.5 ? 'idle-look-left' : 'idle-look-right'); p.noise('clack', 0.12, 1.2);
      // it goes down under the weight, swings back, and hangs a little lower while somebody stands on it
      if (!await p.drive(t => { const dip = 5 + (15 * Math.sin(t * 6.4) - 5 * Math.cos(t * 6.4)) * Math.exp(-t * 2.6), q = held && p.free(l.t, 0, 1, 16) ? dip : 0; if (held) { l.y = o.y + q; if (!l.grip?.move(o.x, l.y)) return null; } return t > 1.25 ? null : { ...top(), rot: 5 * Math.sin(t * 5) * Math.exp(-t * 1.6), puff: PUFF }; }, { legs: true })) return;
      if (held) { l.vy = -46; l.calm = 0; }
    }
    const h = p.here(), b = { x: clamp(h.x + (h.x > (p.left + p.right) / 2 ? -1 : 1) * S * 2.4, p.left + S, p.right - S), y }; if (!way.length) { for (const k of [1, -1, 1]) if (!await hop(p.here(), { x: clamp(p.here().x + k * S * 2.2, p.left + S, p.right - S), y })) return; }
    if (!await hop(p.here(), b, 0.05)) return; p.soil?.dent(b.x, S * 0.3, 3); if (!await p.drive((t, dt) => { w.step(dt); return t > 0.9 ? null : { ...b, puff: Math.max(0.001, 0.05 * (1 - t)) }; }, { legs: true })) return; await p.play('emotion-delighted');
  } finally { w.done(); }
}

/** A string round a light piece: it goes up, and takes along whoever holds the other end. */
async function stringLift(p: TrickPort, say: () => void): Promise<void> {
  const { S, art } = p, room = roomOf(p), y = p.H - 8, w = new Pieces(p), l = w.all.filter(q => !['hot', 'zap', 'sharp'].includes(q.what) && y - q.y > S * 1.7 && q.x > room.left + S * 1.5 && q.x < room.right - S * 1.5).sort((a, b) => a.mass - b.mass || Math.abs(a.x - p.here().x) - Math.abs(b.x - p.here().x))[0]; if (!l) return balloon(p, say);
  if (!await p.go({ x: l.x, y })) return; const s = art.sheet('crew-rope'), under = art.draw(s, 'path', { class: 'under', style: 'stroke-width:3' }), top = art.draw(s, 'path', { class: 'twist', style: 'stroke-width:1.7' }), knot = art.draw(s, 'ellipse', { class: 'twist' });
  const line = (a: V2, b: V2, sag = 0) => { const d = `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${((a.x + b.x) / 2 + sag).toFixed(1)} ${((a.y + b.y) / 2 + Math.abs(sag)).toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`; under.setAttribute('d', d); top.setAttribute('d', d); };
  try {
    p.pose('hang-one'); if (!await p.drive((t, dt) => { w.step(dt); const c = p.claw(), k = sm(t / 0.45); line(c, { x: lerp(c.x, l.x, k), y: lerp(c.y, l.y + l.r * 0.5, k) }, 14 * (1 - k)); return t > 0.6 ? null : { x: l.x, y }; }, { legs: true })) return;
    if (!w.hold(l)) { void art.fade(s, 300); await p.play('emotion-confused'); return; } say(); p.noise('puff', 0.2, 1.3); knot.setAttribute('rx', (l.r * 0.72).toFixed(1)); knot.setAttribute('ry', (l.r * 0.2).toFixed(1));
    const o = { x: l.x, y: l.y }, side = o.x > (room.left + room.right) / 2 ? -1 : 1, L = Math.max(S * 0.9, y - S * 0.62 - o.y), under = (x0: number, x1: number) => Math.max(0, ...(room.cards ?? []).filter(c => c.x + c.w / 2 + l.r > Math.min(x0, x1) && c.x - c.w / 2 - l.r < Math.max(x0, x1) && c.y < o.y).map(c => c.y + c.h / 2 + l.r + 6)), far = clamp(o.x + side * S * (2.6 + p.rnd() * 1.6), room.left + S, room.right - S), high = clamp(Math.min(o.y - S * 0.4, y - L - S * 1.75), Math.max(l.r + S * 0.9, under(o.x, far)), o.y), T = 9.5; let th = 0, om = 0, px = o.x, vx0 = 0, next = 1.6, lost = false, k = 0;
    if (!await p.drive((t, dt) => {
      if (k >= 1 || lost) return null; const go = 1.1, want = Math.min(1, Math.max(0, t - go) / T), qx = lerp(o.x, far, Math.sin(want * Math.PI) ** 2 * 0.999), qy = lerp(o.y, high, sm(want * 3.4) * sm((1 - want) * 3)) + 4 * Math.sin(t * 2) * Math.min(1, want * 8); if (t > next) { next = t + 1.7; p.pose('hang-one'); }
      // if another piece is in the way it waits there
      const nx = p.free(l.t, qx - px, 0, 12) ? qx : px; if (!l.grip?.move(nx, qy)) { lost = true; return null; } l.x = nx; l.y = qy; const v = dt > 0 ? (nx - px) / dt : 0, acc = dt > 0 ? clamp((v - vx0) / dt, -500, 500) : 0; vx0 = v; px = nx; k = want;
      const G = 620, len = L + S * 0.2; for (let i = 0; i < 4; i++) { om += ((-G * Math.sin(th) - acc * Math.cos(th)) / len - 0.28 * om + 0.35 * Math.sign(om) * (want < 0.75 ? 1 : -1)) * (dt / 4); th = clamp(th + om * (dt / 4), -0.75, 0.75); } if (t < go + 0.4) th += 0.0004;
      knot.setAttribute('cx', l.x.toFixed(1)); knot.setAttribute('cy', (l.y + l.r * 0.42).toFixed(1)); line(p.claw(), { x: l.x, y: l.y + l.r * 0.6 }); const m = { x: l.x + Math.sin(th) * len, y: l.y + Math.cos(th) * len }, f = middle(m.x, Math.min(m.y, y - S * 0.5), (-th * 180) / Math.PI, S); return t < go ? { x: l.x, y: y - 3 * sm(t / go), sy: 1 + 0.06 * sm(t / go) } : { ...f, x: clamp(f.x, room.left + S * 0.4, room.right - S * 0.4) };
    })) return;
    w.letGo(l); s.remove(); const h = p.here(); if (h.y < y - 5) { if (!await p.leap({ x: clamp(h.x + side * S * 0.4, room.left + S * 0.5, room.right - S * 0.5), y }, { clear: 8 })) return; } p.soil?.dent(p.here().x, S * 0.3, 3); await p.play('emotion-delighted');
  } finally { w.done(); s.remove(); }
}

/** It swims: draws itself together, shoots ahead, opens, glides. The pieces bob in its wake. Startle it and it leaves a cloud of ink. */
async function jellySwim(p: TrickPort, say: () => void): Promise<void> {
  const { S, art } = p, y = p.H - 8, w = new Pieces(p), stir = new Stir(); let room = roomOf(p), looked = 0; const a: Air = { x: p.here().x, y: Math.min(p.here().y, y) - S * 0.5, vx: 0, vy: 0, r: S * 0.42, air: 0.6, load: 0 }; say(); let poked = false;
  const spots: V2[] = tour(w.all.filter(l => l.what !== 'hot'), a, p.rnd, 4).map((l, i) => ({ x: clamp(l.x + (i % 2 ? 1 : -1) * (l.r + S * 0.75), room.left + S * 0.6, room.right - S * 0.6), y: clamp(l.y + (i % 3 === 1 ? -1 : 1) * S * 0.4, room.top + S * 0.5, y - S) })).filter(q => open(room, q)); if (!spots.length) spots.push({ x: lerp(room.left, room.right, 0.3), y: y - S * 3 }, { x: lerp(room.left, room.right, 0.7), y: y - S * 3.6 });
  let beat = 0, dir = -Math.PI / 2, scared = 0, since = 0, last = -1; p.trap(1, () => { poked = true; }); p.pose('space-drift');
  const ink = () => { const s = art.sheet('crew-land'), n = 9; for (let i = 0; i < n; i++) { const q = (i / n) * 6.283, r = S * (0.12 + 0.16 * p.rnd()), e = art.draw(s, 'circle', { class: 'pit', cx: a.x + Math.cos(q) * S * 0.3 * p.rnd(), cy: a.y + Math.sin(q) * S * 0.26 * p.rnd(), r: r.toFixed(1) }); e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; void art.fly(e, [{ transform: 'scale(.2)', opacity: 0.9 }, { transform: `translate(${(Math.cos(q) * S * 0.6).toFixed(0)}px,${(Math.sin(q) * S * 0.45).toFixed(0)}px) scale(2.1)`, opacity: 0 }], 1900, i * 22); } void art.fade(s, 2100); p.noise('plip', 0.5, 0.5); };
  try {
    if (!await p.drive((t, dt) => {
      if (t > 26) return null; if (t > looked) { looked = t + 0.4; room = roomOf(p); while (spots.length && !open(room, spots[0], S * 0.4)) spots.shift(); } since += dt; const g = spots[0], low = !g; if (low && a.y > y - S * 0.62) return null; const below = low ? w.all.find(l => l.y > a.y && Math.abs(l.x - a.x) < l.r + S * 0.55) : undefined; const to = g ?? { x: below ? below.x + (a.x < below.x ? -1 : 1) * (below.r + S) : a.x, y: below ? a.y + S * 0.4 : y }, d = Math.hypot(to.x - a.x, to.y - a.y); if (g && (d < S * 0.5 || since > 6)) { spots.shift(); since = 0; }
      const air = stir.at(p, a.x, a.y, dt); if ((poked || air.fast > 650) && scared <= 0) { poked = false; scared = 6; ink(); p.pose('idle-startle-ready'); const n = p.pointer(), away = n ? Math.atan2(a.y - n.y, a.x - n.x) : -1.2; a.vx += Math.cos(away) * 460; a.vy += Math.sin(away) * 360; } scared -= dt;
      const aim = Math.atan2(to.y - a.y, to.x - a.x), off = Math.atan2(Math.sin(aim - dir), Math.cos(aim - dir)); dir += clamp(off, -2.2 * dt, 2.2 * dt); beat += dt / (low ? 1.7 : 1.15); const u = beat % 1, stroke = Math.floor(beat); if (u > 0.16 && stroke !== last) { last = stroke; const v = low ? 42 : 150; a.vx += Math.cos(dir) * v; a.vy += Math.sin(dir) * v; if (stroke % 4 === 0) p.pose('space-drift'); }
      const b = drift(a, dt, { x: 0, y: low ? 16 : 5 }, room); void b; w.step(dt);
      for (const l of w.all) { const m = meet(a, l, 0.3), near = Math.hypot(l.x - a.x, l.y - a.y) < l.r + S * 1.05; if ((m.hit > 0 || (near && u > 0.16 && u < 0.24)) && l.since > 0.5) { l.since = 0; if (w.hold(l)) { l.vx = clamp(l.vx + a.vx * 0.22, -70, 70); l.vy = clamp(l.vy + a.vy * 0.22 + (l.y < a.y ? -14 : 14), -60, 60); } } }
      const c = u < 0.2 ? sm(u / 0.2) : 1 - sm((u - 0.2) / 0.62), lean = clamp(((dir * 180) / Math.PI + 90 + 540) % 360 - 180, -58, 58) * (low ? 0.2 : 0.8); return { ...middle(a.x, a.y, lean, S), sx: 1.12 - 0.3 * c, sy: 0.92 + 0.26 * c };
    })) return;
    p.trap(0, () => {}); if (!await p.go({ x: clamp(a.x, room.left + S * 0.5, room.right - S * 0.5), y })) return; await p.play('emotion-delighted');
  } finally { p.trap(0, () => {}); w.done(); }
}

/** a phone is too narrow for this: it would only hang behind the cards */
export const roomToFloat = (p: Pick<TrickPort, 'left' | 'right' | 'H' | 'S'>): boolean => p.right - p.left >= p.S * 8 && p.H >= p.S * 5.5;
export const runFloat = (id: FloatId, p: TrickPort, say: () => void): Promise<void> => id === 'balloon' ? balloon(p, say) : id === 'bubble-ride' ? bubbleRide(p, say) : id === 'moon-hop' ? moonHop(p, say) : id === 'string-lift' ? stringLift(p, say) : jellySwim(p, say);
