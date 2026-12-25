import file from '@/data/news/chronicle.json';
import { yearText } from '@/lib/kardashev';
import type { NewsSure, NewsTopic } from './types';

/* THE CHRONICLE: what happened in the world, by year. States, weather and ice, disasters, animals, science and technology, and beyond today what
   is worked out or guessed. Pure: a year and what the player holds in, news out. An entry is only told when its year has come AND every
   thing it needs is held. The words are in tools/news/*.txt (built into data/news/chronicle.json by tools/news/build.py). */

export interface Entry { id: string; y: number; k: NewsTopic; s: NewsSure; at: string; p: readonly [number, number]; t: string; d: string; needs?: readonly string[]; items?: readonly string[]; /** the animal it is about */ beast?: string }
export interface State { n: string; from: number; to: number; at: string; p: readonly [number, number]; items: readonly string[]; t: string; end?: string }

const F = file as unknown as { news: Entry[]; states: State[] };
export const STATES: readonly State[] = F.states;
export const TODAY = 2025;
/** still there in 2025 */
export const STILL = 9999;
const FARMS = ['agriculture'];
const stateNews = (s: State): Entry[] => {
  const [first, ...rest] = s.t.split(/(?<=\.) /), base = { k: 'people' as const, s: (s.from < -1000 ? 'debated' : 'known') as NewsSure, at: s.at, p: s.p, needs: FARMS, items: s.items };
  return [{ ...base, id: `s+${s.n}`, y: s.from, t: `${s.n}. ${first}`, d: rest.join(' ') || `${s.at}.` }, ...(s.end && s.to < STILL ? [{ ...base, id: `s-${s.n}`, y: s.to, t: `The end of an age: ${s.n}.`, d: s.end }] : [])];
};
export const CHRONICLE: readonly Entry[] = [...F.news, ...STATES.flatMap(stateNews)].sort((a, b) => a.y - b.y);
const BY = new Map(CHRONICLE.map(e => [e.id, e]));
export const entryOf = (id: string): Entry | undefined => BY.get(id);

/** The year of a story: exact where history knows it, rounded where the ground can only tell about when. */
export const newsYear = (y: number): string => (y >= 1000 ? String(y) : y > 0 ? `${y} CE` : y > -3000 ? `${-y} BCE` : yearText(y));

/** News about people and what they find out; the rest is about the Earth and its animals. */
export const HUMAN_TOPICS: ReadonlySet<NewsTopic> = new Set<NewsTopic>(['people', 'science', 'tech']);
export const TOPIC_NAME: Readonly<Record<NewsTopic, string>> = { people: 'People and states', climate: 'Climate', disaster: 'Disaster', animal: 'Animals', science: 'Science', tech: 'Inventions' };
export const SURE_NAME: Readonly<Record<NewsSure, string>> = { known: '', debated: 'Debated', forecast: 'Forecast', guess: 'A guess' };

const holds = (e: Entry, held: ReadonlySet<string>) => !e.needs || e.needs.every(id => held.has(id));
/** How far apart two years feel: a century matters in 1900 and is nothing in the Stone Age. */
export function apart(a: number, b: number): number { const f = (y: number) => (y <= TODAY ? -Math.log(TODAY + 30 - y) : -Math.log(30) + (y - TODAY) / 400); return Math.abs(f(a) - f(b)); }
/** Still news in that year? */
export const NEAR = 0.62;
export const relevant = (e: Entry, year: number): boolean => e.y <= year && apart(e.y, year) <= NEAR;

/** The next `n` stories of these topics that have not been told, the topics by turns: the one that has been silent longest first. */
export function nextEntries(told: ReadonlySet<string>, year: number, held: ReadonlySet<string>, n: number, recent: readonly NewsTopic[], topics?: ReadonlySet<NewsTopic>): Entry[] {
  const pool = CHRONICLE.filter(e => e.y <= year && (!topics || topics.has(e.k)) && !told.has(`c:${e.id}`) && holds(e, held)), out: Entry[] = [], last = [...recent];
  for (; out.length < n && pool.length;) {
    // once the years round about are told, the older ones that were passed over come up, never what lies ahead
    const near = pool.filter(e => relevant(e, year)), from = near.length ? near : pool;
    const wait = (k: NewsTopic) => { const i = last.lastIndexOf(k); return i < 0 ? 99 : last.length - i; };
    const e = from.reduce((a, b) => (wait(b.k) - wait(a.k) || b.y - a.y) > 0 ? b : a);
    out.push(e); last.push(e.k); pool.splice(pool.indexOf(e), 1);
  }
  return out;
}

/** The front page of a year: one story of each topic, the nearest in time. It needs no history, so it is there for every saved game. */
export function editionOf(year: number, held: ReadonlySet<string>, n = 6): Entry[] {
  const best = new Map<NewsTopic, Entry>(); for (const e of CHRONICLE) if (relevant(e, year) && holds(e, held)) best.set(e.k, e);
  return [...best.values()].sort((a, b) => b.y - a.y).slice(0, n);
}
/** Everything of a topic up to that year, the latest first. */
export const archiveOf = (year: number, held: ReadonlySet<string>, topic: NewsTopic | null, n = 80): Entry[] => CHRONICLE.filter(e => e.y <= year && (!topic || e.k === topic) && holds(e, held)).slice(-n).reverse();
/** How many more there would be in reach of that year if the player held what they are about. */
export const closedAt = (year: number, held: ReadonlySet<string>, topic: NewsTopic | null): number => CHRONICLE.filter(e => e.y <= year && (!topic || e.k === topic) && !holds(e, held)).length;

/** Who rules in a year, the newest first. Nobody can say it for the time after 2030. */
export const statesAt = (year: number): State[] => STATES.filter(s => s.from <= year && (s.to === STILL ? year <= 2030 : year < s.to)).sort((a, b) => b.from - a.from);

/** What our own history tells about a thing, when the player has just made it: known things only, the earliest first. */
const ABOUT = new Map<string, Entry[]>();
for (const e of CHRONICLE) for (const id of e.items ?? []) { const l = ABOUT.get(id); if (l) l.push(e); else ABOUT.set(id, [e]); }
export const storiesOf = (itemId: string): readonly Entry[] => ABOUT.get(itemId) ?? [];
