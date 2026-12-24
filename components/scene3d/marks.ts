import { SCENERY } from '@/components/timeline3d/scenery';
import { finely } from '@/components/timeline3d/shapes';
import * as K from './kit';
import { Kit, type Model } from './kit';
import { hex, type Put, type World } from './world';

/* WHAT THE PLAYER HAS MADE STANDS IN THE LAND. A place (places.ts) is what was always there; a mark is there because of a find: make the
   shelter and somebody puts one up, take to the fire and it burns every evening. The marks a place has room for are listed with it, in
   PLOTS: x to the right, y away from the viewer. They stay off the middle ground, where the player's pieces lie.
   Nothing here decides anything: it shows what the save already knows. */

type At = readonly [x: number, y: number, yaw?: number, s?: number];
export interface Mark { id: string; /** any one of these finds is enough */ by: readonly string[]; make: (w: World, at: At, fresh: boolean) => void }

const from = (id: string) => finely(() => SCENERY.find(s => s.id === id)!.build()), k = () => new Kit();
const wood = '#6b4a2e', pale = '#8a6640', skins = ['#9a6a48', '#8a5c3c', '#7f5234'], cloths = ['#b0643c', '#c9a860', '#6f8a76', '#8a5a48'].map(hex);
/** a thing or several, in the mark's own measure: 0,0 is the plot */
const stand = (w: World, [x, y, yaw = 0, s = 1]: At, fresh: boolean, parts: readonly (readonly [Kit | Model, readonly Put[]])[]) => {
  const c = Math.cos(yaw), n = Math.sin(yaw);
  for (const [what, at] of parts) w.set(what, at.map(p => { const px = x + (p.x * c - p.y * n) * s, py = y + (p.x * n + p.y * c) * s; return { ...p, x: px, y: py, z: w.land(px, py) + (p.z ?? 0) * s, s: (p.s ?? 1) * s, yaw: (p.yaw ?? 0) + yaw }; }), fresh);
};
const O: Put = { x: 0, y: 0 };

const frame = (wide: number, high: number) => k().bar([-wide, 0, 0], [-wide, 0, high + 0.1], 0.09, wood).bar([wide, 0, 0], [wide, 0, high + 0.1], 0.09, wood).bar([-wide - 0.2, 0, high], [wide + 0.2, 0, high], 0.07, wood);
const netRack = () => { const b = frame(1.6, 1.8); for (let i = 0; i <= 10; i++) b.bar([-1.5 + i * 0.3, 0, 1.78], [-1.5 + i * 0.3 + (i % 2 ? 0.12 : -0.12), 0.03, 0.5], 0.022, '#cbb88a'); for (let i = 0; i < 5; i++) b.bar([-1.5, 0.01, 1.55 - i * 0.24], [1.5, 0.01, 1.5 - i * 0.24], 0.02, '#cbb88a'); return b; };
const hides = () => { const b = frame(1.7, 1.75); ['#a35c40', '#c08a58', '#7d5136', '#b9774a'].forEach((c, i) => b.box(-1.2 + i * 0.8, 0, 0.75 - (i % 2) * 0.12, 0.62, 0.05, 0.98 + (i % 2) * 0.12, c, K.OWN.cloth)); return b; };
const fishRack = () => { const b = frame(1.4, 1.7); for (let i = 0; i < 7; i++) b.ball(-1.2 + i * 0.4, 0, 1.36, 0.15, '#b9c3c4', 0, 2.1, 0.03, 1); return b; };
const block = () => k().cyl(0, 0, 0, 0.42, 0.38, 0.5, '#7a5636', 0, 11).cyl(0, 0, 0.5, 0.36, 0.36, 0.02, '#c9a878', 0, 11).bar([0.1, 0, 0.55], [0.75, 0.1, 1.15], 0.06, pale).box(0.06, 0, 0.46, 0.16, 0.34, 0.2, '#8f9294').bar([1, -0.3, 0.1], [2.1, 0.1, 0.1], 0.24, wood).bar([1, 0.05, 0.1], [2, 0.5, 0.1], 0.22, '#7a5636').bar([1.1, -0.1, 0.32], [2, 0.3, 0.32], 0.2, wood);
const painted = () => { const b = k().ball(0, 0, 0.7, 1.25, '#b39a7e', 0, 0.95, 0.14, 2); for (const [x, z, s] of [[-0.62, 0.8, 1], [0, 1.15, 0.9], [0.5, 0.7, 1.1]] as const) { b.ball(x, -1.12, z, 0.13 * s, '#a5381f', 0, 1, 0.02, 1); for (let i = 0; i < 4; i++) b.bar([x, -1.14, z], [x + (i - 1.5) * 0.09 * s, -1.16, z + 0.26 * s], 0.045 * s, '#a5381f'); } return b; };
const garden = () => { const b = k(); for (let r = 0; r < 4; r++) { b.box(0, -1.5 + r, 0, 4.2, 0.55, 0.09, r % 2 ? '#5f4128' : '#6b4a2c'); for (let i = 0; i < 9; i++) { const x = -1.9 + i * 0.47; for (const s of [-1, 0, 1]) b.bar([x, -1.5 + r, 0.08], [x + s * 0.13, -1.5 + r + s * 0.04, 0.42 + (i % 3) * 0.08], 0.035, s ? '#7f9a3c' : '#a8b850', K.OWN.grass, 0.01); } } return b; };
const pots = () => { const b = k(); for (const [x, y, s, c] of [[0, 0, 1.1, '#b8683c'], [0.62, 0.15, 0.85, '#a8572f'], [-0.55, 0.2, 0.95, '#c98a55'], [0.15, -0.5, 0.7, '#8f4a2a']] as const) b.cyl(x, y, 0, 0.16 * s, 0.34 * s, 0.42 * s, c, 0, 11, false).cyl(x, y, 0.42 * s, 0.34 * s, 0.14 * s, 0.32 * s, c, 0, 11, false).cyl(x, y, 0.74 * s, 0.18 * s, 0.2 * s, 0.09 * s, '#6e3a22', 0, 11); return b; };
const pen = () => { const b = k(), n = 11; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, a2 = ((i + 1) / n) * 6.283, p: [number, number] = [Math.cos(a) * 3.4, Math.sin(a) * 2.4], q: [number, number] = [Math.cos(a2) * 3.4, Math.sin(a2) * 2.4]; b.bar([p[0], p[1], 0], [p[0], p[1], 1], 0.09, wood); if (i !== 8) for (const z of [0.45, 0.85]) b.bar([p[0], p[1], z], [q[0], q[1], z], 0.06, pale); } return b; };
const granary = () => { const b = k(); for (const x of [-0.8, 0.8]) for (const y of [-0.8, 0.8]) b.bar([x, y, 0], [x, y, 1], 0.14, wood).cyl(x, y, 0.82, 0.24, 0.24, 0.06, '#a9a294', 0, 9); return b.cyl(0, 0, 1, 1.15, 1.25, 1.5, '#c2a06a', 0, 12).cyl(0, 0, 2.45, 1.65, 0.08, 1.4, '#a88d4e', 0, 12).box(0, -1.24, 1.5, 0.5, 0.06, 0.6, '#3b2a1e'); };
const stargazer = () => k().bar([0, 0, 1.25], [-0.45, 0.35, 0], 0.05, wood).bar([0, 0, 1.25], [0.45, 0.35, 0], 0.05, wood).bar([0, 0, 1.25], [0, -0.5, 0], 0.05, wood).bar([0, -0.55, 1.05], [0, 0.75, 1.75], 0.15, '#b98a3c', 0, 0.2).bar([0, 0.72, 1.73], [0, 0.82, 1.79], 0.24, '#d8b25c');
const stoneAnvil = () => k().ball(0, 0, 0.3, 0.55, '#8d877c', 0, 0.7, 0.12, 1).ball(0.7, -0.3, 0.12, 0.16, '#5f6a70', 0, 0.8, 0.2, 1).ball(0.9, 0.1, 0.09, 0.13, '#6d777c', 0, 0.7, 0.2, 1).ball(-0.65, -0.35, 0.08, 0.12, '#5f6a70', 0, 0.6, 0.25, 1).ball(0.35, -0.62, 0.07, 0.1, '#7a848a', 0, 0.6, 0.25, 1);
const canoe = (w: World, at: At, fresh: boolean) => stand(w, at, fresh, [[K.dugout(), [{ ...O, z: 0.05, tall: 1 }]], [k().bar([-0.9, -1.2, 0.1], [-0.5, 1, 0.75], 0.05, pale).box(-0.95, -1.4, 0.02, 0.16, 0.05, 0.42, pale), [O]]]);

/** in the order in which most people find them */
export const MARKS: readonly Mark[] = [
  { id: 'anvil', by: ['stone_flake', 'stone_knife', 'hammering'], make: (w, at, f) => { stand(w, at, f, [[stoneAnvil(), [O]]]); stand(w, at, f, [[K.person(skins[1]), [{ x: -0.2, y: 0.95, yaw: 3, s: 0.92, tint: cloths[3] }]]]); } },
  { id: 'spears', by: ['spear', 'spear_thrower', 'stone_spear'], make: (w, at, f) => stand(w, at, f, [[k().bar([0, 0, 0], [0.5, 0, 3], 0.06, '#7a5636').bar([0.5, 0, 3], [0.56, 0, 3.35], 0.13, '#cfc9ba', 0, 0.02), [0, 1, 2, 3].map(i => ({ x: i * 0.45, y: i * 0.2, yaw: i * 0.3 - 0.4 }))]]) },
  { id: 'shelter', by: ['shelter', 'permanent_shelter'], make: (w, at, f) => stand(w, at, f, [[from('tent'), [{ ...O, s: 1.45 }]]]) },
  { id: 'net', by: ['net', 'fishing', 'fishing_rod'], make: (w, at, f) => stand(w, at, f, [[netRack(), [O]]]) },
  { id: 'hearth', by: ['campfire', 'controlled_fire', 'fire', 'hearth'], make: (w, at, f) => { stand(w, at, f, [[K.hearth(), [O]], [K.flame(), [{ ...O, s: 1.5 }, { x: 0.12, y: 0.1, s: 1.1, yaw: 1 }]]]); const z = w.land(at[0], at[1]); w.fire(at[0], at[1], z + 1, 1.7).smoke(at[0], at[1], z + 1.4, { n: 10, r: 0.42, rise: 9, col: '#cfc8bb', life: 9, drift: 2 }); stand(w, at, f, [[K.person(skins[0]), [{ x: -1.9, y: 0.5, yaw: -1.3, tint: cloths[0] }, { x: 1.6, y: 0.9, yaw: 2.1, tint: cloths[1], s: 0.95 }]]]); } },
  { id: 'hides', by: ['cloth', 'sewing', 'scraped_hide', 'horse_hide'], make: (w, at, f) => stand(w, at, f, [[hides(), [O]]]) },
  { id: 'woodpile', by: ['hafted_tool', 'composite_tool', 'handaxe'], make: (w, at, f) => stand(w, at, f, [[block(), [O]]]) },
  { id: 'painted', by: ['art', 'red_ochre', 'divje_babe_flute', 'music'], make: (w, at, f) => stand(w, at, f, [[painted(), [O]]]) },
  { id: 'fish', by: ['fish_trap', 'fishing_technology', 'catfish'], make: (w, at, f) => stand(w, at, f, [[fishRack(), [O]]]) },
  { id: 'canoe', by: ['boat', 'water_crossing'], make: canoe },
  { id: 'garden', by: ['cultivation', 'seed_selection', 'farming_community'], make: (w, at, f) => { stand(w, at, f, [[garden(), [O]]]); stand(w, at, f, [[K.person(skins[2], 'hoe', 'straw'), [{ x: 2.6, y: 0.2, yaw: 1.5, tint: cloths[2] }]]]); } },
  { id: 'pen', by: ['herding', 'domestication'], make: (w, at, f) => { stand(w, at, f, [[pen(), [O]]]); w.herd(K.sheep(), 5, { x: at[0], y: at[1], spread: [1.6, 1.3], speed: 0.25, span: 2.2, graze: 12, tall: 1.1, run: 1.4 }); } },
  { id: 'granary', by: ['grain_storage', 'food_surplus', 'food_storage'], make: (w, at, f) => stand(w, at, f, [[granary(), [O]]]) },
  { id: 'pots', by: ['pottery', 'brick'], make: (w, at, f) => stand(w, at, f, [[pots(), [O]]]) },
  { id: 'cart', by: ['wheel', 'cart'], make: (w, at, f) => stand(w, at, f, [[K.cartModel(), [O]]]) },
  { id: 'windmill', by: ['exp28_post_windmill', 'wind_power'], make: (w, at, f) => stand(w, at, f, [[from('windmill'), [O]]]) },
  { id: 'telescope', by: ['telescope', 'astronomy', 'optics'], make: (w, at, f) => stand(w, at, f, [[stargazer(), [O]]]) },
  { id: 'balloon', by: ['exp28_montgolfier_balloon', 'flight'], make: w => w.line(from('balloon'), 1, { from: -120, to: 120, y: 92, z: 19, speed: 0.9, s: 1.3, bob: 0.8, faces: 1.57 }) },
];

/** where each mark stands in each place; a place without a plot for it leaves it out */
export const PLOTS: Readonly<Record<string, Readonly<Record<string, At>>>> = {
  savanna: { anvil: [-4.6, 25, 0.3], spears: [6.6, 27.5, 0.2], shelter: [2.2, 33, 0.25], net: [8.6, 31.5, -0.5], hearth: [-1.6, 30], hides: [-6.6, 31, 0.5], woodpile: [5.2, 30.4, -0.3], painted: [11.4, 29, -0.4], fish: [-9.6, 35, 0.7], canoe: [14, 33, 1.1], garden: [-5, 40, 0.1], pen: [10.5, 41], granary: [4.6, 41, 0.2], pots: [0.2, 28.6], cart: [-10.5, 43, 1.2], windmill: [19, 58, 0.3], telescope: [7.6, 24.8, -0.4], balloon: [0, 0] },
  firecamp: { net: [-4.6, 32, 0.4], hides: [9.5, 34, -0.4], woodpile: [2.2, 27.4, 0.4], painted: [-7.6, 27, 0.4], anvil: [10.6, 25.4, -0.4], fish: [-3, 38, 0.2], garden: [-3.6, 44], pen: [12.6, 47], granary: [6.4, 45, 0.2], pots: [8.4, 30.8], cart: [-7.6, 41, 1.1], telescope: [-3.4, 26.4, 0.2], windmill: [-20, 54, 0.3], balloon: [0, 0] },
  rivervillage: { anvil: [-10, 25.2, 0.4], spears: [-5.4, 30.4, 0.2], net: [-7.4, 26.4, 0.3], hides: [-5.2, 34.6, 0.3], woodpile: [-10.8, 28.4, 0.4], painted: [12.4, 27.4, -0.4], canoe: [-4.4, 27.6, 0.5], garden: [-8.4, 41.4, 0.1], pen: [-19, 52], granary: [16.6, 51, -0.4], pots: [-5.7, 24.6], cart: [-14.6, 38, 0.8], windmill: [-24, 64, 0.5], telescope: [-8.8, 23.4, 0.4], balloon: [0, 0] },
  fields: { hearth: [8.2, 30.4], woodpile: [17.4, 31, -0.5], painted: [-20, 48, 0.4], canoe: [-15, 27.5, 1.2], granary: [19.4, 40.5, -0.4], pots: [11.6, 31.6], cart: [6.4, 34.6, 0.9], windmill: [-30, 66, 0.5], telescope: [-9.4, 26.4, 0.3], balloon: [0, 0] },
  ancientcity: { pots: [-7.6, 27.6], cart: [6.6, 33, 0.3], telescope: [-7.8, 36, 0.4], hearth: [7.2, 27.4], balloon: [0, 0] },
  harbor: { net: [-6.4, 23.6, 0.2], fish: [6.4, 23.2, -0.2], telescope: [8, 26, 0], balloon: [0, 0] },
  observatory: { balloon: [0, 0] },
};

/** what this place has to show for these finds, in the order of the list */
export const marksOf = (place: string, found: ReadonlySet<string>): Mark[] => MARKS.filter(m => PLOTS[place]?.[m.id] && m.by.some(id => found.has(id)));
