import itemsJson from '@/data/expansion/sources500/items.json';
import type { Category, Discovery } from '../../types';
import type { ArtRef } from '../master/art';

/* Real sources of the first words of list items ("Edo ..." has an Edo castle town): 500 things so that list items can be
   made from an earlier thing of their kind and the thing their word really comes from (lib/source-rule). Each drawing is
   two of the shared master shapes. No source has been checked page by page, so none is shown to the player. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, era: Discovery['era'], rec: string[][], l1: string, l2: string, art: ArtRef];
const rows = (itemsJson as unknown as { items: Row[] }).items;

export const SOURCES500_NODES: Discovery[] = rows.map(([id, no, n, ds, cat, era, rec, l1, l2]) => ({
  id, no, n, era, cat, date: ds < 0 ? `EST. ${-ds} BCE` : `${ds} CE`, ds, rar: ds > 2026 ? 'uncommon' : 'common', l1,
  // what does not exist yet is told as a prediction, as everywhere in the game
  l2: ds > 2026 ? `Prediction: ${l2.charAt(0).toLowerCase()}${l2.slice(1)}` : l2, l3: '', ev: 'Not yet sourced', src: ['source_required'],
  rec, tags: [cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
} as unknown as Discovery));

export const SOURCES500_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.map(r => [r[0], r[9]]));
