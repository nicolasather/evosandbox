import canFile from '@/data/news/can.json';
import canonFile from '@/data/news/canon.json';
import humanityFile from '@/data/news/humanity.json';
import { HUMAN_TOPICS, newsYear, nextEntries, storiesOf, type Entry } from './chronicle';
import { dailyEvent, nextDaily } from './daily';
import { fresh, TEMPLATES } from './engine';
import type { NewsEvent, NewsSnapshot, NewsTopic } from './types';

/* NEWS ABOUT PEOPLE (owner, 24/12/2026). The line used to be a list of items. More than half of it now tells what humanity is doing at the
   moment the player's world has reached (with the year and the Kardashev scale of that moment), or what people can do with the thing that
   has just been made. The biggest turns (`canon`) are also shown in the middle of the screen (components/news/MajorNews).
   Pure and deterministic, like the rest of the engine: which story comes next follows from the feed and from what is held. */

export interface Story { y: number; t: string; d: string; guess?: boolean }
export const HUMANITY = humanityFile.humanity as readonly Story[];
export const CAN = canFile.can as Readonly<Record<string, string>>;
export const CANON: ReadonlyMap<string, { t: string; d: string; f: string }> = new Map(canonFile.canon.map(c => [c.item, c]));
export const SCALE = canonFile.scale as readonly { k: number; t: string; d: string; f: string }[];

/** What the stories need to know about the scale. Years are negative before year 1. */
export interface PeopleDeps {
  at(found: ReadonlySet<string>): { k: number; year: number };
  /** where the real world stood in a year */
  kIn(year: number): number;
  catOf(id: string): string | undefined;
}

/** Of every three things made: two are told as what people can do with them, two bring a story of people along (the long story of humanity
 *  and the chronicle by turns), and one brings news of nature: weather, disasters, animals. */
export const PER = 3;
export const MAX_STORIES_PER_DIFF = 3;
const TODAY = 2025;

const pick = <T,>(xs: readonly T[], key: string): T => { let h = 0x811c9dc5; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193); } return xs[(h >>> 0) % xs.length]; };

/** What people can do with it, in one line. */
export function canLine(id: string, name: string, cat: string | undefined, seed: string, recent: readonly string[] = []): string {
  if (CAN[id]) return `${name}: people can now ${CAN[id]}.`;
  const list = TEMPLATES.people[cat ?? ''] ?? TEMPLATES.people.other;
  return fresh(list, `${seed}:p:${id}`, recent).replace('{item}', name);
}

/** The next stories: of what humanity has already lived through, the latest that has not been told. */
export function nextStories(told: ReadonlySet<string>, year: number, n: number): Story[] {
  const out: Story[] = [];
  for (let i = HUMANITY.length - 1; i >= 0 && out.length < n; i--) { const s = HUMANITY[i]; if (s.y <= year && (s.y <= TODAY || year > TODAY) && !told.has(`h:${s.y}`)) out.push(s); }
  return out;
}

const round = (x: number) => { const e = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; };
const many = (x: number): string => { const r = round(x); return r >= 1e12 ? `${+(r / 1e12).toPrecision(2)} trillion` : r >= 1e9 ? `${+(r / 1e9).toPrecision(2)} billion` : r >= 1e6 ? `${+(r / 1e6).toPrecision(2)} million` : Math.round(r).toLocaleString('en-US'); };
/** How much power that is, in things one can picture. */
const AS_MUCH: readonly [number, number, string][] = [
  [100, 2e8, 'as much as {n} people get from their food'], [800, 2e8, 'the strength of {n} horses'], [3e6, 6e8, '{n} big wind turbines of today, on a windy day'], [1e6, 1e10, '{n} steam locomotives at full steam'],
  [1e9, 5e12, '{n} large nuclear reactors of today'], [2.25e10, 3e13, '{n} times the largest dam in the world'], [2e13, 1e17, '{n} times what the real world used in 2025'], [1.7e17, 1e27, '{n} times all the sunlight that reaches the Earth'], [3.8e26, 1e40, '{n} times the whole Sun'],
];
/** "Humanity stands at 0.14": one line for every hundredth of the scale. */
export function scaleLine(k: number, seed: string): { t: string; d: string } {
  const w = 10 ** (10 * k + 6), fit = AS_MUCH.filter(([unit, top]) => w / unit >= 2 && w <= top), [unit, , text] = fit.length ? pick(fit, `${seed}:k:${k.toFixed(2)}`) : AS_MUCH[AS_MUCH.length - 1];
  return { t: pick([`Humanity reaches ${k.toFixed(2)} on the Kardashev scale.`, w < 1e15 ? `People now have ${many(w)} watts at work: ${k.toFixed(2)} on the Kardashev scale.` : `The next hundredth: ${k.toFixed(2)} on the Kardashev scale.`, `One hundredth more: humanity stands at ${k.toFixed(2)}.`], `${seed}:kt:${k.toFixed(2)}`), d: `That is ${text.replace('{n}', many(w / unit))}.` };
}

export const isHuman = (e: NewsEvent): boolean => e.kind === 'humanity' || e.kind === 'canon' || !!e.can || (e.kind === 'chronicle' && !!e.topic && HUMAN_TOPICS.has(e.topic));

const NATURE: ReadonlySet<NewsTopic> = new Set<NewsTopic>(['climate', 'disaster', 'animal']);
export const chronicleEvent = (e: Entry, k: number): NewsEvent => ({ id: `c:${e.id}`, kind: 'chronicle', seq: 0, headline: e.t, detail: e.d, y: e.y, k, topic: e.k, sure: e.s, ...(e.items?.length ? { about: e.items } : {}), geo: { lat: e.p[0], lon: e.p[1], region: e.at }, source: 'template' });
/** "In our own history, 1609: ..." for a thing that has just been made, when the chronicle knows about it. */
export function ownHistory(itemId: string): string | undefined { const e = storiesOf(itemId).find(x => x.s === 'known'); return e ? `In our own history, ${newsYear(e.y)}: ${e.t}` : undefined; }

/** Puts the people into the news of one change: `events` is what the item engine wrote. The newest thing stays last. */
export function withPeople(events: readonly NewsEvent[], feed: readonly NewsEvent[], prev: NewsSnapshot, unlocked: ReadonlySet<string>, deps: PeopleDeps, nameOf: (id: string) => string | undefined, seed: string, startSeq: number, told: ReadonlySet<string> = new Set(feed.map(e => e.id))): NewsEvent[] {
  if (!events.length) return [];
  const now = deps.at(unlocked), was = deps.at(prev.unlocked).k, big: NewsEvent[] = [], items: NewsEvent[] = [], rest: NewsEvent[] = [], plain = new Map<string, NewsEvent>(); let at = prev.unlocked.size, stories = 0, wild = 0;
  const said = () => [...feed.slice(-12), ...items].map(e => e.headline);
  for (const e of events) {
    const own = (e.kind === 'discovery' || e.kind === 'milestone') && e.itemId; if (!own) { rest.push(e); continue; }
    const c = CANON.get(e.itemId!), name = nameOf(e.itemId!) ?? '', turn = at++ % PER; if (turn !== 2) stories++; if (turn === 1) wild++;
    if (c && !told.has(`canon:${e.itemId}`)) big.push({ ...e, id: `canon:${e.itemId}`, kind: 'canon', headline: c.t, detail: c.d, more: c.f, k: now.k, y: now.year });
    else { const own = e.detail && e.kind === 'milestone' ? undefined : ownHistory(e.itemId!), x = own ? { ...e, detail: own } : { ...e }; plain.set(e.itemId!, x); items.push((turn === 0 || (turn === 1 && e.kind !== 'milestone')) && name && e.itemClass === 'real_world' ? { ...x, headline: canLine(e.itemId!, name, deps.catOf(e.itemId!), seed, said()), can: true } : x); }
  }
  const line = [...SCALE].reverse().find(s => was < s.k && s.k <= now.k); // a jump over several lines is told as the last one
  if (line) big.push({ id: `scale:${line.k}`, kind: 'canon', seq: 0, headline: line.t, detail: line.d, more: line.f, k: line.k, y: now.year, source: 'template' });
  const step = Math.floor(now.k * 100 + 1e-9), up = step > Math.floor(was * 100 + 1e-9) && step % 10 ? scaleLine(step / 100, seed) : null; // the tenths have a headline of their own
  let want = Math.min(MAX_STORIES_PER_DIFF, stories) - (up ? 1 : 0);
  // the long story and the chronicle take turns; when one has nothing to tell at this time, the other goes on
  const topics = feed.filter(e => e.kind === 'chronicle' && e.topic).map(e => e.topic!), lastStory = [...feed].reverse().find(e => e.kind === 'humanity' || (e.kind === 'chronicle' && isHuman(e)));
  const long = nextStories(told, now.year, Math.max(0, want)), short = nextEntries(told, now.year, unlocked, Math.max(0, want), topics, HUMAN_TOPICS), human: NewsEvent[] = []; let chron = lastStory?.kind === 'humanity';
  while (human.length < want && (long.length || short.length)) {
    if (chron ? short.length : !long.length) { const e = short.shift()!; human.push(chronicleEvent(e, deps.kIn(e.y))); } else { const s = long.shift()!; human.push({ id: `h:${s.y}`, kind: 'humanity', seq: 0, headline: s.t, detail: s.d, y: s.y, k: deps.kIn(s.y), source: 'template' }); }
    chron = !chron;
  }
  // the finds of this time are all told: everyday life goes on
  for (const d of nextDaily(told, now.year, want - human.length, feed.slice(-12).map(e => e.id), seed)) human.push(dailyEvent(d, now.year, now.k));
  // so that things are not crowded out: now and then the thing that came with it is told as a thing
  if (human.at(-1)?.id.startsWith('d:') && at % 9 === 1) { const i = items.findIndex(e => e.can); if (i >= 0) items[i] = plain.get(items[i].itemId!)!; }
  const nature = nextEntries(told, now.year, unlocked, Math.min(2, wild), topics, NATURE).map(e => chronicleEvent(e, deps.kIn(e.y)));
  if (up) human.push({ id: `k:${step}`, kind: 'humanity', seq: 0, headline: up.t, detail: up.d, y: now.year, k: step / 100, source: 'template' });
  // no story of this time left: then what people do with the new things has to be told instead
  want -= human.length - (up ? 1 : 0);
  for (const e of items) { if (want <= 0) break; const name = e.can || e.itemClass !== 'real_world' ? '' : nameOf(e.itemId!); if (name) { e.headline = canLine(e.itemId!, name, deps.catOf(e.itemId!), seed, said()); e.can = true; want--; } }
  return [...human.reverse(), ...nature, ...rest, ...items, ...big].map((e, i) => ({ ...e, seq: startSeq + i }));
}
