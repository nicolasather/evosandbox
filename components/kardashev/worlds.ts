/* The solar system as numbers. Distances and sizes are COMPRESSED so that everything can be seen; order, tilts, directions of spin
   and relative speeds are the real ones (only Ceres' orbit is flattened, 2.5 instead of 10.6 degrees, to keep it among its rocks). Pure data and maths, no three.js. Distances and radii in Earth radii of the model. */

export type BodyId = string;
export interface World {
  id: BodyId;
  /** shown on screen */
  name: string;
  parent: BodyId | null;
  /** model radius */
  r: number;
  /** model distance from the parent */
  d: number;
  /** model seconds for one orbit; negative = the other way round */
  period: number;
  /** where it starts, degrees */
  at: number;
  /** tilt of the orbit, degrees */
  incl: number;
  /** tilt of its own axis, degrees */
  tilt: number;
  /** model seconds for one turn; negative = backwards; 0 = always the same face to its parent */
  spin: number;
  kind: 'star' | 'rock' | 'gas' | 'mars' | 'moon' | 'luna' | 'earth';
  map?: string;
  colors?: [string, string, string];
  /** rock: how strong its relief is; gas: how strong its colours are */
  rough?: number;
  air?: { sky: string; dusk: string; h: number; gain: number };
}

export const YEAR_S = 260;
const p = (id: string, name: string, r: number, d: number, au: number, at: number, incl: number, tilt: number, spin: number, kind: World['kind'], x: Partial<World> = {}): World =>
  ({ id, name, parent: 'sun', r, d, period: YEAR_S * Math.pow(au, 1.05), at, incl, tilt, spin, kind, ...x });
const m = (id: string, name: string, parent: string, r: number, d: number, period: number, at: number, colors: [string, string, string], x: Partial<World> = {}): World =>
  ({ id, name, parent, r, d, period, at, incl: 0, tilt: 0, spin: 0, kind: 'moon', colors, rough: 0.03, ...x });

export const WORLDS: readonly World[] = [
  { id: 'sun', name: 'Sun', parent: null, r: 9, d: 0, period: 1, at: 0, incl: 0, tilt: 7, spin: 400, kind: 'star' },
  p('mercury', 'Mercury', 0.45, 40, 0.39, 210, 7, 0, 900, 'rock', { map: 'mercury', rough: 0.05 }),
  p('venus', 'Venus', 0.95, 82, 0.72, 300, 3.4, 3, -1200, 'rock', { map: 'venus', rough: 0, air: { sky: '#e9cf9a', dusk: '#e08a4a', h: 0.014, gain: 0.8 } }),
  p('earth', 'Earth', 1, 130, 1, 0, 0, 23.44, 360, 'earth'),
  p('mars', 'Mars', 0.62, 188, 1.52, 48, 1.85, 25, 370, 'mars', { map: 'mars', rough: 0.05, air: { sky: '#c9a07c', dusk: '#6f8fb4', h: 0.006, gain: 0.45 } }),
  p('ceres', 'Ceres', 0.13, 232, 2.77, 170, 2.5, 4, 60, 'moon', { colors: ['#4c4742', '#6e675f', '#a9a49c'], rough: 0.05 }),
  p('jupiter', 'Jupiter', 6, 300, 5.2, 128, 1.3, 3, 60, 'gas', { map: 'jupiter', rough: 0.45, colors: ['#ffffff', '#ffffff', '#ffffff'], air: { sky: '#c9b59a', dusk: '#b0714a', h: 0.008, gain: 0.35 } }),
  p('saturn', 'Saturn', 5, 392, 9.58, 322, 2.5, 26.7, 64, 'gas', { map: 'saturn', rough: 0.2, colors: ['#fff6e6', '#ffffff', '#ffffff'], air: { sky: '#d9c69c', dusk: '#b98a58', h: 0.009, gain: 0.35 } }),
  p('uranus', 'Uranus', 2.7, 482, 19.2, 20, 0.8, 97.8, -100, 'gas', { map: 'uranus', colors: ['#d6f2f4', '#ffffff', '#ffffff'], air: { sky: '#a9dbe2', dusk: '#7fa8b8', h: 0.012, gain: 0.5 } }),
  p('neptune', 'Neptune', 2.6, 566, 30.1, 244, 1.8, 28.3, 96, 'gas', { map: 'neptune', colors: ['#cfe0ff', '#ffffff', '#ffffff'], air: { sky: '#7ba4ee', dusk: '#4f6fb8', h: 0.012, gain: 0.5 } }),
  p('pluto', 'Pluto', 0.2, 652, 39.5, 285, 17, 119, -300, 'moon', { colors: ['#8a7566', '#c9b7a2', '#e9e1d4'], rough: 0.02 }),

  m('moon', 'Moon', 'earth', 0.273, 7.4, 150, 140, ['#5d5b58', '#a09d97', '#3b3a39'], { kind: 'luna', map: 'moon', incl: 5.1, rough: 0.055 }),
  m('phobos', 'Phobos', 'mars', 0.035, 1.35, 14, 20, ['#4b443d', '#6b6259', '#8a8076'], { rough: 0.09 }),
  m('deimos', 'Deimos', 'mars', 0.024, 2.2, 38, 190, ['#5b534a', '#7a7065', '#958b80'], { rough: 0.05 }),
  m('io', 'Io', 'jupiter', 0.31, 10.2, 34, 60, ['#c8a848', '#e8d88a', '#b8582c']),
  m('europa', 'Europa', 'jupiter', 0.27, 13.4, 68, 200, ['#cfc4b2', '#ece6da', '#9a6a4c'], { rough: 0.012 }),
  m('ganymede', 'Ganymede', 'jupiter', 0.43, 18, 136, 310, ['#6a6056', '#a39a8c', '#d9d4c8']),
  m('callisto', 'Callisto', 'jupiter', 0.4, 25, 300, 130, ['#3f3830', '#5f564b', '#b3aa9b'], { rough: 0.05 }),
  m('enceladus', 'Enceladus', 'saturn', 0.1, 13.2, 40, 10, ['#dfe6ea', '#f7fafb', '#b8d3df'], { rough: 0.015 }),
  m('tethys', 'Tethys', 'saturn', 0.14, 14.8, 56, 150, ['#b9b7b2', '#dcdad5', '#94928d']),
  m('dione', 'Dione', 'saturn', 0.15, 16.8, 80, 260, ['#a9a7a3', '#d5d3ce', '#807e7a']),
  m('rhea', 'Rhea', 'saturn', 0.2, 19.4, 130, 45, ['#9d9a94', '#c9c6bf', '#76736d']),
  m('titan', 'Titan', 'saturn', 0.42, 24, 250, 200, ['#c08a3c', '#d8a552', '#b27a30'], { rough: 0, air: { sky: '#e2a04a', dusk: '#a65a24', h: 0.05, gain: 0.95 } }),
  m('iapetus', 'Iapetus', 'saturn', 0.18, 33, 700, 330, ['#2f2822', '#cfcac0', '#4a4036']),
  m('titania', 'Titania', 'uranus', 0.16, 7.2, 120, 80, ['#8d8078', '#b5aaa1', '#6b615b']),
  m('oberon', 'Oberon', 'uranus', 0.15, 9, 190, 230, ['#7f7068', '#a5978e', '#5b504a']),
  m('ariel', 'Ariel', 'uranus', 0.12, 5.6, 60, 320, ['#a39c96', '#cbc5bf', '#7d7772']),
  m('triton', 'Triton', 'neptune', 0.3, 8, -110, 100, ['#c9b4a8', '#e6dcd4', '#93a0a4'], { incl: 23, rough: 0.02 }),
  m('charon', 'Charon', 'pluto', 0.1, 0.75, 60, 0, ['#6f6a66', '#9a9590', '#7a4a3a']),
];
export const BY_ID: ReadonlyMap<string, World> = new Map(WORLDS.map(w => [w.id, w]));
export const EDGE = 1500;

const RAD = Math.PI / 180;
/** Where a body stands around its parent at model time t (orbit seconds), in the plane of the planets: x, y (up), z. */
export function orbitAt(w: World, t: number): [number, number, number] {
  if (!w.parent) return [0, 0, 0];
  const a = w.at * RAD + (t / w.period) * Math.PI * 2;
  const x = Math.cos(a) * w.d, z = -Math.sin(a) * w.d, i = w.incl * RAD;
  return [x, z * Math.sin(i), z * Math.cos(i)];
}

/* what a width in the model means in the real solar system: [model half-width, real half-width in km] */
const REAL: [number, number][] = [[0.001, 6.371], [2, 12742], [7.4, 384400], [40, 57.9e6], [82, 108.2e6], [130, 149.6e6], [188, 227.9e6], [300, 778.5e6], [392, 1433e6], [482, 2872e6], [566, 4495e6], [652, 5906e6], [1500, 18000e6]];
export function realKm(model: number): number {
  const x = Math.max(REAL[0][0], model);
  let i = REAL.findIndex(r => r[0] >= x); if (i < 0) i = REAL.length - 1; i = Math.max(1, i);
  const [a, ka] = REAL[i - 1], [b, kb] = REAL[i];
  return Math.exp(Math.log(ka) + ((Math.log(kb) - Math.log(ka)) * (Math.log(x) - Math.log(a))) / (Math.log(b) - Math.log(a)));
}
/** real radii, km */
export const REAL_R: Readonly<Record<string, number>> = { sun: 695700, mercury: 2440, venus: 6052, earth: 6371, mars: 3390, ceres: 473, jupiter: 69911, saturn: 58232, uranus: 25362, neptune: 24622, pluto: 1188, moon: 1737, phobos: 11, deimos: 6, io: 1822, europa: 1561, ganymede: 2634, callisto: 2410, enceladus: 252, tethys: 531, dione: 561, rhea: 764, titan: 2575, iapetus: 735, titania: 789, oberon: 761, ariel: 579, triton: 1353, charon: 606 };
/** Real width of a view `half` model units to each side, centred on a body: exact close to it, stretched to real distances further out. */
export function viewKm(w: World, half: number): number {
  const close = (half / w.r) * (REAL_R[w.id] ?? 6371), far = realKm(half), a = 1.6 * w.r, b = Math.max(40, 12 * w.r);
  const t = Math.min(1, Math.max(0, Math.log(half / a) / Math.log(b / a)));
  return 2 * Math.exp(Math.log(close) * (1 - t) + Math.log(far) * t);
}
/** A width as people say it. */
export function spanText(km: number): string {
  const s = (x: number) => (x >= 100 ? Math.round(x / 10) * 10 : x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('en-US');
  if (km < 1) return `${s(km * 1000)} m`;
  if (km < 1e6) return `${s(km)} km`;
  return km < 1e9 ? `${s(km / 1e6)} million km` : `${s(km / 1e9)} billion km`;
}
