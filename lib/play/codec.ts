/* The finished game database, packed for the browser. tools/play-data/build.ts packs it once at build time; lib/play/load.ts opens
   it. The player's computer does not turn it into hundreds of thousands of filled-in objects: an item is a number and a name, and
   everything else about it is looked up in the packed lists when somebody asks. What is asked for has to be exactly what the
   pipeline made (lib/play/__tests__/codec.test.ts). No game data is changed here. */
import { compile } from '../processing/overlay';
import type { ProcessingData } from '../processing/types';
import type { Db, Discovery } from '../types';
import { giveRecipeIndex, RecipeIndex, recipeArrays } from '../recipe-index';
import { Packed, Packer, readSmall, snug, writeSmall } from './pack';

type Row = Record<string, unknown>;

/** Looked up in another way than from a column. */
const SPECIAL = new Set(['id', 'rec', 'uses', 'via']);
/** Fields that are read for the whole catalogue; the others (texts, sources, notes) are read for one item at a time. */
const HOT = new Set(['no', 'n', 'era', 'cat', 'ds', 'rar', 'hidden', 'depth', 'need', 'primitive', 'stone_age_tier', 'tags', 'vis']);

/** One value for each item: the values themselves, or a table and each item's place in it (0 = the item has no such field). */
function packColumn(out: Packer, rows: readonly Row[], key: string): void {
  const table: unknown[] = [], at = new Map<string, number>(), index = new Uint32Array(rows.length); let missing = false;
  rows.forEach((row, i) => {
    const v = row[key]; if (v === undefined) { missing = true; return; }
    const k = JSON.stringify(v); let j = at.get(k);
    if (j === undefined) { j = table.length; table.push(v); at.set(k, j); }
    index[i] = j + 1;
  });
  if (!missing && rows.every(r => Number.isInteger(r[key]) && Math.abs(r[key] as number) < 2 ** 30)) {
    out.bytes(`z:${key}`, writeSmall(rows.map((r, i) => (r[key] as number) - (i ? rows[i - 1][key] as number : 0)))); return; // whole numbers: the steps from one item to the next
  }
  if (!missing && table.length > rows.length / 2) { out.json(`v:${key}`, rows.map(r => r[key])); return; }
  out.json(`t:${key}`, table).numbers(`c:${key}`, snug(index));
}

/** Two files: what the game reads all the time, and the texts. `more` adds tables of its own to the first (lib/play/tables.ts). */
export function packDb(db: Db, expansionIds: ReadonlySet<string>, more?: (out: Packer) => void): { core: Uint8Array; text: Uint8Array } {
  const { nodes, states = [], proc, ...meta } = db;
  const rows = nodes as unknown as Row[], keys = new Set<string>();
  for (const row of rows) for (const k in row) if (!SPECIAL.has(k) && row[k] !== undefined) keys.add(k);
  const core = new Packer(), text = new Packer();
  let packedProc: Row | null = null;
  if (proc) {
    // the lookups are rebuilt by compile(); the recipe edits are already folded into the items
    const rest = { ...proc } as unknown as Row;
    delete rest.stateIds; delete rest.byFrom; delete rest.byOut; delete rest.capSet;
    packedProc = { ...rest, recipes: { add: [], retire: [] } };
  }
  const a = recipeArrays(db), known = nodes.length + states.length, recipes = a.start.length - 1;
  core.json('head', { meta, proc: packedProc, states, nodes: nodes.length, recipes, pieces: a.piece.length, others: a.ids.slice(known), via: nodes.flatMap((n, i) => (n.via ? [[i, n.via]] : [])) });
  core.json('id', nodes.map(n => n.id));
  // a recipe is written as how far back in the catalogue its pieces stand, all the first pieces together, then all the second ones
  const sizes = new Uint8Array(recipes), many = new Uint32Array(nodes.length), order: number[][] = [];
  for (let k = 0; k < nodes.length; k++) {
    many[k] = a.first[k + 1] - a.first[k];
    for (let r = a.first[k]; r < a.first[k + 1]; r++) { sizes[r] = a.start[r + 1] - a.start[r]; for (let p = a.start[r]; p < a.start[r + 1]; p++) (order[p - a.start[r]] ??= []).push(k - a.piece[p]); }
  }
  core.numbers('many', snug(many)).numbers('sizes', sizes);
  order.forEach((list, i) => core.bytes(`piece:${i}`, writeSmall(list)));
  const extra = new Uint8Array((nodes.length + 7) >> 3); nodes.forEach((n, i) => { if (expansionIds.has(n.id)) extra[i >> 3] |= 1 << (i & 7); });
  core.numbers('extra', extra);
  for (const k of keys) packColumn(HOT.has(k) ? core : text, rows, k);
  more?.(core);
  return { core: core.finish(), text: text.finish() };
}

/** What an item of the opened database knows about itself: its place. The fields are added below, one getter for each. */
class Item { readonly id: string; readonly k: number; constructor(id: string, k: number) { this.id = id; this.k = k; } }

export interface OpenedDb { db: Db; isExtra: (id: string) => boolean; core: Packed; index: RecipeIndex }

export function unpackDb(coreBytes: Uint8Array, textBytes: Uint8Array): OpenedDb {
  const core = new Packed(coreBytes), text = new Packed(textBytes);
  const head = core.json<{ meta: Row; proc: Row | null; states: Discovery[]; nodes: number; recipes: number; pieces: number; others: string[]; via: [number, Discovery['via']][] }>('head');
  const count = head.nodes, ids = core.json<string[]>('id'), at = new Map<string, number>();
  for (const s of head.states) ids.push(s.id);
  for (const id of head.others) ids.push(id);
  ids.forEach((id, i) => { at.set(id, i); });

  // the recipes
  const many = core.numbers('many'), sizes = core.numbers<Uint8Array>('sizes'), first = new Uint32Array(count + 1), start = new Uint32Array(head.recipes + 1), piece = new Uint32Array(head.pieces);
  for (let k = 0; k < count; k++) first[k + 1] = first[k] + many[k];
  for (let r = 0; r < head.recipes; r++) start[r + 1] = start[r] + sizes[r];
  const index = new RecipeIndex({ ids, at, items: count, first, start, piece });
  for (let i = 0, left = 1; left && core.has(`piece:${i}`); i++) {
    left = 0; for (let r = 0; r < head.recipes; r++) if (sizes[r] > i) left++;
    const back = readSmall(core.numbers<Uint8Array>(`piece:${i}`), left); let q = 0;
    for (let k = 0; k < count; k++) for (let r = first[k]; r < first[k + 1]; r++) if (sizes[r] > i) piece[start[r] + i] = k - back[q++];
  }
  index.link();

  // the items
  const via = new Map(head.via), sources = new Map<string, number[]>(); // what comes of working one thing by hand, by the thing worked
  const works = (list: Discovery['via'], i: number) => list?.forEach(v => { const l = sources.get(v.from); if (l) l.push(i); else sources.set(v.from, [i]); });
  via.forEach(works); head.states.forEach((s, i) => works(s.via, count + i));
  const uses = (i: number): string[] => {
    const own = index.uses(i), more = sources.get(ids[i]);
    return (more ? [...new Set([...own, ...more])].sort((a, b) => a - b) : own).map(j => ids[j]);
  };
  const Own = class extends Item {}, proto = Own.prototype;
  const field = (name: string, get: (k: number) => unknown) => Object.defineProperty(proto, name, { get(this: Item) { return get(this.k); }, enumerable: true, configurable: true });
  for (const file of [core, text]) for (const part of file.names()) {
    const key = part.slice(2);
    if (part.startsWith('v:')) { let list: unknown[] | null = null; field(key, k => (list ??= file.json<unknown[]>(part))[k]); }
    else if (part.startsWith('z:')) { const list = readSmall(file.numbers<Uint8Array>(part), count); for (let k = 1; k < count; k++) list[k] += list[k - 1]; field(key, k => list[k]); }
    else if (part.startsWith('c:')) { const place = file.numbers(part); let table: unknown[] | null = null; field(key, k => { const j = place[k]; return j ? (table ??= file.json<unknown[]>(`t:${key}`))[j - 1] : undefined; }); }
  }
  field('rec', k => index.recipesOf(k));
  field('uses', uses);
  field('via', k => via.get(k));
  const nodes: Discovery[] = new Array(count);
  for (let k = 0; k < count; k++) nodes[k] = new Own(ids[k], k) as unknown as Discovery;
  giveRecipeIndex(nodes, index);
  head.states.forEach((s, i) => { s.uses = uses(count + i); });
  const db = { ...head.meta, nodes, states: head.states, ...(head.proc ? { proc: compile(head.proc as unknown as ProcessingData) } : {}) } as unknown as Db;
  const extra = core.numbers('extra');
  return { db, isExtra: id => { const i = at.get(id); return i !== undefined && i < count && !!(extra[i >> 3] & (1 << (i & 7))); }, core, index };
}

/** A copy of an item with some fields changed. The items of the opened database keep their fields in the packed lists, so `{ ...item }` would lose them. */
export function changed(n: Discovery, over: Partial<Discovery>): Discovery {
  return n instanceof Item ? Object.create(n, Object.fromEntries(Object.entries(over).map(([k, value]) => [k, { value, writable: true, enumerable: true, configurable: true }]))) as Discovery : { ...n, ...over };
}
