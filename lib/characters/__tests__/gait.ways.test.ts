import { climbTo, height, hops, Hover, inTheWay, sway, WAY } from '../gait';
import { getClip } from '../clips';
import { MEETINGS, MEET_MS, nextMeeting, pickMeeting } from '../meetings';
import { bottomS, glidePath, makeGeo, nearestS, pointAt, rotAt } from '../perimeter';
import { NOTES, programmed, WHEE } from '../scenes';
import { TRICKS } from '../tricks';

const S = 84, dice = (seed: number) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

describe('each in its own way', () => {
  it('the crab walks, the red one jumps, the blue one floats, and none of them does what is another one’s', () => {
    expect(WAY).toEqual({ kip: 'walk', vex: 'hop', orra: 'float' });
    expect(programmed('spring-tour', 'vex')).toBeGreaterThan(0); expect(programmed('hover-study', 'orra')).toBeGreaterThan(0);
    for (const id of ['spring-tour', 'moon-hop', 'balloon', 'bubble-ride', 'string-lift', 'jelly-swim', 'hover-study'] as const) expect(programmed(id, 'kip')).toBe(0); // Kip stays down to earth
    for (const id of ['burrow', 'pebble', 'item-tow', 'dust-off'] as const) expect(programmed(id, 'orra')).toBe(0); // nothing that takes feet
  });
  it('the jumps arrive where they should, are never in place, and never end on somebody', () => {
    for (let seed = 1; seed < 60; seed++) for (const [a, b] of [[100, 900], [900, 130], [400, 470]]) {
      const others = [350, 610].filter(o => Math.abs(o - b) > S), l = hops(a, b, S, others, dice(seed)); let x = a;
      expect(l[l.length - 1].x).toBeCloseTo(b);
      for (const h of l) { expect(Math.sign(h.x - x)).toBe(Math.sign(b - a)); expect(Math.abs(h.x - x)).toBeLessThan(S * 4); expect(h.clear).toBeGreaterThan(S * 0.25); if (h.x !== b) for (const o of others) expect(Math.abs(h.x - o)).toBeGreaterThanOrEqual(S * 0.94); if (others.some(o => (o - x) * (h.x - o) > 0)) expect(h.clear).toBeGreaterThan(S * 1.2); x = h.x; }
    }
    expect(hops(200, 203, S, [])).toEqual([]);
  });
  it('she never touches the ground while she is up, never jerks, and comes down when she is wanted there', () => {
    const h = new Hover(60), rnd = dice(5); let v = 0; for (let i = 0; i < 6000; i++) { if (i % 400 === 0) h.aim(height(S, rnd)); const was = h.x; h.step(1 / 60); const now = (h.x - was) * 60; expect(Math.abs(now)).toBeLessThanOrEqual(96); expect(Math.abs(now - v)).toBeLessThan(12); v = now; const q = sway(i / 60, S); expect(h.x + q.y).toBeGreaterThan(S * 0.2); }
    for (let i = 0; i < 180; i++) h.step(1 / 60, 0, true); expect(h.x).toBeLessThan(1);
  });
  it('says it in a few words', () => { for (const t of [...Object.values(NOTES).flat(), ...WHEE]) expect(t.split(' ').length).toBeLessThanOrEqual(6); });
  it('sees who is in the way', () => { expect(inTheWay(0, 100, [50], 10)).toBe(true); expect(inTheWay(0, 100, [105], 10)).toBe(true); expect(inTheWay(0, 100, [-20, 150], 10)).toBe(false); expect(inTheWay(100, 0, [50], 10)).toBe(true); });
});

describe('the walls', () => {
  const g = makeGeo(1500, 742, S, 8, 292);
  it('the inventory’s edge is a wall: nobody is ever behind it, and a place is found again from where it is on the screen', () => {
    for (let s = 0; s < g.P; s += 7) { const p = pointAt(g, s); expect(p.x).toBeGreaterThanOrEqual(299.9); expect(p.x).toBeLessThanOrEqual(1492.1); const n = nearestS(g, p.x, p.y, s), q = pointAt(g, n); expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeLessThan(2); }
    expect(pointAt(g, bottomS(g, 900, 0)).x).toBeCloseTo(900);
  });
  it('up either one in a single unbroken way, feet on the wall, and never as far as the buttons at the top', () => {
    for (let i = 0; i < 50; i++) { const up = climbTo(g.H - S * 0.6, S, dice(i + 1)); expect(up).toBeGreaterThan(S); expect(g.H - 8 - up).toBeGreaterThan(S * 1.5); }
    const up = 300, right = g.starts[2] + (up - g.h), left = g.starts[6] + g.V - (up - g.h) - g.P;
    expect(rotAt(g, right)).toBe(-90); expect(pointAt(g, right).y).toBeCloseTo(g.H - 8 - up); expect(pointAt(g, left).x).toBeCloseTo(300); expect(pointAt(g, left).y).toBeCloseTo(g.H - 8 - up); expect(((rotAt(g, left) % 360) + 360) % 360).toBe(90);
    for (const to of [right, left]) { const k = glidePath(g, bottomS(g, 900, 0), to); k.slice(1).forEach((q, i) => expect(Math.abs(q.rot - k[i].rot)).toBeLessThan(30)); }
  });
});

describe('when two of them meet', () => {
  it('that is seldom: minutes apart', () => { for (const r of [0, 0.5, 0.999]) { expect(nextMeeting(false, () => r)).toBeGreaterThanOrEqual(150_000); expect(nextMeeting(false, () => r)).toBeLessThanOrEqual(MEET_MS[1]); expect(nextMeeting(true, () => r)).toBeGreaterThanOrEqual(75_000); } });
  it('only poses that exist and end by themselves, only a few words at a time, and only its own cast', () => {
    for (const m of MEETINGS) { expect(m.cast[0]).not.toBe(m.cast[1]); for (const b of m.beats) { for (const c of [b.clip, b.other]) if (c) { expect({ c, found: !!getClip(c) }).toEqual({ c, found: true }); expect(getClip(c)!.loop).toBe(false); } expect((b.say ?? '').split(' ').length).toBeLessThanOrEqual(6); if (b.move === 'over' || b.move === 'jump') expect(m.cast[b.who]).toBe('vex'); if (b.move === 'above' || b.move === 'rise') expect(m.cast[b.who]).toBe('orra'); } }
  });
  it('picks one that these can hold, and another one next time', () => {
    expect(pickMeeting(['kip'], null)).toBeNull(); expect(pickMeeting(['kip', 'vex'], null)!.cast).not.toContain('orra'); expect(pickMeeting(['kip', 'vex', 'orra'], null, Math.random, () => false)).toBeNull();
    for (let i = 0; i < 40; i++) expect(pickMeeting(['kip', 'vex', 'orra'], 'leapfrog', () => i / 40)!.id).not.toBe('leapfrog');
  });
  it('they no longer clap hands by themselves every other minute', () => { for (const c of ['kip', 'vex', 'orra'] as const) expect(programmed('high-five', c)).toBe(0); expect(TRICKS.some(t => t.id === 'high-five')).toBe(true); });
});
