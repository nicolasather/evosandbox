import MANY from '@/data/scale/things.json';
import { FIRST } from './first';
import { howMany, sizeWords } from './words';
export { howMany, sizeWords };

/* FROM THE PLANCK LENGTH TO WHAT LIES OUTSIDE THE UNIVERSE WE CAN SEE (owner, 31/12/2026). Every stop of the journey, from small to large: how large it is, in
   metres, and what there is to tell. Sizes are typical ones, rounded. What stands below a ten-billionth of a billionth of a metre, and outside the
   observable universe, has never been seen by anybody: the page "What is fact and what is play" (/notice) says so. */
export type Zone = 'under' | 'atoms' | 'cells' | 'small' | 'life' | 'great' | 'lands' | 'worlds' | 'suns' | 'clouds' | 'galaxies' | 'beyond';
/** the parts of the way, each up to a size in metres */
export const ZONES: readonly { id: Zone; n: string; to: number }[] = [
  { id: 'under', n: 'Smallest', to: 5e-16 }, { id: 'atoms', n: 'Atoms', to: 3e-9 }, { id: 'cells', n: 'Cells', to: 4e-4 }, { id: 'small', n: 'Small', to: 0.08 }, { id: 'life', n: 'Near you', to: 28 }, { id: 'great', n: 'Great', to: 8e3 },
  { id: 'lands', n: 'Lands', to: 1.7e6 }, { id: 'worlds', n: 'Worlds', to: 7e8 }, { id: 'suns', n: 'Suns', to: 8e12 }, { id: 'clouds', n: 'Clouds', to: 3e18 }, { id: 'galaxies', n: 'Galaxies', to: 5e23 }, { id: 'beyond', n: 'Beyond', to: Infinity },
];
/** what one can look for by itself */
export type Kind = 'tiny' | 'cells' | 'animals' | 'plants' | 'made' | 'places' | 'space';
export const KINDS: readonly { id: Kind; n: string }[] = [{ id: 'tiny', n: 'Atoms and molecules' }, { id: 'cells', n: 'Cells and germs' }, { id: 'animals', n: 'Animals and people' }, { id: 'plants', n: 'Plants and stones' }, { id: 'made', n: 'Made by people' }, { id: 'places', n: 'Places' }, { id: 'space', n: 'Space' }];
const KIND: Record<string, Kind> = { glow: 'tiny', quarks: 'tiny', nucleus: 'tiny', atom: 'tiny', mol: 'tiny', wave: 'tiny', protein: 'cells', virus: 'cells', germ: 'cells', cell: 'cells', pollen: 'cells', protist: 'cells', diatom: 'cells', organ: 'cells', crystal: 'plants', grain: 'plants', drop: 'plants', plant: 'plants', thread: 'made', tool: 'made', chip: 'made', made: 'made', real: 'made', quad: 'animals', bird: 'animals', dino: 'animals', fish: 'animals', sea: 'animals', shell: 'animals', jelly: 'animals', squid: 'animals', worm: 'animals', frog: 'animals', bug: 'animals', spider: 'animals', egg: 'animals', own: 'animals', person: 'animals', land: 'places', isle: 'places', rock: 'space', planet: 'space', star: 'space', galaxy: 'space', nebula: 'space', web: 'space', gap: 'space', hole: 'space', cluster: 'space' };
const OLD: Record<string, Kind> = { planck: 'tiny', string: 'tiny', quark: 'tiny', proton: 'tiny', uranium: 'tiny', hydrogen: 'tiny', carbon: 'tiny', water: 'tiny', bucky: 'tiny', transistor: 'made', light: 'tiny', waterbear: 'animals', snowflake: 'plants', ant: 'animals', monarch: 'animals', person: 'animals', elephant: 'animals', trex: 'animals', humpback: 'animals', iss: 'made', pyramid: 'made', tower: 'made', everest: 'places', hanoi: 'places', vietnam: 'places' };
export interface Thing { id: string; zone: Zone; kind: Kind; n: string; /** metres */ m: number; /** the size in words */ s: string; t: string; more: readonly string[]; /** how it is made: components/scale/fam */ model: string; /** the picture is this many times wider than the size */ fits: number }
const FOOT = 0.22, YOU = 1.7;
/** what its size means, for those that have no long story */
const beside = (m: number): string[] => {
  const out: string[] = []; if (m < 0.9) out.push(`${cap(howMany(m, YOU))} of them in a row are as long as you are tall.`); else if (m > 3) out.push(m < 3e7 ? `${m > 1700 ? cap(howMany(YOU, m)) : Math.round(m / YOU)} people would lie head to foot across it.` : m > 1.27e8 ? `${cap(howMany(1.27e7, m))} Earths in a row would span it.` : `The Earth is ${m > 1.27e7 ? `smaller: ${howMany(1.27e7, m)} would fit across it` : `${howMany(m, 1.27e7)} times as wide`}.`);
  if (m < 0.05 || m > 40) { const you = +((YOU * FOOT) / m).toPrecision(2); if (you > 1e-10) out.push(`If it were as large as a football, you would be ${sizeWords(you)} tall.`); } else out.push(`An ant would need ${time(m / 0.03)} to walk from one end to the other.`);
  if (m > 3e8) out.push(`Light needs ${time(m / 299792458)} to cross it.`); return out;
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const time = (s: number): string => { const U: [number, string][] = [[3.156e16, 'billion years'], [3.156e13, 'million years'], [3.156e7, 'years'], [86400, 'days'], [3600, 'hours'], [60, 'minutes'], [0, 'seconds']], [u, n] = U.find(q => s >= q[0] * 1.5)!, v = s / (u || 1); return `${v >= 100 ? Math.round(v).toLocaleString('en-US') : v >= 10 ? Math.round(v) : +v.toFixed(1)} ${n}`; };
const zoneOf = (m: number): Zone => ZONES.find(z => m < z.to)!.id;
const later = (MANY as unknown as [string, string, number, string, string, ...string[]][]).map(([id, n, m, model, t, ...more]): Thing => ({ id, zone: zoneOf(m), kind: KIND[model.split(':')[0]] ?? 'made', n, m, s: sizeWords(m), t, more: [...more, ...beside(m)], model, fits: 1 }));
const first = FIRST.map((f): Thing => ({ ...f, zone: zoneOf(f.m), kind: OLD[f.id] ?? (f.m < 1e-3 ? 'cells' : 'space'), model: f.id === 'person' ? 'person:you' : `first:${f.id}`, fits: f.fits ?? 1 }));
export const THINGS: readonly Thing[] = [...first, ...later].sort((a, b) => a.m * a.fits - b.m * b.fits || a.m - b.m);
const AT = new Map(THINGS.map((t, i) => [t.id, i])); export const indexOf = (id: string): number => AT.get(id) ?? -1;
export const thing = (id: string): Thing | undefined => THINGS[indexOf(id)];

/** how wide the model is, in metres; `fits` below 1 only brings the eye nearer */
export const breadth = (t: Thing): number => t.m * Math.max(1, t.fits);
/** the size of the picture, as a power of ten, when one stands in front of it */
export const STOPS: readonly number[] = THINGS.map(t => Math.log10(t.m * t.fits));
const LAST = THINGS.length - 1;
/** the parts of the way on the rail, from 0 to 1: half of the room is shared evenly, half goes to where the most things are */
export const SPANS = (() => { let at = 0, first = 0; return ZONES.map(z => { const n = THINGS.filter(t => t.zone === z.id).length, w = 0.5 / ZONES.length + (0.5 * n) / THINGS.length, o = { id: z.id, n: z.n, first, count: n, from: at, end: at + w }; at += w; first += n; return o; }); })();
/** where each thing is on it */
export const RAIL: readonly number[] = SPANS.flatMap(s => Array.from({ length: s.count }, (_, k) => { const i = s.first + k; return i === 0 ? 0 : i === LAST ? 1 : s.from + ((k + 0.5) / s.count) * (s.end - s.from); }));
export function atRail(v: number): number { let a = 0, b = LAST; while (b - a > 1) { const m = (a + b) >> 1; if (RAIL[m] <= v) a = m; else b = m; } return v - RAIL[a] < RAIL[b] - v ? a : b; }
