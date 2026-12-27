import itemsJson from '@/data/recipe-cards/new_items.json';
import type { Category, Discovery } from '../../types';
import type { ArtRef } from '../master/art';

/* Plain things the recipes kept naming but the game did not have (string, timber, dough...): anh Tuấn, 27/12/2026.
   Their ways come from data/recipe-cards/made.json (lib/recipe-cards), so `rec` is empty here. Years are estimates.
   NEXT_PUBLIC_RECIPE_CARDS=off leaves them out: without their ways nothing could make them. */

type Row = [id: string, no: number, name: string, year: number, cat: Category, era: Discovery['era'], l1: string, art: ArtRef | null];
const rows = process.env.NEXT_PUBLIC_RECIPE_CARDS === 'off' || process.env.NEXT_PUBLIC_ERA_RULE === 'off' ? [] : (itemsJson as unknown as { items: Row[] }).items;

export const CARDNEW_NODES: Discovery[] = rows.map(([id, no, n, ds, cat, era, l1]) => ({
  id, no, n, era, cat, date: ds < 0 ? `EST. ${-ds} BCE` : `${ds} CE`, ds, rar: 'common', l1, l2: '', l3: '', ev: 'Not yet sourced', src: ['source_required'],
  rec: [], tags: [cat], vis: 'line_procedural', caution: 'The date is an estimate.', depth: null, need: 0, uses: [],
} as unknown as Discovery));

export const CARDNEW_ART_REF: ReadonlyMap<string, ArtRef> = new Map(rows.flatMap(r => (r[7] ? [[r[0], r[7]] as const] : [])));
