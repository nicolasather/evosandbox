import itemsJson from '@/data/expansion/erafill/items.json';
import type { Category, Discovery } from '../../types';
import { ERAFILL_BASE, type ArtRef } from '../master/art';

/* Things that were missing between the stages: a piece of the right time for recipes that otherwise had to jump across time
   (data/expansion/erafill, built by tools/era-fill). Sources found while writing them are listed in refs.json; none has been
   checked page by page yet, so they are not shown to the player as sources. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, era: Discovery['era'], rec: string[][], l1: string, l2: string];
const rows = (itemsJson as unknown as { items: Row[] }).items;

export const ERAFILL_NODES: Discovery[] = rows.map(([id, no, n, ds, cat, era, rec, l1, l2]) => ({
  id, no, n, era, cat, date: ds < 0 ? `EST. ${-ds} BCE` : `${ds} CE`, ds, rar: ds > 2026 ? 'uncommon' : 'common', l1, l2, l3: '', ev: 'Not yet sourced', src: ['source_required'],
  rec, tags: [cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
} as unknown as Discovery));

export const ERAFILL_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.map((r, k) => [r[0], [ERAFILL_BASE + k, [], 0] as ArtRef]));
