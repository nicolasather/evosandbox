/* LITTLE SCENES. What the crew does with its time: one of them, every ten to twenty seconds (owner, 24/12/2026: they stood about too much), and in between they stroll, look about
   and amuse themselves.
   Three rules. They are on the ground, and what they do is done to the ground or to a thing that is really there. Whatever they use has
   two ends one can see: a rope runs from a claw to a piece, a stick from a claw to the sand. And it takes its time, then it is over and
   the land is as it was. The older, louder tricks are still in tricks.ts; they are only not on the programme any more. */
import type { ActId, Material, Thing } from './acts';
import { Rope, type Q } from './rope';
import type { TrickId, TrickPort } from './tricks';
import type { CharacterId } from './types';

export type SceneId = 'burrow' | 'sand-drawing' | 'pebble' | 'stargaze' | 'nap' | 'field-study' | 'high-five' | 'dust-off' | 'spring-tour' | 'hover-study';

/** from the end of one thing to the beginning of the next, for all of them together */
export const PAUSE_MS: readonly [number, number] = [9_000, 18_000];
export const nextPause = (rnd: () => number = Math.random): number => PAUSE_MS[0] + rnd() * (PAUSE_MS[1] - PAUSE_MS[0]);

/** the programme: tricks and acts they do of their own accord, and how gladly */
export const PROGRAMME: Readonly<Partial<Record<TrickId, Record<CharacterId, number>>>> = {
  // Kip: down to earth, with his claws in it
  burrow: { kip: 3, vex: 0.6, orra: 0 }, 'sand-drawing': { kip: 2.4, vex: 0.6, orra: 0 }, pebble: { kip: 3, vex: 1.4, orra: 0 }, nap: { kip: 1.2, vex: 0.3, orra: 0.6 }, 'field-study': { kip: 1.2, vex: 0, orra: 0 }, 'dust-off': { kip: 1.4, vex: 0.8, orra: 0 }, 'item-tow': { kip: 2.4, vex: 0, orra: 0 },
  // Vex: from here to there, and never along the ground
  'spring-tour': { kip: 0, vex: 9, orra: 0 }, 'moon-hop': { kip: 0, vex: 1.6, orra: 0 }, balloon: { kip: 0, vex: 1.1, orra: 0 }, 'string-lift': { kip: 0, vex: 0.8, orra: 0 }, 'bubble-ride': { kip: 0, vex: 0.5, orra: 0 },
  // Orra: up there, with a notebook
  'hover-study': { kip: 0, vex: 0, orra: 5 }, stargaze: { kip: 1, vex: 0.3, orra: 2.4 }, 'jelly-swim': { kip: 0, vex: 0, orra: 2.4 },
  // the graph and the road of time are for looking at: nobody stands in front of them. A high five is for when two of them meet (meetings.ts)
  'card-flip': { kip: 3, vex: 3, orra: 1 }, 'card-peek': { kip: 3, vex: 3, orra: 2 }, 'earth-moon': { kip: 1, vex: 1, orra: 3 },
};
export const ACT_PROGRAMME: ReadonlySet<ActId> = new Set<ActId>(['item-climb', 'item-perch', 'item-bulldoze', 'item-backpack', 'shell-hide', 'bubble-blow', 'earth-walk', 'earth-float']);
export const programmed = (id: TrickId, c: CharacterId): number => PROGRAMME[id]?.[c] ?? 0;

const sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const inside = (p: TrickPort, x: number, m = 0.6) => Math.max(p.left + p.S * m, Math.min(p.right - p.S * m, x));
/** a place on the ground some way off, on the side where there is room */
const off = (p: TrickPort, by: number): number => { const x = p.here().x, a = inside(p, x + by), b = inside(p, x - by), first = p.rnd() < 0.5; return Math.abs((first ? a : b) - x) > by * 0.7 ? (first ? a : b) : first ? b : a; };
const WALK = 105;

/** In a street nobody digs. There is a lid, and there is another one farther on. */
async function manhole(p: TrickPort, say: () => void): Promise<void> {
  const { art, S } = p, y = p.H - 8, x0 = inside(p, p.here().x, 1.6), x1 = inside(p, off(p, S * (3.4 + p.rnd() * 2)), 1.6), way: 1 | -1 = x1 > x0 ? 1 : -1, RX = S * 0.5, RY = S * 0.13;
  /** `k` 0 shut … 1 the lid lies beside the shaft; `up` how far it is lifted */
  const shaft = (x: number, dir: 1 | -1) => {
    const back = art.sheet('crew-land'), front = art.sheet('crew-land crew-land-front'), wall = art.draw(back, 'ellipse', { class: 'pit', cx: x, cy: y, rx: RX, ry: RY }), rungs = art.draw(back, 'path', { class: 'fine', d: [0.2, 0.75].map(q => `M${x - RX * 0.3} ${y - RY + q * RY * 1.3}h${RX * 0.6}`).join('') }), lid = art.draw(front, 'g', {}); art.draw(front, 'path', { d: `M${x - RX} ${y}A${RX} ${RY} 0 0 0 ${x + RX} ${y}` });
    const L = lid as unknown as SVGSVGElement; art.draw(L, 'path', { class: 'soil', d: `M${-RX} 0v5a${RX} ${RY} 0 0 0 ${RX * 2} 0v-5` }); art.draw(L, 'ellipse', { class: 'soil', rx: RX, ry: RY }); art.draw(L, 'ellipse', { class: 'fine', rx: RX * 0.78, ry: RY * 0.76 }); art.draw(L, 'path', { class: 'fine', d: [-0.5, -0.25, 0, 0.25, 0.5].map(q => `M${q * RX} ${-RY * 0.6}v${RY * 1.2}`).join('') + `M${-RX * 0.6} 0h${RX * 1.2}` });
    const at = (k: number, up = 0, tip = 0) => { lid.setAttribute('transform', `translate(${(x + dir * RX * 1.75 * k).toFixed(1)} ${(y - 4 - up).toFixed(1)}) rotate(${tip.toFixed(1)})`); wall.setAttribute('opacity', k + up > 0.02 ? '1' : '0'); rungs.setAttribute('opacity', k > 0.5 ? '0.8' : '0'); }; at(0); return { at, sheets: [back, front] };
  };
  if (!await p.walk({ x: x0 - way * S * 1.15, y }, WALK)) return; const A = shaft(x0, way); p.pose('push-heave'); say();
  if (!await p.drive(t => { const k = sm((t - 0.35) / 1.1); A.at(k, t < 0.35 ? 3 * sm(t / 0.35) : 3 * (1 - k)); return t > 1.6 ? null : { x: x0 - way * S * (1.15 - 0.3 * k), y, rot: way * 5 * Math.sin(Math.min(1, t) * 3.1) }; }, { legs: true }) || !await p.leap({ x: x0, y }, { clear: 26, quick: true })) return;
  const cut = y + RY * 0.7; p.pose('shell-tuck'); if (!await p.drive(t => (t > 0.7 ? null : { x: x0, y: y + S * 1.15 * sm(t / 0.66), cut }), { below: true })) return;
  if (!await p.drive(t => { A.at(1 - sm(t / 0.7), 0); return t > 0.8 ? null : { x: x0, y: y + S * 1.4, cut: y - S * 3 }; }, { below: true })) return; for (const e of A.sheets) void art.fade(e, 900);
  const B = shaft(x1, way), steps = Math.abs(x1 - x0) / 230; if (!await p.drive(t => (t > steps ? null : { x: lerp(x0, x1, t / steps), y: y + S * 1.4, cut: y - S * 3 }), { below: true })) return;
  // the other lid lifts a hand's breadth; it looks out from under it
  p.pose('idle-look-left'); let looked = false; if (!await p.drive(t => { if (t > 1.2 && !looked) { looked = true; p.pose('idle-look-right'); } const u = sm(t / 0.4) * (1 - sm((t - 2) / 0.2)); B.at(0, S * 0.3 * u, 4 * Math.sin(t * 3) * u); return t > 2.2 ? null : { x: x1, y: y + S * (1.1 - 0.42 * u), cut }; }, { below: true })) return;
  if (!await p.drive(t => { const k = sm(t / 0.5); B.at(k, S * 0.5 * Math.sin(Math.PI * k), way * 24 * Math.sin(Math.PI * k)); return t > 0.55 ? null : { x: x1, y: y + S * (1.1 - 0.5 * k), cut }; }, { below: true })) return;
  if (!await p.drive(t => { const k = Math.min(1, t / 0.6); return t > 0.62 ? null : { x: x1 - way * S * 1.1 * sm(k), y: y + S * 0.6 * (1 - sm(k * 1.9)), lift: S * 0.42 * Math.sin(Math.PI * k), cut: k < 0.32 ? cut : undefined }; })) return;
  if (!await p.play('guide-look-back-user')) return; if (!await p.drive(t => { B.at(1 - sm(t / 0.9), 0); return t > 1 ? null : p.here(); }, { legs: true })) return; for (const e of B.sheets) void art.fade(e, 900); await p.play('emotion-proud');
}

/** What Orra has to say about a thing, by what it is made of. */
export const NOTES: Readonly<Record<Material, readonly string[]>> = {
  hard: ['Mohs scale: harder than butter.', 'Rigid. Precisely as predicted.'], soft: ['Pliable. I shall cite it.', 'Tensile strength: cuddly.'], wet: ['Surface tension. So elegant.', 'A fluid. It has opinions.'],
  hot: ['Warm air rises. Observe.', 'Heat transfer! Do stand back.'], fragile: ['Handle with footnotes.', 'Brittle. Like my patience.'], other: ['Fascinating. Needs a footnote.', 'Unclassified! How exciting!', 'I have read about these.'],
};
/** and what Vex shouts on the way */
export const WHEE = ['Boing! Boing! BOING!', 'The floor is LAVA!', 'Catch me if you can!', 'Wheeeee! Next one!', 'I have SPRINGS!'];
const NO_THING = ['Observation: nothing. Yet.', 'I shall draw a diagram.', 'Hypothesis: something is missing.'];

export async function runScene(id: SceneId, p: TrickPort, say: () => void): Promise<void> {
  const { art, S } = p, y = p.H - 8;
  const up = p.c === 'orra' && (id === 'hover-study' || id === 'stargaze' || id === 'nap'), at0 = up ? Math.min(p.here().y, y - S * 0.35) : y; // she does these where she floats
  if (!up && p.here().y < y - 6 && !await p.go({ x: p.here().x, y })) return;
  switch (id) {
    /* Down into the ground here, up out of it over there. The ground is really dug (soil.ts): the pit gets as deep as it has scraped, what it
       throws out lies beside it, and the earth rises over it wherever it runs. Half way it puts its feeler out to see where it is. */
    case 'burrow': {
      const soil = p.soil; if (!soil || soil.kind === 'paved') return manhole(p, say);
      const x0 = inside(p, p.here().x, 1.3), x1 = inside(p, off(p, S * (3.6 + p.rnd() * 2.4)), 1.3), way = Math.sign(x1 - x0) || 1, R = S * 0.62, DEEP = S * 0.4, rest = soil.heal; if (!await p.walk({ x: x0, y }, WALK)) return;
      soil.heal = 0; try {
        let next = 0, deep = 0, stroke = 0; say();
        // claw after claw: each stroke takes the pit a little deeper and throws a clod over the edge
        if (!await p.drive((t, dt) => {
          if (t >= next) { next += 1.4; p.pose('push-dig'); } const beat = Math.floor(t * 4.2), side = beat % 2 ? 1 : -1, u = (t * 4.2) % 1; if (beat !== stroke) { stroke = beat; const k = Math.min(1, t / 3.6); soil.pit(x0 + side * 3, R * (0.5 + 0.5 * sm(k * 1.6)), DEEP * sm(k)); soil.fling(x0 + side * R * 0.42, 4, side, 0.75 + 0.35 * k); soil.fling(x0 + side * R * 0.3, 2, side, 0.5); }
          const to = DEEP * 0.86 * sm(t / 3.6); deep += (to - deep) * Math.min(1, dt * 7); return t > 3.9 ? null : { x: x0 + side * 2.6 * Math.sin(u * Math.PI), y: y + deep - Math.abs(Math.sin(u * Math.PI)) * 2, rot: side * 5 * Math.sin(u * Math.PI), cut: 'soil' };
        }, { below: true })) return;
        p.pose('shell-tuck');
        if (!await p.drive(t => { const k = sm(t / 1.1); if (Math.random() < 0.3) soil.fling(x0 + (Math.random() - 0.5) * R, 2, Math.random() < 0.5 ? 1 : -1, 0.45); soil.pit(x0, R * (1 - 0.1 * k), DEEP * (1 + 0.12 * k)); return t > 1.15 ? null : { x: x0 + Math.sin(t * 24) * 1.8 * (1 - k), y: y + deep + k * S * 0.95, rot: Math.sin(t * 17) * 6 * (1 - k), cut: 'soil' }; }, { below: true })) return;
        // the loose earth falls in behind it
        for (let k = 0; k < 14; k++) soil.heap(x0 + (p.rnd() - 0.5) * R * 1.2, DEEP * 0.24, R * 0.32); soil.heal = 0.22; // and what it leaves behind settles while it runs on
        const half = (x0 + x1) / 2, away = (x: number): Q & { cut: 'soil' } => ({ x, y: y + S * 1.35, cut: 'soil' });
        const run = async (a: number, b: number) => { const T = Math.abs(b - a) / 135; let shed = 0; return p.drive(t => { const k = Math.min(1, t / T), x = lerp(a, b, sm(k) * 0.35 + k * 0.65); soil.ridge(x, S * (0.13 + 0.03 * Math.sin(t * 13)), S * 0.21); if (t > shed) { shed = t + 0.16; soil.fling(x + way * 6, S * 0.12, Math.random() < 0.6 ? -way : way, 0.4); } return t >= T ? null : away(x); }, { below: true }); };
        if (!await run(x0 + way * R * 0.6, half)) return;
        p.pose('idle-look-left'); let turned = false;
        if (!await p.drive(t => { soil.ridge(half, S * 0.2, S * 0.27); if (t > 1.1 && !turned) { turned = true; p.pose('idle-look-right'); } const k = sm(t / 0.4) * (1 - sm((t - 1.9) / 0.35)); return t > 2.3 ? null : { x: half, y: y + S * (1.35 - 1.12 * k), cut: 'soil', rot: 5 * Math.sin(t * 2.4) * k }; }, { below: true })) return;
        if (!await run(half, x1)) return;
        // the ground swells, trembles, cracks and bursts
        soil.heal = 0;
        if (!await p.drive(t => { const k = sm(t / 0.9); soil.ridge(x1 + Math.sin(t * 38) * 2 * k, S * (0.14 + 0.16 * k), S * (0.22 + 0.16 * k)); if (Math.random() < 0.25 * k) soil.fling(x1 + (Math.random() - 0.5) * R, S * 0.25, Math.random() < 0.5 ? 1 : -1, 0.5); return t > 1 ? null : away(x1); }, { below: true })) return;
        for (let k = 0; k < 8; k++) soil.fling(x1 + (k % 2 ? 1 : -1) * R * 0.3 * p.rnd(), 6, k % 2 ? 1 : -1, 1.25); soil.pit(x1, R * 0.92, DEEP); p.pose('idle-look-left'); let looked = false;
        if (!await p.drive(t => { if (t > 1 && !looked) { looked = true; p.pose('idle-look-right'); } const k = sm(t / 0.3); return t > 2 ? null : { x: x1, y: y + DEEP * 0.86 + S * 0.42 * (1 - k * 0.8) + S * 0.02 * Math.sin(t * 5), cut: 'soil' }; }, { below: true })) return;
        const hop = x1 + way * R * 1.5; if (!await p.drive(t => { const k = Math.min(1, t / 0.62); return t > 0.64 ? null : { x: lerp(x1, hop, sm(k)), y: y + (DEEP * 0.86 + S * 0.08) * (1 - sm(k * 1.7)), lift: S * 0.5 * Math.sin(Math.PI * k), cut: k < 0.34 ? 'soil' : undefined }; })) return;
        p.pose('silly-shake-head'); for (const q of [-1, 1, -1, 1]) { soil.fling(p.here().x, S * 0.5, q, 0.7); if (!await p.wait(170)) return; }
        if (await p.walk({ x: inside(p, hop + way * S), y }, WALK)) await p.play('emotion-proud');
      } finally { soil.heal = rest; } return;
    }

    /* With a stick, in the sand. It walks along its own line. */
    case 'sand-drawing': {
      const pick = Math.floor(p.rnd() * FIGURES.length), figure = pick === 0 || pick === 2 ? rounded(rounded(FIGURES[pick])) : FIGURES[pick], W = S * 1.9, D = S * 0.5; const x0 = inside(p, off(p, S * 1.6), 2); if (!await p.walk({ x: x0, y: y - 4 }, WALK)) return;
      if (!await p.take('marker')) return;
      const s = art.sheet('crew-land'), line = art.draw(s, 'path', { class: 'sand' }), stick = art.draw(s, 'path', { class: 'stick' }), pts: Q[] = figure.map(([u, v]) => ({ x: x0 + (u - 0.5) * W, y: y + 6 - D * 0.1 + (v - 0.5) * D })), long: number[] = [0]; for (let i = 1; i < pts.length; i++) long.push(long[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, (pts[i].y - pts[i - 1].y) * 2));
      const all = long[long.length - 1], T = 4.6, tip = (l: number): Q => { const i = Math.max(1, long.findIndex(v => v >= l)), k = (l - long[i - 1]) / (long[i] - long[i - 1] || 1); return { x: lerp(pts[i - 1].x, pts[i].x, k), y: lerp(pts[i - 1].y, pts[i].y, k) }; };
      let bx = p.here().x, next = 0; say(); p.letGo();
      if (!await p.drive((t, dt) => {
        const l = all * sm(t / T) , q = tip(Math.min(all, Math.max(0.01, l))), i = long.findIndex(v => v >= l), done = pts.slice(0, Math.max(1, i)); if (t > next) { next = t + 2.2; p.pose('idle-look-down'); }
        // the body goes where the claw has to be, never faster than it can walk
        const want = q.x - S * 0.34; bx += Math.max(-150 * dt, Math.min(150 * dt, (want - bx) * Math.min(1, dt * 7))); const c = p.claw();
        line.setAttribute('d', `M${done.map(v => `${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join('L')}L${q.x.toFixed(1)} ${q.y.toFixed(1)}`); stick.setAttribute('d', `M${(c.x + (c.x - q.x) * 0.22).toFixed(1)} ${(c.y + (c.y - q.y) * 0.22).toFixed(1)}L${q.x.toFixed(1)} ${(q.y - 1).toFixed(1)}`);
        return t > T + 0.15 ? null : { x: bx, y: y - 4, rot: 3 * Math.sin(t * 5) };
      }, { legs: true })) return;
      stick.remove(); if (!await p.walk({ x: inside(p, x0 - W * 0.5 - S * 0.75), y }, WALK)) return; await p.play('cheer-quiet-pride'); void art.fade(s, 5200); await p.wait(5200); return;
    }

    /* A pebble: it rolls as far as it was pushed, and stops. */
    case 'pebble': {
      const R = S * 0.125, EDGE = S * 1.2 /* there is always room to stand behind it: it used to go off the screen after it */, s = art.sheet('crew-land'), g = art.draw(s, 'g', {}), n = 9; const shape = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, r = R * (0.86 + 0.24 * Math.abs(Math.sin(i * 2.3))); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; });
      art.draw(g as unknown as SVGSVGElement, 'path', { class: 'stone', d: `M${shape.join('L')}Z` }); art.draw(g as unknown as SVGSVGElement, 'path', { class: 'fine', d: `M${(-R * 0.5).toFixed(1)} ${(-R * 0.3).toFixed(1)}L${(R * 0.1).toFixed(1)} ${(R * 0.1).toFixed(1)}L${(R * 0.5).toFixed(1)} ${(-R * 0.4).toFixed(1)}` });
      let x = inside(p, off(p, S * 2), 1.2), v = 0, up = 0, vy = 0, turn = 0; const draw = () => g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - R * 0.9 - up).toFixed(1)}) rotate(${((turn * 180) / Math.PI).toFixed(1)})`);
      const roll = (dt: number) => { up += vy * dt; if (up <= 0) { up = 0; vy = Math.abs(vy) > 40 ? -vy * 0.42 : 0; v -= Math.sign(v) * Math.min(Math.abs(v), 120 * dt); } else vy -= 1500 * dt; x += v * dt; turn += (v * dt) / R; if (x < p.left + EDGE || x > p.right - EDGE) { x = Math.max(p.left + EDGE, Math.min(p.right - EDGE, x)); v = -v * 0.55; } draw(); };
      draw(); say();
      for (let k = 0; k < 3; k++) {
        const from = p.here().x, side = x > from ? 1 : -1, a = x - side * S * 0.62; if (!await p.walk({ x: a, y }, WALK + k * 14)) return;
        // it winds up, swings and hits; the stone goes at the moment of the blow
        const d = x + side * S * 2 > p.right || x + side * S * 2 < p.left ? -side : side; if (d !== side && !await p.walk({ x: x + side * S * 0.62, y }, WALK)) return;
        let hit = false; const at = p.here().x; if (!await p.drive((t, dt) => { const b = t < 0.34 ? -sm(t / 0.34) * 7 : t < 0.46 ? lerp(-7, 12, (t - 0.34) / 0.12) : 12 * (1 - sm((t - 0.46) / 0.4)); if (t > 0.42 && !hit) { hit = true; v = d * (210 + 70 * k + p.rnd() * 60); vy = 90 + 70 * k; p.clod(x - d * R, y - 3, d as 1 | -1); } roll(dt); return t > 0.9 ? null : { x: at + d * b, y, rot: d * b * 0.8 }; }, { legs: true })) return;
        const watch = p.here(); if (!await p.drive((t, dt) => { roll(dt); return (Math.abs(v) < 2 && up === 0) || t > 3.2 ? null : watch; }, { legs: true })) return;
      }
      if (!await p.walk({ x: x - Math.sign(x - p.here().x) * S * 0.5, y }, WALK)) return; await p.play('emotion-proud'); void art.fade(s, 900); await p.wait(900); return;
    }

    /* On its back in the grass; between the stars it sees one of its own kind. */
    case 'stargaze': {
      const x0 = inside(p, p.here().x, 1.6); if (!await p.walk({ x: x0, y: at0 }, WALK)) return; p.pose('idle-look-up');
      const s = art.sheet('crew-land crew-sky'), at = { x: x0 + S * 0.5, y: Math.max(S * 2.2, at0 - S * (up ? 3 : 4.3)) }, stars = FIGURES[p.c === 'orra' ? 1 : 0].filter((_, i) => i % 2 === 0).map(([u, v]) => ({ x: at.x + (u - 0.5) * S * 2, y: at.y + (v - 0.5) * S * 1.3 })), path = art.draw(s, 'path', { class: 'fine' }), dots = stars.map(q => art.draw(s, 'path', { class: 'star', d: `M${q.x - 5} ${q.y}H${q.x + 5}M${q.x} ${q.y - 5}V${q.y + 5}`, opacity: 0 }));
      if (!await p.wait(900)) return; say(); let next = 2;
      if (!await p.drive(t => { const k = t / 0.32; dots.forEach((e, i) => e.setAttribute('opacity', Math.max(0, Math.min(1, k - i)).toFixed(2))); const m = Math.max(0, Math.min(stars.length - 1, (t - 1.2) / 0.34)), i = Math.floor(m), q = stars.slice(0, i + 1); if (i + 1 < stars.length) q.push({ x: lerp(stars[i].x, stars[i + 1].x, m - i), y: lerp(stars[i].y, stars[i + 1].y, m - i) }); path.setAttribute('d', t < 1.2 ? '' : `M${q.map(v => `${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join('L')}`); if (t > next) { next = t + 2; p.pose('idle-look-up'); } return t > 8 ? null : { x: x0, y: at0 }; }, { legs: true })) return;
      void art.fade(s, 1800); await p.play('emotion-awe'); return;
    }

    case 'nap': { const x0 = inside(p, p.here().x, 1); if (!await p.walk({ x: x0, y: at0 }, WALK * 0.7) || !await p.play('idle-sleepy-dip')) return; say(); for (let i = 0; i < 4; i++) if (!await p.play('transform-sleep-mode')) return; if (await p.play('emote-wake-up')) await p.play('sv-dawn-stretch'); return; }

    /* It goes to the piece that lies nearest and looks at it properly. */
    case 'field-study': {
      const t = [...p.things].sort((a, b) => Math.abs(a.x - p.here().x) - Math.abs(b.x - p.here().x))[0], x = inside(p, t ? t.x - S * 0.5 : off(p, S * 2)); if (!await p.walk({ x, y }, WALK)) return; p.look(t ? 1 : 0);
      if (!await p.play(t ? 'idle-look-up' : 'idle-look-down') || !await p.play(t ? 'object-inspect-close' : 'ar-trowel-scrape')) return; say(); if (await p.play('guide-think-pose')) await p.play('object-inspect-close'); return;
    }

    case 'high-five': {
      const m = p.mates().sort((a, b) => Math.abs(a.x() - p.here().x) - Math.abs(b.x() - p.here().x))[0]; if (!m) return runScene('dust-off', p, say);
      const side = p.here().x < m.x() ? -1 : 1; if (!await p.walk({ x: inside(p, m.x() + side * S * 0.82), y }, WALK)) return; say(); m.act('cheer-high-five'); if (!await p.play('cheer-high-five')) return; m.act('emotion-delighted'); await p.play('emotion-delighted'); return;
    }

    /* All springs: up on the nearest piece, on to the next, each of them gives under it and swings back; down again with a somersault. With
       nothing to jump on there are always the walls: up one, off it, and higher the next time. */
    case 'spring-tour': {
      const whee = () => p.say(WHEE[Math.floor(p.rnd() * WHEE.length)]);
      const top = (t: Thing) => { const w = p.where(t); return w && { x: inside(p, w.x, 0.5), y: w.y - t.h * 0.27 }; }, left = p.things.filter(t => t.y - t.h > S * 1.4), way: Thing[] = []; let at: Q = p.here();
      while (left.length && way.length < 6) { left.sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)); const t = left.shift()!; if (Math.hypot(t.x - at.x, t.y - at.y) > S * 9) break; way.push(t); at = t; }
      p.through(true); // on them, not round them
      if (way.length === 1) way.push(way[0], way[0]); // a single one is a trampoline
      if (way.length) {
        whee();
        for (const [i, t] of way.entries()) {
          const q = top(t), h = p.here(); if (!q) continue; const d = q.x < h.x ? -1 : 1, spin = i > 0 && p.rnd() < 0.35; p.look(d);
          if (!await p.leap({ ...q, rot: spin ? 360 * d : 0 }, { clear: S * (0.55 + p.rnd() * 0.5) * (spin ? 1.4 : 1), quick: i > 0 })) return; p.noise('clack', 0.14, 1.3); art.bits(q.x, q.y, 2);
          const g = p.grab(t), o = g?.at(); let lost = !g || !o;
          try { if (!await p.drive(u => { const dip = !lost && p.free(t, 0, 1, 16) ? 15 * Math.sin(u * 13) * Math.exp(-u * 5) : 0; if (!lost && o && !g!.move(o.x, o.y + dip)) lost = true; const w = top(t); return u > 0.34 || !w ? null : { x: w.x, y: w.y, sy: 1 - 0.16 * Math.sin(Math.min(1, u / 0.3) * Math.PI), sx: 1 + 0.1 * Math.sin(Math.min(1, u / 0.3) * Math.PI) }; }, { legs: true })) return; }
          finally { if (!lost && o) g!.move(o.x, o.y); g?.drop(); }
        }
        const h = p.here(), d = h.x > (p.left + p.right) / 2 ? -1 : 1; if (!await p.leap({ x: inside(p, h.x + d * S * 1.9), y, rot: 360 * d }, { clear: S * 0.9, quick: true })) return;
      } else {
        const right = p.here().x > (p.left + p.right) / 2, d = right ? 1 : -1, wall = right ? p.W - 8 : p.left + 2, foot = wall - d * S * 2.7; if (!await p.go({ x: inside(p, foot, 0.8), y })) return; whee();
        for (const up of [1.7, 2.7]) {
          if (!await p.leap({ x: wall, y: y - S * up, rot: -90 * d }, { clear: S * 0.25, quick: up > 2, hang: true })) return; p.noise('clack', 0.2, 1); art.bits(wall, y - S * up, 4);
          if (!await p.wait(190)) return; // the springs are pressed together for a moment
          if (!await p.leap({ x: inside(p, foot, 0.8), y, rot: -360 * d }, { clear: S * 0.7, kick: true, quick: true })) return;
        }
      }
      p.soil?.dent(p.here().x, S * 0.3, 3); await p.play('cheer-victory-pose'); return;
    }

    /* She floats up beside a piece, looks at it through the glass, says something clever and writes it down. Then perhaps the next one. */
    case 'hover-study': {
      const all = [...p.things].sort((a, b) => Math.abs(a.x - p.here().x) - Math.abs(b.x - p.here().x)), picks = all.slice(0, 4).sort(() => p.rnd() - 0.5).slice(0, 1 + Math.floor(p.rnd() * 2)), words = (l: readonly string[]) => l[Math.floor(p.rnd() * l.length)];
      if (!picks.length) {
        if (!await p.fly([p.here(), { x: inside(p, off(p, S * 2.6), 1), y: y - S * (1.6 + p.rnd() * 1.6) }], 110)) return;
        p.say(words(NO_THING)); if (await p.play('act-draw-diagram')) await p.play('guide-aha'); return;
      }
      for (const [i, t] of picks.entries()) {
        const w = p.where(t); if (!w) continue; const h = p.here(), d = (h.x < w.x ? -1 : 1) * (Math.abs(inside(p, w.x + (h.x < w.x ? -1 : 1) * (t.w / 2 + S * 0.7)) - w.x) < t.w / 2 + S * 0.6 ? -1 : 1), to = { x: inside(p, w.x + d * (t.w / 2 + S * 0.7)), y: Math.max(S * 1.3, Math.min(y, w.y + S * 0.5)) };
        if (!await p.go(to)) return; p.look(d > 0 ? -1 : 1);
        if (!await p.play('object-inspect-close')) return; p.say(words(NOTES[t.material])); if (!await p.play('act-write')) return;
        if (i === picks.length - 1) await p.play(p.rnd() < 0.5 ? 'guide-aha' : 'cheer-quiet-pride');
      }
      return;
    }

    case 'dust-off': { if (!await p.play('idle-look-down')) return; p.pose('silly-shake-head'); for (const q of [-1, 1, -1, 1] as const) { p.clod(p.here().x + q * S * 0.2, y - S * 0.4, q); if (!await p.wait(150)) return; } await p.play('idle-shell-adjust'); return; }
  }
}

/** The lasso: from its claw, round the piece, and back. */
export async function lasso(p: TrickPort, say: () => void): Promise<void> {
  const { art, S } = p, y = p.H - 8, pick = p.things[Math.floor(p.rnd() * p.things.length)]; if (!pick) return;
  const t = { ...pick }, aim = () => { const w = p.where(pick); if (w) { t.x = w.x; t.y = w.y; } return !!w; }; // it may be moved meanwhile: the eye stays on it
  const side: 1 | -1 = t.x > (p.left + p.right) / 2 ? -1 : 1, a = { x: inside(p, t.x + side * Math.max(S * 3.1, 260)), y }; if (!await p.go(a) || !aim()) return; a.x = p.here().x;
  p.face(side === 1 ? -1 : 1); if (!await p.take('rope')) return;
  const s = art.sheet('crew-rope'), under = art.draw(s, 'path', { class: 'under' }), top = art.draw(s, 'path', { class: 'twist' }), noose = art.draw(s, 'path', { class: 'under' }), knot = art.draw(s, 'path', { class: 'twist' });
  const RX = t.w * 0.44, RY = t.w * 0.17; let k = 0, c0 = p.claw(); const L: Q = { ...c0 }, rope = new Rope(c0, 8, y);
  /** the loop hangs from the rope's end `e`; once it is round the piece only its near half can be seen */
  const ring = (c: Q, rx: number, ry: number, round: boolean) => { const d = round ? `M${(c.x - rx).toFixed(1)} ${c.y.toFixed(1)} A${rx.toFixed(1)} ${ry.toFixed(1)} 0 0 0 ${(c.x + rx).toFixed(1)} ${c.y.toFixed(1)}` : `M${(c.x - rx).toFixed(1)} ${c.y.toFixed(1)} a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(rx * 2).toFixed(1)} 0 a${rx.toFixed(1)} ${ry.toFixed(1)} 0 1 0 ${(-rx * 2).toFixed(1)} 0`; noose.setAttribute('d', d); knot.setAttribute('d', d); };
  const draw = (dt: number, e: Q | null) => { rope.step(dt, p.claw(), e); const d = rope.path(); under.setAttribute('d', d); top.setAttribute('d', d); };
  p.letGo(); p.pose('lasso-twirl'); let next = 1.4;
  if (!await p.drive((u, dt) => { c0 = p.claw(); k = sm(u / 0.7); const sp = u * 11; L.x = c0.x + Math.cos(sp) * S * 0.42 * k; L.y = c0.y - S * 0.5 * k + Math.sin(sp) * S * 0.12 * k; rope.len = 10 + S * 0.72 * k; ring(L, Math.max(1, RX * k), Math.max(1, RY * k), false); draw(dt, { x: L.x + side * RX * k, y: L.y }); if (u > next) { next += 1.4; p.pose('lasso-twirl'); } return (u > 1.7 && Math.cos(sp) * -side > 0.8) || u > 2.7 ? null : a; }, { legs: true })) return;
  if (!aim()) return; p.pose('throw-over'); const from = { ...L }, far = Math.hypot(t.x - L.x, t.y - L.y), T = 0.34 + far / 1300;
  if (!await p.drive((u, dt) => { aim(); const q = Math.min(1, u / T); L.x = lerp(from.x, t.x, q); L.y = lerp(from.y, t.y + t.h * 0.04, q) - 4 * 52 * q * (1 - q); rope.len = Math.max(rope.len, Math.hypot(L.x + side * RX - p.claw().x, L.y - p.claw().y) * 1.12 + 14); ring(L, RX, RY, q > 0.94); draw(dt, { x: L.x + side * RX, y: L.y }); return u > T ? null : a; }, { legs: true })) return;
  const g = p.grab(pick); if (!g) { p.letGo(); void art.fade(s, 400); return p.play('emotion-confused').then(() => undefined); }
  const rx = t.w * 0.34, ry = t.w * 0.12; if (!await p.drive((u, dt) => { const q = sm(u / 0.25); ring(L, lerp(RX, rx, q), lerp(RY, ry, q), true); draw(dt, { x: L.x + side * lerp(RX, rx, q), y: L.y }); rope.len -= 40 * dt; return u > 0.3 ? null : a; }, { legs: true })) { g.drop(); return; }
  say(); const o = g.at(), tx = a.x - o.x, dist = Math.abs(tx), most = Math.max(20, Math.min(dist - S * 1.5, S * 1.7)); let gone = 0, pv = 0, held = true, step = 0, back = 0;
  // heave by heave: it leans back until the rope is tight; only then does the piece move
  const ok = await p.drive((u, dt) => {
    if (u > 4.4 || !held || gone >= most) return null; if (u > step) { step += 1.4; p.pose('rope-haul'); } const beat = (u % 1.4) / 1.4, lean = beat < 0.45 ? sm(beat / 0.45) : 1 - sm((beat - 0.45) / 0.55);
    back += ((side * (10 + 0.55 * gone)) - back) * Math.min(1, dt * 2.2); const c = p.claw(), ex = { x: L.x + side * rx, y: L.y }, span = Math.hypot(ex.x - c.x, ex.y - c.y); rope.len = Math.max(span * 0.995, Math.min(rope.len, span + 26) - (beat < 0.45 ? 95 * dt : 0)); const tight = span > rope.len - 3;
    pv += ((tight && beat > 0.2 && beat < 0.6 ? 95 : 0) - pv) * Math.min(1, dt * 7); gone = Math.min(most, gone + pv * dt); held = g.move(o.x + side * gone, o.y); L.x = o.x + side * gone; L.y = o.y + t.h * 0.04; ring(L, rx, ry, true); draw(dt, { x: L.x + side * rx, y: L.y });
    return { x: inside(p, a.x + back), y, rot: side * (4 + 9 * lean) };
  }, { legs: true });
  g.drop(); if (!ok) return; const stand = p.here(); noose.remove(); knot.remove();
  // the loop is slipped, the rope drops, and it is hauled in over the ground
  p.pose('rope-haul'); const full = rope.len; if (!await p.drive((u, dt) => { rope.len = Math.max(6, full * (1 - sm((u - 0.45) / 1.1))); draw(dt, null); return u > 1.6 ? null : stand; }, { legs: true })) return;
  s.remove(); await p.take(null); await p.play('push-done');
}

/** corners cut off, the way a hand draws them */
const rounded = (q: readonly (readonly [number, number])[]): [number, number][] => [[q[0][0], q[0][1]], ...q.slice(1).flatMap(([x, y], i): [number, number][] => { const [a, b] = q[i]; return [[a * 0.75 + x * 0.25, b * 0.75 + y * 0.25], [a * 0.25 + x * 0.75, b * 0.25 + y * 0.75]]; }), [q[q.length - 1][0], q[q.length - 1][1]]];
/** Drawings, as a claw would make them: 0…1 across, 0…1 down, in one line. */
const spiral = Array.from({ length: 46 }, (_, i): [number, number] => { const a = i * 0.42, r = 0.02 + i * 0.0104; return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r]; });
export const FIGURES: readonly (readonly [number, number][])[] = [
  /* a crab */ [[0.06, 0.2], [0.02, 0.05], [0.12, 0.12], [0.16, 0.02], [0.2, 0.2], [0.24, 0.42], [0.34, 0.3], [0.5, 0.24], [0.66, 0.3], [0.76, 0.42], [0.8, 0.2], [0.84, 0.02], [0.88, 0.12], [0.98, 0.05], [0.94, 0.2], [0.8, 0.5], [0.94, 0.72], [0.98, 0.95], [0.86, 0.78], [0.74, 0.66], [0.8, 0.98], [0.66, 0.74], [0.5, 0.78], [0.34, 0.74], [0.2, 0.98], [0.26, 0.66], [0.14, 0.78], [0.02, 0.95], [0.06, 0.72], [0.2, 0.5], [0.24, 0.42]],
  /* a star */ [[0.5, 0], [0.62, 0.36], [1, 0.38], [0.7, 0.6], [0.8, 1], [0.5, 0.76], [0.2, 1], [0.3, 0.6], [0, 0.38], [0.38, 0.36], [0.5, 0]],
  /* a fish */ [[1, 0.2], [0.84, 0.5], [1, 0.8], [0.84, 0.5], [0.66, 0.24], [0.42, 0.12], [0.18, 0.26], [0.04, 0.5], [0.18, 0.74], [0.42, 0.88], [0.66, 0.76], [0.84, 0.5]],
  /* a wheel of time */ spiral,
  /* a hut */ [[0.1, 1], [0.1, 0.5], [0, 0.5], [0.5, 0], [1, 0.5], [0.9, 0.5], [0.9, 1], [0.6, 1], [0.6, 0.62], [0.4, 0.62], [0.4, 1], [0.1, 1]],
];
