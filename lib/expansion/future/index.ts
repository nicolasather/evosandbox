import itemsJson from '@/data/expansion/future7000/items.json';
import wordsJson from '@/data/expansion/future7000/words.json';
import items10Json from '@/data/expansion/future10000/items.json';
import words10Json from '@/data/expansion/future10000/words.json';
import type { Category, Discovery } from '../../types';
import type { ArtRef } from '../master/art';

/* The later lists: 7,000 items, 2020 to 3399 (data/expansion/future7000), then 10,000 more, 2020 to 3132 (data/expansion/future10000).
   Almost every name is a trait word and a thing word ("Query lock"), so the two lines a player reads are put together here from one table
   of words per list instead of being stored once per item. Years and descriptions come from the lists, with no source yet; everything
   after today is a guess. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, rec: (string | number)[][], art: ArtRef, text?: [string, string]];
type Words = { mods: Record<string, [string, string | null]>; objs: Record<string, [string, string | null]> };
const LISTS = [[itemsJson, wordsJson], [items10Json, words10Json]].map(([items, words]) => ({
  rows: (items as unknown as { items: Row[] }).items,
  words: words as unknown as Words,
}));

export function futureText(name: string, W: Words): [string, string] {
  const [a, b] = name.split(' ');
  const [trait, catchOf] = W.mods[a], [thing, uses] = W.objs[b];
  return [`${thing}. Its special trait: ${trait}.`, [uses && `Where you meet it: ${uses}.`, catchOf && `The catch: ${catchOf}.`].filter(Boolean).join(' ')];
}

export const FUTURE_NODES: Discovery[] = LISTS.flatMap(({ rows, words }) => rows.map(([id, no, n, ds, cat, rec, , text]) => {
  const [l1, rest] = text ?? futureText(n, words);
  // what does not exist yet is told as a prediction, as everywhere else in the game
  const l2 = ds > 2026 ? `Prediction: ${rest.charAt(0).toLowerCase()}${rest.slice(1)}` : rest;
  return {
    id, no, n, era: 'simulation', cat, date: `${ds} CE`, ds, rar: ds > 2026 ? 'uncommon' : 'common', l1, l2, l3: '', ev: 'Not yet sourced', src: ['source_required'],
    // a number in a recipe is the position of another item of the same list
    rec: rec.map(r => r.map(x => (typeof x === 'number' ? rows[x][0] : x))),
    tags: ['SIMULATION', cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
  } as unknown as Discovery;
}));

export const FUTURE_ART_REF: ReadonlyMap<string, ArtRef> = new Map(LISTS.flatMap(l => l.rows.map(r => [r[0], r[6]] as const)));
