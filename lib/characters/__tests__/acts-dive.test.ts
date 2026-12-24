import { ACT_PROGRAMME } from '../scenes';
import { ACTS, chooseAct, curve, fits, runAct, type ActId, type ActPort, type Thing } from '../acts';
import { DIVE_KEY, ORBIT_MAX_MS, ORBIT_MIN_MS, diveStore, orbitMs, orbitPoint, parseStranded } from '../dive';
import { getClip } from '../clips';
import { stepSpring, STEP } from '../physics';
import { CHARACTER_IDS } from '../types';

const THINGS: Thing[] = (['hard', 'soft', 'wet'] as const).map((material, i) => ({ x: 300 + i * 200, y: 400, w: 90, h: 40, material, id: material }));

function fakePort(clips: string[], rnd = () => 0.3, scene: 'globe' | 'space' | 'ground' | null = null): ActPort {
  let at = { x: 100, y: 700 };
  return {
    c: 'kip', W: 1200, H: 800, S: 84, things: THINGS, rnd,
    here: () => at,
    move: async pts => { for (const p of pts) { expect(Number.isFinite(p.x + p.y)).toBe(true); } at = pts[pts.length - 1]; return true; },
    fly: async pts => { at = { x: pts[pts.length - 1].x, y: pts[pts.length - 1].y }; return true; }, play: async c => { clips.push(c); return true; },
    face: () => {}, say: () => {}, status: () => {}, shove: () => {}, shadow: () => {},
    walk: async to => { at = { x: to.x, y: to.y }; return true; }, leap: async to => { expect(Number.isFinite(to.x + to.y)).toBe(true); at = { x: to.x, y: to.y }; return true; }, go: async to => { at = { x: to.x, y: to.y }; return true; },
    through: () => {}, push: async () => true, carry: async () => true, wall: () => ({ x: 600, y: 300, w: 90, h: 30, hit: () => {} }), climbTo: async () => true, pointer: () => ({ x: 640, y: 420 }),
    earth: () => scene && ({ canvas: document.body, cx: 600, cy: 400, r: 250, km: 40_000, focus: 'Earth', scene }), ride: async () => true, quake: () => {},
    zoom: async () => {}, lookAt: () => ({ x: 500, y: 300 }), wait: async () => true,
    everyone: async c => { clips.push(c); },
  };
}

describe('the shared actions', () => {
  it('there are twenty-seven, each with its own id', () => {
    expect(ACTS).toHaveLength(27);
    expect(new Set(ACTS.map(a => a.id)).size).toBe(27);
  });
  it('every routine runs to the end and only asks for clips that exist', async () => {
    for (const a of ACTS) {
      for (const roll of [0.05, 0.3, 0.9]) {
        const clips: string[] = [];
        const scene = a.needs === 'globe' || a.needs === 'space' || a.needs === 'ground' ? a.needs : null;
        await runAct(a.id, fakePort(clips, () => roll, scene));
        if (a.id !== 'dimension-dive') expect(clips.length).toBeGreaterThan(0);
        for (const c of clips) expect({ act: a.id, clip: c, found: !!getClip(c) }).toEqual({ act: a.id, clip: c, found: true });
      }
    }
  });
  it('never picks an act whose thing is not on screen, the dive, or one still cooling down', () => {
    const now = 1_000_000;
    for (const c of CHARACTER_IDS) {
      for (let i = 0; i < 60; i++) {
        const a = chooseAct(c, i % 2 ? [] : THINGS, 1, new Map(), now, () => i / 60); if (!a) continue;
        expect(fits(a, i % 2 ? [] : THINGS, 1)).toBe(true); expect(ACT_PROGRAMME.has(a.id)).toBe(true);
        expect(a.id).not.toBe('dimension-dive');
      }
    }
    const used = new Map<ActId, number>(ACTS.map(a => [a.id, now]));
    expect(chooseAct('kip', THINGS, 3, used, now + 1000)).toBeNull();
  });
  it('the Earth ones only happen on the Earth, each on its own view of it', () => {
    const only = (scene: 'globe' | 'space' | 'ground' | null) => ACTS.filter(a => a.id.startsWith('earth-') && fits(a, THINGS, 3, scene)).map(a => a.id);
    expect(only(null)).toEqual([]);
    expect(only('globe')).toEqual(['earth-walk']);
    expect(only('space')).toEqual(['earth-float']);
    expect(only('ground')).toEqual(['earth-giant']);
  });
  it('curves start and end exactly where asked', () => {
    const k = curve([{ x: 0, y: 0 }, { x: 50, y: -80 }, { x: 100, y: 10 }]);
    expect(k[0]).toMatchObject({ offset: 0, x: 0, y: 0 });
    expect(k[k.length - 1]).toMatchObject({ offset: 1, x: 100, y: 10 });
  });
});

describe('the dimension dive', () => {
  beforeEach(() => { window.localStorage.clear(); diveStore._reset(); });
  it('orbits for five to ten seconds, passing behind and in front', () => {
    expect(orbitMs(() => 0)).toBe(ORBIT_MIN_MS);
    expect(orbitMs(() => 1)).toBe(ORBIT_MAX_MS);
    const depths = Array.from({ length: 100 }, (_, i) => orbitPoint(i / 10, 300, 180).depth);
    expect(Math.min(...depths)).toBeLessThan(-0.9);
    expect(Math.max(...depths)).toBeGreaterThan(0.9);
  });
  it('remembers a stranded creature across a reload until it is freed', () => {
    diveStore.strand({ char: 'vex', id: 'stone', name: 'Stone' });
    diveStore._reset();
    diveStore.load();
    expect(diveStore.get().stranded).toEqual({ char: 'vex', id: 'stone', name: 'Stone' });
    diveStore.free();
    expect(window.localStorage.getItem(DIVE_KEY)).toBeNull();
  });
  it('ignores a broken saved value', () => {
    for (const raw of ['{', '{"char":"bob","id":"x","name":"y"}', '"hi"', null]) expect(parseStranded(raw)).toBeNull();
  });
});

describe('springs', () => {
  it('settle after a push instead of blowing up', () => {
    let s = { x: 20, v: 0 };
    for (let i = 0; i < 5 / STEP; i++) s = stepSpring(s, 160, 12, 0, STEP);
    expect(Math.abs(s.x)).toBeLessThan(0.1);
    expect(Math.abs(s.v)).toBeLessThan(1);
  });
});
