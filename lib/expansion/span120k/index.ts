import itemsJson from '@/data/expansion/span120k/items.json';
import type { Category, Discovery, EraId } from '../../types';
import type { ArtRef } from '../master/art';

/* The eight "Span" lists, numbers 237130 to 357129 (data/expansion/span120k). Names, years and lines come from the lists, with no
   source yet; everything after today is a guess. Years beyond 1,000,000 CE were spread over 250,000 to 1,000,000 CE (anh Tuấn,
   27/12/2026). Drawings reuse the shapes of the earlier lists. `rec` is empty here: the four ways of each item are added by
   lib/recipe-cards, with the other formula ways, so old things in moderation are allowed. */

type Data = { firstNo: number; mods: string[]; heads: string[]; cats: Category[]; eras: EraId[]; l1: string[]; l2: string[]; headArt: number[]; modArt: number[]; ext: string[]; items: number[][] };
const data = itemsJson as unknown as Data;
const rows = process.env.NEXT_PUBLIC_RECIPE_CARDS === 'off' || process.env.NEXT_PUBLIC_ERA_RULE === 'off' ? [] : data.items;

const year = (ds: number) => (ds < 0 ? `EST. ${(-ds).toLocaleString('en-US')} BCE` : `${ds.toLocaleString('en-US')} CE`);
const ids = rows.map(r => `es_${237130 + r[7]}`);
const art: [string, ArtRef][] = [];
const ways: Record<string, string[][]> = {};
let ds = 0;

export const SPAN_NODES: Discovery[] = rows.map((row, i) => {
  const [m, h, later, c, e, a, b] = row;
  ds += later;
  const id = ids[i], cat = data.cats[c], era = data.eras[e];
  const rec: string[][] = [];
  for (let k = 8; k < row.length; k += 2) rec.push([row[k], row[k + 1]].map(n => (n > 0 ? ids[i - n] : data.ext[-n])));
  ways[id] = rec;
  const beside = data.modArt[m];
  art.push([id, [data.headArt[h], beside < 0 || beside === data.headArt[h] ? [] : [beside], i % 3]]);
  return {
    id, no: data.firstNo + i, n: `${data.mods[m]} ${data.heads[h]}`, era, cat, date: year(ds), ds, rar: ds > 2026 ? 'uncommon' : 'common',
    l1: data.l1[a], l2: data.l2[b], l3: '', ev: 'Not yet sourced', src: ['source_required'], rec: [],
    tags: [era.toUpperCase(), cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
  } as unknown as Discovery;
});

export const SPAN_WAYS: Readonly<Record<string, string[][]>> = ways;
export const SPAN_ART_REF: ReadonlyMap<string, ArtRef> = new Map(art);
