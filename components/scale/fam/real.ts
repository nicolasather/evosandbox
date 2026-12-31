import * as THREE from 'three';
import { hueOf, linear, type Body } from '@/components/people/folk';
import { Clay, clayStuff, shade } from '../clay';
import { group, rng, vec, type Kit, type Model } from '../kit';
import { N } from './beasts';
import type { Family } from './matter';

/* What was measured or built for real: spacecraft, asteroids, craters and clouds of space from NASA, things from the glTF samples (public/scale/models.bin),
   and people (public/people). See tools/scale/models.py and tools/people. */
const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 65535);
type Tone = (x: number, y: number, z: number, i: number) => string;
/** the same corners that clay has, so that it takes the same surface; `tone` paints it over. Longest side 1, middle at 0, unless `metres`. */
export function shape(k: Kit, b: Body, o: { people?: boolean; metres?: boolean; tone?: Tone; skin?: string; hair?: string; dye?: string; /** y is up already */ up?: boolean } = {}): THREE.BufferGeometry {
  const n = b.p.length / 3, pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint16Array(n * 3), rm = new Uint8Array(n * 3), c = new THREE.Color(), h = [0, 0, 0], sk = linear(o.skin ?? '#c08a62'), hr = linear(o.hair ?? '#2a1c12'), dy = linear(o.dye ?? '#ffffff');
  for (let i = 0; i < n; i++) {
    const a = i * 3; const up = o.up ? 1 : 2, back = o.up ? 2 : 1, f = o.up ? 1 : -1; pos[a] = b.p[a] / 8000; pos[a + 1] = b.p[a + up] / 8000; pos[a + 2] = (f * b.p[a + back]) / 8000; nor[a] = b.n[a]; nor[a + 1] = b.n[a + up]; nor[a + 2] = f * b.n[a + back];
    if (o.people) { hueOf(b, i, sk, hr, h); if (b.k[i] === 2) for (let j = 0; j < 3; j++) h[j] *= dy[j]; rm[a] = b.k[i] === 1 ? 200 : b.k[i] === 0 ? 140 : 205; } else { c.setRGB(b.c[a] / 255, b.c[a + 1] / 255, b.c[a + 2] / 255, THREE.SRGBColorSpace); h[0] = c.r; h[1] = c.g; h[2] = c.b; rm[a] = Math.max(38, b.k[i]); rm[a + 1] = b.l[i]; }
    col[a] = byte(h[0]); col[a + 1] = byte(h[1]); col[a + 2] = byte(h[2]);
  }
  const box = new THREE.Box3().setFromArray(pos as unknown as number[]), z = box.getSize(vec(0, 0, 0)), s = o.metres ? 1 : 1 / Math.max(z.x, z.y, z.z), m = o.metres ? vec(0, 0, 0) : box.getCenter(vec(0, 0, 0));
  for (let i = 0; i < n; i++) { const a = i * 3; pos[a] = (pos[a] - m.x) * s; pos[a + 1] = (pos[a + 1] - m.y) * s; pos[a + 2] = (pos[a + 2] - m.z) * s; if (o.tone) { c.set(o.tone(pos[a], pos[a + 1], pos[a + 2], i)); col[a] = byte(c.r); col[a + 1] = byte(c.g); col[a + 2] = byte(c.b); rm[a] = 200; rm[a + 1] = 0; } }
  const g = k.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(col, 3, true)); g.setAttribute('rm', new THREE.BufferAttribute(rm, 3, true)); g.setIndex(new THREE.BufferAttribute(b.i, 1)); return g;
}
interface How { turn?: number; tilt?: number; spin?: number; roll?: number; grain?: number; bump?: number; lie?: boolean; /** without the ground it stands on */ bare?: boolean; gas?: readonly [string, string, number, number]; also?: (k: Kit, r: () => number) => THREE.Object3D[] }
const ROCK: How = { spin: 0.14, tilt: 0.2, grain: 16, bump: 0.7 }, SLAB: How = { tilt: 0.75, spin: 0.08, grain: 30, bump: 0.08 }, FREE: How = { tilt: 0.25, spin: 0.12 };
const HOW: Record<string, How> = {
  skull: { turn: 0.3 }, avocado: { tilt: 0.3, spin: 0.2 }, bottle: { spin: 0.2 }, vase: { spin: 0.15 }, toycar: { tilt: 0.3, turn: 0.8 }, teacup: { tilt: 0.3 }, dish70: { turn: -0.5 }, vab: { tilt: 0.15 }, crawler: { tilt: 0.2 }, perseverance: { tilt: 0.2, bare: true }, lander: { tilt: 0.1 }, viking: FREE, saturnv: { spin: 0.15 }, shuttle: { spin: 0.15 }, suit: { turn: 0.2 },
  hubble: { roll: 0.3, tilt: 0.2, spin: 0.12 }, webb: FREE, cassini: FREE, juno: { tilt: 0.6, spin: 0.12 }, voyager: FREE, pioneer: FREE, parker: FREE, rosetta: FREE, messenger: FREE, ulysses: FREE, mir: FREE, skylab: FREE, gemini: { roll: 0.3 }, globalhawk: { tilt: 0.35 }, x57: { tilt: 0.3 }, cubesat: FREE,
  toutatis: ROCK, bennu: ROCK, itokawa: ROCK, mithra: ROCK, geographos: ROCK, eros: ROCK, kleopatra: ROCK, vesta: ROCK, gale: SLAB, valles: { ...SLAB, lie: true }, victoria: SLAB, tycho: SLAB, copernicus: SLAB,
  homunculus: { spin: 0.12, roll: 0.7, gas: ['#c8502a', '#ffb070', 0.1, 0.4], also: k => [k.glow('#ffa060', 1.5, 0.3), k.glow('#ffffff', 0.16, 1.4)] },
  sn1987a: { tilt: 0.7, spin: 0.14, gas: ['#ff5a4a', '#ffd0a0', 0.55, 1.1], also: k => [k.glow('#8ab8ff', 0.4, 0.9), k.glow('#ff8a6a', 1.3, 0.25)] },
};
export const real: Family = (k, [id]) => {
  const b = k.stock.body?.(id), h = HOW[id] ?? {}; if (!b) { const c = new Clay(k); c.lump([0, 0, 0], 0.4, p => 1 + 0.1 * N(p.x, p.y, p.z, 3), '#6a6a72', 12); return c.model({ spin: 0.1 }); }
  const g = shape(k, b, { up: !h.lie }); if (h.bare) { const p = g.attributes.position, ix = g.index!, keep: number[] = []; let lo = 9; for (let i = 0; i < p.count; i++) lo = Math.min(lo, p.getY(i)); for (let i = 0; i < ix.count; i += 3) if ([0, 1, 2].some(j => p.getY(ix.getX(i + j)) > lo + 0.012)) keep.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); g.setIndex(keep); } const m = new THREE.Mesh(g, h.gas ? k.skin(h.gas[0], h.gas[1], { body: h.gas[2], rim: h.gas[3], pow: 1.6, both: true, add: true, wob: 0.012, freq: 9 }) : clayStuff(k, h.grain ?? 40, h.bump ?? 0.03, h.grain ? 0.35 : 0.05)), hold = group(m), root = group(hold, ...(h.also?.(k, rng(7)) ?? [])); hold.rotation.x = h.tilt ?? 0; root.rotation.z = h.roll ?? 0; const o = group(root);
  return { root: o, tick: q => { m.rotation.y = h.spin ? q.t * h.spin : (h.turn ?? 0.6) + 0.5 * Math.sin(q.t * 0.22); } };
};
/** an animal from public/animals, in the light form of the pack */
export const own: Family = (k, [id, turn]) => { const b = k.stock.body?.(id); if (!b) return real(k, [id]); const m = new THREE.Mesh(shape(k, b, { up: true }), clayStuff(k, 46, 0.05, 0.08)), root = group(group(m)), t0 = turn ? Number(turn) : 0.7; return { root, tick: q => { m.rotation.y = t0 + 0.35 * Math.sin(q.t * 0.22); } }; };

interface One { b: string; tall: number; x?: number; wide?: number; turn?: number; tone?: Tone; skin?: string; hair?: string; dye?: string }
/** people as the Scale shows them: feet on the floor; the tallest is one unit */
const stand = (k: Kit, who: readonly One[], floor = '#3a332b', more?: (c: Clay) => void): Model => {
  const root = group(), c = new Clay(k), top = Math.max(...who.map(w => w.tall));
  for (const w of who) { const b = k.stock.body?.(w.b), s = w.tall / 1.755, d = s * (w.wide ?? 1); if (!b) { c.lump([w.x ?? 0, w.tall / 2, 0], [w.tall * 0.14, w.tall / 2, w.tall * 0.1], () => 1, '#a8785a', 14); continue; } const m = new THREE.Mesh(shape(k, b, { people: true, metres: true, tone: w.tone, skin: w.skin, hair: w.hair, dye: w.dye }), clayStuff(k, 60, 0.03, 0.06)); m.scale.set(d, s, d); m.position.x = w.x ?? 0; m.rotation.y = w.turn ?? 0; root.add(m); }
  c.lathe([[0.001, 0], [top * 0.3, 0], [top * 0.31, -top * 0.02], [0.001, -top * 0.02]], floor); more?.(c); root.add(c.mesh({ keep: true, grain: 14, bump: 0.1 })); const f = group(root), o = group(f); f.scale.setScalar(1 / top); f.position.y = -0.5; return { root: o, tick: q => { f.rotation.y = 0.45 * Math.sin(q.t * 0.2); } };
};
const PEOPLE: Record<string, (k: Kit) => Model> = {
  you: k => stand(k, [{ b: 'jacketF', tall: 1.62, x: -0.34, turn: 0.15, skin: '#d8a47c', dye: '#c86a4a' }, { b: 'jacketM', tall: 1.75, x: 0.32, turn: -0.15, skin: '#c08a5e', dye: '#5a7a9a' }]),
  tall: k => stand(k, [{ b: 'suitM', tall: 2.72, wide: 0.86, x: -0.4, dye: '#3a3e4a', skin: '#e0b088', hair: '#3a2618' }, { b: 'jacketF', tall: 1.62, x: 0.52, turn: -0.3, dye: '#c8503a', skin: '#c89068' }]),
  ape: k => stand(k, [{ b: 'ape', tall: 1.1 }], '#7a6a48'), early: k => stand(k, [{ b: 'early', tall: 1.8, skin: '#7a4a2e', hair: '#1a120c' }], '#8a7048'),
  clay: k => stand(k, [{ b: 'tunicM', tall: 1.9, tone: (x, y, z) => shade('#b08a68', '#7a5c44', 0.45 + 0.7 * N(x, y, z, 5) + 0.3 * N(x, y, z, 30)) }], '#6a5a48', c => { const P = '#8a6a50'; for (let r = 0; r < 7; r++) for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.33, y = 1.52 - r * 0.068; for (const s of [1, -1]) c.brick([Math.sin(a) * 0.235, y, s * Math.cos(a) * 0.19 + 0.02], [0.062, 0.062, 0.016], shade(P, '#a07c5c', ((i * 3 + r * 5) % 7) / 7), 0.3, [0, s > 0 ? a : -a, 0]); } for (const s of [1, -1]) for (let r = 0; r < 4; r++) c.lathe([[0.075, 0], [0.085, -0.055]], P, [s * (0.235 + r * 0.02), 1.5 - r * 0.05, 0], [0, 0, s * 0.35], 18); c.lump([0.03, 1.95, -0.05], [0.06, 0.07, 0.06], () => 1, '#6a4e3a', 8); }),
};
export const person: Family = (k, [w]) => PEOPLE[w](k);
/** somebody of today to stand beside a thing, 1.75 units tall, his feet at 0 */
export const passerby = (k: Kit): THREE.Group | null => { const b = k.stock.body?.('jacketM'); if (!b) return null; const m = new THREE.Mesh(shape(k, b, { people: true, metres: true, skin: '#c08a5e', dye: '#e07a3a' }), clayStuff(k, 60, 0.03, 0.06)); m.rotation.y = 0.35; return group(m); };
