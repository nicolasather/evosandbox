import world from '@/data/earth/world.json';
import { ANIMALS, on, versus, type Animal, type Fact, type Place, type Row } from './story';

/* BEFORE PEOPLE: from the first ape-men back to the day the Earth was made. No scale here, for nobody used any energy: the bar runs over
   the ages instead. Pure: a year in, words out. The figures are in data/earth/world.json (built from tools/earth). */

type Line = readonly (readonly number[])[];
export interface Age { year: number; name: string; line: string; look: Look }
export type Look = 'lava' | 'young' | 'bare' | 'snowball' | 'moss' | 'green' | 'dry' | 'today';
export interface WorldEvent { id: string; y: number; n: string; k: 'eruption' | 'impact' | 'quake' | 'wave' | 'flood' | 'lava' | 'freeze' | 'storm' | 'drought' | 'fire' | 'field'; at: string; p: readonly [number, number]; /** how far it was felt: 1 a region, 2 a continent, 3 the whole Earth */ z: number; f?: Place['f']; t: string; m: string }

const W = world as unknown as { ages: [number, string, string, Look][]; bar: Line; deepCo2: Line; deepTemp: Line; deepOxygen: Line; deepDay: Line; deepSea: Line; largest: [number, string][]; deepAnimals: Animal[]; deepFacts: { from: number; to: number; at: string; p: [number, number]; s: string; f?: Place['f']; t: string; m: string }[]; events: Omit<WorldEvent, 'id'>[] };
export const AGES: readonly Age[] = W.ages.map(([year, name, line, look]) => ({ year, name, line, look }));
export const DEEP_START = W.bar[0][0], DEEP_END = W.bar[W.bar.length - 1][0];
export const DEEP_ANIMALS = W.deepAnimals;
export const EVENTS: readonly WorldEvent[] = W.events.map(e => ({ ...e, id: `${e.k}:${e.y}` }));

/** place on the bar (0 = the Earth is born, 1 = the first people) <-> year. Straight between the marks, so that the lively ages have room. */
export function deepYear(v: number): number {
  const b = W.bar, i = Math.max(1, b.findIndex(p => p[1] >= v)), [ya, va] = b[i - 1], [yb, vb] = b[i]; return v >= 1 ? DEEP_END : ya + (yb - ya) * Math.min(1, Math.max(0, (v - va) / (vb - va)));
}
export function deepPlace(y: number): number {
  const b = W.bar; if (y <= DEEP_START) return 0; if (y >= DEEP_END) return 1; const i = b.findIndex(p => p[0] >= y), [ya, va] = b[i - 1], [yb, vb] = b[i]; return va + ((vb - va) * (y - ya)) / (yb - ya);
}
export const ageAt = (y: number): Age => [...AGES].reverse().find(a => a.year <= y) ?? AGES[0];

/** "252 million years ago", "4.5 billion years ago" */
export function agoText(y: number): string {
  const n = Math.abs(y); return n >= 1e9 ? `${(n / 1e9).toFixed(n >= 4.5e9 && n < 4.55e9 ? 2 : 1).replace(/\.0+$/, '')} billion years ago` : `${n >= 2e7 ? Math.round(n / 1e6) : +(n / 1e6).toFixed(1)} million years ago`;
}
const spanText = (n: number) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion years` : n >= 1e6 ? `${n >= 2e7 ? Math.round(n / 1e6) : +(n / 1e6).toFixed(1)} million years` : `${Math.round(n / 1e4) * 1e4 / 1000},000 years`);

export function deepRows(y: number): Row[] {
  const out: Row[] = [], T = world.today;
  const co2 = on(W.deepCo2, y); out.push(co2 ? { id: 'air', label: 'Carbon dioxide in the air', value: `about ${(Math.round(co2 / 50) * 50).toLocaleString('en-US')} ppm`, vs: versus(co2, T.co2) } : { id: 'air', label: 'Carbon dioxide in the air', value: y < -2.45e9 ? 'far more than today' : 'nobody knows', note: 'There is no air left to measure from then.' });
  const temp = on(W.deepTemp, y), look = ageAt(y).look; out.push(temp !== null ? { id: 'temp', label: 'Average on Earth', value: `about ${Math.round(temp)} °C`, vs: versus(temp, T.temp, 'degrees') } : { id: 'temp', label: 'Average on Earth', value: look === 'lava' ? 'over 1,000 °C at first' : look === 'snowball' ? 'perhaps 20 below zero' : 'nobody knows', note: look === 'lava' ? 'Rock is a liquid.' : undefined });
  const ox = on(W.deepOxygen, y) ?? 21; out.push({ id: 'oxygen', label: 'Oxygen in the air', value: ox < 0.5 ? 'none' : `about ${Math.round(ox)} percent`, vs: versus(ox, T.oxygen), note: ox < 12 ? 'You could not breathe here.' : ox > 26 ? 'Fires burn even in wet wood.' : undefined });
  const day = on(W.deepDay, y) ?? 24; if (day < 23.9) out.push({ id: 'day', label: 'A day lasts', value: `${day.toFixed(day < 20 ? 0 : 1)} hours`, note: `The Earth turns faster. A year has ${Math.round(8766 / day)} days.` });
  const sea = on(W.deepSea, y); if (sea) out.push({ id: 'sea', label: 'The sea stands', value: `about ${Math.round(sea / 10) * 10} m higher`, note: 'Than today. Much of the land is under it.' });
  const big = [...W.largest].reverse().find(l => l[0] <= y); if (big) out.push({ id: 'largest', label: 'Largest living thing', value: big[1] });
  out.push({ id: 'people', label: 'People', value: 'none', note: `Homo sapiens comes in ${spanText(-300_000 - y)}.` });
  return out;
}
export function deepAnimalsAt(y: number): { alive: Animal[]; lost: Animal[] } {
  const all = [...DEEP_ANIMALS, ...ANIMALS.filter(a => a.from < DEEP_END)], back = Math.abs(y) * 0.12;
  return { alive: all.filter(a => a.from <= y && y < a.gone).sort((a, b) => a.gone - b.gone), lost: all.filter(a => a.gone <= y && a.gone > y - back).sort((a, b) => b.gone - a.gone) };
}
export function deepFactsAt(y: number): Fact[] {
  const hit = W.deepFacts.filter(f => f.from <= y && y <= f.to), near = hit.length > 1 ? [] : W.deepFacts.filter(f => !hit.includes(f)).sort((a, b) => Math.min(Math.abs(a.from - y), Math.abs(a.to - y)) - Math.min(Math.abs(b.from - y), Math.abs(b.to - y))).slice(0, 2);
  return [...hit, ...near].map(f => ({ t: f.t, at: 'planet' as const, when: hit.includes(f) ? undefined : agoText((f.from + f.to) / 2), y: hit.includes(f) ? undefined : (f.from + f.to) / 2, place: { at: f.at, p: f.p, s: f.s, f: f.f, m: f.m } }));
}
/** What the Earth itself did about then, the nearest in time first. Nothing that lies ahead of the player: `until` is as far as they have come. */
export function eventsAt(y: number, until = Infinity): WorldEvent[] {
  const ago = Math.max(1, 2026 - y), span = y < DEEP_END ? ago * 0.35 : y > 2040 ? Math.max(190, y > 5300 ? (y - 2026) * 0.22 : 0) : Math.max(60, ago * 0.4); // the years to come lie closer together on the bar
  return EVENTS.filter(e => e.y <= until && Math.abs(e.y - y) <= span).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y)).slice(0, 5);
}
/** The one that is happening right now on the bar, if any. */
export function eventNow(y: number): WorldEvent | null {
  const ago = Math.max(1, 2026 - y), e = EVENTS.reduce((a, b) => (Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a)); return Math.abs(e.y - y) <= (y > 2040 ? Math.max(12, y > 5300 ? (y - 2026) * 0.008 : 0) : Math.max(1, ago * 0.012)) ? e : null;
}
