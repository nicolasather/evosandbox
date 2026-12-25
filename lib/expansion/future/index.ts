import itemsJson from '@/data/expansion/future7000/items.json';
import wordsJson from '@/data/expansion/future7000/words.json';
import type { Category, Discovery } from '../../types';
import type { ArtRef } from '../master/art';

/* The 7,000 items of the second list, 2020 to 3399 (data/expansion/future7000). Almost every name is a trait word and a thing word
   ("Query lock"), so the two lines a player reads are put together here from one table of words instead of being stored 7,000 times.
   Years and descriptions come from the list, with no source yet; everything after today is a guess. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, rec: (string | number)[][], art: ArtRef, text?: [string, string]];
const rows = (itemsJson as unknown as { items: Row[] }).items;
const W = wordsJson as unknown as { mods: Record<string, [string, string | null]>; objs: Record<string, [string, string | null]> };

export function futureText(name: string): [string, string] {
  const [a, b] = name.split(' ');
  const [trait, catchOf] = W.mods[a], [thing, uses] = W.objs[b];
  return [`${thing}. Its special trait: ${trait}.`, [uses && `Where you meet it: ${uses}.`, catchOf && `The catch: ${catchOf}.`].filter(Boolean).join(' ')];
}

export const FUTURE_NODES: Discovery[] = rows.map(([id, no, n, ds, cat, rec, , text]) => {
  const [l1, rest] = text ?? futureText(n);
  // what does not exist yet is told as a prediction, as everywhere else in the game
  const l2 = ds > 2026 ? `Prediction: ${rest.charAt(0).toLowerCase()}${rest.slice(1)}` : rest;
  return {
    id, no, n, era: 'simulation', cat, date: `${ds} CE`, ds, rar: ds > 2026 ? 'uncommon' : 'common', l1, l2, l3: '', ev: 'Not yet sourced', src: ['source_required'],
    rec: rec.map(r => r.map(x => (typeof x === 'number' ? rows[x][0] : x))),
    tags: ['SIMULATION', cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
  } as unknown as Discovery;
});

export const FUTURE_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.map(r => [r[0], r[6]]));
