import file from '@/data/news/daily.json';
import type { NewsEvent } from './types';

/* EVERYDAY NEWS (owner, 27/12/2026). The scale moves slowly at the start, and the long time before writing has left few finds to tell of, so the
   real stories (humanity.json, chronicle.json) run out long before the year moves on. Then small things of people's lives are told: people
   begin to hunt gazelles, a boy eats figs until he is ill. None of them claims a real event, and each is marked "A guess".
   Pure: a year and what has been told in, lines out. The words are in tools/news/make_daily.py. */

export interface Daily { i: string; a: number; z: number; t: string }
export const DAILY: readonly Daily[] = (file as { daily: Daily[] }).daily;
export const DAILY_NOTE = 'Everyday life, as it may have been. No find tells of this very day.';

const mark = (s: string): number => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };
/** the sentence it is made from: two of the same in a row would be noticed */
const form = (id: string) => id.split('.').slice(0, 2).join('.');
const subject = (id: string) => id.split('.')[2] ?? id;

/** `n` lines that fit the year and have not been told, no sentence and no animal twice within the last few. */
export function nextDaily(told: ReadonlySet<string>, year: number, n: number, recent: readonly string[], seed: string): Daily[] {
  if (n <= 0) return [];
  const pool = DAILY.filter(d => d.a <= year && year <= d.z && !told.has(`d:${d.i}`)).map(d => ({ d, h: mark(`${seed}:${d.i}`) })).sort((x, y) => x.h - y.h).map(x => x.d);
  const out: Daily[] = [], last = recent.filter(id => id.startsWith('d:')).slice(-6).map(id => id.slice(2));
  while (out.length < n && pool.length) {
    const i = Math.max(0, pool.findIndex(d => !last.some(l => form(l) === form(d.i) && !l.startsWith('l.')) && !last.some(l => subject(l) === subject(d.i))));
    const [d] = pool.splice(i, 1); out.push(d); last.push(d.i); if (last.length > 6) last.shift();
  }
  return out;
}
export const dailyEvent = (d: Daily, year: number, k: number): NewsEvent => ({ id: `d:${d.i}`, kind: 'humanity', seq: 0, headline: d.t, detail: DAILY_NOTE, y: Math.round(year), k, sure: 'guess', source: 'template' });
