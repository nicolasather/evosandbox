/* The fifteen new shared actions. Each is a short routine over a small port (move along a curve, play a pose, speak), so the
   stage stays the only thing that touches the screen and the routines can be tested without a DOM.
   Acting differs by creature: Kip bouncy and curious, Vex sneaky and impatient, Orra calm and exact. */
import type { Status } from './world/catalogue';
import type { CharacterId } from './types';
import type { Key } from './perimeter';

export type Material = 'hard' | 'soft' | 'wet' | 'hot' | 'fragile' | 'other';
export interface Thing { x: number; y: number; w: number; h: number; material: Material; id?: string }
export interface Pt { x: number; y: number; rot?: number }

export type ActId =
  | 'bench-flight-loop' | 'bench-flight-eight' | 'dimension-dive'
  | 'collide-hard' | 'collide-soft' | 'collide-messy'
  | 'item-climb' | 'item-balance' | 'item-perch'
  | 'shadow-chase' | 'shadow-pounce' | 'lens-closeup'
  | 'curious-label' | 'curious-scenery' | 'group-sync';

export interface ActDef { id: ActId; name: string; needs?: 'thing' | 'hard' | 'soft' | 'messy' | 'crew'; weight: Record<CharacterId, number>; cooldownMs: number }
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
];

export function fits(a: ActDef, things: readonly Thing[], crew: number): boolean {
  if (a.needs === 'crew') return crew >= 2;
  if (a.needs === 'thing') return things.length > 0;
  if (a.needs === 'hard') return things.some(t => t.material === 'hard');
  if (a.needs === 'soft') return things.some(t => t.material === 'soft');
  if (a.needs === 'messy') return things.some(t => t.material === 'wet' || t.material === 'hot' || t.material === 'fragile');
  return true;
}

/** Weighted pick of an act that can happen right now. Pure (pass `rnd`). */
export function chooseAct(c: CharacterId, things: readonly Thing[], crew: number, last: ReadonlyMap<ActId, number>, now: number, rnd: () => number = Math.random): ActDef | null {
  const open = ACTS.filter(a => a.weight[c] > 0 && fits(a, things, crew) && now - (last.get(a.id) ?? -Infinity) >= a.cooldownMs);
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
  /** every creature plays the same pose at once */
  everyone(clip: string): Promise<void>;
}

const LINES: Record<string, Record<CharacterId, string>> = {
  flight: { kip: 'Look, no legs!', vex: 'Eat my dust.', orra: 'Surveying from above.' },
  hard: { kip: 'Ow! Very solid.', vex: 'Who put that there?', orra: 'Hardness confirmed.' },
  soft: { kip: 'Boing! Again!', vex: 'Not bad.', orra: 'Excellent elasticity.' },
  wet: { kip: 'Eek, soggy!', vex: 'My antenna!', orra: 'Humidity: total.' },
  hot: { kip: 'Hot hot hot!', vex: 'I meant to do that.', orra: 'Combustion. Noted.' },
  fragile: { kip: 'Careful... oh.', vex: 'It was like that.', orra: 'Structural failure.' },
  climb: { kip: 'King of the hill!', vex: 'Mine from up here.', orra: 'A better vantage.' },
  fall: { kip: 'Whoa-oa!', vex: 'Planned dismount.', orra: 'Balance exceeded.' },
  shadow: { kip: 'Come back, you!', vex: 'Stop copying me.', orra: 'It mimics precisely.' },
  lens: { kip: 'Hello in there?', vex: 'I see you.', orra: 'Observer detected.' },
  label: { kip: 'What does this say?', vex: 'Boring words.', orra: 'Interesting notation.' },
  sync: { kip: 'Jinx!', vex: 'Stop copying!', orra: 'Statistically unlikely.' },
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
  if (!await p.play('adv-shadow-pounce')) return; // the crouch before take-off
  const loop: Pt[] = eight
    ? [{ x: cx, y: cy }, { x: cx + rx, y: cy - ry, rot: 18 }, { x: cx + rx, y: cy + ry, rot: -18 }, { x: cx, y: cy }, { x: cx - rx, y: cy - ry, rot: -18 }, { x: cx - rx, y: cy + ry, rot: 18 }, { x: cx, y: cy }]
    : [{ x: cx - rx, y: cy, rot: -14 }, { x: cx, y: cy - ry * 1.4, rot: 10 }, { x: cx + rx, y: cy, rot: 22 }, { x: cx, y: cy + ry, rot: -8 }, { x: cx - rx * 0.6, y: cy - ry * 0.4, rot: -20 }];
  p.say(LINES.flight[p.c]);
  void p.play('move-flight-glide').then(ok => (ok ? p.play('move-flight-glide') : false)).then(ok => (ok ? p.play('move-flight-glide') : false));
  await p.move([a, ...loop.map(q => ({ ...q, x: clampX(p, q.x), y: clampY(p, q.y) }))], p.c === 'vex' ? 4200 : p.c === 'orra' ? 6000 : 5000);
}

async function runInto(p: ActPort, t: Thing): Promise<1 | -1 | null> {
  const d = side(p, t);
  p.face(d);
  const a = p.here();
  const back: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 1.6)), y: clampY(p, t.y + t.h / 2) };
  if (!await p.move([a, back], 800)) return null;
  const hit: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.3)), y: back.y };
  // slow wind-up, fast finish: anticipation, then impact
  return await p.move([back, hit], 520, u => u * u * u) ? d : null;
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
      void p.play('adv-bonk-recoil');
      await p.move([a, { x: clampX(p, a.x - d * p.S), y: a.y - p.S * 0.4, rot: -d * 25 }, { x: clampX(p, a.x - d * p.S * 1.6), y: a.y }], 700);
      return;
    }
    case 'collide-soft': {
      const t = pickThing(p, m => m === 'soft'); if (!t) return;
      const a = p.here(), top: Pt = { x: t.x, y: clampY(p, t.y - t.h / 2 + 8) };
      p.face(side(p, t));
      if (!await p.move([a, { x: (a.x + top.x) / 2, y: clampY(p, top.y - p.S * 1.4) }, top], 900)) return;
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
      void p.play('walk-hurry');
      await p.move([a, { x: clampX(p, a.x - d * p.W * 0.25), y: a.y }], 800);
      await p.play('silly-shake-head');
      return;
    }
    case 'item-climb': case 'item-balance': case 'item-perch': {
      const t = pickThing(p, () => true); if (!t) return;
      const d = side(p, t); p.face(d);
      const foot: Pt = { x: clampX(p, t.x - d * (t.w / 2 + p.S * 0.4)), y: clampY(p, t.y + t.h / 2) };
      const top: Pt = { x: clampX(p, t.x), y: clampY(p, t.y - t.h / 2 + 10) };
      if (!await p.move([p.here(), foot], 900)) return;
      void p.play('item-climb-scramble');
      if (!await p.move([foot, { x: foot.x, y: top.y + 6, rot: d * 20 }, top], 1100)) return;
      p.say(LINES.climb[p.c]);
      if (id === 'item-climb') { await p.play('cheer-two-arm'); await p.wait(900); return; }
      if (id === 'item-perch') { await p.play('item-perch-doze'); await p.play('item-perch-doze'); return; }
      if (!await p.play('item-balance-wobble')) return;
      if (p.rnd() < 0.55) {
        p.say(LINES.fall[p.c]); p.shove(t, d, 'nudge');
        void p.play('adv-bonk-recoil');
        await p.move([top, { x: clampX(p, top.x + d * p.S), y: top.y - 14, rot: d * 60 }, { x: clampX(p, top.x + d * p.S * 1.3), y: foot.y }], 700, u => u * u);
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
          void p.play('walk-hurry');
          if (!await p.move([at, { x: to.x - d * p.S * 0.5, y: to.y }], 800)) break;
        } else {
          if (!await p.play('adv-shadow-pounce')) break;
          if (!await p.move([at, { x: (at.x + to.x) / 2, y: clampY(p, to.y - p.S * 1.5), rot: d * 20 }, to], 700)) break;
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
      const a = p.here(), mid: Pt = { x: p.W * 0.5, y: p.H * 0.72 };
      void p.play('move-flight-glide');
      if (!await p.move([a, { x: (a.x + mid.x) / 2, y: p.H * 0.5 }, mid], 1100)) return;
      await p.zoom(3.2, 600);
      p.say(LINES.lens[p.c]);
      await p.play('screen-lens-peer');
      await p.zoom(1, 450);
      return;
    }
    case 'curious-label': case 'curious-scenery': {
      const spot = p.lookAt(id === 'curious-label' ? 'label' : 'scenery'); if (!spot) return;
      const to = { x: clampX(p, spot.x), y: clampY(p, spot.y) };
      p.face(to.x >= p.here().x ? 1 : -1);
      if (!await p.move([p.here(), { x: (p.here().x + to.x) / 2, y: clampY(p, to.y - p.S) }, to], 1300)) return;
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
  }
}

