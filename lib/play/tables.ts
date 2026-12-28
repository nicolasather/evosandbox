/* Tables that used to be worked out for the whole catalogue on the player's computer every time the game opened: the class of each
   item, what it adds to the Kardashev scale and why. They are worked out once, by the same code, when the site is built
   (tools/play-data/build.ts), and arrive with the packed database. */
import { ITEM_CLASSES, type ItemClass } from '../classification';
import type { WholeList } from '../civprog';
import type { GameKModel } from '../kardashev/static';
import type { Weighed } from '../kardashev/weigh';
import type { KItem } from '../kardashev';
import type { Discovery } from '../types';
import { ItemMap, type RecipeIndex } from '../recipe-index';
import { snug, type Packed, type Packer } from './pack';

export interface PlayTables { classAt(i: number): ItemClass; model: GameKModel; index: RecipeIndex; whole: WholeList }

const OWN = ['eraIds', 'eraEnd', 'frontierWeight', 'startK', 'todayK', 'maxK', 'history', 'forecast'] as const;
const LAST = 1, KEY = 2, FAR = 4;

function listed(out: Packer, name: string, values: readonly unknown[]): void {
  const table: unknown[] = [], at = new Map<string, number>();
  const place = values.map(v => { const k = JSON.stringify(v); let i = at.get(k); if (i === undefined) { i = table.length; table.push(v); at.set(k, i); } return i; });
  out.json(`${name}:table`, table).numbers(`${name}:place`, snug(place));
}

export function packTables(out: Packer, nodes: readonly Discovery[], model: GameKModel, whole: WholeList): void {
  out.json('whole', whole);
  const items = nodes.map(n => model.items.get(n.id)!), why = nodes.map(n => model.why.get(n.id)!);
  out.json('scale', { ...Object.fromEntries(OWN.map(k => [k, model[k]])), eraWeight: [...model.eraWeight], eraGain: [...model.eraGain] });
  out.numbers('class', Uint8Array.from(items, i => ITEM_CLASSES.indexOf(i.itemClass)));
  out.numbers('flags', Uint8Array.from(items, i => (i.last ? LAST : 0) | (i.key ? KEY : 0) | (model.far.has(i.id) ? FAR : 0)));
  listed(out, 'gain', nodes.map(n => model.gain.get(n.id)!)); listed(out, 'share', items.map(i => i.weight)); listed(out, 'why', why);
}

export function openTables(core: Packed, index: RecipeIndex, nodes: readonly Discovery[]): PlayTables {
  const cls = core.numbers('class'), flags = core.numbers('flags');
  const list = <T,>(name: string): ((i: number) => T) => { const place = core.numbers(`${name}:place`); let table: T[] | null = null; return i => (table ??= core.json<T[]>(`${name}:table`))[place[i]]; };
  const gain = list<number>('gain'), share = list<number>('share'), why = list<Weighed>('why'), classAt = (i: number) => ITEM_CLASSES[cls[i]];
  const { eraWeight, eraGain, ...own } = core.json<Pick<GameKModel, (typeof OWN)[number]> & { eraWeight: [string, number][]; eraGain: [string, number][] }>('scale');
  const item = (i: number): KItem => ({ id: index.ids[i], era: nodes[i].era, itemClass: classAt(i), weight: share(i), key: !!(flags[i] & KEY), year: nodes[i].ds, last: flags[i] & LAST ? true : undefined });
  const far = { has: (id: string) => { const i = index.at.get(id); return i !== undefined && i < index.items && !!(flags[i] & FAR); } };
  return { classAt, index, whole: core.json<WholeList>('whole'), model: { ...own, eraWeight: new Map(eraWeight), eraGain: new Map(eraGain), gain: new ItemMap(index, gain), items: new ItemMap(index, item), why: new ItemMap(index, why), far } };
}

let open: PlayTables | null = null;
export const setPlayTables = (t: PlayTables): void => { open = t; };
/** The tables of the packed database, or null where the game was put together from the data files (server, tests, tools). */
export const playTables = (): PlayTables | null => open;
