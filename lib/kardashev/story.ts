import file from '@/data/earth/story.json';
import folkFile from '@/data/earth/folk.json';
import moreFile from '@/data/earth/more.json';
import humanity from '@/data/news/humanity.json';
import world from '@/data/earth/world.json';
import { wattsOf, yearText } from './index';

/* WHAT THE WORLD WAS LIKE THEN: the facts beside the globe (components/kardashev/EarthStory). Pure: a year and a place on the scale in,
   words out. All figures live in data/earth/story.json and world.json; between two of them straight lines are drawn, and what nobody knows is not shown. */

type Line = readonly (readonly number[])[];
/** how a figure stands beside today's: the words, which way, and today's share of the longer of the two bars */
export interface Versus { text: string; way: 'more' | 'less' | 'same'; /** then : today, both 0..1, the larger one = 1 */ then?: number; now?: number }
export interface Row { id: string; label: string; value: string; note?: string; vs?: Versus }
export interface Place { /** where */ at: string; p: readonly [number, number]; /** the ground there (components/kardashev/ground2d) */ s: string; /** what to measure a person against, in metres */ f?: { k: 'thing' | 'ice' | 'drop' | 'plume' | 'crater' | 'wave'; m: number; l: string }; m?: string }
/** size: s = to the shoulder, t = tall, l = long, w = between the wing tips, in metres; h = the ground it lived on; w = its picture */
export interface Beast { w: string; p: readonly [number, number]; s: readonly [string, number]; kg?: number; h?: string; /** how to draw it when no picture can stand there (components/kardashev/silhouettes) */ shape?: string }
export interface Animal extends Beast { n: string; from: number; gone: number; where: string; t: string; robot?: 1 }
export interface Kin extends Beast { n: string; role: 'us' | 'ancestor' | 'cousin'; tag: string; t: string; from: number; to: number | null }
export interface Rare { n: string; where: string; t: string }
export interface Fact { t: string; when?: string; d?: string; at: 'planet' | 'street'; place?: Place; /** the year to turn the clock to, when it is another one */ y?: number }

const W = world as unknown as { zoo: Record<string, Beast>; animals: Animal[]; kin: Omit<Kin, 'from' | 'to'>[]; facts: Place[]; tales: Place[]; today: Record<string, number> } & Record<'temp' | 'farm' | 'read' | 'child' | 'iceland', Line> & { fast: [number, number, string][]; word: [number, string][]; cities: Record<string, [number, number]>; deepSources: string[]; future: Animal[] };
export const SOURCES: readonly string[] = [...file.sources, ...folkFile.sources, ...moreFile.sources, ...world.deepSources];
export const ANIMALS: readonly Animal[] = [...file.animals.map(a => ({ ...a, ...W.zoo[a.n] })), ...W.animals].sort((a, b) => a.gone - b.gone);
/** animals and robots of times to come: every one a guess */
export const FUTURE: readonly Animal[] = W.future;
const KIN: readonly Kin[] = (file.humans as [string, number, number | null][]).map(([n, from, to]) => ({ ...W.kin.find(k => k.n === n)!, from, to }));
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
const T = W.today;
/** "24% less than today", "6 times today" */
export function versus(then: number, now: number, unit: 'share' | 'degrees' | 'points' = 'share'): Versus {
  const top = Math.max(then, now) || 1, bars = { then: Math.max(0, then / top), now: Math.max(0, now / top) };
  if (unit !== 'share') { const d = then - now, a = Math.abs(d); if (a < (unit === 'degrees' ? 0.15 : 1)) return { text: 'the same as today', way: 'same', ...bars }; return { text: unit === 'degrees' ? `${a < 3 ? a.toFixed(1).replace(/\.0$/, '') : Math.round(a)} °C ${d < 0 ? 'colder' : 'warmer'} than today` : `${Math.round(a)} ${d < 0 ? 'fewer' : 'more'} than today`, way: d < 0 ? 'less' : 'more', ...bars }; }
  const r = then / now; if (then <= 0) return { text: 'nothing yet', way: 'less', ...bars };
  if (Math.abs(r - 1) < 0.02) return { text: 'as much as today', way: 'same', ...bars };
  if (r < 0.02) return { text: `${people(1 / r)} times less than today`, way: 'less', ...bars };
  if (r < 1) return { text: `${Math.round((1 - r) * 100)}% less than today`, way: 'less', ...bars };
  return { text: r < 3 ? `${Math.round((r - 1) * 100)}% more than today` : `${r < 10 ? +r.toFixed(1) : people(r)} times today`, way: 'more', ...bars };
}
const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
/** kinds of humans (and near humans) alive in a year, the oldest first */
export const kindsAt = (y: number): string[] => (file.humans as [string, number, number | null][]).filter(([, a, b]) => a <= y && (b === null || y < b)).map(h => h[0]);
/** "Two at once" */
export const countText = (n: number): string => `${NUMBER[n] ?? n} at once`;
/** the same with who they are to us: we come first, then those we come from, then the cousins */
export const kinAt = (y: number): Kin[] => KIN.filter(k => k.from <= y && (k.to === null || y < k.to)).sort((a, b) => ['us', 'ancestor', 'cousin'].indexOf(a.role) - ['us', 'ancestor', 'cousin'].indexOf(b.role) || b.from - a.from);
/** what to say about us in that year, when we are not there yet */
export const untilUs = (y: number): string | null => { const n = -300_000 - y; return n <= 0 ? null : `We are not there yet. The first Homo sapiens comes in ${n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : (Math.round(n / 1e4) * 1e4).toLocaleString('en-US')} years.`; };
const POWER: readonly [number, string][] = [[55, 'less than one old light bulb'], [160, 'about one old light bulb'], [450, 'a few old light bulbs'], [1100, 'about one horse'], [2800, 'three horses, day and night'], [12000, 'ten horses, day and night'], [Infinity, 'more than any king ever had']];

export function rowsAt(year: number, k: number): Row[] {
  const y = Math.round(year), out: Row[] = [], pop = on(S.population, y, true), soon = y > TODAY, then = (v: number, now: number, unit?: Parameters<typeof versus>[2]) => (y >= 2020 ? undefined : versus(v, now, unit));
  if (pop) out.push({ id: 'people', label: soon ? 'People, by forecast' : 'People', value: y < 1800 ? `about ${people(pop)}` : people(pop), vs: y < 2020 ? { ...versus(pop, T.people), ...(pop / T.people < 0.02 ? { text: `one for every ${people(T.people / pop)} alive today` } : {}) } : undefined });
  else out.push(y < 0 ? { id: 'people', label: 'People and their kin', value: 'some tens of thousands', note: 'Nobody knows more exactly. They would fit into one stadium.' } : (q => ({ id: 'people', label: 'People, perhaps', value: q[1], note: q[2] }))(last(file.many as [number, string, string][], Math.max(y, LAST_FORECAST + 1))!));
  const co2 = on(S.co2, Math.min(y, 2024));
  if (y <= TODAY) out.push(co2 ? { id: 'air', label: 'Carbon dioxide in the air', value: `${Math.round(co2)} ppm`, vs: then(co2, T.co2), note: y > 1950 ? `It was 280 before there were factories: ${Math.round((co2 / 280 - 1) * 100)}% more now.` : undefined }
    : y < -2_600_000 ? { id: 'air', label: 'Carbon dioxide in the air', value: 'perhaps 400 ppm', vs: versus(400, T.co2), note: 'Nearly as much as today. The sea stood far higher.' }
    : { id: 'air', label: 'Carbon dioxide in the air', value: '180 to 300 ppm', vs: { ...versus(240, T.co2), text: `${Math.round((1 - 300 / T.co2) * 100)} to ${Math.round((1 - 180 / T.co2) * 100)}% less than today` }, note: 'It swings with the ice: little when the ice is large.' });
  const temp = y > TODAY ? null : on(W.temp, y); if (temp !== null) out.push({ id: 'temp', label: 'Average on Earth', value: `about ${y > 1850 ? temp.toFixed(1) : Math.round(temp)} °C`, vs: then(temp, T.temp, 'degrees') });
  if (y < -50000) out.push({ id: 'power', label: 'Power per person', value: 'about 100 watts', vs: versus(100, T.power), note: y < -1000000 ? 'What a body makes out of food. Nothing else is working for them.' : 'Food, and a fire now and then.' });
  else if (pop) { const w = wattsOf(k) / pop, r = w >= 100 ? Math.round(w / 10) * 10 : Math.round(w); out.push({ id: 'power', label: 'Power per person', value: `${r.toLocaleString('en-US')} watts`, vs: then(w, T.power), note: POWER.find(p => w < p[0])![1] }); }
  const life = on(S.life, y); if (life) out.push({ id: 'life', label: 'A newborn can expect', value: `${Math.round(life)} years`, vs: then(life, T.life, 'points'), note: y < 1900 ? 'So low because nearly half died as children.' : undefined });
  const child = on(W.child, y); if (child !== null) out.push({ id: 'child', label: 'Die before they are five', value: child < 10 ? `${child.toFixed(1).replace(/\.0$/, '')} in a hundred` : `${Math.round(child)} in a hundred`, vs: then(child, T.child) }); else if (y < 1800 && y > -300_000) out.push({ id: 'child', label: 'Die as children', value: 'nearly half' });
  const c = y > TODAY ? undefined : [...(file.cities as [number, string, string][])].reverse().find(q => q[0] <= y); if (c) out.push({ id: 'city', label: 'Largest city', value: c[1], note: `${c[2]} people` });
  const town = y > 2050 ? null : on(S.town, y); if (town) out.push({ id: 'town', label: 'Live in towns', value: town < 2 ? 'one in a hundred' : `${Math.round(town)} in a hundred`, vs: then(town, T.town, 'points') });
  const read = y > TODAY ? null : on(W.read, Math.min(y, 2022)); if (read) out.push({ id: 'read', label: 'Grown-ups who can read', value: `${Math.round(read)} in a hundred`, vs: then(read, T.read, 'points') }); else if (y >= -3300 && y < 1820) out.push({ id: 'read', label: 'Grown-ups who can read', value: y < 1500 ? 'a few in a hundred' : 'about one in ten' });
  const farm = y > TODAY ? null : on(W.farm, Math.min(y, 2023)); if (farm) out.push({ id: 'farm', label: 'Land that is farmed', value: farm < 1 ? 'less than 1%' : `${Math.round(farm)}%`, vs: then(farm, T.farm) });
  const ice = y > TODAY ? null : on(W.iceland, y); if (ice !== null && Math.abs(ice - T.ice) > 0.4) out.push({ id: 'ice', label: 'Land under ice', value: `${Math.round(ice)}%`, vs: then(ice, T.ice) });
  const sea = on(S.sea, y); if (sea !== null && Math.abs(sea) >= 1) out.push({ id: 'sea', label: 'The sea stands', value: `${Math.round(Math.abs(sea))} m ${sea < 0 ? 'lower' : 'higher'}`, note: sea <= -30 ? 'Than today. One can walk from France to England.' : 'Than today.' });
  const fast = y > TODAY ? undefined : [...W.fast].reverse().find(f => f[0] <= y); if (fast) out.push({ id: 'fast', label: 'Fastest a person has been', value: `${fast[1].toLocaleString('en-US')} km/h`, note: fast[1] < 6 ? 'On foot, for a day. A sprint makes 30.' : fast[2] });
  const word = y > TODAY ? undefined : [...W.word].reverse().find(f => f[0] <= y); if (word && y > -100_000) out.push({ id: 'word', label: 'News travels', value: word[1] });
  const tall = y > TODAY ? undefined : last(file.tallest as [number, string, number][], y); if (tall) out.push({ id: 'tall', label: 'Tallest thing built', value: `${tall[2]} m`, note: tall[1] });
  const sums = y > TODAY ? undefined : last(file.sums as [number, string, string?][], y); if (sums) out.push({ id: 'sums', label: 'Fastest at sums', value: sums[1], note: sums[2] });
  if (y > 2030) for (const a of file.ahead as unknown as { id: string; label: string; rows: [number, string, string][] }[]) { const q = last(a.rows, y); if (q) out.push({ id: a.id, label: a.label, value: q[1], note: q[2] }); }
  if (!pop && y > 0 && y < 2700) out.push({ id: 'power', label: 'If there are ten billion', value: `${people(wattsOf(k) / 1e10)} watts each`, note: 'It was about 2,400 in 2025.' });
  const born = on(S.born, y, true); if (born) out.push({ id: 'born', label: 'People born so far, ever', value: people(born) });
  return out;
}

/** the newest entry of a list that has begun by then */
function last<T extends readonly [number, ...unknown[]]>(list: readonly T[], y: number): T | undefined { return [...list].reverse().find(q => q[0] <= y); }

export interface Life { n: string; years: number; guess: boolean; /** of the longest in the list, 0..1 */ share: number }
/** How long they live, from today on: measured, then a forecast (people), then a guess. */
export function livesAt(year: number): Life[] {
  if (year < 2020) return []; const list = file.lives.list as unknown as [string, Line, number][];
  const all = list.filter(q => year >= q[1][0][0]).map(([n, line, sure]) => ({ n, years: on(line, Math.min(year, line[line.length - 1][0])) ?? line[0][1], guess: year > sure })), top = Math.max(...all.map(a => a.years)); return all.map(a => ({ ...a, share: a.years / top }));
}
export interface Might { /** the strongest power of the age, by common judgement */ who?: string; why?: string; /** shares of the world economy, the largest first */ rows: { n: string; pct: number; share: number }[]; about?: string }
/** After 2075 it is a guess, and names no country of today. Who was strongest: one name by judgement, and the largest economies by estimate; null before there were states. */
export function mightAt(year: number): Might | null {
  const y = Math.round(year), p = y > 2075 ? last(file.mightAhead as [number, string, string][], y) : y > 2030 ? undefined : last(file.powers as [number, string, string][], y), all = file.wealth.rows as unknown as [number, [string, number][]][];
  const near = y < 1 || y > 2075 ? undefined : all.reduce((a, b) => (Math.abs(b[0] - y) < Math.abs(a[0] - y) ? b : a)); if (!p && !near) return null; const top = near ? near[1][0][1] : 1;
  return { who: p?.[1], why: p?.[2], rows: (near?.[1] ?? []).map(([n, pct]) => ({ n, pct, share: pct / top })), about: near && (near[0] > TODAY ? `A forecast for ${near[0]}, made in 2017` : near[0] === TODAY ? 'In 2025, by what money buys' : `Estimates for ${near[0] < 1000 ? 'the year ' : ''}${near[0]}`) };
}
/** What may be about in that year, people's machines and animals by turns. */
export function futureAt(year: number): Animal[] {
  if (year < 2030) return []; const here = FUTURE.filter(a => a.from <= year && year < a.gone).sort((a, b) => b.from - a.from), r = here.filter(a => a.robot), b = here.filter(a => !a.robot), out: Animal[] = [];
  for (let i = 0; i < Math.max(r.length, b.length); i++) { if (b[i]) out.push(b[i]); if (r[i]) out.push(r[i]); } return out;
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
  const of = (at: Fact['at']): Fact[] => file.facts.map((f, i) => ({ f, place: W.facts[i] })).filter(({ f }) => f.at === at && f.from <= year && year <= f.to).sort((a, b) => (year > TODAY + 5 ? b.f.from - a.f.from : 0)).map(({ f, place }) => ({ t: f.t, at, place }));
  const ago = Math.max(1, TODAY + 1 - Math.min(year, TODAY)), tale: Fact[] = humanity.humanity.map((h, i) => ({ ...h, place: W.tales[i] })).filter(h => (h.y <= year || h.y - year < ago * 0.03) && (year > TODAY || h.y <= TODAY)).sort((a, b) => Math.abs(year - a.y) - Math.abs(year - b.y)).slice(0, 7).map(h => ({ t: h.t, d: h.d, when: yearText(h.y), at: near ? 'street' : 'planet', place: h.place }));
  const a = near ? of('street') : of('planet'), b = near ? of('planet') : of('street'), out: Fact[] = [];
  for (let i = 0; i < Math.max(a.length, tale.length); i++) { if (a[i]) out.push(a[i]); if (tale[i]) out.push(tale[i]); }
  return [...out, ...b];
}

/** One side of how people live: `value` in words, `bar` when it is a figure (0..1 of the most there has been, and today's). */
export interface Side { id: string; label: string; value: string; note?: string; guess: boolean; bar?: { then: number; now: number } }
interface Topic { id: string; label: string; unit?: string; digits?: number; sure?: number; note?: string; line?: [number, number][]; steps?: [number, string, string?][] }
/** How people live in a year, group by group (data/earth/folk.json): measured or known for the past, a guess after today. */
export const folkAt = (year: number): Told[] => tell(folkFile.groups as unknown as Group[], year);
/** More figures for one of the four tabs, group by group (data/earth/more.json). */
export const moreAt = (tab: 'figures' | 'people' | 'nature' | 'animals', year: number): Told[] => tell((moreFile.groups as unknown as (Group & { tab: string })[]).filter(g => g.tab === tab), year);
interface Group { name: string; topics: Topic[] }
export interface Told { name: string; sides: Side[] }
/** a figure as it is read: 3 = 0.001, 0 = whole, -2 = to the hundred */
const figure = (v: number, digits: number): string => { if (digits < 0) { const e = 10 ** -digits; if (v < e * 10) return v < 10 ? v.toFixed(v < 1 ? 2 : 0) : String(Math.round(v)); v = Math.round(v / e) * e; } return Number(v.toFixed(Math.max(0, digits))).toLocaleString('en-US', { maximumFractionDigits: Math.max(0, digits) }); };
function tell(groups: Group[], year: number): Told[] {
  const y = Math.round(year);
  return groups.map(g => ({ name: g.name, sides: g.topics.flatMap((t): Side[] => {
    const q = t.steps && last(t.steps, y), end = t.line?.[t.line.length - 1];
    // measured; or, until the first guess after it, as it was when it was last measured (never an older row)
    const held = !!end && y > end[0] && end[0] >= 2000 && !(q && q[0] > end[0]), v = !t.line ? null : held ? end![1] : y <= t.sure! ? on(t.line, y) : null;
    if (v !== null) {
      const most = Math.max(...t.line!.map(r => r[1])), guess = held && y > TODAY + 1;
      return [{ id: t.id, label: t.label, value: t.unit!.replace('{}', v < 1 && !t.digits ? 'less than one' : figure(v, t.digits ?? 0)).replace(/^1 years/, '1 year'), note: guess ? `As it was in ${end![0]}.` : t.note, guess, bar: end![0] >= 2000 ? { then: v / most, now: end![1] / most } : undefined }];
    }
    return q ? [{ id: t.id, label: t.label, value: q[1], note: q[2], guess: y > TODAY + 1 }] : [];
  }) })).filter(g => g.sides.length);
}
