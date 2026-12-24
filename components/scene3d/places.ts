import { SCENERY } from '@/components/timeline3d/scenery';
import { forLines } from '@/components/timeline3d/shapes';
import * as K from './kit';
import { Kit, M } from './kit';
import { fbm, hex, mix, noise, smooth, type Air, type RGB, type World } from './world';

/* THE ELEVEN PLACES, one for each stage of the story; the names are those of the drawn scenes (data/scenes.json), which stay as they are
   and still show where there is no 3D. A place is: the air, the lie of the land, its colours, and what stands and moves there.
   Keep the middle ground (|x| < 8, y < 24) clear: that is where the player's pieces lie. */

export interface Place { id: string; air: Air; land: (x: number, y: number) => number; color: (x: number, y: number, h: number) => RGB; build: (w: World) => void }

const from = (id: string) => forLines(() => SCENERY.find(s => s.id === id)!.build()), k = () => new Kit();
/** mountains: from `y0` on, `h` high, `rough` many peaks */
const range = (x: number, y: number, y0: number, h: number, w: number, seed: number) => { const u = Math.abs(((fbm(x / w + seed, y / 160 + seed, 5) * 2) % 1) - 0.5) * 2; return smooth(y0, y0 + 70, y) * h * (0.25 + 0.95 * (1 - u) * fbm(x / (w * 1.7) + seed * 3, seed, 3) * 1.7); };
const bumps = (x: number, y: number, a = 0.5, w = 9) => (noise(x / w, y / w) - 0.5) * a * 2;
/** colour by height and steepness-like noise */
const pick = (x: number, y: number, a: RGB, b: RGB, w = 14) => mix(a, b, smooth(0.32, 0.68, fbm(x / w, y / w, 4)));
const clear = (x: number, y: number) => !(Math.abs(x + 1) < 9 && y < 26);
const mid = (x: number, y: number) => clear(x, y);

/* ---------- 1 the open savanna ---------- */
const savanna: Place = {
  id: 'savanna', air: { top: '#4f8fb8', low: '#ffd9a0', haze: '#f0c591', sun: '#ffb45e', at: [-9, 9], disc: 0.075, power: 1.9, fog: 170, cloud: 0.55, wind: 1.1 },
  land: (x, y) => bumps(x, y, 0.45, 11) + bumps(x, y, 0.12, 2.5) + smooth(60, 120, y) * 2 * fbm(x / 40, 3) + 1.5 * Math.exp(-(((x - 26) / 15) ** 2) - ((y - 58) / 12) ** 2) + range(x, y, 215, 10, 60, 2.2) + 50 * Math.exp(-(((x + 74) / 62) ** 2)) * smooth(250, 330, y) * (0.86 + 0.24 * fbm(x / 13, y / 20)),
  color: (x, y, h) => { const g = pick(x, y, hex('#c79a45'), hex('#a77a35')); const green = mix(g, hex('#7d8138'), 0.55 * smooth(0.5, 0.75, fbm(x / 22 + 9, y / 22))); const track = Math.exp(-(((x + 5 * Math.sin(y * 0.06)) / 1.5) ** 2)) * smooth(80, 10, y); return h > 26 ? mix(hex('#8b7a96'), hex('#ffffff'), smooth(36, 42, h + 6 * noise(x / 4, y / 4))) : h > 9 ? mix(green, hex('#8d7d80'), smooth(9, 22, h)) : mix(green, hex('#b98f5c'), track * 0.7); },
  build: w => {
    const A = from('acacia'), rock = from('rock');
    w.put(A, [{ x: -11, y: 27, s: 2.5, yaw: 0.6 }, { x: 17, y: 44, s: 2.3, yaw: 2 }, { x: 34, y: 66, s: 2.4, yaw: 4 }, { x: -30, y: 62, s: 2.5, yaw: 1 }, { x: 8, y: 92, s: 2.3, yaw: 5 }]).scatter(A, 34, [-150, 150, 95, 230], { s: [1.7, 2.6] });
    w.put(rock, [{ x: 13, y: 24, s: 1, yaw: 1 }, { x: 24, y: 55, s: 2.6, yaw: 0.4 }, { x: 28.5, y: 58, s: 3.4, yaw: 2.2, tall: 1.35 }, { x: -14, y: 20, s: 0.7, yaw: 3 }]).scatter(rock, 24, [-70, 70, 26, 110], { s: [0.4, 1.1] });
    w.scatter(K.tuft(), 900, [-60, 60, 11, 70], { near: 1.9, s: [0.7, 1.5], ok: (x, y) => y > 13 || Math.abs(x) > 4 }).scatter(K.tuft(9, 1.5, '#b99b4a', '#d6bf74'), 260, [-40, 40, 10.5, 34], { near: 1.4, ok: mid });
    w.herd(K.giraffe(), 4, { x: 15, y: 40, spread: [9, 5], speed: 0.8, span: 34, graze: 11, tall: 6, run: 3.5, s: [1.15, 1.6] }).herd(K.antelope(), 11, { x: -6, y: 54, spread: [20, 9], speed: 1, span: 60, way: -1, graze: 8 }).herd(K.zebra(), 7, { x: -20, y: 36, spread: [7, 5], speed: 0.8, span: 40, graze: 10, tall: 1.8 }).herd(K.elephant(), 5, { x: 10, y: 78, spread: [12, 5], speed: 0.7, span: 70, graze: 4, tall: 3.4, s: [0.6, 1.2], run: 2.5 });
    w.flock(K.bird('#2b2422', 1.5), 9, { x: 14, y: 90, z: 24, r: 17, speed: 5 }).flock(K.bird('#3a302a', 2), 4, { x: -26, y: 70, z: 19, r: 9, speed: 3.4 });
  },
};

/* ---------- 2 the camp at night ---------- */
const firecamp: Place = {
  id: 'firecamp', air: { top: '#0c1a3a', low: '#2f4a78', haze: '#2a3c62', sun: '#b9cdf2', at: [17, 21], disc: 0.05, power: 0.75, night: 1, fog: 120, cloud: 0.35, stars: 1, aurora: 0.85, wind: 0.6 },
  land: (x, y) => bumps(x, y, 0.4, 8) + bumps(x, y, 0.12, 2.2) + 2.2 * smooth(30, 60, y) * fbm(x / 22, y / 22) + range(x, y, 120, 74, 48, 5.1) + 0.9 * smooth(12, 24, Math.abs(x - 2)) * smooth(60, 20, y),
  color: (x, y, h) => { const s = smooth(0.42, 0.6, fbm(x / 9 + 4, y / 9) + smooth(4, 26, h) * 0.6 + smooth(26, 60, y) * 0.16), d = Math.hypot(x - 6, y - 27); return mix(mix(hex('#4b4a36'), hex('#6b5a3c'), smooth(9, 2, d)), hex('#dfe9f4'), s * smooth(4, 12, d)); },
  build: w => {
    const T = from('tent'), P = from('pine');
    w.put(T, [{ x: 13.5, y: 29, s: 1.5, yaw: -0.7 }, { x: 4, y: 37, s: 1.45, yaw: 0.2 }, { x: 19, y: 39, s: 1.35, yaw: -0.5 }, { x: -9, y: 33, s: 1.5, yaw: 0.9 }]).put(from('bonehut'), [{ x: 27, y: 48, s: 1.6, yaw: -0.4 }]);
    w.put(K.hearth(), [{ x: 6, y: 27 }]).put(K.flame(), [{ x: 6, y: 27, s: 1.5 }, { x: 6.15, y: 27.1, s: 1.1, yaw: 1 }]).fire(6, 27, 1, 3.6).smoke(6, 27, 1.4, { n: 11, r: 0.42, rise: 9, drift: 2 });
    w.put(K.flame(), [{ x: 27, y: 45, s: 0.8 }]).fire(27, 45, 0.8, 1.6);
    const spear = k().bar([0, 0, 0], [0.5, 0, 3], 0.06, '#7a5636').bar([0.5, 0, 3], [0.56, 0, 3.35], 0.13, '#cfc9ba', 0, 0.02); w.put(spear, [0, 1, 2, 3].map(i => ({ x: -13.6 + i * 0.5, y: 29.5 + i * 0.25, yaw: i * 0.25 })));
    const rack = k().bar([-1.3, 0, 0], [-1.3, 0, 1.7], 0.09, '#6b4a2e').bar([1.3, 0, 0], [1.3, 0, 1.7], 0.09, '#6b4a2e').bar([-1.5, 0, 1.6], [1.5, 0, 1.6], 0.07, '#6b4a2e'); for (let i = 0; i < 6; i++) rack.box(-1 + i * 0.4, 0, 0.95, 0.2, 0.05, 0.62, i % 2 ? '#8f4a35' : '#a35c40'); w.put(rack, [{ x: 0.4, y: 31, yaw: 0.25 }]);
    const cloth = ['#8a5a36', '#6e4a30', '#9c7648', '#5e4632'].map(hex); w.put(K.person('#9a6a48', 'spear'), [{ x: 9.2, y: 28.2, yaw: 1.9, tint: cloth[0] }]).put(K.person('#8a5c3c'), [{ x: 4, y: 28.6, yaw: -2.2, tint: cloth[1] }, { x: 7.6, y: 24.9, yaw: 0.6, tint: cloth[2], s: 0.72 }]).herd(K.person('#94654a', 'staff'), 2, { x: 0, y: 34, spread: [6, 2], speed: 0.6, span: 18, graze: 7, tall: 1.8, tints: cloth, run: 2 });
    w.put(P, [{ x: -15, y: 24, s: 2.7 }, { x: -18, y: 30, s: 3.1 }, { x: 22, y: 27, s: 2.8 }, { x: 27, y: 34, s: 3.2 }]).scatter(P, 210, [-130, 130, 46, 150], { s: [1.9, 3.4], ok: (x, y) => !(Math.abs(x) < 16 && y < 58) && fbm(x / 17, y / 17) > 0.4 });
    w.herd(K.mammoth(), 5, { x: -12, y: 62, spread: [11, 4], speed: 0.7, span: 60, graze: 5, tall: 3.6, s: [0.75, 1.25], run: 2.2 }).scatter(from('rock'), 20, [-50, 50, 18, 70], { s: [0.35, 0.9], ok: mid }).scatter(K.tuft(6, 0.7, '#6d6a4a', '#8a8760'), 260, [-34, 34, 11, 40], { near: 1.6, ok: mid });
  },
};

/* ---------- 3 the river village ---------- */
/* it comes down from the middle and swings away to the right: the bank in front, where the pieces lie, is dry */
const riverX = (y: number) => -3 + 7 * Math.sin(y * 0.045 + 0.4) + 0.02 * y * y * 0.12 + 17 * smooth(33, 13, y);
const rivervillage: Place = {
  id: 'rivervillage', air: { top: '#5aa3c9', low: '#e6f0dc', haze: '#cfe0d2', sun: '#fff0c8', at: [34, 34], power: 1.65, fog: 160, cloud: 0.8, wind: 0.8 },
  land: (x, y) => { const d = Math.abs(x - riverX(y)), w = 5.5 + 0.03 * y; return -1.5 + 1.75 * smooth(w - 1.5, w + 2.2, d) + bumps(x, y, 0.3, 7) * smooth(w, w + 6, d) + 2.2 * smooth(w + 10, w + 40, d) * fbm(x / 26, y / 26) + range(x, y, 170, 40, 70, 8.3) + smooth(80, 150, y) * 5 * fbm(x / 34 + 5, y / 60); },
  color: (x, y, h) => (h < 0.12 ? mix(hex('#8a7448'), hex('#c9ad74'), smooth(-0.9, 0.1, h)) : h > 13 ? pick(x, y, hex('#4d6b3d'), hex('#6f8f7a')) : pick(x, y, hex('#6f9440'), hex('#93a950'))),
  build: w => {
    w.water(-0.42, '#3c7f8c'); const R = from('roundmud'), O = from('oak3');
    w.put(R, [{ x: 13, y: 30, s: 1.35, yaw: -0.5 }, { x: 18.5, y: 35, s: 1.5, yaw: -0.7 }, { x: 13.5, y: 40, s: 1.3, yaw: -0.2 }, { x: 22, y: 44, s: 1.45, yaw: -0.8 }, { x: 26, y: 33, s: 1.35, yaw: -0.9 }]);
    // houses on posts, over the water
    const stilt = k(); for (const x of [-1.8, 0, 1.8]) for (const y of [-1.5, 1.5]) stilt.bar([x, y, -2.6], [x, y, 1.2], 0.2, '#5d4630'); stilt.box(0, 0, 1.1, 4.8, 4.2, 0.22, '#8a6640').box(0, 0.2, 1.3, 3.2, 2.9, 1.7, '#a98860').box(-0.2, -1.27, 1.3, 0.8, 0.1, 1.35, '#2c2017').gable(0, 0.2, 2.9, 4.2, 3.9, 1.9, '#a88d4e', '#8a6b48').bar([2.4, -1.4, 1.15], [3.8, -1.4, -0.4], 0.09, '#5d4630').bar([2.4, -0.9, 1.15], [3.8, -0.9, -0.4], 0.09, '#5d4630');
    for (let i = 0; i < 5; i++) stilt.bar([2.6 + i * 0.25, -1.4, 0.95 - i * 0.28], [2.6 + i * 0.25, -0.9, 0.95 - i * 0.28], 0.06, '#5d4630'); w.put(stilt, [{ x: -9, y: 33, z: 0, s: 1.15, yaw: 0.35 }, { x: -13, y: 44, z: 0, s: 1.2, yaw: 0.5 }, { x: 3.5, y: 58, z: 0, s: 1.25, yaw: -0.2 }]);
    const rack = k(); for (const x of [-1.4, 1.4]) rack.bar([x, 0, 0], [x, 0, 1.8], 0.09, '#6b4a2e'); rack.bar([-1.6, 0, 1.7], [1.6, 0, 1.7], 0.07, '#6b4a2e'); for (let i = 0; i < 7; i++) rack.ball(-1.2 + i * 0.4, 0, 1.38, 0.14, '#b9c3c4', 0, 2.1, 0.03, 1); w.put(rack, [{ x: 11, y: 25.5, yaw: -0.6 }]);
    // boats go down the stream, each with someone at the pole
    const boat = w.many(K.model(K.dugout()).geometry(), 3).live(), man = w.many(K.person('#8a5c3c', 'pole').geometry(), 3).live(); ['#a35c40', '#5d7a68', '#b08c4c'].forEach((c, i) => man.color(i, hex(c)));
    w.steps.push(t => { for (let i = 0; i < 3; i++) { const y = 20 + ((t * 0.7 + i * 33) % 100), x = riverX(y) + (i - 1) * 1.1, a = Math.atan2(-(riverX(y + 1) - riverX(y)), 1), z = -0.4 + Math.sin(t * 1.3 + i) * 0.05; boat.set(i, x, y, z, 1.15, a); man.set(i, x, y - 0.5, z + 0.2, 0.95, a + 2.6, 0, 1); } boat.touch(); man.touch(); });
    // a fish jumps
    const F = w.many(K.fish().geometry(), 2).live(); w.steps.push(t => { for (let i = 0; i < 2; i++) { const T = 5.5 + i * 2.3, q = (t + i * 3) % T, n = Math.floor((t + i * 3) / T), y = 19 + noise(n * 3.7, i) * 22, x = riverX(y) + (noise(n * 1.9, i + 5) - 0.5) * 6, u = q / 0.9; F.set(i, x + q * 1.4, y, u < 1 ? -0.5 + 4.4 * u * (1 - u) : -5, 1.2, -1.57, 0, 1); } F.touch(); });
    w.scatter(K.reed(), 190, [-40, 40, 12, 70], { near: 1.3, s: [0.8, 1.35], ok: (x, y) => { const h = Math.abs(x - riverX(y)) - 5.5 - 0.03 * y; return h > -0.9 && h < 0.8 && (Math.abs(x) > 5 || y > 26); } }).put(K.heron(), [{ x: riverX(24) + 6, y: 24, yaw: 1.4 }, { x: riverX(38) - 6.6, y: 38, yaw: -1.2 }]);
    w.put(O, [{ x: 19, y: 25, s: 2.1 }, { x: 31, y: 41, s: 2.4 }, { x: -22, y: 34, s: 2.3 }, { x: -19, y: 25, s: 2 }]).scatter(O, 110, [-130, 130, 52, 150], { s: [1.6, 2.7], ok: (x, y) => Math.abs(x - riverX(y)) > 14 && fbm(x / 20, y / 20) > 0.42 }).scatter(K.tuft(7, 0.6, '#6c8a3c', '#93a950'), 420, [-40, 40, 11, 50], { near: 1.6, ok: (x, y) => Math.abs(x - riverX(y)) > 8 }).scatter(K.flower('#f2d25c'), 70, [-20, 26, 14, 36], { ok: (x, y) => Math.abs(x - riverX(y)) > 9 }).scatter(K.flower('#e8e2f0'), 50, [-24, 26, 14, 40], { ok: (x, y) => Math.abs(x - riverX(y)) > 9 });
    const cloth = ['#b0643c', '#c9a860', '#6f8a76', '#8a5a48'].map(hex); w.herd(K.person('#8f6040'), 4, { x: 17, y: 32, spread: [5, 4], speed: 0.7, span: 9, graze: 6, tall: 1.8, tints: cloth, run: 2 }).put(K.hearth(), [{ x: 17, y: 29 }]).put(K.flame(), [{ x: 17, y: 29, s: 1.1 }]).fire(17, 29, 0.8, 0.9).smoke(17, 29, 1.2, { n: 9, r: 0.4, rise: 8 }).flock(K.bird('#f4f1ea', 1.2), 8, { x: 0, y: 70, z: 14, r: 14, speed: 5 });
  },
};

/* ---------- 4 the first fields ---------- */
const plot = (x: number, y: number) => { const a = 0.18, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a), i = Math.floor(u / 15), j = Math.floor(v / 11), k1 = noise(i * 7.1 + 3, j * 5.3), e = Math.min(u / 15 - i, 1 - (u / 15 - i)) * 15, f = Math.min(v / 11 - j, 1 - (v / 11 - j)) * 11; return { u, v, k: k1, edge: Math.min(e, f) }; };
const fields: Place = {
  id: 'fields', air: { top: '#4b93cf', low: '#f6e6bd', haze: '#e6dcb8', sun: '#ffe2a0', at: [-38, 30], power: 1.8, fog: 190, cloud: 0.95, wind: 1.3 },
  land: (x, y) => 0.4 * bumps(x, y, 1, 24) + 9 * smooth(45, 130, y) * fbm(x / 46 + 2, y / 80, 3) + range(x, y, 210, 30, 80, 1.7),
  color: (x, y, h) => { if (y > 160) return pick(x, y, hex('#6f8f4a'), hex('#8fa58a')); const p = plot(x, y), g = pick(x, y, hex('#7da045'), hex('#93ad55')); if (y < 27 && Math.abs(x + 1) < 10) return g; if (p.edge < 0.5) return mix(hex('#5f7a34'), g, 0.3); const f = Math.abs(((p.k > 0.5 ? p.u : p.v) * 0.72) % 1); return p.k < 0.3 ? mix(hex('#6b4a2c'), hex('#8f6a40'), f) : p.k < 0.55 ? mix(hex('#d9b24c'), hex('#b98e34'), f) : p.k < 0.75 ? mix(hex('#8fae48'), hex('#6f9238'), f) : mix(g, hex('#a8b860'), h * 0.02); },
  build: w => {
    const wheat = k(); for (let i = 0; i < 9; i++) { const x = ((i % 3) - 1) * 0.24 + (i % 2) * 0.07, y = (Math.floor(i / 3) - 1) * 0.24, d = (i % 4) * 0.03 - 0.045; wheat.bar([x, y, 0], [x + d, y, 0.85], 0.022, '#c9a23e', K.OWN.grass).bar([x + d, y, 0.82], [x + d * 1.8, y, 1.08], 0.07, '#e2bd58', K.OWN.grass, 0.03); }
    w.scatter(wheat, 1100, [-60, 60, 24, 78], { near: 1.15, s: [0.95, 1.2], ok: (x, y) => { const p = plot(x, y); return p.k >= 0.3 && p.k < 0.55 && p.edge > 0.6 && mid(x, y); } });
    w.put(from('longhouse'), [{ x: 15, y: 36, s: 1.35, yaw: -0.9 }, { x: 25, y: 46, s: 1.35, yaw: -0.75 }, { x: 11, y: 50, s: 1.3, yaw: -1.1 }]).put(from('mudblock'), [{ x: 31, y: 37, s: 1.1, yaw: -0.5 }]).put(from('haystack'), [{ x: 10.5, y: 27, s: 1.4 }, { x: 13, y: 28.5, s: 1.7 }, { x: -13, y: 34, s: 1.6 }, { x: -16, y: 36, s: 1.4 }, { x: -9, y: 47, s: 1.6 }]).put(from('dolmen'), [{ x: -24, y: 54, s: 1.9, yaw: 0.6 }]);
    const O = from('oak3'); w.put(O, [{ x: -20, y: 34, s: 2.4 }, { x: 21, y: 29, s: 2.2 }]).scatter(O, 90, [-140, 140, 60, 180], { s: [1.7, 2.7], ok: (x, y) => fbm(x / 22 + 3, y / 22) > 0.52 || plot(x, y).edge < 0.5 });
    // a yoke of oxen and the one who walks behind the plough
    const team = w.many(K.ox().geometry(), 2).live(), man = w.many(K.person('#8f6040', 'staff', 'straw').geometry(), 1).live(), pl = k().bar([0, 3.6, 0.95], [0, 0.2, 0.55], 0.1, '#6b4a2e').bar([0, 0.4, 0.6], [0, -0.7, 1.05], 0.09, '#6b4a2e').bar([0, 0.4, 0.6], [0, 0.75, -0.05], 0.12, '#4c4a48', 0, 0.04).bar([-0.75, 3.6, 1.35], [0.75, 3.6, 1.35], 0.11, '#6b4a2e'), P = w.many(K.model(pl).geometry(), 1).live(); man.color(0, hex('#b9563a'));
    w.steps.push(t => { const L = 34, q = (t * 0.75) % (L * 2), go = q < L ? 1 : -1, x = -17 + (go > 0 ? q : L * 2 - q), y = 38 + Math.floor((t * 0.75) / L) % 3 * 0.8, a = -go * 1.5708, z = w.land(x, y); team.set(0, x + go * 3.4, y - 0.55, z, 1, a, 0.5, 1, 0.1); team.set(1, x + go * 3.4, y + 0.55, z, 1, a, 0.5, 1, 0.4); P.set(0, x, y, z, 1, a); man.set(0, x - go * 1.2, y, z, 1, a, 0.55); team.touch(); P.touch(); man.touch(); });
    const cloth = ['#c9a05a', '#7f8f5a', '#a85a40'].map(hex); w.put(K.person('#8a5c3c', 'hoe', 'straw'), [{ x: 9, y: 33, yaw: 1.2, tint: cloth[0] }, { x: -11, y: 29, yaw: -1.4, tint: cloth[1] }, { x: 5, y: 44, yaw: 0.4, tint: cloth[2] }]).herd(K.sheep(), 12, { x: -14, y: 60, spread: [10, 5], speed: 0.5, span: 26, graze: 10, tall: 1.1 }).herd(K.sheep(), 5, { x: 17, y: 24.5, spread: [4, 2], speed: 0.4, span: 6, graze: 12, tall: 1.1 });
    w.smoke(15, 36.5, 5.6, { n: 9, r: 0.4, rise: 7 }).smoke(25, 46.5, 5.6, { n: 8, r: 0.4, rise: 7 }).flock(K.bird('#2d2620', 1.1), 12, { x: 4, y: 66, z: 15, r: 13, speed: 6 }).scatter(K.tuft(7, 0.55, '#6f8f3c', '#9cb35a'), 380, [-34, 34, 11, 40], { near: 1.5, ok: (x, y) => plot(x, y).k > 0.55 || (y < 27 && Math.abs(x) < 12) }).scatter(K.flower('#d8503a'), 90, [-22, 22, 12, 40], { ok: (x, y) => plot(x, y).edge < 1.2 || y < 26 });
    const fence = k(); for (let i = 0; i < 6; i++) fence.bar([i * 1.5, 0, 0], [i * 1.5, 0, 1], 0.11, '#7a5636'); fence.bar([-0.2, 0, 0.8], [7.7, 0, 0.8], 0.07, '#8a6640').bar([-0.2, 0, 0.45], [7.7, 0, 0.45], 0.07, '#8a6640'); w.put(fence, [{ x: 13, y: 22.5, yaw: 0.1 }, { x: 20.5, y: 23.2, yaw: 0.1 }]);
  },
};

/* ---------- 5 the ancient city ---------- */
const ancientcity: Place = {
  id: 'ancientcity', air: { top: '#4a93c4', low: '#f8dcae', haze: '#ecd2a6', sun: '#ffd795', at: [42, 26], power: 1.95, fog: 210, pave: [1.05, 1.6, 4.6, 90], cloud: 0.4, wind: 0.7 },
  land: (x, y) => bumps(x, y, 0.16, 12) + smooth(20, 34, y) * 0.4 + 7 * Math.exp(-(((x + 24) / 20) ** 2) - ((y - 92) / 22) ** 2) + range(x, y, 220, 26, 70, 4.4),
  color: (x, y, h) => { const s = pick(x, y, hex('#d9b57c'), hex('#c49c62')); if (y > 200) return mix(hex('#b58a62'), hex('#a98a80'), smooth(4, 24, h)); const road = Math.abs(x - 1 - 0.02 * y) < 3.4 + 0.02 * y; if (!road) return mix(s, hex('#8f9a4e'), 0.5 * smooth(0.58, 0.72, fbm(x / 12, y / 12 + 8))); return pick(x, y, hex('#d0bc94'), hex('#b09a74'), 7); },
  build: w => {
    w.put(from('ziggurat'), [{ x: -24, y: 92, s: 2.4, yaw: 0.25 }]).put(from('columns'), [{ x: 19, y: 58, s: 1.25, yaw: 1.15 }]).put(from('greatpyramid'), [{ x: 78, y: 250, s: 1.2, yaw: 0.5 }]).put(from('aqueduct'), [{ x: 30, y: 116, s: 1.15, yaw: 1.5708 + 0.2 }]);
    const V = from('villa'), B = from('mudblock'), In = from('insula'), P = from('palm');
    w.put(B, [{ x: 14.5, y: 30, s: 1.05, yaw: 1.25 }, { x: 22, y: 34, s: 1.1, yaw: 1.4 }, { x: -13, y: 32, s: 1.1, yaw: -1.2 }, { x: -20, y: 38, s: 1.15, yaw: -1.4 }, { x: -12.5, y: 45, s: 1.1, yaw: -1.1 }, { x: -27, y: 48, s: 1.2, yaw: -1.5 }]).put(V, [{ x: 13, y: 43, s: 1.05, yaw: 1.4 }, { x: -13, y: 58, s: 1.1, yaw: -1.5 }, { x: 30, y: 44, s: 1.1, yaw: 1.2 }, { x: -24, y: 62, s: 1.1, yaw: -1.2 }]).put(In, [{ x: -10, y: 74, s: 1, yaw: -1.57 }, { x: 12, y: 80, s: 1, yaw: 1.57 }, { x: 36, y: 74, s: 1.1, yaw: 1.4 }]).scatter(B, 60, [-120, 120, 90, 190], { s: [1, 1.5], ok: x => Math.abs(x) > 9 && Math.abs(x + 24) > 24 });
    w.put(P, [{ x: 9.4, y: 25, s: 1.7 }, { x: -10, y: 26, s: 1.8, yaw: 1 }, { x: 18, y: 25.5, s: 1.5, yaw: 2 }, { x: -17.5, y: 28, s: 1.6, yaw: 3 }, { x: 8.4, y: 38, s: 1.6, yaw: 4 }, { x: -8.6, y: 39, s: 1.7, yaw: 5 }]).scatter(P, 46, [-90, 90, 46, 150], { s: [1.4, 2], ok: x => Math.abs(x) > 8 });
    // market stalls with striped awnings, jars
    const stall = (c: string) => { const b = k(); for (const x of [-1.2, 1.2]) for (const y of [-0.8, 0.8]) b.bar([x, y, 0], [x, y, y < 0 ? 1.9 : 2.3], 0.08, '#6b4a2e'); for (let i = 0; i < 6; i++) b.quad([-1.4 + i * 0.467, -1, 1.85], [-1.4 + (i + 1) * 0.467, -1, 1.85], [-1.4 + (i + 1) * 0.467, 1, 2.35], [-1.4 + i * 0.467, 1, 2.35], i % 2 ? '#efe2c4' : c); b.box(0, 0, 0, 2.3, 1.2, 0.85, '#8a6640'); for (let i = 0; i < 7; i++) b.ball(-0.9 + i * 0.3, -0.2 + (i % 2) * 0.3, 0.97, 0.15, ['#d8803a', '#8fae48', '#a53c30'][i % 3], 0, 1, 0.03, 1); return b; };
    w.put(stall('#b0432e'), [{ x: 10.5, y: 31, yaw: 1.1 }]).put(stall('#3f7f8a'), [{ x: 9.6, y: 35.4, yaw: 1.2 }]).put(stall('#c98a2c'), [{ x: -9.4, y: 34, yaw: -1.2 }]);
    const jar = k().cyl(0, 0, 0, 0.16, 0.32, 0.4, '#b8683c', 0, 10, false).cyl(0, 0, 0.4, 0.32, 0.13, 0.34, '#b8683c', 0, 10, false).cyl(0, 0, 0.74, 0.17, 0.19, 0.1, '#8f4a2a', 0, 10); w.put(jar, [[12, 28.2], [12.7, 28.7], [12.2, 29.2], [-8.8, 30.6], [-9.5, 31], [-8.9, 31.6]].map(([x, y], i) => ({ x, y, s: 1 + (i % 3) * 0.2 })));
    const cloth = ['#e9dfc6', '#b8463a', '#3f6f8f', '#d8a24a', '#efe6d2', '#7f8f5a'].map(hex); w.herd(K.person('#9a6a44'), 9, { x: 1, y: 40, spread: [3, 9], speed: 0.8, span: 7, graze: 5, tall: 1.8, tints: cloth, run: 2.4 }).herd(K.person('#7f5234', 'staff'), 5, { x: 2, y: 60, spread: [4, 8], speed: 0.7, span: 10, graze: 4, tints: cloth, tall: 1.8 }).herd(K.camel(), 5, { x: -6, y: 30, spread: [9, 1.6], speed: 0.75, span: 42, graze: 2, tall: 2.5, run: 2.6 }).smoke(-24, 92, 26, { n: 10, r: 1.4, rise: 14, drift: 6 }).flock(K.bird('#f1ead8', 1.1), 12, { x: 8, y: 70, z: 20, r: 15, speed: 6 });
  },
};

/* ---------- 6 the trading harbour ---------- */
const quayY = (x: number) => 27 + 0.12 * x; // the shore runs across; the sea lies beyond
const harbor: Place = {
  id: 'harbor', air: { top: '#1f74bd', low: '#bfe0ee', haze: '#a9cfe0', sun: '#fff0cc', at: [36, 30], power: 1.9, fog: 300, pave: [1.35, 0, 200, 40], cloud: 0.75, wind: 1.2 },
  land: (x, y) => { const sea = smooth(quayY(x), quayY(x) + 0.7, y), cape = 9 * Math.exp(-(((x + 62) / 26) ** 2) - ((y - 96) / 20) ** 2) + 16 * Math.exp(-(((x - 88) / 42) ** 2) - ((y - 150) / 26) ** 2) * (0.7 + 0.5 * fbm(x / 14, y / 14)), arm = 2.6 * smooth(20, 27, x) * smooth(66, 58, y); return 0.5 + bumps(x, y, 0.1, 8) - 3.4 * sea + Math.max(0, cape) * sea + arm * sea + range(x, y, 270, 22, 80, 6.6) * sea; },
  color: (x, y, h) => (y < quayY(x) + 0.6 ? pick(x, y, hex('#c6b592'), hex('#ab9a78'), 9) : h < 0.4 ? hex('#d6bd88') : pick(x, y, hex('#8f9a58'), hex('#a88f5c'))),
  build: w => {
    w.water(-0.55, '#1f6f9c', [-500, 20, 500, 480]); const quay = k(); for (let i = 0; i < 40; i++) quay.box(-60 + i * 3, (-60 + i * 3) * 0.12 + 27.4, -2.4, 2.9, 1, 3.05, i % 2 ? '#a3957a' : '#b3a588'); w.put(quay, [{ x: 0, y: 0, z: 0 }]);
    const pier = k(); for (let i = 0; i < 16; i++) pier.box(0, i * 1.1, 0.35, 2.6, 1, 0.16, i % 2 ? '#8a6640' : '#7a5636'); for (let i = 0; i < 6; i++) for (const s of [-1.2, 1.2]) pier.bar([s, i * 3.2 + 0.4, -3], [s, i * 3.2 + 0.4, 1.05], 0.24, '#54402c'); w.put(pier, [{ x: 10, y: 28.4, z: 0, yaw: 0.05 }, { x: -13, y: 25.6, z: 0, yaw: 0.02 }]);
    w.put(K.sailer(), [{ x: 14.6, y: 37, z: -0.75, s: 1.2, yaw: 0.2 }]).put(K.sailer('#d9c79a', '#3f6f8f'), [{ x: -17.5, y: 36, z: -0.75, s: 1.1, yaw: -0.25 }]).line(K.sailer('#efe4c8', '#b0432e'), 3, { from: -90, to: 90, y: 74, z: -0.75, speed: 1.5, s: 1.25, bob: 0.14 }).line(K.sailer('#e8dcbf', '#c98a2c'), 3, { from: -150, to: 150, y: 132, z: -0.75, speed: -1.7, s: 1.5, bob: 0.14 }).line(K.dugout(), 3, { from: -40, to: 40, y: 48, z: -0.52, speed: 0.8, s: 1.2, bob: 0.08 });
    w.put(from('firelight'), [{ x: -58, y: 96, s: 0.95, yaw: 0.3 }]).put(from('villa'), [{ x: 22, y: 24, s: 1.05, yaw: 1.2 }, { x: 29, y: 31, s: 1.1, yaw: 1.3 }, { x: 34, y: 42, s: 1.1, yaw: 1.4 }, { x: 31, y: 54, s: 1.1, yaw: 1.5 }]).put(from('flatmud'), [{ x: 27, y: 45, s: 1, yaw: 1.3 }, { x: -24, y: 22.4, s: 1.1, yaw: -0.8 }]).put(from('palm'), [{ x: 18.4, y: 22.5, s: 1.6 }, { x: -18.6, y: 21, s: 1.7, yaw: 2 }, { x: 24, y: 38, s: 1.5, yaw: 1 }]).scatter(from('villa'), 26, [50, 130, 128, 172], { s: [1.1, 1.5], ok: (x, y) => w.land(x, y) > 2 }).scatter(from('cypress'), 40, [44, 130, 126, 176], { s: [1.6, 2.4], ok: (x, y) => w.land(x, y) > 1 });
    const crate = k().box(0, 0, 0, 0.9, 0.9, 0.8, '#a07a4c').bar([-0.45, -0.46, 0.06], [0.45, -0.46, 0.74], 0.07, '#6b4a2e').bar([-0.45, -0.46, 0.4], [0.45, -0.46, 0.4], 0.06, '#6b4a2e'), jar = k().cyl(0, 0, 0, 0.1, 0.3, 0.5, '#b8683c', 0, 10, false).cyl(0, 0, 0.5, 0.3, 0.1, 0.36, '#b8683c', 0, 10, false).cyl(0, 0, 0.86, 0.12, 0.15, 0.16, '#8f4a2a', 0, 10), sack = k().ball(0, 0, 0.32, 0.42, '#cdb98c', 0, 0.85, 0.06, 1);
    w.put(crate, [[12.5, 24.6, 0], [13.5, 24.9, 0], [12.9, 24.8, 0.8], [14.6, 25.3, 0], [-10.6, 23.2, 0], [-11.6, 23, 0]].map(([x, y, z]) => ({ x, y, z: w.land(x, y) + z, yaw: x }))).put(jar, [[10.6, 23.4], [11.2, 23.9], [11.8, 23.3], [-9, 22], [-9.6, 22.5]].map(([x, y]) => ({ x, y, s: 1.05 }))).put(sack, [[15.8, 25], [16.4, 25.4], [16, 25.7], [-12.7, 23.4]].map(([x, y], i) => ({ x, y, yaw: i })));
    const cloth = ['#e9dfc6', '#b8463a', '#3f6f8f', '#c9a05a'].map(hex); w.herd(K.person('#8f6040'), 6, { x: 4, y: 24.6, spread: [12, 0.9], speed: 0.8, span: 20, graze: 4, tall: 1.8, tints: cloth, run: 2.2 }).put(K.person('#7f5234', 'pole', 'straw'), [{ x: 10.4, y: 42, z: 0.5, yaw: -0.5, tint: cloth[0] }]).flock(K.bird('#ffffff', 1.3), 11, { x: 6, y: 46, z: 11, r: 11, speed: 5 }).flock(K.bird('#ffffff', 1.3), 6, { x: -24, y: 60, z: 15, r: 12, speed: 4.5 });
  },
};

/* ---------- 7 the forge valley ---------- */
const brookX = (y: number) => -10 + 5 * Math.sin(y * 0.07);
const forge: Place = {
  id: 'forge', air: { top: '#5b7fae', low: '#ffcfa0', haze: '#d8bfae', sun: '#ffb878', at: [-24, 15], power: 1.6, night: 0.25, fog: 170, cloud: 0.85, wind: 0.9 },
  land: (x, y) => { const d = Math.abs(x - brookX(y)); return -0.75 + 0.95 * smooth(1.8, 4, d) + bumps(x, y, 0.3, 8) * smooth(3, 8, d) + 12 * smooth(14, 62, Math.abs(x - 4)) * fbm(x / 30, y / 40 + 2) * smooth(16, 40, y) + 21 * Math.exp(-(((x - 36) / 17) ** 2) - ((y - 96) / 18) ** 2) + range(x, y, 150, 62, 56, 9.4); },
  color: (x, y, h) => (h > 40 ? mix(hex('#7d7a86'), hex('#f4f1f0'), smooth(42, 58, h + 8 * noise(x / 5, y / 5))) : h > 20 ? pick(x, y, hex('#5f6b48'), hex('#7d7a78')) : h < -0.2 ? hex('#7a6a4c') : mix(pick(x, y, hex('#64823c'), hex('#839248')), pick(x, y, hex('#a08358'), hex('#8a6f4a'), 3), smooth(2.3, 1.1, Math.abs(x - 6 - 0.03 * y)))),
  build: w => {
    w.water(-0.42, '#3a6f7f', [-40, 7, 40, 150]);
    // the forge: open to the front, a hearth inside, a wide chimney; the hammer is driven by the wheel
    const F = k().box(0, 1.8, 0, 6.4, 0.5, 3, '#8c867a').box(-3, 0, 0, 0.5, 3.8, 3, '#a9a294').box(3, 0.6, 0, 0.5, 2.6, 3, '#a9a294').gable(0, 0, 2.9, 7.4, 5, 2.4, '#4d5158', '#6f5238').box(1.7, 1.2, 0, 2, 1.4, 1.1, '#8c867a').box(1.7, 1.3, 1.1, 1.7, 1.1, 5.6, '#74402f', 0, 0.72).box(-1.2, -0.2, 0, 0.6, 0.5, 0.6, '#6f5238').box(-1.2, -0.2, 0.6, 0.85, 0.32, 0.26, '#3e4146').bar([-2.8, -1.9, 0], [-2.8, -1.9, 2.9], 0.24, '#46362a').bar([2.8, -1.9, 0], [2.8, -1.9, 2.9], 0.24, '#46362a').box(1.7, 0.62, 1.12, 1.1, 0.2, 0.36, '#ff8a2c', M.fire);
    w.put(F, [{ x: 13.4, y: 30, s: 1.25, yaw: -0.35 }]).fire(14.6, 29, 1.6, 2.6).smoke(16.1, 31, 8.8, { n: 14, r: 0.7, rise: 11, drift: 4 }).put(K.flame(), [{ x: 15.3, y: 30.5, z: 1.5, s: 0.9 }]);
    const wheel = k(); for (let i = 0; i < 14; i++) { const a = i * 0.4488, c = a + 0.4488; for (const x of [-0.5, 0.5]) wheel.bar([x, Math.cos(a) * 2, Math.sin(a) * 2], [x, Math.cos(c) * 2, Math.sin(c) * 2], 0.16, '#54402c'); wheel.quad([-0.5, Math.cos(a) * 1.6, Math.sin(a) * 1.6], [0.5, Math.cos(a) * 1.6, Math.sin(a) * 1.6], [0.5, Math.cos(a) * 2.3, Math.sin(a) * 2.3], [-0.5, Math.cos(a) * 2.3, Math.sin(a) * 2.3], '#7a5636'); if (i % 2) wheel.bar([0, 0, 0], [0, Math.cos(a) * 2, Math.sin(a) * 2], 0.12, '#6b4a2e'); }
    const mill = new K.Model().add(k().box(3, 0, -0.4, 4, 5, 4.4, '#a99776', M.house).gable(3, 0, 4, 4.8, 5.8, 2.8, '#6e3f2b', '#d6c8a4').bar([-0.8, 0, 1.6], [1.2, 0, 1.6], 0.2, '#46362a')).add(wheel, K.LIMB.wheel, [0, 0, 0]);
    for (let i = 0; i < mill.p.length; i += 3) if (mill.l[(i / 3) * 4] >= 5) mill.p[i + 2] += 1.6; for (let i = 0; i < mill.l.length; i += 4) if (mill.l[i] >= 5) mill.l[i + 3] = 1.6; w.put(mill, [{ x: brookX(37) + 2.2, y: 37, z: 0, s: 1.1, yaw: 0.2, gait: 0.32 }]);
    w.put(from('timbered'), [{ x: 22, y: 36, s: 1.1, yaw: -0.5 }, { x: 12, y: 44, s: 1.05, yaw: -1.1 }, { x: 19, y: 50, s: 1.1, yaw: -0.8 }, { x: -19, y: 46, s: 1.1, yaw: 0.9 }]).put(from('cottage'), [{ x: 27, y: 47, s: 1.15, yaw: -0.4 }, { x: -17, y: 32, s: 1.1, yaw: 0.8 }, { x: 11, y: 58, s: 1.1, yaw: -1 }]).put(from('church'), [{ x: 22, y: 66, s: 1.3, yaw: 0.6 }]).put(from('castle'), [{ x: 36, y: 96, s: 1.35 }]).put(from('windmill'), [{ x: -27, y: 58, s: 1.35, yaw: 0.4 }]);
    const P = from('pine2'), O = from('oak3'); w.scatter(P, 230, [-130, 130, 48, 190], { s: [1.7, 3], ok: (x, y) => Math.abs(x - 6) > 14 && Math.hypot(x - 36, y - 96) > 17 && fbm(x / 20, y / 20) > 0.4 }).put(O, [{ x: -14.5, y: 24, s: 2 }, { x: 21, y: 26, s: 2.2 }]).put(P, [{ x: 26, y: 29, s: 2.7 }, { x: 29.5, y: 33, s: 3.1 }, { x: -21, y: 28, s: 3 }]);
    const cloth = ['#6b4a34', '#a53c30', '#4f6f7f', '#b08c4c'].map(hex); w.put(K.person('#a87352', 'hoe', 'cap'), [{ x: 11.2, y: 28.3, yaw: 0.3, tint: cloth[0] }]).herd(K.person('#a87352'), 4, { x: 8, y: 36, spread: [2.5, 6], speed: 0.7, span: 7, graze: 5, tints: cloth, tall: 1.8, run: 2.2 }).line(K.cartModel(), 1, { from: -30, to: 36, y: 25.4, speed: 0.9, gait: 0.8 }).line(K.horse(), 1, { from: -30, to: 36, y: 25.4, speed: 0.9, gait: 0.62, jump: 0 });
    w.smoke(12.4, 44.6, 7.6, { n: 7, r: 0.34, rise: 6 }).smoke(27, 48.4, 6.6, { n: 7, r: 0.34, rise: 6 }).scatter(K.tuft(7, 0.6, '#5f7a38', '#8a9a4c'), 420, [-34, 34, 11, 44], { near: 1.6, ok: (x, y) => Math.abs(x - brookX(y)) > 3.6 && Math.abs(x - 6) > 2 }).scatter(from('rock'), 22, [-26, 26, 14, 50], { s: [0.25, 0.7], ok: (x, y) => Math.abs(Math.abs(x - brookX(y)) - 3.2) < 1.2 }).herd(K.deer(), 5, { x: -24, y: 40, spread: [6, 4], speed: 0.7, span: 14, graze: 9, tall: 1.9 }).flock(K.bird('#2a2523', 1.2), 7, { x: 32, y: 84, z: 36, r: 11, speed: 5 });
  },
};

/* ---------- 8 the observatory ---------- */
const observatory: Place = {
  id: 'observatory', air: { top: '#0f1c4a', low: '#6a5a9a', haze: '#463f78', sun: '#d9d2ff', at: [-22, 24], disc: 0.045, power: 0.8, night: 0.9, fog: 180, cloud: 0.3, stars: 1.6, wind: 0.6 },
  land: (x, y) => bumps(x, y, 0.3, 9) + 7.4 * Math.exp(-(((x - 13) / 14) ** 2) - ((y - 46) / 12) ** 2) + 5 * smooth(60, 120, y) * fbm(x / 40, y / 60) + range(x, y, 200, 34, 74, 3.9),
  color: (x, y) => { const path = smooth(1.7, 0.6, Math.abs(x - 9 - 3 * Math.sin(y * 0.16))) * smooth(48, 42, y); return mix(pick(x, y, hex('#4f6f4a'), hex('#6f8658')), hex('#a99b80'), path); },
  build: w => {
    w.sparks(38, [-16, 18, 12.5, 40], '#e9f29a');
    const D = new K.Model().add(k().cyl(0, 0, 0, 4.4, 4.4, 3.6, '#d8cfb8', M.house, 20, false).cyl(0, 0, 3.6, 4.7, 4.7, 0.4, '#b9ae97', 0, 20).box(0, -4.4, 0, 1.6, 0.5, 2.4, '#4a3a30').box(0, -4.6, 2.4, 2, 0.6, 0.3, '#b9ae97')).add(k().dome(0, 0, 4, 4.3, 4.1, '#4f8f8f', 0, 22, 7).box(-0.62, -1.7, 4.3, 0.16, 5.6, 3.9, '#3d6f70', 0, 0.55).box(0.62, -1.7, 4.3, 0.16, 5.6, 3.9, '#3d6f70', 0, 0.55).bar([0, -0.6, 5.4], [0, -5.6, 8.6], 0.85, '#c9a24a', 0, 0.62).bar([0, -5.5, 8.54], [0, -5.9, 8.8], 0.78, '#e2c478', 0, 0.78).box(0, -2.9, 4.8, 1, 3.2, 2.4, '#15121d'));
    w.put(D, [{ x: 13, y: 46, s: 1.3, yaw: 0.35, z: w.land(13, 46) - 0.5 }]).put(from('brickdome'), [{ x: -34, y: 104, s: 1.5, yaw: 0.2 }]).put(from('townhouse'), [{ x: -14, y: 74, s: 1.1, yaw: 0.2 }, { x: -20, y: 78, s: 1.1, yaw: 0.1 }, { x: -8, y: 80, s: 1.1 }, { x: -26, y: 72, s: 1.15, yaw: 0.3 }, { x: 0, y: 84, s: 1.1, yaw: -0.2 }]).scatter(from('gabled'), 44, [-90, 40, 88, 140], { s: [1.05, 1.4] }).put(from('cathedral'), [{ x: 4, y: 122, s: 1.4, yaw: 0.4 }]);
    const C = from('cypress'); w.put(C, [{ x: 7.6, y: 27, s: 1.7 }, { x: 11.4, y: 29, s: 1.9 }, { x: 8, y: 34, s: 1.7 }, { x: 13, y: 36, s: 1.8 }, { x: 27, y: 42, s: 2 }, { x: 25, y: 37, s: 1.8 }, { x: -13, y: 27, s: 2 }, { x: -16, y: 31, s: 2.2 }, { x: -19, y: 29, s: 2 }]).scatter(from('oak3'), 60, [-120, 120, 56, 180], { s: [1.6, 2.4], ok: x => x < -30 || x > 34 });
    // a telescope on its stand, somebody looking, a globe of rings
    const tele = k().bar([0, 0, 1.45], [0.5, 0.42, 0], 0.08, '#6b4a2e').bar([0, 0, 1.45], [-0.5, 0.42, 0], 0.08, '#6b4a2e').bar([0, 0, 1.45], [0, -0.6, 0], 0.08, '#6b4a2e').bar([0.25, -0.95, 1.2], [-0.5, 1.5, 2.35], 0.2, '#c9a24a', 0, 0.3); w.put(tele, [{ x: 11.2, y: 24.4, s: 1.25, yaw: 0.2 }]).put(K.person('#b98a68', undefined, 'cap'), [{ x: 11.7, y: 22.9, yaw: 0.35, tint: hex('#5a3f6f') }, { x: 14.2, y: 24.6, yaw: 1.4, tint: hex('#7f3a34') }]);
    const rings = k().cyl(0, 0, 0, 0.5, 0.35, 0.5, '#b9ae97', 0, 12).bar([0, 0, 0.5], [0, 0, 1.2], 0.12, '#8f6a34').ball(0, 0, 2.1, 0.24, '#4f8fbf', 0, 1, 0.02, 2); for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const a = i * 0.2417, b = a + 0.2417, q = 0.95 - r * 0.1, P = (t: number): [number, number, number] => (r === 0 ? [Math.cos(t) * q, 0, 2.1 + Math.sin(t) * q] : r === 1 ? [0, Math.cos(t) * q, 2.1 + Math.sin(t) * q] : [Math.cos(t) * q, Math.sin(t) * q * 0.92, 2.1 + Math.sin(t) * q * 0.4]); rings.bar(P(a), P(b), 0.07, '#d2ab52'); } w.put(rings, [{ x: -10.4, y: 23.5, s: 1.15, yaw: 0.5 }]);
    w.fire(13, 41, w.land(13, 41) + 2.4, 1.1, '#ffb45e').fire(-14, 72, 3, 1.6, '#ffb45e').scatter(K.tuft(7, 0.5, '#4d6a44', '#6f8a58'), 420, [-34, 34, 11, 44], { near: 1.6, ok: x => Math.abs(x - 9) > 1.5 }).flock(K.bird('#1b1826', 0.8), 7, { x: 14, y: 42, z: 17, r: 7, speed: 6 }).herd(K.deer(), 3, { x: -16, y: 40, spread: [5, 3], speed: 0.5, span: 10, graze: 14, tall: 1.9 });
    // a shooting star now and then
    const S = w.many(K.model(k().bar([0, 0, 0], [0, -15, 0], 0.42, '#fff6d8', K.OWN.glow, 0.02)).geometry(), 1).live(); w.steps.push(t => { const n = Math.floor(t / 7), q = (t - n * 7) / 0.9, x = -60 + noise(n * 3.1, 1) * 150; S.set(0, x + q * 34, 230, 96 - q * 22 + noise(n, 4) * 14, q < 1 ? 1 : 0.0001, -2.1, 0, 1); S.touch(); });
  },
};

/* ---------- 9 the industrial age ---------- */
const canal = (x: number) => 31 + 1.5 * Math.sin(x * 0.05);
const industry: Place = {
  id: 'industry', air: { top: '#6f7f98', low: '#f2b98a', haze: '#c9a288', sun: '#ff9d5c', at: [-15, 10], disc: 0.07, power: 1.4, night: 0.35, fog: 125, pave: [0.7, 0, 200, 27], cloud: 1.05, wind: 1.4 },
  land: (x, y) => { const d = Math.abs(y - canal(x)); return -1.3 + 1.6 * smooth(2.6, 3.3, d) + bumps(x, y, 0.14, 9) * smooth(4, 9, d) + 9 * smooth(80, 150, y) * fbm(x / 40, y / 70) + range(x, y, 210, 18, 80, 7.7); },
  color: (x, y, h) => (h < 0.1 ? hex('#6b5f52') : Math.abs(y - canal(x)) < 5 ? mix(hex('#8d7f70'), hex('#6f6358'), noise(Math.floor(x * 1.2) * 2.1, Math.floor(y * 1.4) * 3.7)) : y < 28 ? pick(x, y, hex('#7d7460'), hex('#8f8462'), 6) : pick(x, y, hex('#77744e'), hex('#6b5f4c'))),
  build: w => {
    // the works' own siding, let into the stones
    const siding = k(); for (let i = 0; i < 34; i++) siding.box(-25.5 + i * 1.55, 0, 0.02, 0.34, 2.3, 0.05, i % 2 ? '#4d3a2c' : '#594433'); for (const y of [-0.72, 0.72]) siding.box(0, y, 0.07, 54, 0.11, 0.11, '#8d8f96'); w.put(siding, [{ x: 0, y: 19.6, z: Math.max(w.land(-12, 19.6), w.land(0, 19.6), w.land(12, 19.6)) + 0.02 }]);
    w.water(-0.75, '#4a5f63', [-200, 24, 200, 40]);
    const Fa = from('chimney'); w.put(Fa, [{ x: 17, y: 50, s: 1.1, yaw: 0.12 }, { x: 37, y: 58, s: 1.2, yaw: -0.1 }, { x: -20, y: 62, s: 1.15, yaw: 0.2 }, { x: 4, y: 84, s: 1.2 }, { x: -42, y: 78, s: 1.2, yaw: 0.3 }, { x: 60, y: 90, s: 1.3 }]);
    for (const [x, y, s] of [[17, 50, 1.1], [37, 58, 1.2], [-20, 62, 1.15], [4, 84, 1.2], [-42, 78, 1.2]]) w.smoke(x + 6.2 * s, y + 4 * s, 17.2 * s, { n: 12, r: 1.1, rise: 13, drift: 10 });
    w.put(from('gasholder'), [{ x: -33, y: 52, s: 1.3 }]).put(from('terrace'), [{ x: 26, y: 37.5, s: 1.05, yaw: 1.5708 }, { x: 33, y: 38, s: 1.05, yaw: 1.5708 }, { x: 19.2, y: 37.4, s: 1.05, yaw: 1.5708 }, { x: -13, y: 39, s: 1.05, yaw: 1.5708 }, { x: -20, y: 39.4, s: 1.05, yaw: 1.5708 }, { x: -27, y: 39.4, s: 1.05, yaw: 1.5708 }]).scatter(from('oldshops'), 34, [-110, 110, 98, 150], { s: [1.1, 1.5] }).put(from('church'), [{ x: -8, y: 76, s: 1.5, yaw: 0.4 }]).put(from('irontower'), [{ x: 84, y: 190, s: 1.35 }]);
    // the viaduct, and the train that crosses it
    w.put(forLines(() => k().arcade(0, 0, 0, 150, 2.6, 6.4, 19, '#8d4a35', 'x').box(0, 0, 6.4, 152, 3, 0.4, '#a9a294').box(0, -1.4, 6.8, 152, 0.22, 0.6, '#8c867a').box(0, 1.4, 6.8, 152, 0.22, 0.6, '#8c867a')), [{ x: 0, y: 66, z: 0 }]).line(from('steamtrain'), 1, { from: -120, to: 120, y: 66, z: 6.85, speed: 6.5, s: 1, gait: 0, faces: Math.PI });
    const puff = w.many(K.model(K.puffball()).geometry(), 12).live(); for (let i = 0; i < 12; i++) puff.color(i, hex('#e9e4dc')); w.steps.push(t => { for (let i = 0; i < 12; i++) { const age = ((t * 0.5 + i / 12) % 1), born = t - age * 2, x = ((((born * 6.5) % 240) + 240) % 240) - 120 + 4; puff.set(i, x + age * 1.4, 66, 10.6 + age * 4, 0.35 + age * 1.5 * (1 - age * 0.5), i, 0, 0.85); } puff.touch(); });
    // the canal: a barge, an iron bridge, lamps
    const barge = k().box(0, 0, -0.2, 2.2, 9, 0.9, '#3a2f28', 0, 1.04).box(0, 3, 0.7, 1.7, 2, 1.2, '#7f3a2c').box(0, -1, 0.7, 1.8, 4.8, 0.35, '#1d1b1a'); for (let i = 0; i < 9; i++) barge.ball(-0.5 + (i % 3) * 0.5, -3 + Math.floor(i / 3) * 1.6, 1.05, 0.5, '#232021', 0, 0.8, 0.2, 1); w.line(barge, 2, { from: -60, to: 60, y: 31, z: -0.6, speed: 1, bob: 0.04, path: canal });
    const bridge = k(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI, b = ((i + 1) / 12) * Math.PI; for (const x of [-1.5, 1.5]) bridge.bar([x, -Math.cos(a) * 4, Math.sin(a) * 2.2 - 0.4], [x, -Math.cos(b) * 4, Math.sin(b) * 2.2 - 0.4], 0.22, '#3e4146').bar([x, -Math.cos(a) * 4, Math.sin(a) * 2.2 - 0.4], [x, -Math.cos(a) * 4, 2], 0.12, '#3e4146'); } bridge.box(0, 0, 1.9, 3.4, 9, 0.25, '#54483d'); for (const x of [-1.6, 1.6]) { bridge.bar([x, -4.4, 3], [x, 4.4, 3], 0.1, '#3e4146'); for (let i = 0; i < 9; i++) bridge.bar([x, -4.4 + i * 1.1, 2], [x, -4.4 + i * 1.1, 3], 0.07, '#3e4146'); } w.put(bridge, [{ x: 9.5, y: canal(9.5), z: 0.1, yaw: 0.05 }]);
    w.put(from('gaslamp'), [{ x: 13.4, y: 26.6 }, { x: -11.4, y: 26 }, { x: 22, y: 27 }, { x: -21, y: 26 }, { x: 14, y: 35.6 }, { x: -9, y: 35.4 }]).fire(13.4, 26.6, 3.2, 0.9, '#ffc070').fire(-11.4, 26, 3.2, 0.9, '#ffc070');
    const cloth = ['#3d3a44', '#5a4a3c', '#4f5f5a', '#6f3f38'].map(hex); w.herd(K.person('#c09070', 'case', 'top'), 4, { x: 4, y: 25.4, spread: [14, 0.8], speed: 0.95, span: 26, graze: 3, tints: cloth, tall: 1.9, run: 2.2 }).herd(K.person('#b98a68', undefined, 'cap'), 5, { x: 10, y: 36.6, spread: [14, 0.8], speed: 0.85, span: 28, graze: 3, tints: cloth, tall: 1.8 }).put(K.horse('#5a3a26'), [{ x: 18, y: 25, yaw: 1.4 }]).line(from('balloon'), 1, { from: -120, to: 120, y: 120, z: 40, speed: 1.6, s: 1.3, bob: 0.6, gait: 0 }).flock(K.bird('#22201f', 1), 8, { x: -4, y: 54, z: 20, r: 9, speed: 6 });
  },
};

/* ---------- 10 the electric city ---------- */
const nightcity: Place = {
  id: 'nightcity', air: { top: '#141438', low: '#a14a72', haze: '#5a3a68', sun: '#ffb0c0', at: [30, 13], disc: 0.05, power: 0.55, night: 1, fog: 130, pave: [1.25, 1, -4.9, 24.6], cloud: 0.6, stars: 0.5, wind: 0.8 },
  land: (x, y) => 0.1 * bumps(x, y, 1, 14),
  color: (x, y) => { const street = Math.max(smooth(4.9, 4.5, Math.abs(y - 30)), smooth(4.8, 4.2, Math.abs(x - 1) - 0.01 * y)); if (street > 0.9) { const lane = Math.abs(y - 30) < 0.14 && Math.abs(x - 1) > 5 && ((x % 4) + 4) % 4 < 2; return lane ? hex('#e8c050') : pick(x, y, hex('#3a3942'), hex('#46444e'), 4); } return mix(mix(hex('#8a8088'), hex('#6f6672'), noise(Math.floor(x * 0.8) * 3.3, Math.floor(y * 0.8) * 1.9)), hex('#3a3942'), street); },
  build: w => {
    // a crossing, and kerbs
    const cross = k(); for (let i = 0; i < 8; i++) cross.box(-3.3 + i * 1.18, 0, 0.12, 0.66, 2.5, 0.03, '#cfc9d6'); w.put(cross, [{ x: 0.3, y: 23.1, z: 0 }]); const kerb = k(); for (const x of [-3.95, 5.95]) kerb.box(x, 17, 0, 0.3, 15.4, 0.22, '#8f8794'); w.put(kerb, [{ x: 0, y: 0, z: 0 }]);
    const D = from('deco'), T = from('steelstone'), S = from('shops'), F = from('flats'), G = from('glassbox');
    w.put(S, [{ x: 10.5, y: 41, s: 1.15, yaw: 1.5708 }, { x: 17.4, y: 41, s: 1.15, yaw: 1.5708 }, { x: -8.8, y: 41, s: 1.15, yaw: 1.5708 }, { x: -15.7, y: 41, s: 1.15, yaw: 1.5708 }, { x: 24.4, y: 41.5, s: 1.2, yaw: 1.5708 }, { x: -23, y: 41.5, s: 1.2, yaw: 1.5708 }, { x: 31.6, y: 42, s: 1.2, yaw: 1.5708 }]).put(D, [{ x: 13, y: 56, s: 1.15, tall: 1.15 }, { x: -14, y: 62, s: 1.2, tall: 1.35 }, { x: 32, y: 70, s: 1.3, tall: 1.5 }]).put(T, [{ x: 23, y: 58, s: 1.2, tall: 1.2 }, { x: -24, y: 56, s: 1.2, tall: 1 }, { x: -34, y: 66, s: 1.3, tall: 1.3 }]).put(F, [{ x: -11, y: 52, s: 1.1, yaw: 1.57 }]).put(G, [{ x: 12, y: 76, s: 1.2, tall: 1.4 }, { x: -12, y: 82, s: 1.3, tall: 1.2 }]).put(from('tallestdeco'), [{ x: 30, y: 112, s: 2.1, tall: 1.2 }]);
    w.scatter(D, 26, [-100, 100, 84, 180], { s: [1.1, 1.7], tall: [0.9, 1.7], ok: x => Math.abs(x - 1) > 10 }).scatter(T, 26, [-110, 110, 84, 180], { s: [1.1, 1.8], tall: [0.9, 1.6], ok: x => Math.abs(x - 1) > 10 });
    const sign = (c: string, h: number) => k().box(0, 0, 0, 0.34, 1, h, '#221f28').box(0, -0.53, 0.2, 0.3, 0.06, h - 0.4, c, M.sign); w.put(sign('#ff4f7a', 4.6), [{ x: 7, y: 36.4, z: 3.2, s: 1 }]).put(sign('#4fd8ff', 5.4), [{ x: 21, y: 36.6, z: 3.4 }]).put(sign('#ffd04f', 4), [{ x: -12.2, y: 36.4, z: 3.6 }]).put(sign('#8f7aff', 5), [{ x: -19.4, y: 36.6, z: 3.2 }]);
    w.put(from('arclamp'), [-26, -17, -8.4, 9.4, 18, 27].map(x => ({ x, y: 24.6 }))).put(from('arclamp'), [-22, -13, 6.6, 14, 23].map(x => ({ x, y: 35.4 }))).fire(9.4, 24.6, 4.6, 1.3, '#ffd090').fire(-8.4, 24.6, 4.6, 1.3, '#ffd090').fire(7, 35.6, 5, 1.6, '#ff6f9a');
    w.line(K.tram(), 1, { from: -70, to: 70, y: 31.8, speed: 4, z: 0.05, gait: 0, faces: Math.PI }).line(from('fincar'), 3, { from: -80, to: 80, y: 28.6, speed: 7, z: 0.05, gait: 0, faces: Math.PI }).line(from('motorcar'), 3, { from: -80, to: 80, y: 33.4, speed: -5.5, z: 0.05, gait: 0, faces: Math.PI }).line(from('fincar'), 2, { from: -80, to: 80, y: 26.6, speed: -8, z: 0.05, gait: 0, faces: Math.PI });
    const cloth = ['#3d3a54', '#8f3a4a', '#c9a05a', '#3f6f7f', '#6f5a7f'].map(hex); w.herd(K.person('#c49272', 'case', 'top'), 5, { x: 4, y: 36.2, spread: [16, 0.5], speed: 1, span: 30, graze: 3, tints: cloth, tall: 1.9 }).herd(K.person('#a8765a', undefined, 'cap'), 5, { x: -2, y: 23.4, spread: [16, 0.6], speed: 0.95, span: 26, graze: 3, tints: cloth, tall: 1.8, run: 2 }).line(from('airship'), 1, { from: -140, to: 140, y: 110, z: 50, speed: 3, s: 1.5, bob: 0.4, gait: 0, faces: Math.PI }).smoke(17.4, 40, 10.6, { n: 6, r: 0.4, rise: 4 });
  },
};

/* ---------- 11 the digital frontier ---------- */
const digital: Place = {
  id: 'digital', air: { top: '#2a4fa8', low: '#ffc9d2', haze: '#b9b4e0', sun: '#ffd9c0', at: [24, 12], disc: 0.05, power: 1.5, night: 0.45, fog: 210, cloud: 0.7, stars: 0.4, wind: 1 },
  land: (x, y) => { const bay = smooth(28, 32, y) * smooth(74, 66, y) * smooth(20, 12, Math.abs(x + 1) - 0.1 * y); return 0.3 + bumps(x, y, 0.3, 12) - 2.4 * bay + 3 * smooth(70, 110, y) * fbm(x / 30, y / 40) + range(x, y, 220, 30, 76, 2.9); },
  color: (x, y, h) => (h < -0.1 ? hex('#8fa0a8') : Math.abs(x - 15 - 0.15 * (y - 20)) < 1.3 && y < 60 ? hex('#cfd3dc') : y > 200 ? pick(x, y, hex('#6f86a8'), hex('#8f9ac0')) : pick(x, y, hex('#5fa06a'), hex('#7fb878'))),
  build: w => {
    w.sparks(22, [-14, 16, 12.5, 30], '#bfe8ff');
    w.water(-0.45, '#4a8fc0', [-200, 24, 200, 80]);
    w.put(from('greentower'), [{ x: 19, y: 56, s: 1.25, tall: 1.1 }, { x: -20, y: 62, s: 1.25, tall: 1.2 }, { x: 33, y: 64, s: 1.3, tall: 1.4 }]).put(from('spiral'), [{ x: 9, y: 84, s: 1.5, tall: 1.5 }, { x: -34, y: 80, s: 1.6, tall: 1.4 }]).put(from('supertall'), [{ x: -8, y: 90, s: 1.4, tall: 1.4 }, { x: 24, y: 88, s: 1.5, tall: 1.7 }, { x: 44, y: 92, s: 1.5, tall: 1.3 }, { x: -22, y: 98, s: 1.5, tall: 1.6 }]).scatter(from('supertall'), 26, [-120, 120, 108, 180], { s: [1.3, 1.9], tall: [0.8, 1.6] }).put(from('elevator'), [{ x: -62, y: 190, s: 1.8 }]);
    w.put(from('podhouse'), [{ x: 22, y: 30, s: 1.1, yaw: -0.6 }, { x: 28, y: 37, s: 1.1, yaw: -0.8 }, { x: -19, y: 29, s: 1.15, yaw: 0.7 }, { x: -25, y: 37, s: 1.1, yaw: 0.8 }]).put(from('greenhouse'), [{ x: 24, y: 46, s: 1.05, yaw: -0.5 }]).put(from('windfarm'), [{ x: -44, y: 120, s: 1.4 }, { x: -58, y: 132, s: 1.5, yaw: 0.2 }, { x: 62, y: 126, s: 1.5, yaw: -0.2 }, { x: 76, y: 140, s: 1.5 }, { x: 52, y: 142, s: 1.4 }]).put(from('solarfield'), [{ x: -14, y: 25.6, s: 0.85, yaw: 0.2 }, { x: -20, y: 24, s: 0.85, yaw: 0.2 }]).put(from('bigdome'), [{ x: 52, y: 62, s: 1.1 }]);
    const rail = k(); for (let i = 0; i < 14; i++) rail.cyl(-91 + i * 14, 0, -3, 0.7, 0.5, 10, '#d3d8d8', 0, 10); rail.box(0, 0, 7, 196, 2.6, 0.5, '#dfe4e4').box(0, -1.25, 7.5, 196, 0.1, 0.16, '#bfe6ff', M.cool).box(0, 1.25, 7.5, 196, 0.1, 0.16, '#bfe6ff', M.cool); w.put(rail, [{ x: 0, y: 72, z: 0 }]).line(from('maglev'), 1, { from: -150, to: 150, y: 72, z: 7.7, speed: 26, gait: 0, faces: Math.PI });
    w.line(from('drone'), 5, { from: -50, to: 50, y: 34, z: 11, speed: 3.4, bob: 0.4, gait: 0, faces: Math.PI }).line(from('drone'), 6, { from: -80, to: 80, y: 62, z: 21, speed: -4.2, bob: 0.5, gait: 0, faces: Math.PI }).put(from('lightblade'), [{ x: 13.2, y: 24 }, { x: 16.6, y: 30 }, { x: 16, y: 38 }, { x: -11, y: 22.6 }]).scatter(from('oak3'), 46, [-60, 60, 28, 110], { s: [1.4, 2.1], ok: (x, y) => w.land(x, y) > 0.1 && Math.abs(x) > 14 }).put(from('oak3'), [{ x: 19.5, y: 24, s: 1.7 }, { x: -24, y: 26, s: 1.8 }]);
    const cloth = ['#e8f0f4', '#7ad0c8', '#ff9a8a', '#8f9aff'].map(hex); w.herd(K.person('#b98a68'), 6, { x: 14, y: 25, spread: [5, 2], speed: 0.9, span: 12, graze: 4, tints: cloth, tall: 1.8, run: 2 }).flock(K.bird('#ffffff', 1.1), 10, { x: 0, y: 54, z: 13, r: 13, speed: 5 }).scatter(K.tuft(7, 0.5, '#58945c', '#86bd7c'), 380, [-34, 34, 11, 32], { near: 1.4, ok: (x, y) => w.land(x, y) > 0 }).scatter(K.flower('#ffb0c8'), 90, [-26, 26, 12, 28], {}).scatter(K.flower('#fff2a8'), 70, [-26, 26, 12, 28], {});
    // the network: threads of light between the towers, with something always under way on them
    const N: [number, number, number][] = [[19, 56, 28], [33, 64, 36], [9, 84, 46], [-8, 90, 58], [24, 88, 72], [-20, 62, 31], [-34, 80, 44]], L = k(); const E = [[0, 1], [1, 4], [4, 2], [2, 3], [3, 5], [5, 6], [0, 2]]; for (const [a, b] of E) L.bar(N[a], N[b], 0.07, '#bfe6ff', K.OWN.glow); for (const p of N) L.ball(...p, 0.5, '#e8fbff', K.OWN.glow, 1, 0, 1); w.put(L, [{ x: 0, y: 0, z: 0 }]);
    const Q = w.many(K.model(k().ball(0, 0, 0, 0.36, '#ffffff', K.OWN.glow, 1, 0, 1)).geometry(), 14).live(); w.steps.push(t => { for (let i = 0; i < 14; i++) { const [a, b] = E[i % E.length], q = (t * (0.22 + (i % 3) * 0.05) + i * 0.31) % 1, A = N[i > 6 ? b : a], B = N[i > 6 ? a : b]; Q.set(i, A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, A[2] + (B[2] - A[2]) * q, 1); } Q.touch(); });
  },
};

/** The near ground is uneven: broad swells, banks with an edge, hollows, small humps, and loose stones on it. Nothing of this touches water,
    paving or the hills behind, so whatever stands there stands as it did. `a` how much of it there is, `stones` how many. */
const rough = (p: Place, a: number, stones: number, seed: number): Place => {
  const P = p.air.pave, paved = (x: number, y: number) => (!P?.[0] || y > P[3] + 1 ? 0 : P[2] < 0 ? 1 : smooth(P[2] + 1.6, P[2] + 0.2, Math.abs(x - P[1])));
  const uneven = (x: number, y: number) => {
    const swell = smooth(0.34, 0.74, fbm(x / 7.5 + seed, y / 5 + seed, 3)), bank = smooth(0.49, 0.545, fbm(x / 10 + seed * 2, y / 6.5 - seed, 3)), hump = smooth(0.56, 0.92, noise(x / 1.7 + seed, y / 1.3)), hollow = smooth(0.66, 0.9, noise(x / 3.6 - seed, y / 2.6 + seed * 3));
    return 0.42 + 0.85 * swell + 0.5 * bank + 0.2 * hump - 0.62 * hollow + 0.05 * noise(x * 1.7, y * 1.7);
  };
  const land = (x: number, y: number) => { const h = p.land(x, y); if (y < 4 || y > 80 || h < 0) return h; const m = smooth(4, 9, y) * smooth(80, 40, y) * smooth(0, 0.3, h) * (1 - paved(x, y)); return m > 0 ? Math.max(h + a * m * uneven(x, y), Math.min(h, 0.02)) : h; };
  return { ...p, land, build: w => { p.build(w); const stone = k().ball(0, 0, 0.5, 1, '#8d857a', 0, 0.62, 0.22, 0); if (stones) w.scatter(stone, stones, [-30, 30, 9.5, 34], { near: 1.5, s: [0.09, 0.3], tall: [0.7, 1.15], sink: 0.2, ok: (x, y) => p.land(x, y) > 0.05 && paved(x, y) < 0.05 && noise(x / 2.4 + seed, y / 2.4) > 0.44 }); } };
};

export const PLACES: readonly Place[] = [rough(savanna, 1, 110, 1.3), rough(firecamp, 1.15, 130, 2.7), rough(rivervillage, 0.8, 90, 4.1), rough(fields, 0.6, 60, 5.9), rough(ancientcity, 0.6, 80, 7.7), rough(harbor, 0.4, 0, 8.3), rough(forge, 1, 120, 9.1), rough(observatory, 1, 100, 10.6), rough(industry, 0.5, 60, 12.4), nightcity, rough(digital, 0.8, 0, 14.2)];
export const placeOf = (id: string): Place | undefined => PLACES.find(p => p.id === id);
