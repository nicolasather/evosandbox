import itemsJson from '@/data/expansion/intangible10000/items.json';
import wordsJson from '@/data/expansion/intangible10000/words.json';
import type { Category, Discovery, EraId } from '../../types';
import type { ArtRef } from '../master/art';

/* 10,000 cultural things that cannot be held (music, people, games, writing, art, film, rites, words, customs, law), 40,000 BCE to
   2026 (data/expansion/intangible10000). Most names are a style word and a thing word ("Mughal folktale"), so the two lines a player
   reads come from one table of words; a name that stands alone ("Sappho") carries its own line. Years and lines come from the list,
   with no source yet. Fourteen names of the list were already in the game and are not repeated. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, era: EraId, rec: (string | number)[][], art: ArtRef, ...text: string[]];
const rows = (itemsJson as unknown as { items: Row[] }).items;
const words = wordsJson as { things: Record<string, string>; styles: Record<string, string> };

const year = (ds: number) => (ds < 0 ? `${(-ds).toLocaleString('en-US')} BCE` : `${ds} CE`);

export const INTANGIBLE_NODES: Discovery[] = rows.map(([id, no, n, ds, cat, era, rec, , a, b]) => ({
  id, no, n, era, cat, date: year(ds), ds, rar: 'common',
  l1: b ? words.things[b] : a, l2: b ? words.styles[a] : '', l3: '', ev: 'Not yet sourced', src: ['source_required'],
  // a number in a recipe is the position of another item of the list
  rec: rec.map(r => r.map(x => (typeof x === 'number' ? rows[x][0] : x))),
  tags: [era.toUpperCase(), cat], vis: 'line_procedural', caution: 'The date is an estimate.', depth: null, need: 0, uses: [],
} as unknown as Discovery));

export const INTANGIBLE_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.map(r => [r[0], r[7]] as const));
