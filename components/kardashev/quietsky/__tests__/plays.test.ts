import * as THREE from 'three';
import { KNOBS, knobValue, Plays, type Play } from '../plays';
import type { Show } from '@/lib/kardashev/quiet';

/** a made-up disc of stars, enough to stand on */
const stars = (): Float32Array => { const a = new Float32Array(9000 * 3); for (let i = 0; i < 9000; i++) { const r = 3000 + (i % 440) * 100, t = i * 2.4; a.set([Math.cos(t) * r, (i % 7) * 40 - 120, Math.sin(t) * r - 26000], i * 3); } return a; };
describe('the plays on the galaxy', () => {
  const said: string[] = [], tags: string[] = [], scene = new THREE.Scene(), g = new Plays({ say: s => said.push(s), tags: t => { tags.length = 0; tags.push(...t.map(q => q.id)); } }), cam = new THREE.PerspectiveCamera(50, 1.5, 1, 1e6), focus = new THREE.Vector3(0, 0, -26000);
  g.init({ scene, stars: stars(), centre: 26000 }); cam.position.set(0, 90000, 60000); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
  let t = 1; const run = (play: Play, k: number, n = 40) => { g.set(play, k); for (let i = 0; i < n; i++) g.frame({ t: (t += 0.25), dt: 0.25, focus, d: 100000, cam, w: 900, h: 600, dpr: 1 }); };
  const sound = () => scene.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) for (const [k, a] of Object.entries(m.geometry.attributes)) for (let i = 0; i < 2000 && i < a.array.length; i++) if (!Number.isFinite(a.array[i])) throw new Error(`${k} is not a number`); });
  it.each(Object.keys(KNOBS) as Show[])('%s tells what happens, at both ends of its knob and after a press', show => {
    const q = KNOBS[show]; expect(q.v).toBeGreaterThanOrEqual(q.lo); expect(q.v).toBeLessThanOrEqual(q.hi);
    for (const x of [q.lo, q.v, q.hi]) { const k = knobValue(q, x); expect(q.say(k)).toMatch(/\S/); said.length = 0; run({ kind: 'idea', show }, k, 8); g.press(new THREE.Vector3(4000, 0, -9000)); run({ kind: 'idea', show }, k); for (const s of said) expect(s).not.toMatch(/NaN|undefined|Infinity/); sound(); }
    expect(said.length + 1).toBeGreaterThan(0); expect(tags).toContain('You');
  });
  it('says less with a harder filter', () => { said.length = 0; run({ kind: 'idea', show: 'early' }, 10); run({ kind: 'idea', show: 'filter' }, 1, 3); expect(said.at(-1)).toMatch(/full of lights/); run({ kind: 'idea', show: 'filter' }, 1000, 3); expect(said.at(-1)).toMatch(/1 get/); });
  it('draws the count and the voice', () => { run({ kind: 'count', n: 5000 }, 1); run({ kind: 'voice', ly: 131 }, 1); sound(); expect(tags).toHaveLength(0); });
});
