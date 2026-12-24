import b01 from '@/data/expansion/master11000/batch_01.json';
import b02 from '@/data/expansion/master11000/batch_02.json';
import b03 from '@/data/expansion/master11000/batch_03.json';
import b04 from '@/data/expansion/master11000/batch_04.json';
import b05 from '@/data/expansion/master11000/batch_05.json';
import b06 from '@/data/expansion/master11000/batch_06.json';
import b07 from '@/data/expansion/master11000/batch_07.json';
import b08 from '@/data/expansion/master11000/batch_08.json';
import b09 from '@/data/expansion/master11000/batch_09.json';
import b10 from '@/data/expansion/master11000/batch_10.json';
import b11 from '@/data/expansion/master11000/batch_11.json';
import fillJson from '@/data/expansion/master11000/fill.json';
import type { Category, Discovery, EraId, Rarity } from '../../types';
import type { ArtRef } from './art';

/* The 11,000 items of the master list (data/expansion/master11000, one file per 1,000) and 41 joining items that tie them to the game.
   Dates and descriptions come from the list, with no source yet; the recipes are written by hand. README in the data folder. */

type Row = [id: string, no: number, name: string, era: EraId, cat: Category, year: number, date: string, rar: Rarity, l1: string, l2: string, rec: string[][], art: ArtRef];
const rows = [b01, b02, b03, b04, b05, b06, b07, b08, b09, b10, b11].flatMap(b => (b as unknown as { items: Row[] }).items);


export const MASTER_NODES: Discovery[] = rows.map(([id, no, n, era, cat, ds, date, rar, l1, l2, rec]) => ({
  id, no, n, era, cat, date, ds, rar, l1, l2, l3: '', ev: 'Not yet sourced', src: ['source_required'], rec,
  tags: [era.toUpperCase(), cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
}) as unknown as Discovery);

export const MASTER_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.map(r => [r[0], r[11]]));

/** A further way for five older items that had three. */
export const MASTER_FILL = (fillJson as { routes: { targetId: string; ingredientIds: string[] }[] }).routes;
