import itemsJson from '@/data/expansion/spree2/items.json';
import wordsJson from '@/data/expansion/spree2/words.json';
import shapesJson from '@/data/expansion/spree2/shapes.json';
import type { Category, Discovery, EraId } from '../../types';
import type { ArtRef } from '../master/art';

/* The second "spree" list: 15,000 items, 47,454 BCE to 4492 (data/expansion/spree2). Same packed form as ../mega. Years and lines come
   from the list, with no source yet; everything after today is a guess. */

const data = itemsJson as unknown as { firstNo: number; cats: Category[]; eras: EraId[]; ext: string[]; art: Record<string, [number[], number]>; items: number[][] };
const words = wordsJson as unknown as { things: [string, string][]; styles: [string, string][] };
const shapes = shapesJson as unknown as { thing: number[]; style: number[] };

const slug = (name: string) => `spree2_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
const names = data.items.map(([t, s]) => `${words.styles[s][0]} ${words.things[t][0]}`);
const ids = names.map(slug);
const year = (ds: number) => (ds < 0 ? `${(-ds).toLocaleString('en-US')} BCE` : `${ds} CE`);

const art: [string, ArtRef][] = [];
let ds = 0;
export const SPREE2_NODES: Discovery[] = data.items.map((row, i) => {
  const [t, s, later, c, e] = row;
  ds += later;
  const cat = data.cats[c], era = data.eras[e];
  const rec: string[][] = [];
  for (let k = 5; k < row.length; k += 2) rec.push([row[k], row[k + 1]].map(n => (n > 0 ? ids[i - n] : data.ext[-n])));
  const other = data.art[i];
  art.push([ids[i], [shapes.thing[t], other ? other[0] : [shapes.style[s]], other ? other[1] : i % 3]]);
  const said = words.styles[s][1];
  return {
    id: ids[i], no: data.firstNo + i, n: names[i], era, cat, date: year(ds), ds, rar: ds > 2026 ? 'uncommon' : 'common',
    l1: words.things[t][1], l2: ds > 2026 ? `Prediction: ${said.charAt(0).toLowerCase()}${said.slice(1)}` : said, l3: '',
    ev: 'Not yet sourced', src: ['source_required'], rec,
    tags: [era.toUpperCase(), cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
  } as unknown as Discovery;
});

export const SPREE2_ART_REF: ReadonlyMap<string, ArtRef> = new Map(art);
