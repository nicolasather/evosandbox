import file from '@/data/earth/story.json';
import humanity from '@/data/news/humanity.json';
import { wattsOf, yearText } from './index';

/* WHAT THE WORLD WAS LIKE THEN: the facts beside the globe (components/kardashev/EarthStory). Pure: a year and a place on the scale in,
   words out. All figures live in data/earth/story.json; between two of them straight lines are drawn, and what nobody knows is not shown. */

type Line = readonly (readonly number[])[];
export interface Row { id: string; label: string; value: string; note?: string }
export interface Animal { n: string; from: number; gone: number; where: string; t: string }
export interface Rare { n: string; where: string; t: string }
export interface Fact { t: string; when?: string; d?: string; at: 'planet' | 'street' }

export const SOURCES = file.sources as readonly string[];
export const ANIMALS = file.animals as readonly Animal[];
const S = file.stats as unknown as Record<'population' | 'life' | 'born' | 'co2' | 'sea' | 'town', Line>;
const LAST_FORECAST = 2100, TODAY = 2025;

/** The value of a line in a year, or null outside it. `log` for what grows by multiplying. */
export function on(line: Line, y: number, log = false): number | null {
  if (y < line[0][0]) return null; const i = line.findIndex(p => p[0] >= y); if (i < 0) return null; if (i === 0) return line[0][1];
  const [a, va] = line[i - 1], [b, vb] = line[i], t = (y - a) / (b - a); return log && va > 0 && vb > 0 ? Math.exp(Math.log(va) + (Math.log(vb) - Math.log(va)) * t) : va + (vb - va) * t;
}
/** two figures that mean something, the rest is not known */
export function people(n: number): string {
  const e = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1), r = Math.round(n / e) * e;
  return r >= 1e9 ? `${(r / 1e9).toFixed(1).replace(/\.0$/, '')} billion` : r >= 1e6 ? `${+(r / 1e6).toFixed(1)} million` : r.toLocaleString('en-US');
}
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
/** kinds of humans (and near humans) alive in a year, the oldest first */
export const kindsAt = (y: number): string[] => (file.humans as [string, number, number | null][]).filter(([, a, b]) => a <= y && (b === null || y < b)).map(h => h[0]);
const POWER: readonly [number, string][] = [[55, 'less than one old light bulb'], [160, 'about one old light bulb'], [450, 'a few old light bulbs'], [1100, 'about one horse'], [2800, 'three horses, day and night'], [12000, 'ten horses, day and night'], [Infinity, 'more than any king ever had']];

export function rowsAt(year: number, k: number): Row[] {
  const y = Math.round(year), out: Row[] = [], pop = on(S.population, y, true), soon = y > TODAY;
  if (pop) out.push({ id: 'people', label: soon ? 'People, by forecast' : 'People', value: y < 1800 ? `about ${people(pop)}` : people(pop) });
  else out.push(y < 0 ? { id: 'people', label: 'People and their kin', value: 'some tens of thousands', note: 'Nobody knows more exactly.' } : { id: 'people', label: 'People', value: 'nobody knows', note: `Forecasts end in ${LAST_FORECAST}.` });
  const kinds = kindsAt(y); if (y < -38000) out.push({ id: 'kinds', label: 'Kinds of humans', value: `${NUMBER[kinds.length] ?? kinds.length} at once`, note: kinds.join(', ') });
  const life = on(S.life, y); if (life) out.push({ id: 'life', label: 'A newborn can expect', value: `${Math.round(life)} years`, note: y < 1900 ? 'So low because nearly half died as children.' : undefined });
  if (y < -50000) out.push({ id: 'power', label: 'Power per person', value: 'about 100 watts', note: y < -1000000 ? 'What a body makes out of food. Nothing else is working for them.' : 'Food, and a fire now and then.' });
  else if (pop) { const w = wattsOf(k) / pop, r = w >= 100 ? Math.round(w / 10) * 10 : Math.round(w); out.push({ id: 'power', label: 'Power per person', value: `${r.toLocaleString('en-US')} watts`, note: POWER.find(p => w < p[0])![1] }); }
  const c = y > TODAY ? undefined : [...(file.cities as [number, string, string][])].reverse().find(q => q[0] <= y); if (c) out.push({ id: 'city', label: 'Largest city', value: c[1], note: `${c[2]} people` });
  const town = y > 2050 ? null : on(S.town, y); if (town) out.push({ id: 'town', label: 'Live in towns', value: town < 2 ? 'one in a hundred' : `${Math.round(town)} in a hundred` });
  const co2 = on(S.co2, Math.min(y, 2024)); if (y <= TODAY) out.push({ id: 'air', label: 'Carbon dioxide in the air', value: co2 ? `${Math.round(co2)} ppm` : y < -2_600_000 ? 'perhaps 400 ppm' : '180 to 300 ppm', note: co2 && y > 1950 ? 'It was 280 before there were factories.' : y < -2_600_000 ? 'As much as today. The sea stood far higher.' : undefined });
  const sea = on(S.sea, y); if (sea !== null && Math.abs(sea) >= 1) out.push({ id: 'sea', label: 'The sea stands', value: `${Math.round(Math.abs(sea))} m ${sea < 0 ? 'lower' : 'higher'} than today` });
  if (!pop && y > 0) out.push({ id: 'power', label: 'If there are ten billion', value: `${people(wattsOf(k) / 1e10)} watts each`, note: 'It was about 2,400 in 2025.' });
  const born = on(S.born, y, true); if (born) out.push({ id: 'born', label: 'People born so far, ever', value: people(born) });
  return out;
}

/** Alive in that year and gone today, those with the least time left first; and those that have only just gone. */
export function animalsAt(year: number): { alive: Animal[]; lost: Animal[] } {
  const back = Math.max(60, (TODAY + 100 - year) * 0.25);
  return { alive: ANIMALS.filter(a => a.from <= year && year < a.gone), lost: ANIMALS.filter(a => a.gone <= year && a.gone > year - (year > 1950 ? 130 : back)).reverse() };
}
export const rareAt = (year: number): readonly Rare[] => (year >= 1990 && year <= 2040 ? file.rare : []);
/** "Gone since 1662", "Gone since about 9000 BCE" */
export const goneText = (a: Animal): string => (a.gone > 1500 ? `Last seen in ${a.gone}` : `Gone since about ${a.gone > 0 ? 'the year ' : ''}${yearText(a.gone)}`);

/** Facts true in that year: from far away those of the planet first, from close by those of everyday life; stories of the time in between. */
export function factsAt(year: number, near: boolean): Fact[] {
  const of = (at: Fact['at']): Fact[] => file.facts.filter(f => f.at === at && f.from <= year && year <= f.to).map(f => ({ t: f.t, at }));
  const ago = Math.max(1, TODAY + 1 - Math.min(year, TODAY)), tale: Fact[] = humanity.humanity.filter(h => (h.y <= year || h.y - year < ago * 0.03) && (year > TODAY || h.y <= TODAY)).sort((a, b) => Math.abs(year - a.y) - Math.abs(year - b.y)).slice(0, 7).map(h => ({ t: h.t, d: h.d, when: yearText(h.y), at: near ? 'street' : 'planet' }));
  const a = near ? of('street') : of('planet'), b = near ? of('planet') : of('street'), out: Fact[] = [];
  for (let i = 0; i < Math.max(a.length, tale.length); i++) { if (a[i]) out.push(a[i]); if (tale[i]) out.push(tale[i]); }
  return [...out, ...b];
}
