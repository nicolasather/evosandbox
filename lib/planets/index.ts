import file from '@/data/earth/planets.json';
import type { NewsSure } from '@/lib/news/types';

/* THE PLANETS THROUGH TIME: from the birth of the Sun to its end. Pure: a planet and a moment in, what it was like then and how it looks out.
   Moments are millions of years from today, negative = ago. Words and dates: tools/earth/planets.txt. */

export type LookKey = 'melt' | 'wet' | 'haze' | 'craters' | 'lava' | 'ice' | 'ring' | 'dim' | 'swell';
export type PastLook = Readonly<Record<LookKey, number>>;
export interface PlanetAge { at: number; n: string; t: string; air: string; temp: string; look: Partial<Record<LookKey, number>> }
export interface PlanetEvent { at: number; s: NewsSure; k: string; n: string; t: string }
export interface Planet { id: string; line: string; open: string; ages: PlanetAge[]; events: PlanetEvent[]; seen: { y: number; needs: string[]; t: string }[]; /** true of it today */ facts: string[]; src: string }

export const PLANETS: readonly Planet[] = (file as unknown as { planets: Planet[] }).planets;
export const PLANET_NAME: Readonly<Record<string, string>> = { mercury: 'Mercury', venus: 'Venus', earth: 'Earth', moon: 'Moon', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune' };
/** their size today, in km (mean diameter) */
export const ACROSS: Readonly<Record<string, number>> = { mercury: 4879, venus: 12104, earth: 12742, moon: 3475, mars: 6779, jupiter: 139822, saturn: 116464, uranus: 50724, neptune: 49244 };
const BY = new Map(PLANETS.map(p => [p.id, p]));
export const planet = (id: string): Planet | undefined => BY.get(id);
export const START = -4568, END = 8000;

/* the bar: the same for all of them, so that they can be laid side by side. The first billion years and the time round today have the most room. */
const BAR: readonly (readonly [number, number])[] = [[START, 0], [-4500, 0.09], [-4350, 0.16], [-4000, 0.25], [-3500, 0.36], [-2500, 0.45], [-1000, 0.54], [-300, 0.62], [-50, 0.68], [0, 0.72], [50, 0.75], [300, 0.8], [1500, 0.86], [4500, 0.92], [END, 1]];
const along = (v: number, from: 0 | 1, to: 0 | 1): number => { const i = Math.max(1, BAR.findIndex(p => p[from] >= v)), a = BAR[i - 1], b = BAR[i] ?? BAR[BAR.length - 1]; return a[to] + ((b[to] - a[to]) * (v - a[from])) / (b[from] - a[from]); };
export const placeOf = (at: number): number => (at <= START ? 0 : at >= END ? 1 : along(at, 0, 1));
export const momentAt = (place: number): number => (place <= 0 ? START : place >= 1 ? END : along(place, 1, 0));
export const NOW = placeOf(0);

/** Today is an age only where it is written down; elsewhere the last age before it goes on. */
export const ageOf = (p: Planet, at: number): PlanetAge => [...p.ages].reverse().find(a => a.at <= at) ?? p.ages[0];
const KEYS: readonly LookKey[] = ['melt', 'wet', 'haze', 'craters', 'lava', 'ice', 'ring', 'dim', 'swell'];
/** Only Saturn has rings one can see today; at that time nothing may differ from the photographs. */
const TODAY_LOOK: Readonly<Record<string, Partial<Record<LookKey, number>>>> = { saturn: { ring: 1 } };
/** How it looks: halfway between the ages before and after, along the bar. The change happens round the beginning of an age, not all the time. */
export function lookAt(p: Planet, at: number): PastLook {
  const x = placeOf(at), i = p.ages.indexOf(ageOf(p, at)), a = p.ages[i], b = p.ages[i + 1], out = {} as Record<LookKey, number>;
  const len = b ? placeOf(b.at) - placeOf(a.at) : 1, t = b ? Math.min(1, Math.max(0, (x - placeOf(b.at) + len * 0.45) / (len * 0.45))) : 0, e = t * t * (3 - 2 * t);
  for (const k of KEYS) out[k] = (a.look[k] ?? 0) * (1 - e) + (b?.look[k] ?? 0) * e;
  if (Math.abs(at) < 1e-9) for (const k of KEYS) out[k] = TODAY_LOOK[p.id]?.[k] ?? 0; return out;
}
export const eventsNear = (p: Planet, at: number, n = 3): PlanetEvent[] => { const x = placeOf(at); return [...p.events].sort((a, b) => Math.abs(placeOf(a.at) - x) - Math.abs(placeOf(b.at) - x)).slice(0, n).sort((a, b) => a.at - b.at); };
/** The event one is standing on, if any. */
export const eventAt = (p: Planet, at: number): PlanetEvent | null => { const e = eventsNear(p, at, 1)[0]; return e && Math.abs(placeOf(e.at) - placeOf(at)) < 0.012 ? e : null; };

/** The events as they stand on the bar: those that are too close to be pressed one by one share a point. */
export function pointsOf(p: Planet): PlanetEvent[][] { const out: PlanetEvent[][] = []; for (const e of p.events) { const g = out[out.length - 1]; if (g && placeOf(e.at) - placeOf(g[0].at) < 0.007) g.push(e); else out.push([e]); } return out; }
/** what stands at the point of the bar where one is */
export function pointAt(p: Planet, at: number): PlanetEvent[] { const x = placeOf(at), far = (g: PlanetEvent[]) => Math.min(...g.map(e => Math.abs(placeOf(e.at) - x))), g = pointsOf(p).sort((a, b) => far(a) - far(b))[0]; return g && far(g) < 0.012 ? g : []; }

const amount = (m: number): string => (m >= 1000 ? `${+(m / 1000).toFixed(m >= 4500 && m < 4570 ? 2 : 1)} billion years` : m >= 1 ? `${m >= 100 ? Math.round(m / 5) * 5 : Math.round(m)} million years` : m >= 0.001 ? `${(Math.round(m * 1000) * 1000).toLocaleString('en-US')} years` : `${Math.max(1, Math.round(m * 1e6))} years`);
export const momentText = (at: number): string => (Math.abs(at) < 1e-9 ? 'Today' : at < 0 ? `${amount(-at)} ago` : `In ${amount(at)}`);
/** what a date rests on */
export const SURE_WORDS: Readonly<Record<NewsSure, string>> = { known: 'Well established', debated: 'A hypothesis, debated', forecast: '', guess: '' };
/** The Earth's own model of its past (lib/kardashev/deep) knows these ages of the Earth; what lies ahead has only a stand-in. */
export const earthLook = (at: number): 'lava' | 'bare' | 'dry' | null => (at < 100 ? null : at < 900 ? 'dry' : at < 6500 ? 'bare' : 'lava');
