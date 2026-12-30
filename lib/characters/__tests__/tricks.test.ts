import { stepBall, swingAt, swingTime, wrapAt, type Ball } from '../bounce';
import { getClip } from '../clips';
import { Soil } from '../soil';
import { Rope } from '../rope';
import { nextPause, programmed } from '../scenes';
import { Stagecraft } from '../stagecraft';
import { chooseTrick, runTrick, TRICKS, type Pose, type Tab, type TrickPort, TAKES_THE_SCREEN } from '../tricks';
import { CHARACTER_IDS } from '../types';

const W = 1200, H = 800, S = 84;
const card = (x: number, y: number) => ({ el: document.createElement('button'), box: { x, y, w: 110, h: 120 } });

/** a stage without a screen: time runs as fast as it can */
function fake(clips: string[], tab: Tab, roll: number, seen: Pose[], stopAt = Infinity): TrickPort {
  let at = { x: 200, y: H - 8 }, calls = 0, left = 0, tap = () => {}; const lane = document.createElement('div'); document.body.appendChild(lane);
  const rig = document.createElement('div'); const ok = () => ++calls < stopAt; const go = async (to: { x: number; y: number }) => { at = { x: to.x, y: to.y }; return ok(); };
  const scene = tab === 'kardashev' ? 'globe' as const : null;
  return {
    c: 'kip', W, H, S, rnd: () => roll, things: [{ x: 400, y: 400, w: 76, h: 90, material: 'hard', id: 'a' }, { x: 620, y: 430, w: 76, h: 90, material: 'soft', id: 'b' }],
    here: () => at, move: async p => go(p[p.length - 1]), fly: async pts => { at = { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y }; return true; }, play: async c => { clips.push(c); return ok(); }, face: () => {}, say: () => {}, status: () => {}, shove: () => {}, shadow: () => {}, zoom: async () => {}, lookAt: () => null, wait: async () => ok(), everyone: async () => {},
    walk: go, leap: go, go, through: () => {}, push: async () => true, carry: async () => true, wall: () => null, climbTo: async () => true, pointer: () => ({ x: 640, y: 420 }), ride: async () => true, quake: () => {},
    earth: () => scene && ({ canvas: document.body, cx: 600, cy: 400, r: 300, km: 20_000, focus: 'Earth', scene }),
    art: new Stagecraft(lane, () => rig, S), pose: c => { clips.push(c); }, spin: () => {}, filter: () => {},
    seen: sel => (sel.includes('#panel') ? [card(900, 300)] : sel.includes('h1') ? [card(300, 200)] : [card(200, 260), card(330, 260), card(460, 260), card(200, 420), card(330, 420), card(460, 420)]),
    mates: () => [{ c: 'vex', x: () => 520, act: c => { clips.push(c); } }, { c: 'orra', x: () => 700, act: c => { clips.push(c); } }],
    live: () => at, left: 0, right: W, soil: roll > 0.7 ? null : new Soil(W, H - 8, 'grass'), clod: () => {}, look: () => {},
    claw: () => ({ x: at.x + 25, y: at.y - 30 }), take: async () => ok(), letGo: () => {}, trap: (n, hit) => { left = n; tap = hit; }, trapped: () => { if (left > 0 && ++calls % 3 === 0) { left--; tap(); } return left; },
    where: t => ({ x: t.x, y: t.y }),
    free: () => true, noise: () => {},
    grab: () => ({ at: () => ({ x: 400, y: 400 }), move: () => true, drop: () => {} }),
    drive: async f => { if (!ok()) return false; for (let t = 0; t < 30; t += 1 / 60) { const q = f(t, 1 / 60); if (!q) return true; seen.push(q); at = { x: q.x, y: q.y }; } throw new Error('a trick that never ends'); },
  };
}

describe('tricks with the screen', () => {
  const tabs: Tab[] = ['work', 'graph', 'arch', 'time', 'museum', 'kardashev', 'panel'];
  it('there are sixty-eight, and every tab has some of its own', () => {
    expect(new Set(TRICKS.map(t => t.id)).size).toBe(68); expect(TRICKS).toHaveLength(68);
    for (const tab of tabs) expect(TRICKS.filter(t => t.tabs !== 'any' && t.tabs.includes(tab)).length).toBeGreaterThanOrEqual(2);
    for (const t of TRICKS) for (const who of CHARACTER_IDS) expect(t.say[who].split(' ').length).toBeLessThanOrEqual(6);
  });
  it.each(TRICKS.map(t => t.id))('%s runs to the end, uses only poses that exist, and leaves nothing on the screen', async id => {
    const t = TRICKS.find(x => x.id === id)!, tab = t.tabs === 'any' ? 'work' : t.tabs[0];
    window.requestAnimationFrame = (() => 0) as never;
    for (const roll of [0.1, 0.5, 0.9]) {
      const clips: string[] = [], seen: Pose[] = [], p = fake(clips, tab, roll, seen);
      await runTrick(id, p); p.art.clear();
      expect(document.querySelectorAll('[class^="crew-"]')).toHaveLength(0);
      for (const c of clips) expect({ c, found: !!getClip(c) }).toEqual({ c, found: true });
      for (const q of seen) expect(Number.isFinite(q.x + q.y + (q.rot ?? 0) + (q.sx ?? 1) + (q.sy ?? 1) + (q.o ?? 1) + (q.puff ?? 0))).toBe(true);
    }
  });
  it('can be cut short at any point without going on', async () => {
    for (const t of TRICKS) for (const stop of [1, 2, 4, 7]) { const tab = t.tabs === 'any' ? 'work' : t.tabs[0], p = fake([], tab, 0.5, [], stop); await runTrick(t.id, p); p.art.clear(); }
    expect(document.querySelectorAll('[class^="crew-"]')).toHaveLength(0);
  });
  it('only picks what belongs in the tab and has rested', () => {
    for (const tab of tabs) for (let i = 0; i < 80; i++) { const t = chooseTrick('kip', tab, new Map(), 1e6, () => i / 80); if (t) expect(t.tabs === 'any' || t.tabs.includes(tab)).toBe(true); if (tab === 'graph' || tab === 'time') expect(t).toBeNull(); }
    expect(chooseTrick('vex', 'arch', new Map(TRICKS.map(t => [t.id, 1e6])), 1e6 + 1000)).toBeNull();
  });
});

describe('the edges of the screen', () => {
  it('what goes out at one side is coming in at the other at the same time', () => {
    expect(wrapAt(1190, 1200, 84)).toEqual({ x: 1190, twin: -10, laps: 0 });
    expect(wrapAt(1210, 1200, 84)).toEqual({ x: 10, twin: 1210, laps: 1 });
    expect(wrapAt(-10, 1200, 84)).toEqual({ x: 1190, twin: -10, laps: -1 });
    expect(wrapAt(600, 1200, 84).twin).toBeNull();
  });
  it('a bouncing creature never leaves the room or ends up inside a thing', () => {
    const boxes = [{ x: 400, y: 300, w: 120, h: 60 }, { x: 800, y: 500, w: 90, h: 140 }]; let b: Ball = { x: 100, y: 700, vx: 900, vy: -1200, r: 30 }, hits = 0;
    for (let i = 0; i < 900; i++) {
      const s = stepBall(b, 1 / 60, W, H, boxes); b = s.ball; if (s.hit) hits++;
      expect(b.x).toBeGreaterThanOrEqual(30); expect(b.x).toBeLessThanOrEqual(W - 30); expect(b.y).toBeGreaterThanOrEqual(30); expect(b.y).toBeLessThanOrEqual(H - 30);
      for (const q of boxes) expect(Math.abs(b.x - q.x) < q.w / 2 && Math.abs(b.y - q.y) < q.h / 2).toBe(false);
    }
    expect(hits).toBeGreaterThan(5);
  });
  it('a swing gets as far on the other side as it started', () => { expect(swingAt(0.9, 200, swingTime(200))).toBeCloseTo(-0.9); });
});

describe('the programme', () => {
  it('nothing that takes over the screen happens by itself, and what does happens on the ground', () => {
    for (const who of CHARACTER_IDS) for (let i = 0; i < 400; i++) { const t = chooseTrick(who, 'work', new Map(), 1e9, () => i / 400, false, true)!; expect(TAKES_THE_SCREEN.has(t.id)).toBe(false); expect(programmed(t.id, who)).toBeGreaterThan(0); }
    for (const old of ['portable-hole', 'zip-line', 'slingshot'] as const) for (const who of CHARACTER_IDS) expect(programmed(old, who)).toBe(0);
  });
  it('the next thing comes after a short rest, not after a minute', () => { for (const r of [0, 0.5, 0.999]) { expect(nextPause(() => r)).toBeGreaterThanOrEqual(9_000); expect(nextPause(() => r)).toBeLessThanOrEqual(18_000); } });
});

describe('a rope', () => {
  it('hangs between its ends, is never stretched, never goes into the ground and falls when it is let go', () => {
    const a = { x: 100, y: 300 }, b = { x: 300, y: 200 }, rope = new Rope(a, 260, 400); for (let i = 0; i < 180; i++) rope.step(1 / 60, a, b);
    expect(rope.end.x).toBeCloseTo(300); expect(Math.max(...rope.nodes.map(n => n.y))).toBeGreaterThan(300);
    const long = () => rope.nodes.slice(1).reduce((s, n, i) => s + Math.hypot(n.x - rope.nodes[i].x, n.y - rope.nodes[i].y), 0); expect(long()).toBeLessThan(260 * 1.04);
    for (let i = 0; i < 120; i++) rope.step(1 / 60, a, null); expect(rope.end.y).toBeGreaterThan(395); expect(Math.max(...rope.nodes.map(n => n.y))).toBeLessThanOrEqual(400); expect(long()).toBeLessThan(260 * 1.06);
  });
});
