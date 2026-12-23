import { buildJointFrames, buildLidFrames, settleFrames } from '../animator';
import { CLIPS, getClip } from '../clips';
import { DRAW_MS, isBehind, liftAt, reachAt, STOW_MS, stepHandState, type HandState } from '../hands';
import { cruise, GRAVITY, leapPath, shadowAt } from '../leap';
import { heldFor } from '../looks';
import { legPose } from '../physics';
import { CHARACTER_IDS } from '../types';
import { ballRadius, parseSpan, sceneOf } from '../world/earth';

describe('things in the claw', () => {
  it('come out from behind the shell and go back there: never in or out of thin air', () => {
    let s: HandState = { kind: null, k: 0 }; const ks: number[] = [];
    for (let t = 0; t < DRAW_MS + 50; t += 10) { s = stepHandState(s, 'brush', 10); ks.push(s.k); }
    expect(s).toEqual({ kind: 'brush', k: 1 });
    for (let i = 1; i < ks.length; i++) expect(ks[i] - ks[i - 1]).toBeLessThan(0.05);
    expect(liftAt(0.2)).toBe(0); expect(isBehind(0.2)).toBe(true); // while it is not in the claw yet, the shell hides it
    expect(reachAt(0.4)).toBe(1);                                    // and the arm is over the back to take it
    expect(reachAt(1)).toBe(0);
    // cut short at once: it still takes the time to put it away
    const cut = stepHandState(s, null, 16); expect(cut.kind).toBe('brush'); expect(cut.k).toBeGreaterThan(0.9);
    for (let t = 0; t <= STOW_MS; t += 16) s = stepHandState(s, null, 16);
    expect(s).toEqual({ kind: null, k: 0 });
  });
  it('one thing is put away before another is taken', () => {
    const s = stepHandState({ kind: 'brush', k: 1 }, 'magnify', 16);
    expect(s.kind).toBe('brush'); expect(s.k).toBeLessThan(1);
  });
  it('pointing, waving and grabbing need nothing but the claw', () => {
    for (const id of ['guide-point-left', 'emote-thumbs-up', 'cheer-applause', 'cheer-high-five']) expect(heldFor(getClip(id)!)).toBeNull();
    expect(heldFor(getClip('object-inspect-close')!)).toBe('magnify');
  });
});

describe('leaving the ground', () => {
  const T = (f: ReturnType<typeof leapPath>) => f.ms / 1000;
  it('a jump starts and lands exactly where asked, and gravity is the same all the way', () => {
    const f = leapPath({ x: 100, y: 700, rot: 0 }, { x: 300, y: 400 }, 46, 90);
    expect(f.keys[0]).toMatchObject({ x: 100, y: 700 });
    const end = f.keys[f.keys.length - 1]; expect(end.x).toBeCloseTo(300); expect(end.y).toBeCloseTo(400);
    const dt = T(f) / (f.keys.length - 1), acc: number[] = [];
    for (let i = 2; i < f.keys.length; i++) acc.push((f.keys[i].y - 2 * f.keys[i - 1].y + f.keys[i - 2].y) / dt ** 2);
    const mid = acc.filter(a => Math.abs(a - acc[0]) < 1); expect(mid.length).toBeGreaterThan(acc.length - 3); // the frame at the very top may straddle both halves
    expect(acc[0]).toBeGreaterThan(0); expect(acc[0]).toBeLessThanOrEqual(GRAVITY + 1);
  });
  it('letting go of the ceiling is a plain fall, turning upright on the way', () => {
    const f = leapPath({ x: 500, y: 8, rot: 180 }, { x: 500, y: 712 }, 0, 92);
    for (let i = 1; i < f.keys.length; i++) expect(f.keys[i].y).toBeGreaterThanOrEqual(f.keys[i - 1].y);
    expect(f.keys[0].rot).toBeCloseTo(180); expect(f.keys[f.keys.length - 1].rot).toBeCloseTo(0);
    expect(f.drop).toBeCloseTo(704);
  });
  it('the shadow stays on the ground and shrinks with the height', () => {
    const a = { x: 0, y: 700 }, b = { x: 200, y: 700 };
    const top = shadowAt(a, b, { x: 100, y: 500 }, 0.5), low = shadowAt(a, b, { x: 5, y: 695 }, 0.02);
    expect(top.y).toBe(700); expect(top.size).toBeLessThan(low.size);
  });
  it('a walk speeds up, holds and slows down without a jump in speed', () => {
    const e = cruise(0.25); expect(e(0)).toBeCloseTo(0); expect(e(1)).toBeCloseTo(1);
    for (let t = 0.01; t <= 1; t += 0.01) { const v = e(t) - e(t - 0.01); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(0.0135); }
  });
});

describe('the skeleton', () => {
  const y = (t: string) => Number(/translate\([^,]+, (-?[\d.]+)px/.exec(t)![1]);
  it('no clip pushes the feet under the floor', () => {
    for (const c of CLIPS) for (const who of CHARACTER_IDS) for (const f of buildJointFrames('root', c.keyframes, who, 100, 1, 0, 'linear')) expect(y(f.transform)).toBeLessThanOrEqual(0);
  });
  it('a somersault is a whole turn for every one of them', () => {
    for (const id of ['jump-spin', 'cheer-spin-burst', 'jump-backflip-comic', 'belly-right']) for (const who of CHARACTER_IDS) {
      const end = buildJointFrames('root', getClip(id)!.keyframes, who, 100, 0.65, 0, 'linear').at(-1)!;
      expect(Math.abs(Number(/rotate\((-?[\d.]+)deg/.exec(end.transform)![1]) % 360)).toBe(0);
    }
  });
  it('a blink is a lid coming down, not a flattened eye', () => {
    const c = getClip('idle-blink-slow')!;
    for (const f of buildJointFrames('eye', c.keyframes, 'kip', 100, 1, 0, 'linear')) expect(f.transform).toMatch(/scale\(1\.000, 1\.000\)/);
    expect(Math.max(...buildLidFrames(c.keyframes, 15)!.map(f => y(f.transform)))).toBeGreaterThan(13);
  });
  it('every clip that is not meant to be held ends at rest', () => {
    for (const c of CLIPS.filter(x => !x.holdEnd && !x.loop)) {
      const end = settleFrames(c.keyframes, 0.1).at(-1)!.pose;
      for (const [j, x] of Object.entries(end)) if (j !== 'prop' && j !== 'fx') { expect(x.x ?? 0).toBe(0); expect(x.y ?? 0).toBe(0); expect(Math.abs((x.r ?? 0) % 360)).toBe(0); expect(x.sy ?? 1).toBe(1); }
    }
  });
  it('a leg goes back while its foot is down and is lifted to come forward', () => {
    for (let i = 0; i < 40; i++) {
      const p = legPose(i / 40, 0, 1), q = legPose(i / 40 + 0.01, 0, 1);
      if (q.r > p.r + 0.05) expect(p.y).toBeGreaterThan(-0.6); // on the ground
    }
    expect(legPose(0.3, 0, 0)).toEqual({ r: 0, y: -0 });
  });
});

describe('the Earth on screen', () => {
  it('reads how wide the view is, in any unit', () => {
    expect(parseSpan('Earth, 40,100 km across')).toEqual({ focus: 'Earth', km: 40_100 });
    expect(parseSpan('Solar system, 9.1 billion km across')).toEqual({ focus: 'Solar system', km: 9.1e9 });
    expect(parseSpan('Earth, 850 m across')!.km).toBeCloseTo(0.85);
    expect(parseSpan('Like the real world around 1900')).toBeNull();
  });
  it('finds the ball where it is really drawn (measured on the page: 270 px at 1000 x 620, 19,080 km across)', () => {
    expect(Math.abs(ballRadius(19_080, 6371, 1000, 620) - 270)).toBeLessThan(6);
    expect(ballRadius(60_000, 6371, 1000, 620)).toBeLessThan(ballRadius(19_080, 6371, 1000, 620));
  });
  it('tells the ball, the landscape and the planets apart', () => {
    expect(sceneOf('Earth', 250, 720)).toBe('globe'); expect(sceneOf('Earth', 900, 720)).toBe('ground'); expect(sceneOf('Solar system', 250, 720)).toBe('space'); expect(sceneOf('Earth', 20, 720)).toBe('space');
  });
});
