/* The shared actions. Each is a short routine over a small port (move along a curve, play a pose, speak), so the
   stage stays the only thing that touches the screen and the routines can be tested without a DOM.
   Acting differs by creature: Kip bouncy and curious, Vex sneaky and impatient, Orra calm and exact. */
import type { Status } from './world/catalogue';
import type { CharacterId } from './types';
import type { Edge, Key } from './perimeter';
import { ACT_PROGRAMME } from './scenes';
import { headroom, type EarthOnScreen } from './world/earth';

export type Material = 'hard' | 'soft' | 'wet' | 'hot' | 'fragile' | 'other';
export interface Thing { x: number; y: number; w: number; h: number; material: Material; /** what kind of thing it is (lib/craft/types RClass) */ cls?: string; id?: string; /** how far its lower edge is over the ground, in body heights */ high?: number }
export interface Pt { x: number; y: number; rot?: number }

export type ActId =
  | 'bench-flight-loop' | 'bench-flight-eight' | 'dimension-dive'
  | 'collide-hard' | 'collide-soft' | 'collide-messy'
  | 'item-climb' | 'item-balance' | 'item-perch'
  | 'shadow-chase' | 'shadow-pounce' | 'lens-closeup'
  | 'curious-label' | 'curious-scenery' | 'group-sync'
  | 'item-bulldoze' | 'item-backpack' | 'ui-ram' | 'ceiling-drop' | 'shell-hide' | 'belly-up' | 'bubble-blow' | 'snap-rave' | 'cursor-pinch'
  | 'earth-walk' | 'earth-float' | 'earth-giant';

export interface ActDef { id: ActId; name: string; needs?: 'thing' | 'hard' | 'soft' | 'messy' | 'crew' | EarthOnScreen['scene']; weight: Record<CharacterId, number>; cooldownMs: number }
const A = (id: ActId, name: string, kip: number, vex: number, orra: number, needs?: ActDef['needs'], cooldownMs = 45_000): ActDef => ({ id, name, needs, weight: { kip, vex, orra }, cooldownMs });

export const ACTS: readonly ActDef[] = [
  A('bench-flight-loop', 'Flight loop over the bench', 1, 1, 2),
  A('bench-flight-eight', 'Figure-eight flight', 0.6, 1.2, 1.8),
  A('dimension-dive', 'Dive into the item’s 3D space', 0, 0, 0), // started by Inspect, see DiveLayer
  A('collide-hard', 'Bonks into something hard', 2, 1, 0.4, 'hard'),
  A('collide-soft', 'Trampolines on something soft', 2, 1, 0.5, 'soft'),
  A('collide-messy', 'Gets wet, burnt or sooty', 1.4, 1.4, 0.4, 'messy'),
  A('item-climb', 'Climbs onto an item', 2, 1.5, 0.6, 'thing'),
  A('item-balance', 'Balances on an item', 1.6, 1.4, 0.8, 'thing'),
  A('item-perch', 'Dozes on top of an item', 1, 0.6, 1.4, 'thing'),
  A('shadow-chase', 'Chases its own shadow', 1.8, 1.2, 0.3),
  A('shadow-pounce', 'Pounces on a shadow', 1, 2, 0.3),
  A('lens-closeup', 'Presses up to the camera lens', 1.2, 1.2, 1, undefined, 90_000),
  A('curious-label', 'Studies a label on screen', 1.2, 0.8, 2),
  A('curious-scenery', 'Scans the scenery', 0.8, 0.5, 2.2),
  A('group-sync', 'All do the same thing by accident', 1, 1, 1, 'crew', 120_000),
  A('item-bulldoze', 'Pushes an item across the bench', 2.6, 0.6, 0, 'thing', 30_000),
  A('item-backpack', 'Carries an item about on its back', 1.8, 0.6, 0, 'thing'),
  A('ui-ram', 'Runs into a button and makes it shake', 1.8, 2.2, 0.3, undefined, 40_000),
  A('ceiling-drop', 'Loses its grip on the ceiling and falls', 1.4, 1.4, 0, undefined, 70_000),
  A('shell-hide', 'Pulls itself into its shell and peeks out', 1.8, 0, 0),
  A('belly-up', 'Ends up on its back and has to right itself', 1.6, 0.8, 0, undefined, 60_000),
  A('bubble-blow', 'Blows bubbles', 1.6, 0, 0.8, undefined, 40_000),
  A('snap-rave', 'Dances, claws in the air', 1.6, 1.4, 0.4),
  A('cursor-pinch', 'Sneaks up on the pointer and pinches it', 1.6, 2, 0.2, undefined, 50_000),
  A('earth-walk', 'Walks on top of the Earth', 5, 5, 4, 'globe', 12_000),
  A('earth-float', 'Drifts weightless among the planets', 5, 5, 6, 'space', 12_000),
  A('earth-giant', 'Stomps about like a giant over the land', 5, 6, 3, 'ground', 14_000),
];

/** Nobody works on thin air: a piece that is pushed or carried off has to lie on the ground, one that is climbed has to be within a jump of it. */
export const within = (id: string, things: readonly Thing[]): Thing[] => { const most = id === 'item-bulldoze' || id === 'item-backpack' ? 0.4 : /^item-(climb|perch|balance)$/.test(id) ? 1.9 : Infinity; return things.filter(t => (t.high ?? 0) < most); };

export function fits(a: ActDef, things: readonly Thing[], crew: number, scene: EarthOnScreen['scene'] | null = null): boolean {
  if (a.needs === 'globe' || a.needs === 'space' || a.needs === 'ground') return scene === a.needs;
  if (a.needs === 'crew') return crew >= 2;
  if (a.needs === 'thing') return within(a.id, things).length > 0;
  if (a.needs === 'hard') return things.some(t => t.material === 'hard');
  if (a.needs === 'soft') return things.some(t => t.material === 'soft');
  if (a.needs === 'messy') return things.some(t => t.material === 'wet' || t.material === 'hot' || t.material === 'fragile');
  return true;
}

/** Weighted pick of an act that can happen right now. Pure (pass `rnd`). */
export function chooseAct(c: CharacterId, things: readonly Thing[], crew: number, last: ReadonlyMap<ActId, number>, now: number, rnd: () => number = Math.random, scene: EarthOnScreen['scene'] | null = null): ActDef | null {
  const open = ACTS.filter(a => ACT_PROGRAMME.has(a.id) && a.weight[c] > 0 && fits(a, things, crew, scene) && now - (last.get(a.id) ?? -Infinity) >= a.cooldownMs);
  let r = rnd() * open.reduce((s, a) => s + a.weight[c], 0);
  for (const a of open) { r -= a.weight[c]; if (r <= 0) return a; }
  return open[open.length - 1] ?? null;
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** A smooth Catmull-Rom curve through the points, as dense keys eased from start to finish. */
export function curve(points: readonly Pt[], ease: (t: number) => number = easeInOutCubic, n = 90): Key[] {
  const p = (i: number) => points[Math.max(0, Math.min(points.length - 1, i))];
  const segs = points.length - 1;
  const out: Key[] = [];
  for (let k = 0; k <= n; k++) {
    const u = ease(k / n) * segs;
    const i = Math.min(segs - 1, Math.max(0, Math.floor(u)));
    const t = u - i;
    const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    out.push({
      offset: k / n,
      x: f(p(i - 1).x, p(i).x, p(i + 1).x, p(i + 2).x),
      y: f(p(i - 1).y, p(i).y, p(i + 1).y, p(i + 2).y),
      rot: f(p(i - 1).rot ?? 0, p(i).rot ?? 0, p(i + 1).rot ?? 0, p(i + 2).rot ?? 0),
    });
  }
  return out;
}

export interface ActPort {
  c: CharacterId;
  W: number; H: number; S: number;
  things: Thing[];
  rnd: () => number;
  /** where the feet are now */
  here(): Pt;
  /** move the feet along a curve; false = interrupted */
  move(points: Pt[], ms: number, ease?: (t: number) => number): Promise<boolean>;
  /** fly along the points at about this speed (px/s), leaning into the turns */
  fly(points: Pt[], speed: number): Promise<boolean>;
  play(clip: string): Promise<boolean>;
  face(dir: 1 | -1): void;
  say(text: string): void;
  status(s: Status | null, ms?: number): void;
  shove(t: Thing, dir: 1 | -1, effect: 'nudge' | 'knock' | 'toss'): void;
  /** a soft shadow on the floor: move it, or null to remove it */
  shadow(p: Pt | null, ms?: number): void;
  /** grow towards the camera (1 = normal) */
  zoom(scale: number, ms: number): Promise<void>;
  /** a hazard-like spot on the screen worth looking at (a label, the sky) */
  lookAt(kind: 'label' | 'scenery'): Pt | null;
  wait(ms: number): Promise<boolean>;
  /** walk there (feet on the ground all the way) at this speed, px/s */
  walk(to: Pt, speed: number): Promise<boolean>;
  /** one jump: crouch, flight, landing. `clear` = how far over the higher end; `splat` = a hard landing */
  leap(to: Pt, o?: { clear?: number; splat?: boolean; /** straight off again from a landing */ quick?: boolean; /** it catches hold of something: no landing */ hang?: boolean; /** off a wall: up as well as away */ kick?: boolean }): Promise<boolean>;
  /** get there however a small animal would: walk if it is level, jump if it is not */
  go(to: Pt): Promise<boolean>;
  /** stand on (and pass over) pieces instead of going round them */
  through(on: boolean): void;
  /** put its claws to a piece and walk it along, `by` px; how far it got */
  push(t: Thing, dir: 1 | -1, by: number, ms: number): Promise<boolean>;
  /** a piece onto its back, or (null) back on the bench */
  carry(t: Thing | null): Promise<boolean>;
  /** a button or a card to run into, or null */
  wall(): { x: number; y: number; w: number; h: number; hit(dir: 1 | -1): void } | null;
  /** walk to a place on the border; the edge it is standing on comes back (null = interrupted) */
  climbTo(edge: Edge): Promise<boolean>;
  pointer(): Pt | null;
  earth(): EarthOnScreen | null;
  /** stand on the globe and walk round its top for a while; false once it has fallen off */
  ride(ms: number): Promise<boolean>;
  /** the ground under the player shakes */
  quake(px: number): void;
  /** every creature plays the same pose at once */
  everyone(clip: string): Promise<void>;
}

export const LINES: Record<string, Record<CharacterId, string>> = {
  flight: { kip: 'I prefer walls, honestly.', vex: 'I can FLYYY!', orra: 'Surveying from above.' },
  hard: { kip: 'Ow. Very solid.', vex: 'BONK! Do it again!', orra: 'Hardness confirmed.' },
  soft: { kip: 'Oh. That is comfy.', vex: 'Boing! Boing! BOING!', orra: 'Excellent elasticity.' },
  wet: { kip: 'Well, now I am wet.', vex: 'Splash! Cannonball!', orra: 'Surface tension. So elegant.' },
  hot: { kip: 'Hot. Hot. Stepping back.', vex: 'Hot feet! Hot feet!', orra: 'Rapid oxidation. Stand back.' },
  fragile: { kip: 'Careful… oh.', vex: 'Crunchy!', orra: 'Structural failure. Noted.' },
  climb: { kip: 'Nice view up here.', vex: 'Top of the world!', orra: 'A better vantage point.' },
  fall: { kip: 'Ah. Lost my grip.', vex: 'Wheee! Down I go!', orra: 'Balance exceeded.' },
  shadow: { kip: 'Oh, that is just me.', vex: 'Bet you cannot catch me!', orra: 'It mimics precisely.' },
  lens: { kip: 'Hello in there.', vex: 'Hi! Hi! HI!', orra: 'Observer effect. Hello.' },
  label: { kip: 'What does this say?', vex: 'Words! Do they bounce?', orra: 'Interesting notation.' },
  push: { kip: 'Coming through, sorry.', vex: 'Beep beep! Make way!', orra: 'Relocating specimen.' },
  bump: { kip: 'Oh, sorry. After you.', vex: 'Bumper cars!', orra: 'Pardon me. Collision course.' },
  pack: { kip: 'I can carry that.', vex: 'Piggyback ride!', orra: 'Portable archive.' },
  ram: { kip: 'Was that always there?', vex: 'Boing! Bouncy button!', orra: 'Solid interface.' },
  slip: { kip: 'Slipping a little.', vex: 'Slippy slidey!', orra: 'Friction: insufficient.' },
  hide: { kip: 'Just a minute.', vex: 'You cannot see me!', orra: 'Withdrawing.' },
  belly: { kip: 'A little help, please?', vex: 'Turtle mode! Wait, crab?', orra: 'Inverted. How novel.' },
  rave: { kip: 'One small dance.', vex: 'Dance party! Right now!', orra: 'Rhythmic exercise.' },
  pinch: { kip: 'Got you. Gently.', vex: 'Tag! You are it!', orra: 'Contact made.' },
  globe: { kip: 'I can see my bench.', vex: 'Biggest trampoline EVER!', orra: 'An oblate spheroid. Lovely.' },
  carried: { kip: 'Slow down, please.', vex: 'Faster! FASTER!', orra: 'Angular momentum. Whoa.' },
  space: { kip: 'Which way is up?', vex: 'No floor! So much jump!', orra: 'Home, at last.' },
  giant: { kip: 'Mind the houses.', vex: 'STOMP! Sorry! STOMP!', orra: 'Scale: one to a million.' },
  sync: { kip: 'Oh. Same idea.', vex: 'Jinx! Jinx! Jinx!', orra: 'Statistically unlikely.' },
  wall: { kip: 'Walls are just steep floors.', vex: 'Higher! Higher!', orra: 'Ninety degrees. Impressive.' },
};

const pickThing = (p: ActPort, ok: (m: Material) => boolean): Thing | null => {
  const l = p.things.filter(t => ok(t.material));
  return l[Math.floor(p.rnd() * l.length)] ?? null;
};
const clampX = (p: ActPort, x: number) => Math.max(p.S / 2 + 8, Math.min(p.W - p.S / 2 - 8, x));
const clampY = (p: ActPort, y: number) => Math.max(p.S + 8, Math.min(p.H - 8, y));
const side = (p: ActPort, t: Thing): 1 | -1 => (p.here().x < t.x ? 1 : -1);

async function flight(p: ActPort, eight: boolean): Promise<void> {
  const a = p.here(), cx = p.W * (0.4 + p.rnd() * 0.2), cy = p.H * 0.45, rx = p.W * 0.22, ry = p.H * 0.18;
  p.face(a.x < cx ? 1 : -1);
  if (!await p.play('leap-crouch')) return; // before take-off
  const loop: Pt[] = eight
    ? [{ x: cx, y: cy }, { x: cx + rx, y: cy - ry, rot: 18 }, { x: cx + rx, y: cy + ry, rot: -18 }, { x: cx, y: cy }, { x: cx - rx, y: cy - ry, rot: -18 }, { x: cx - rx, y: cy + ry, rot: 18 }, { x: cx, y: cy }]
    : [{ x: cx - rx, y: cy, rot: -14 }, { x: cx, y: cy - ry * 1.4, rot: 10 }, { x: cx + rx, y: cy, rot: 22 }, { x: cx, y: cy + ry, rot: -8 }, { x: cx - rx * 0.6, y: cy - ry * 0.4, rot: -20 }];
  p.say(LINES.flight[p.c]);
  let up = true;
  void (async () => { while (up && await p.play('move-flight-glide')); })();
  // and down again on the rotor, setting its feet on the floor by itself
  const last = loop[loop.length - 1], down = clampX(p, last.x + (p.rnd() - 0.5) * p.W * 0.2);
  const ok = await p.fly([a, { x: a.x, y: a.y - p.S * 0.9 }, ...loop, { x: down, y: p.H * 0.78 }, { x: down, y: p.H - 8 }].map(q => ({ x: clampX(p, q.x), y: clampY(p, q.y) })), p.c === 'vex' ? 400 : p.c === 'orra' ? 270 : 330);
  up = false;
  if (ok) await p.play('leap-land');
}

async function runInto(p: ActPort, t: Thing): Promise<1 | -1 | null> {
  const d = side(p, t);
  p.face(d);
  const back: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 1.6)), y: clampY(p, t.y + t.h / 2) };
  if (!await p.go(back)) return null;
  p.face(d);
  const hit: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.3)), y: back.y };
  // slow wind-up, fast finish: anticipation, then impact
  return await p.play('leap-crouch') && await p.walk(hit, 560) ? d : null;
}

export async function runAct(id: ActId, p: ActPort): Promise<void> {
  switch (id) {
    case 'bench-flight-loop': return flight(p, false);
    case 'bench-flight-eight': return flight(p, true);
    case 'dimension-dive': return;
    case 'collide-hard': {
      const t = pickThing(p, m => m === 'hard'); if (!t) return;
      const d = await runInto(p, t); if (!d) return;
      p.shove(t, d, 'nudge'); p.status('dizzy', 3200); p.say(LINES.hard[p.c]);
      const a = p.here();
      await p.leap({ x: clampX(p, a.x - d * p.S * 1.6), y: a.y }, { clear: p.S * 0.4, splat: true, quick: true });
      return;
    }
    case 'collide-soft': {
      const t = pickThing(p, m => m === 'soft'); if (!t) return;
      const top: Pt = { x: t.x, y: clampY(p, t.y) };
      p.through(true);
      if (!await p.leap(top, { clear: p.S * 1.2 })) return;
      p.shove(t, side(p, t), 'nudge'); p.say(LINES.soft[p.c]);
      await p.play('adv-trampoline-bounce');
      return;
    }
    case 'collide-messy': {
      const t = pickThing(p, m => m === 'wet' || m === 'hot' || m === 'fragile'); if (!t) return;
      const d = await runInto(p, t); if (!d) return;
      const roll = p.rnd(); // sometimes a near miss
      if (roll < 0.2) { await p.play('emotion-delighted'); return; }
      const hz: Status = t.material === 'wet' ? 'wet' : t.material === 'hot' ? (roll < 0.6 ? 'burning' : 'sooty') : 'dusty';
      p.shove(t, d, t.material === 'fragile' ? 'toss' : 'knock'); p.status(hz, 4500); p.say(LINES[t.material][p.c]);
      const a = p.here();
      p.face(d === 1 ? -1 : 1);
      await p.walk({ x: clampX(p, a.x - d * p.W * 0.25), y: a.y }, 420);
      await p.play('silly-shake-head');
      return;
    }
    case 'item-climb': case 'item-balance': case 'item-perch': {
      const t = pickThing(p, () => true); if (!t) return;
      const d = side(p, t); p.face(d);
      const foot: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.7)), y: p.H - 8 }; // from the ground, in one jump
      const top: Pt = { x: clampX(p, t.x), y: clampY(p, t.y + 2) }; // feet on the piece, not in the air above it
      if (!await p.go(foot)) return;
      p.face(d); p.through(true);
      if (!await p.leap(top, { clear: 26 })) return;
      p.say(LINES.climb[p.c]);
      if (id === 'item-climb') { await p.play('cheer-two-arm'); await p.wait(900); return; }
      if (id === 'item-perch') { await p.play('item-perch-doze'); await p.play('item-perch-doze'); return; }
      if (!await p.play('item-balance-wobble')) return;
      if (p.rnd() < 0.55) {
        p.say(LINES.fall[p.c]); p.shove(t, d, 'nudge');
        await p.leap({ x: clampX(p, top.x + d * p.S * 1.5), y: foot.y }, { clear: 12, splat: true });
      }
      return;
    }
    case 'shadow-chase': case 'shadow-pounce': {
      let at = p.here();
      const hops = id === 'shadow-chase' ? 3 : 2;
      for (let i = 0; i < hops; i++) {
        const to: Pt = { x: clampX(p, p.W * (0.15 + p.rnd() * 0.7)), y: clampY(p, at.y) };
        const d: 1 | -1 = to.x >= at.x ? 1 : -1;
        p.face(d); p.shadow({ x: to.x, y: to.y }, id === 'shadow-chase' ? 600 : 900);
        if (!await p.wait(260)) break;
        if (id === 'shadow-chase') {
          if (!await p.walk({ x: to.x - d * p.S * 0.5, y: to.y }, 430)) break;
        } else {
          if (!await p.leap(to, { clear: p.S * 1.1 })) break;
        }
        at = p.here();
      }
      p.shadow(null); p.say(LINES.shadow[p.c]);
      await p.play('emotion-confused');
      return;
    }
    case 'lens-closeup': {
      // with pieces about they peer from where they are: up close to the camera they would be drawn over them
      if (p.things.length) { await p.play('screen-lens-peer'); return; }
      if (!await p.leap({ x: p.W * 0.5, y: p.H * 0.72 }, { clear: 70 })) return;
      await p.zoom(3.2, 600);
      p.say(LINES.lens[p.c]);
      await p.play('screen-lens-peer');
      await p.zoom(1, 450);
      return;
    }
    case 'curious-label': case 'curious-scenery': {
      const spot = p.lookAt(id === 'curious-label' ? 'label' : 'scenery'); if (!spot) return;
      const to = { x: clampX(p, spot.x), y: clampY(p, spot.y) };
      if (!await p.go(to)) return;
      if (id === 'curious-label') { p.say(LINES.label[p.c]); await p.play('adv-curious-lean'); } else await p.play('adv-scan-sweep');
      await p.wait(600);
      return;
    }
    case 'group-sync': {
      await p.everyone('trio-oops-same-move');
      p.say(LINES.sync[p.c]);
      await p.everyone('emotion-confused');
      return;
    }
    case 'item-bulldoze': {
      const t = pickThing(p, () => true); if (!t) return;
      // towards the side with more room
      const d: 1 | -1 = t.x < p.W * 0.5 ? 1 : -1;
      if (!await p.go({ x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.55)), y: p.H - 8 })) return;
      p.face(d); p.say(LINES.push[p.c]);
      const by = p.S * (t.material === 'soft' ? 3.4 : t.material === 'hard' ? 1.8 : 2.4);
      if (!await p.push(t, d, by, by * 11)) return;
      await p.play('push-done');
      return;
    }
    case 'item-backpack': {
      const t = pickThing(p, m => m !== 'hot'); if (!t) return;
      const d = side(p, t);
      if (!await p.go({ x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.5)), y: p.H - 8 })) return;
      p.face(d);
      if (!await p.carry(t)) return;
      p.say(LINES.pack[p.c]);
      const a = p.here();
      for (const x of [a.x + d * p.S * 2.2, a.x]) if (!await p.walk({ x: clampX(p, x), y: a.y }, 130)) break;
      await p.carry(null); await p.play('emotion-proud');
      return;
    }
    case 'ui-ram': {
      const w = p.wall(); if (!w) return;
      const a = p.here(), d: 1 | -1 = a.x < w.x ? 1 : -1, foot = clampY(p, w.y + w.h / 2 + 12);
      if (!await p.go({ x: clampX(p, w.x - d * (w.w / 2 + p.S * 2.2)), y: foot })) return;
      p.face(d);
      if (!await p.play('leap-crouch')) return;
      const hit = clampX(p, w.x - d * (w.w / 2 + p.S * 0.36));
      if (!await p.walk({ x: hit, y: foot }, 640)) return;
      w.hit(d); p.status('dizzy', 2600); p.say(LINES.ram[p.c]);
      await p.leap({ x: clampX(p, hit - d * p.S * 1.3), y: foot }, { clear: 34, splat: true });
      return;
    }
    case 'ceiling-drop': {
      if (!await p.climbTo('top')) return;
      p.say(LINES.slip[p.c]);
      if (!await p.play('ceiling-slip')) return;
      const a = p.here();
      if (!await p.leap({ x: a.x, y: p.H - 8 }, { clear: 0, splat: true })) return;
      p.status('dizzy', 2400);
      await p.play('silly-shake-head');
      return;
    }
    case 'shell-hide': {
      if (!await p.play('shell-tuck')) return;
      if (!await p.wait(500 + p.rnd() * 900)) return;
      if (!await p.play('shell-peek')) return;
      p.say(LINES.hide[p.c]);
      return;
    }
    case 'belly-up': {
      if (!await p.play('belly-flip')) return;
      p.say(LINES.belly[p.c]);
      if (!await p.play('belly-flail')) return;
      if (p.rnd() < 0.5 && !await p.play('belly-flail')) return;
      if (!await p.play('belly-right')) return;
      await p.play('push-done');
      return;
    }
    case 'bubble-blow': { await p.play('bubble-blow'); await p.play('emotion-delighted'); return; }
    case 'snap-rave': { p.say(LINES.rave[p.c]); await p.play('snap-rave'); await p.play('snap-rave'); await p.play('cheer-two-arm'); return; }
    case 'cursor-pinch': {
      const c = p.pointer(); if (!c) return;
      const d: 1 | -1 = p.here().x < c.x ? 1 : -1;
      const to = { x: clampX(p, c.x - d * p.S * 0.62), y: clampY(p, c.y + p.S * 0.3) };
      if (!await p.go(to)) return;
      p.face(d);
      const now = p.pointer();
      if (!await p.play('pinch-lunge')) return;
      // it only counts if the pointer is still there
      if (now && Math.hypot(now.x - c.x, now.y - c.y) < p.S) { p.say(LINES.pinch[p.c]); await p.play('emote-laugh'); } else await p.play('emotion-confused');
      return;
    }
    case 'earth-walk': {
      const e = p.earth(); if (!e || e.scene !== 'globe') return;
      const free = headroom(e, p.S); if (free > 1) return; // no room for it above the ball
      const th = (p.here().x < e.cx ? -1 : 1) * (free + 0.12);
      p.through(true);
      if (!await p.leap({ x: e.cx + e.r * Math.sin(th), y: e.cy - e.r * Math.cos(th), rot: (th * 180) / Math.PI }, { clear: 40 })) return;
      p.say(LINES.globe[p.c]);
      if (await p.ride(9000)) await p.play('snap-rave');
      return;
    }
    case 'earth-float': {
      if (p.earth()?.scene !== 'space') return;
      if (!await p.play('leap-crouch')) return;
      p.say(LINES.space[p.c]);
      const a = p.here(), at = (fx: number, fy: number, rot: number): Pt => ({ x: clampX(p, p.W * fx), y: clampY(p, p.H * fy), rot });
      const s = a.x < p.W / 2 ? 1 : -1;
      let up = true;
      void (async () => { while (up && await p.play('space-drift')); })();
      // no weight: one slow somersault across the sky, at an even speed
      await p.move([a, at(0.5 - s * 0.2, 0.6, s * 60), at(0.5, 0.36, s * 170), at(0.5 + s * 0.18, 0.44, s * 270), at(0.5 + s * 0.24, 0.62, s * 360)], 12_000, u => u * (2 - u) * 0.35 + u * 0.65);
      up = false;
      return;
    }
    case 'earth-giant': {
      if (p.earth()?.scene !== 'ground') return;
      const a = p.here(), d: 1 | -1 = a.x < p.W / 2 ? 1 : -1;
      if (!await p.go({ x: p.W * (0.5 - d * 0.22), y: p.H * 0.86 })) return;
      await p.zoom(2.1, 700); p.face(d); p.say(LINES.giant[p.c]);
      for (let i = 0; i < 4; i++) {
        const h = p.here();
        if (!await p.leap({ x: clampX(p, h.x + d * p.W * 0.1), y: h.y }, { clear: 44 })) break;
        p.quake(7);
      }
      await p.play('giant-roar');
      await p.zoom(1, 500);
      return;
    }
  }
}

