import { stepBall, swingAt, swingTime, wrapAt, type Ball } from '../bounce';
import { getClip } from '../clips';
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
    live: () => at,
    claw: () => ({ x: at.x + 25, y: at.y - 30 }), take: async () => ok(), letGo: () => {}, trap: (n, hit) => { left = n; tap = hit; }, trapped: () => { if (left > 0 && ++calls % 3 === 0) { left--; tap(); } return left; },
    grab: () => ({ at: () => ({ x: 400, y: 400 }), move: () => true, drop: () => {} }),
    drive: async f => { if (!ok()) return false; for (let t = 0; t < 30; t += 1 / 60) { const q = f(t, 1 / 60); if (!q) return true; seen.push(q); at = { x: q.x, y: q.y }; } throw new Error('a trick that never ends'); },
  };
}

describe('tricks with the screen', () => {
  const tabs: Tab[] = ['work', 'graph', 'arch', 'time', 'museum', 'kardashev', 'panel'];
  it('there are fifty-three, and every tab has some of its own', () => {
    expect(new Set(TRICKS.map(t => t.id)).size).toBe(53); expect(TRICKS).toHaveLength(53);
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
      for (const q of seen) expect(Number.isFinite(q.x + q.y + (q.rot ?? 0) + (q.sx ?? 1) + (q.sy ?? 1) + (q.o ?? 1))).toBe(true);
    }
  });
  it('can be cut short at any point without going on', async () => {
    for (const t of TRICKS) for (const stop of [1, 2, 4, 7]) { const tab = t.tabs === 'any' ? 'work' : t.tabs[0], p = fake([], tab, 0.5, [], stop); await runTrick(t.id, p); p.art.clear(); }
    expect(document.querySelectorAll('[class^="crew-"]')).toHaveLength(0);
  });
  it('only picks what belongs in the tab and has rested', () => {
    for (const tab of tabs) for (let i = 0; i < 80; i++) { const t = chooseTrick('kip', tab, new Map(), 1e6, () => i / 80)!; expect(t.tabs === 'any' || t.tabs.includes(tab)).toBe(true); }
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

describe('what takes the whole screen', () => {
  it('waits until the player is sitting still', () => {
    let seen = 0;
    for (let i = 0; i < 400; i++) {
      const busy = chooseTrick('vex', 'work', new Map(), 1e9, () => i / 400, false, false);
      expect(busy && TAKES_THE_SCREEN.has(busy.id)).toBe(false);
      if (TAKES_THE_SCREEN.has(chooseTrick('vex', 'work', new Map(), 1e9, () => i / 400, false, true)!.id)) seen++;
    }
    expect(seen).toBeGreaterThan(20);
  });
});
