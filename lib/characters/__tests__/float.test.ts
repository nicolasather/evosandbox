import { drift, feltClass, lift, massOf, meet, radius, rush, touchOf, type Air, type Jet, type Lump, type Room } from '../air';
import { roomToFloat, runFloat, type FloatId } from '../float';
import { PUFFED } from '../physics';
import { Stagecraft } from '../stagecraft';
import { getClip } from '../clips';
import type { Pose, TrickPort } from '../tricks';
import { CHARACTER_IDS, type CharacterId } from '../types';

const room: Room = { left: 0, right: 1000, top: 100, floor: 700 }, full = (o: Partial<Air> = {}): Air => ({ x: 500, y: 500, vx: 0, vy: 0, r: 42, air: 1, load: 0, ...o }), still = { x: 0, y: 0 };

describe('a body full of air', () => {
  it('rises when it is full, hangs when it is three fifths full, sinks when it is nearly empty or wet', () => {
    const go = (o: Partial<Air>) => { const a = full(o); for (let i = 0; i < 60; i++) drift(a, 1 / 60, still, room); return a.y; };
    expect(go({ air: 1 })).toBeLessThan(480); expect(go({ air: 0.6 })).toBeCloseTo(500); expect(go({ air: 0.2 })).toBeGreaterThan(520); expect(go({ air: 1, load: 0.8 })).toBeGreaterThan(520);
    expect(lift(full({ air: 1.2 }))).toBeGreaterThan(lift(full())); expect(radius(full())).toBeGreaterThan(radius(full({ air: 0.1 })));
  });
  it('stays in the room whatever blows it about, and comes back from the walls', () => {
    const a = full({ vx: 900, vy: -700 }); let hits = 0; for (let i = 0; i < 1200; i++) { if (drift(a, 1 / 60, { x: 700 * Math.sin(i / 40), y: 500 * Math.cos(i / 31) }, room).hit > 0) hits++; expect(a.x).toBeGreaterThanOrEqual(radius(a) - 0.01); expect(a.x).toBeLessThanOrEqual(1000 - radius(a) + 0.01); expect(a.y).toBeLessThanOrEqual(700 - radius(a) + 0.01); } expect(hits).toBeGreaterThan(3);
  });
  it('is never behind a card for long, not even one that comes up over it', () => {
    const cards = [{ x: 500, y: 400, w: 300, h: 200 }], a = full({ x: 510, y: 410 }); for (let i = 0; i < 40; i++) drift(a, 1 / 60, still, { ...room, cards }); const out = Math.abs(a.x - 500) > 150 + radius(a) - 1 || Math.abs(a.y - 400) > 100 + radius(a) - 1; expect(out).toBe(true);
  });
  it('pushes a light thing far and a heavy one hardly, and nothing is won or lost in the blow', () => {
    const hit = (mass: number) => { const a = full({ vx: 100 }), b: Lump = { x: 500 + radius(full()) + 28, y: 500, vx: 0, vy: 0, r: 30, mass }; const p0 = a.vx; meet(a, b); expect(a.vx + mass * b.vx).toBeCloseTo(p0); expect(b.x - a.x).toBeGreaterThanOrEqual(radius(a) + 30 - 0.01); return b.vx; };
    expect(hit(massOf('light'))).toBeGreaterThan(hit(massOf('hard')) * 2);
    const a = full({ vx: 100 }), b: Lump = { x: 560, y: 500, vx: 0, vy: 0, r: 30, mass: 1, fixed: true }; meet(a, b); expect(b.vx).toBe(0); expect(a.vx).toBeLessThan(0);
  });
  it('let go, it goes far and fast, stays in the room and is empty in a few seconds', () => {
    const j: Jet = { ...full(), nose: -1, veer: 0 }; let far = 0, t = 0; while (j.air > 0.03 && t < 10) { const x = j.x, y = j.y; rush(j, 1 / 60, Math.sin(t * 5), room); far += Math.hypot(j.x - x, j.y - y); t += 1 / 60; expect(Number.isFinite(j.x + j.y + j.nose)).toBe(true); expect(j.x).toBeGreaterThan(0); expect(j.x).toBeLessThan(1000); expect(j.y).toBeLessThan(700); }
    expect(t).toBeGreaterThan(1.5); expect(t).toBeLessThan(5); expect(far).toBeGreaterThan(1000);
  });
  it('knows a point and a flame when it feels them', () => {
    expect(touchOf(feltClass('bone', 'bone awl'))).toBe('sharp'); expect(touchOf(feltClass('mineral', 'sharp stone', 'hard sharp'))).toBe('sharp'); expect(touchOf(feltClass('mineral', 'heated stone'))).toBe('hot'); expect(touchOf(feltClass('wood', 'torch'))).toBe('hot'); expect(touchOf(feltClass('mineral', 'stone'))).toBe('hard'); expect(touchOf('liquid')).toBe('wet'); expect(touchOf(undefined)).toBe('light');
  });
  it('every one of the crew has a round shape', () => { for (const c of CHARACTER_IDS) expect(PUFFED[c].ball[2]).toBeGreaterThan(30); });
});

/** a stage without a screen, whose pieces really move */
function stage(c: CharacterId, classes: string[], rnd: () => number, o: { stopAt?: number; card?: boolean; click?: boolean } = {}) {
  const W = 1200, H = 800, S = 84, lane = document.createElement('div'), rig = document.createElement('div'); document.body.appendChild(lane); let at = { x: 300, y: H - 8 }, calls = 0, tap: (() => void) | null = null, held = 0; const seen: Pose[] = [], clips: string[] = [], waited: string[] = [], ok = () => ++calls < (o.stopAt ?? Infinity), go = async (q: { x: number; y: number }) => { at = { x: q.x, y: q.y }; return ok(); };
  const things = classes.map((cls, i) => ({ x: 380 + i * 170, y: 470 - (i % 2) * 130, w: 76, h: 90, material: 'other' as const, cls, id: String(i) })), pos = things.map(t => ({ x: t.x, y: t.y }));
  const p = {
    c, W, H, S, rnd, things, left: 0, right: W, soil: null, here: () => at, live: () => at, wait: async () => ok(), go, walk: go, leap: go, play: async (k: string) => { clips.push(k); waited.push(k); return ok(); }, pose: (k: string) => { clips.push(k); }, face: () => {}, say: () => {}, status: () => {}, spin: () => {}, noise: () => {}, clod: () => {}, look: () => {}, pointer: () => ({ x: 900, y: 700 }), mates: () => [{ c: 'vex', x: () => at.x, act: (k: string) => { clips.push(k); } }],
    claw: () => ({ x: at.x, y: at.y - 60 }), art: new Stagecraft(lane, () => rig, S), seen: (sel: string) => (o.card && sel.includes('next-step') ? [{ el: document.body, box: { x: 600, y: 230, w: 330, h: 190 } }] : []), trap: (n: number, f: () => void) => { tap = n ? f : null; }, trapped: () => 0,
    where: (t: { id?: string }) => pos[+t.id!], free: () => true, grab: (t: { id?: string }) => { held++; const q = pos[+t.id!]; let mine = true; return { at: () => q, move: (x: number, y: number) => { if (mine) { q.x = x; q.y = y; } return mine; }, drop: () => { if (mine) held--; mine = false; } }; },
    drive: async (f: (t: number, dt: number) => Pose | null) => { if (!ok()) return false; for (let t = 0; t < 30; t += 1 / 60) { if (o.click && t > 5 && tap) tap(); const q = f(t, 1 / 60); if (!q) return true; seen.push(q); at = { x: q.x, y: q.y }; } throw new Error('it never came down'); },
  } as unknown as TrickPort; return { p, seen, clips, waited, pos, things, held: () => held };
}
const dice = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

describe('off the ground', () => {
  const KINDS = ['edge', 'flame', 'liquid', 'fibre', 'mineral', 'glass', 'living', 'energy', 'idea'], IDS: FloatId[] = ['balloon', 'bubble-ride', 'moon-hop', 'string-lift', 'jelly-swim']; beforeAll(() => { window.requestAnimationFrame = (() => 0) as never; });
  it.each(IDS)('%s: whatever it meets, it comes down again, stays on the screen, and lets go of every piece', async id => {
    for (const c of CHARACTER_IDS) for (const mix of [[], ...KINDS.map(k => [k]), ['mineral', 'fibre', 'edge'], KINDS.slice(0, 5)]) for (const card of [false, true]) {
      const s = stage(c, mix, dice(7 + mix.length), { card }); await runFloat(id, s.p, () => {}); s.p.art.clear(); expect(s.held()).toBe(0);
      expect(s.p.here().y).toBeGreaterThan(785); expect(s.seen.filter(q => !(Number.isFinite(q.x + q.y + (q.rot ?? 0) + (q.sx ?? 1) + (q.sy ?? 1) + (q.puff ?? 0)) && q.x > -20 && q.x < 1220 && q.y > 40 && q.y < 830))).toEqual([]);
      expect([...new Set(s.clips)].filter(k => !getClip(k))).toEqual([]); expect([...new Set(s.waited)].filter(k => getClip(k)!.loop)).toEqual([]); // one that goes round for ever is never waited for
    } document.body.innerHTML = '';
  });
  it('a balloon really gets round, pushes what it bumps into, and bursts on a point', async () => {
    const s = stage('kip', ['mineral', 'fibre', 'edge'], () => 0.5); await runFloat('balloon', s.p, () => {}); expect(Math.max(...s.seen.map(q => q.puff ?? 0))).toBeGreaterThan(0.95); expect(Math.max(...s.pos.map((q, i) => Math.hypot(q.x - s.things[i].x, q.y - s.things[i].y)))).toBeGreaterThan(20);
    expect(Math.min(...s.seen.map(q => q.sy ?? 1))).toBeLessThan(0.5); // empty and flat
    expect(new Set(s.seen.map(q => Math.round((q.rot ?? 0) / 45))).size).toBeGreaterThan(4); // it went round and round
  });
  it('not on a phone', () => { expect(roomToFloat({ left: 0, right: 390, H: 383, S: 56 })).toBe(false); expect(roomToFloat({ left: 0, right: 1010, H: 620, S: 84 })).toBe(true); });
  it('a click bursts it', async () => { const s = stage('vex', [], () => 0.5, { click: true }); await runFloat('balloon', s.p, () => {}); expect(Math.min(...s.seen.map(q => q.sy ?? 1))).toBeLessThan(0.5); });
  it('can be cut short at any point and still lets go of everything', async () => { for (const id of IDS) for (let stopAt = 1; stopAt < 9; stopAt++) { const s = stage('orra', ['mineral', 'fibre', 'edge'], dice(3), { stopAt }); await runFloat(id, s.p, () => {}); s.p.art.clear(); expect(s.held()).toBe(0); } });
});
