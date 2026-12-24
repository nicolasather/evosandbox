import canFile from '@/data/news/can.json';
import canonFile from '@/data/news/canon.json';
import humanityFile from '@/data/news/humanity.json';
import { TEMPLATES } from './engine';
import type { NewsEvent, NewsSnapshot } from './types';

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

/** Of every three things made: one is told as what people can do with it, and two bring a story of the time along. */
export const PER = 3;
export const MAX_STORIES_PER_DIFF = 3;
const TODAY = 2025;

const pick = <T,>(xs: readonly T[], key: string): T => { let h = 0x811c9dc5; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 0x01000193); } return xs[(h >>> 0) % xs.length]; };

/** What people can do with it, in one line. */
export function canLine(id: string, name: string, cat: string | undefined, seed: string): string {
  if (CAN[id]) return `${name}: people can now ${CAN[id]}.`;
  const list = TEMPLATES.people[cat ?? ''] ?? TEMPLATES.people.other;
  return pick(list, `${seed}:p:${id}`).replace('{item}', name);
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

export const isHuman = (e: NewsEvent): boolean => e.kind === 'humanity' || e.kind === 'canon' || !!e.can;

/** Puts the people into the news of one change: `events` is what the item engine wrote. The newest thing stays last. */
export function withPeople(events: readonly NewsEvent[], feed: readonly NewsEvent[], prev: NewsSnapshot, unlocked: ReadonlySet<string>, deps: PeopleDeps, nameOf: (id: string) => string | undefined, seed: string, startSeq: number): NewsEvent[] {
  if (!events.length) return [];
  const told = new Set(feed.map(e => e.id)), now = deps.at(unlocked), was = deps.at(prev.unlocked).k, big: NewsEvent[] = [], items: NewsEvent[] = [], rest: NewsEvent[] = []; let at = prev.unlocked.size, stories = 0;
  for (const e of events) {
    const own = (e.kind === 'discovery' || e.kind === 'milestone') && e.itemId; if (!own) { rest.push(e); continue; }
    const c = CANON.get(e.itemId!), name = nameOf(e.itemId!) ?? '', turn = at++ % PER; if (turn !== 2) stories++;
    if (c && !told.has(`canon:${e.itemId}`)) big.push({ ...e, id: `canon:${e.itemId}`, kind: 'canon', headline: c.t, detail: c.d, more: c.f, k: now.k, y: now.year });
    else items.push(turn === 0 && name && e.itemClass === 'real_world' ? { ...e, headline: canLine(e.itemId!, name, deps.catOf(e.itemId!), seed), can: true } : { ...e });
  }
  const line = [...SCALE].reverse().find(s => was < s.k && s.k <= now.k); // a jump over several lines is told as the last one
  if (line) big.push({ id: `scale:${line.k}`, kind: 'canon', seq: 0, headline: line.t, detail: line.d, more: line.f, k: line.k, y: now.year, source: 'template' });
  const step = Math.floor(now.k * 100 + 1e-9), up = step > Math.floor(was * 100 + 1e-9) && step % 10 ? scaleLine(step / 100, seed) : null; // the tenths have a headline of their own
  let want = Math.min(MAX_STORIES_PER_DIFF, stories) - (up ? 1 : 0);
  const human = nextStories(told, now.year, Math.max(0, want)).map((s): NewsEvent => ({ id: `h:${s.y}`, kind: 'humanity', seq: 0, headline: s.t, detail: s.d, y: s.y, k: deps.kIn(s.y), source: 'template' }));
  if (up) human.push({ id: `k:${step}`, kind: 'humanity', seq: 0, headline: up.t, detail: up.d, y: now.year, k: step / 100, source: 'template' });
  // no story of this time left: then what people do with the new things has to be told instead
  want -= human.length - (up ? 1 : 0);
  for (const e of items) { if (want <= 0) break; const name = e.can || e.itemClass !== 'real_world' ? '' : nameOf(e.itemId!); if (name) { e.headline = canLine(e.itemId!, name, deps.catOf(e.itemId!), seed); e.can = true; want--; } }
  return [...human.reverse(), ...rest, ...items, ...big].map((e, i) => ({ ...e, seq: startSeq + i }));
}
