/* LITTLE SCENES. What the crew does with its time: one of them, about once a minute, and in between they stand, look about and breathe.
   Three rules. They are on the ground, and what they do is done to the ground or to a thing that is really there. Whatever they use has
   two ends one can see: a rope runs from a claw to a piece, a stick from a claw to the sand. And it takes its time, then it is over and
   the land is as it was. The older, louder tricks are still in tricks.ts; they are only not on the programme any more. */
import type { ActId } from './acts';
import { Rope, type Q } from './rope';
import type { TrickId, TrickPort } from './tricks';
import type { CharacterId } from './types';

export type SceneId = 'burrow' | 'sand-drawing' | 'pebble' | 'stargaze' | 'nap' | 'field-study' | 'high-five' | 'dust-off';

/** from the end of one thing to the beginning of the next, for all of them together */
export const PAUSE_MS: readonly [number, number] = [50_000, 75_000];
export const nextPause = (rnd: () => number = Math.random): number => PAUSE_MS[0] + rnd() * (PAUSE_MS[1] - PAUSE_MS[0]);

/** the programme: tricks and acts they do of their own accord, and how gladly */
export const PROGRAMME: Readonly<Partial<Record<TrickId, Record<CharacterId, number>>>> = {
  burrow: { kip: 3, vex: 2, orra: 0 }, 'sand-drawing': { kip: 2.4, vex: 1.4, orra: 2.4 }, pebble: { kip: 3, vex: 2.4, orra: 0 }, stargaze: { kip: 1.4, vex: 0.8, orra: 2.4 }, nap: { kip: 1.2, vex: 1.4, orra: 1 },
  'field-study': { kip: 1.6, vex: 1, orra: 3 }, 'high-five': { kip: 2, vex: 1, orra: 1 }, 'dust-off': { kip: 1.4, vex: 1.8, orra: 1 }, 'item-tow': { kip: 2.4, vex: 2.2, orra: 0.6 },
  'graph-stars': { kip: 2, vex: 2, orra: 4 }, 'card-flip': { kip: 3, vex: 3, orra: 1 }, 'card-peek': { kip: 3, vex: 3, orra: 2 }, 'time-ride': { kip: 3, vex: 3, orra: 2 }, 'time-horizon': { kip: 2, vex: 2, orra: 1 }, 'earth-moon': { kip: 1, vex: 1, orra: 3 },
};
export const ACT_PROGRAMME: ReadonlySet<ActId> = new Set<ActId>(['item-climb', 'item-perch', 'item-bulldoze', 'item-backpack', 'shell-hide', 'bubble-blow', 'earth-walk', 'earth-float']);
export const programmed = (id: TrickId, c: CharacterId): number => PROGRAMME[id]?.[c] ?? 0;

const sm = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); }, lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const set = (e: SVGElement, q: Record<string, number | string>) => { for (const k in q) { const v = q[k]; e.setAttribute(k, typeof v === 'number' ? v.toFixed(1) : v); } };
const inside = (p: TrickPort, x: number, m = 0.6) => Math.max(p.left + p.S * m, Math.min(p.right - p.S * m, x));
/** a place on the ground some way off, on the side where there is room */
const off = (p: TrickPort, by: number): number => { const x = p.here().x, a = inside(p, x + by), b = inside(p, x - by), first = p.rnd() < 0.5; return Math.abs((first ? a : b) - x) > by * 0.7 ? (first ? a : b) : first ? b : a; };
const WALK = 105;

/** a hole in the ground: the far edge behind whoever is in it, the near edge with its thrown-up earth in front */
function hole(p: TrickPort, x: number, y: number) {
  const { art, S } = p, back = art.sheet('crew-land'), front = art.sheet('crew-land crew-land-front'), RX = S * 0.52, RY = S * 0.125;
  const dark = art.draw(back, 'ellipse', { class: 'pit', cx: x, cy: y, rx: 0, ry: 0 }), inner = art.draw(back, 'path', { class: 'fine' }), lip = art.draw(front, 'path', { class: 'soil' }), crumbs = art.draw(front, 'path', { class: 'fine' });
  return {
    /** 0 closed … 1 open; `heap` how much earth lies about it */
    open(k: number, heap: number) {
      const a = RX * k, b = RY * k, h = S * 0.12 * heap; set(dark, { rx: Math.max(0.1, a), ry: Math.max(0.1, b) }); inner.setAttribute('d', k < 0.2 ? '' : [0.35, 0.62, 0.85].map(q => `M${(x - a * Math.sqrt(1 - (q - 1) ** 2) * 0.96).toFixed(1)} ${(y - b * (1 - q)).toFixed(1)} Q${x} ${(y - b * (1 - q) + b * 0.5).toFixed(1)} ${(x + a * Math.sqrt(1 - (q - 1) ** 2) * 0.96).toFixed(1)} ${(y - b * (1 - q)).toFixed(1)}`).join(''));
      const w = a + S * 0.2 * heap, n = 9; let up = '', down = ''; for (let i = 0; i <= n; i++) { const t = i / n, q = lerp(-1, 1, t), e = Math.sqrt(1 - q * q); up += `${i ? 'L' : 'M'}${(x + q * a).toFixed(1)} ${(y + b * e).toFixed(1)}`; down = `L${(x + q * w).toFixed(1)} ${(y + b * e + h * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.7))) * (0.35 + e * 0.65) - h * 0.9 * (1 - e)).toFixed(1)}${down}`; }
      lip.setAttribute('d', heap * k < 0.03 ? '' : `${up}${down}Z`); crumbs.setAttribute('d', heap < 0.2 ? '' : [-1.35, -1.12, 1.08, 1.3, 1.55].map((q, i) => `M${(x + q * RX).toFixed(1)} ${(y + RY * (0.2 + (i % 3) * 0.5)).toFixed(1)} q2.5 -4 5 0`).join(''));
    },
    at: { x, y }, RY,
    remove() { back.remove(); front.remove(); }, sheets: [back, front],
  };
}

export async function runScene(id: SceneId, p: TrickPort, say: () => void): Promise<void> {
  const { art, S } = p, y = p.H - 8;
  if (p.here().y < y - 6 && !await p.go({ x: p.here().x, y })) return;
  switch (id) {
    /* Down into the ground here, up out of it over there. In between one can see where it is: the earth rises above it. */
    case 'burrow': {
      const x0 = inside(p, p.here().x, 1.1), x1 = inside(p, off(p, S * (3 + p.rnd() * 2.6)), 1.1), way = Math.sign(x1 - x0) || 1; if (!await p.walk({ x: x0, y }, WALK)) return;
      const A = hole(p, x0, y - 3); let next = 0; say();
      // both claws scrape; the earth flies out behind
      if (!await p.drive(t => { if (t >= next) { next += 1.6; p.pose('act-dig'); } const k = Math.min(1, t / 2.6), scrape = Math.sin(t * 13); if (Math.floor(t * 9) !== Math.floor((t - 1 / 60) * 9)) p.clod(x0 + (scrape > 0 ? 1 : -1) * S * 0.3, y - 4, scrape > 0 ? 1 : -1); A.open(sm(k) * 0.96, sm(k)); return t > 2.7 ? null : { x: x0 + Math.sin(t * 26) * 1.2, y: y + sm(k) * S * 0.16, rot: scrape * 2.2 }; }, { legs: true })) return;
      p.pose('shell-tuck');
      if (!await p.drive(t => { const k = sm(t / 0.75); return t > 0.78 ? null : { x: x0, y: y + S * 0.16 + k * S * 1.02, rot: Math.sin(t * 20) * 4 * (1 - k), cut: y + A.RY * 0.7 }; }, { below: true })) return;
      // the ground closes; the run is thrown up little by little
      const s = art.sheet('crew-land'), run = art.draw(s, 'path', {}), hump = art.draw(s, 'path', { class: 'soil' }), T = Math.abs(x1 - x0) / 170, humps: number[] = [];
      if (!await p.drive(t => {
        A.open(1 - sm(t / 0.5), 1 - sm(t / 0.9) * 0.55); const k = Math.min(1, t / T), x = lerp(x0, x1, k), swell = Math.sin(Math.min(1, t * 3) * 1.57) * (1 - sm((t - T) / 0.2)), hop = 1 + 0.18 * Math.sin(t * 15);
        const a = Math.abs(x - x0); while ((humps.length + 1) * 15 < a) { humps.push(x0 + way * (humps.length + 1) * 15); if (humps.length % 3 === 0) p.clod(x, y - 8, (humps.length % 2 ? 1 : -1)); }
        run.setAttribute('d', humps.map((h, i) => `M${(h - 9).toFixed(1)} ${y - 1} Q${h.toFixed(1)} ${(y - 8 - (i % 3) * 2).toFixed(1)} ${(h + 9).toFixed(1)} ${y - 1}`).join(''));
        const w = S * 0.36, g = S * 0.27 * swell * hop; hump.setAttribute('d', `M${(x - w).toFixed(1)} ${y} C${(x - w * 0.6).toFixed(1)} ${(y - g).toFixed(1)} ${(x + w * 0.6).toFixed(1)} ${(y - g * 1.15).toFixed(1)} ${(x + w).toFixed(1)} ${y} Z`);
        return t > T + 0.2 ? null : { x, y: y + S * 1.18, cut: y - S * 3 };
      }, { below: true })) return;
      // it looks first, one way and the other, then climbs out
      const B = hole(p, x1, y - 3); p.pose('idle-look-left'); let looked = false; void art.fade(hump, 160);
      if (!await p.drive(t => { B.open(sm(t / 0.3), sm(t / 0.35)); if (t > 1.15 && !looked) { looked = true; p.pose('idle-look-right'); } const k = 1 - 0.5 * sm(t / 0.45) + 0.03 * Math.sin(t * 3); return t > 2.2 ? null : { x: x1, y: y + S * 1.02 * k, cut: y + B.RY * 0.7 }; }, { below: true })) return;
      p.clod(x1 - S * 0.3, y - 6, -1); p.clod(x1 + S * 0.3, y - 6, 1);
      if (!await p.drive(t => { const k = Math.min(1, t / 0.56), out = Math.max(0, (k - 0.3) / 0.7); return t > 0.62 ? null : { x: x1 + way * S * 0.75 * sm(k), y: y + S * 0.5 * (1 - Math.min(1, k / 0.36)), lift: S * 0.34 * Math.sin(Math.PI * out), cut: k < 0.42 ? y + B.RY * 0.7 : undefined }; })) return;
      p.pose('silly-shake-head'); for (const q of [-1, 1, -1]) { p.clod(p.here().x, y - S * 0.5, q as 1 | -1); if (!await p.wait(170)) return; }
      if (!await p.drive(t => { B.open(1 - sm(t / 0.8), 1 - sm((t - 0.3) / 0.9)); A.open(0, 0.45 * (1 - sm(t / 1.1))); return t > 1.3 ? null : p.here(); }, { legs: true })) return;
      A.remove(); B.remove(); void art.fade(s, 1600); await p.walk({ x: inside(p, x1 + way * S * 1.5), y }, WALK); return;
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
      const R = S * 0.125, s = art.sheet('crew-land'), g = art.draw(s, 'g', {}), n = 9; const shape = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283, r = R * (0.86 + 0.24 * Math.abs(Math.sin(i * 2.3))); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; });
      art.draw(g as unknown as SVGSVGElement, 'path', { class: 'stone', d: `M${shape.join('L')}Z` }); art.draw(g as unknown as SVGSVGElement, 'path', { class: 'fine', d: `M${(-R * 0.5).toFixed(1)} ${(-R * 0.3).toFixed(1)}L${(R * 0.1).toFixed(1)} ${(R * 0.1).toFixed(1)}L${(R * 0.5).toFixed(1)} ${(-R * 0.4).toFixed(1)}` });
      let x = off(p, S * 2), v = 0, up = 0, vy = 0, turn = 0; const draw = () => g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - R * 0.9 - up).toFixed(1)}) rotate(${((turn * 180) / Math.PI).toFixed(1)})`);
      const roll = (dt: number) => { up += vy * dt; if (up <= 0) { up = 0; vy = Math.abs(vy) > 40 ? -vy * 0.42 : 0; v -= Math.sign(v) * Math.min(Math.abs(v), 120 * dt); } else vy -= 1500 * dt; x += v * dt; turn += (v * dt) / R; if (x < p.left + R || x > p.right - R) { x = Math.max(p.left + R, Math.min(p.right - R, x)); v = -v * 0.55; } draw(); };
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
      const x0 = inside(p, p.here().x, 1.6); if (!await p.walk({ x: x0, y }, WALK)) return; p.pose('idle-look-up');
      const s = art.sheet('crew-land crew-sky'), at = { x: x0 + S * 0.5, y: Math.max(S * 2.2, y - S * 4.3) }, stars = FIGURES[p.c === 'orra' ? 1 : 0].filter((_, i) => i % 2 === 0).map(([u, v]) => ({ x: at.x + (u - 0.5) * S * 2, y: at.y + (v - 0.5) * S * 1.3 })), path = art.draw(s, 'path', { class: 'fine' }), dots = stars.map(q => art.draw(s, 'path', { class: 'star', d: `M${q.x - 5} ${q.y}H${q.x + 5}M${q.x} ${q.y - 5}V${q.y + 5}`, opacity: 0 }));
      if (!await p.wait(900)) return; say(); let next = 2;
      if (!await p.drive(t => { const k = t / 0.32; dots.forEach((e, i) => e.setAttribute('opacity', Math.max(0, Math.min(1, k - i)).toFixed(2))); const m = Math.max(0, Math.min(stars.length - 1, (t - 1.2) / 0.34)), i = Math.floor(m), q = stars.slice(0, i + 1); if (i + 1 < stars.length) q.push({ x: lerp(stars[i].x, stars[i + 1].x, m - i), y: lerp(stars[i].y, stars[i + 1].y, m - i) }); path.setAttribute('d', t < 1.2 ? '' : `M${q.map(v => `${v.x.toFixed(1)} ${v.y.toFixed(1)}`).join('L')}`); if (t > next) { next = t + 2; p.pose('idle-look-up'); } return t > 8 ? null : { x: x0, y }; }, { legs: true })) return;
      void art.fade(s, 1800); await p.play('emotion-awe'); return;
    }

    case 'nap': { const x0 = inside(p, p.here().x, 1); if (!await p.walk({ x: x0, y }, WALK * 0.7) || !await p.play('idle-sleepy-dip')) return; say(); for (let i = 0; i < 4; i++) if (!await p.play('transform-sleep-mode')) return; if (await p.play('emote-wake-up')) await p.play('sv-dawn-stretch'); return; }

    /* It goes to the piece that lies nearest and looks at it properly. */
    case 'field-study': {
      const t = [...p.things].sort((a, b) => Math.abs(a.x - p.here().x) - Math.abs(b.x - p.here().x))[0], x = inside(p, t ? t.x - S * 0.5 : off(p, S * 2)); if (!await p.walk({ x, y }, WALK)) return; p.look(t ? 1 : 0);
      if (!await p.play(t ? 'idle-look-up' : 'idle-look-down') || !await p.play(t ? 'object-inspect-close' : 'ar-trowel-scrape')) return; say(); if (await p.play('guide-think-pose')) await p.play('object-inspect-close'); return;
    }

    case 'high-five': {
      const m = p.mates().sort((a, b) => Math.abs(a.x() - p.here().x) - Math.abs(b.x() - p.here().x))[0]; if (!m) return runScene('dust-off', p, say);
      const side = p.here().x < m.x() ? -1 : 1; if (!await p.walk({ x: inside(p, m.x() + side * S * 0.82), y }, WALK)) return; say(); m.act('cheer-high-five'); if (!await p.play('cheer-high-five')) return; m.act('emotion-delighted'); await p.play('emotion-delighted'); return;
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
