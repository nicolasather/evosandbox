/* RECIPE INDEX: every way of making everything, as numbers. The game has over a million recipes; as arrays of names, with a text
   key for each, they filled most of the computer's memory, and every wrong guess read all of them. Here a recipe is a few whole
   numbers, and each question ("what do these pieces make?", "what else needs both of these?") reads only the recipes of the
   rarest piece asked about. One index is shared by everything that reads the same database. */
import type { Discovery } from './types';

export interface RecipeArrays {
  /** items (in the order of db.nodes), then worked states, then names a recipe uses that the database does not have */
  ids: readonly string[];
  at: ReadonlyMap<string, number>;
  /** how many of `ids` are items */
  items: number;
  /** first recipe of each item; one more than there are items */
  first: Uint32Array;
  /** first piece of each recipe; one more than there are recipes */
  start: Uint32Array;
  piece: Uint32Array;
}

type Source = { nodes: readonly Discovery[]; states?: readonly Discovery[] };

/** The numbers worked out from a plain database (server, tests, tools). In the browser they arrive ready made (lib/play/codec.ts). */
export function recipeArrays(db: Source): RecipeArrays {
  const ids = [...db.nodes, ...(db.states ?? [])].map(n => n.id), at = new Map<string, number>();
  ids.forEach((id, i) => { at.set(id, i); });
  const items = db.nodes.length, first = new Uint32Array(items + 1), start: number[] = [0], piece: number[] = [];
  db.nodes.forEach((n, k) => {
    for (const r of n.rec ?? []) {
      for (const id of r) { let i = at.get(id); if (i === undefined) { i = ids.length; ids.push(id); at.set(id, i); } piece.push(i); }
      start.push(piece.length);
    }
    first[k + 1] = start.length - 1;
  });
  return { ids, at, items, first, start: Uint32Array.from(start), piece: Uint32Array.from(piece) };
}

export class RecipeIndex {
  readonly ids: readonly string[];
  readonly at: ReadonlyMap<string, number>;
  readonly items: number;
  readonly first: Uint32Array;
  readonly start: Uint32Array;
  readonly piece: Uint32Array;
  /** how many recipes there are */
  readonly count: number;
  /** the item each recipe makes */
  readonly makes: Uint32Array;
  /** the recipes each thing goes into (each once, in order): inRow[inAt[i]] up to inRow[inAt[i + 1]] */
  readonly inAt: Uint32Array;
  readonly inRow: Uint32Array;

  constructor(a: RecipeArrays) {
    this.ids = a.ids; this.at = a.at; this.items = a.items; this.first = a.first; this.start = a.start; this.piece = a.piece;
    this.count = a.start.length - 1;
    this.makes = new Uint32Array(this.count); this.inAt = new Uint32Array(a.ids.length + 1); this.inRow = new Uint32Array(a.piece.length);
  }
  /** Fills in the lists that are read off the recipes. Called once, when the recipes themselves are there. */
  link(): this {
    const { ids, items, first, start, piece, count, makes, inAt, inRow } = this;
    for (let k = 0; k < items; k++) for (let r = first[k]; r < first[k + 1]; r++) makes[r] = k;
    const again = (p: number, from: number) => { for (let q = from; q < p; q++) if (piece[q] === piece[p]) return true; return false; };
    for (let r = 0; r < count; r++) for (let p = start[r]; p < start[r + 1]; p++) if (!again(p, start[r])) inAt[piece[p] + 1]++;
    for (let i = 0; i < ids.length; i++) inAt[i + 1] += inAt[i];
    const next = inAt.slice();
    for (let r = 0; r < count; r++) for (let p = start[r]; p < start[r + 1]; p++) if (!again(p, start[r])) inRow[next[piece[p]]++] = r;
    return this;
  }

  /** The pieces of a recipe, by name. */
  names(row: number): string[] {
    const out: string[] = [];
    for (let p = this.start[row]; p < this.start[row + 1]; p++) out.push(this.ids[this.piece[p]]);
    return out;
  }
  recipesOf(item: number): string[][] {
    const out: string[][] = [];
    for (let r = this.first[item]; r < this.first[item + 1]; r++) out.push(this.names(r));
    return out;
  }
  size(row: number): number { return this.start[row + 1] - this.start[row]; }
  has(row: number, i: number): boolean {
    for (let p = this.start[row]; p < this.start[row + 1]; p++) if (this.piece[p] === i) return true;
    return false;
  }
  /** Does the recipe use all of these, each at least as often as it is listed? */
  private covers(row: number, want: readonly number[]): boolean {
    for (let k = 0; k < want.length; k++) {
      let need = 1, have = 0;
      for (let j = 0; j < k; j++) if (want[j] === want[k]) need++;
      for (let p = this.start[row]; p < this.start[row + 1]; p++) if (this.piece[p] === want[k]) have++;
      if (have < need) return false;
    }
    return true;
  }
  /** Every recipe that uses all of these pieces, in order, until `fn` says true. `most`: recipes with more pieces are passed over. */
  some(want: readonly number[], fn: (row: number) => boolean, most = Infinity): boolean {
    let rare = want[0];
    for (const i of want) if (this.inAt[i + 1] - this.inAt[i] < this.inAt[rare + 1] - this.inAt[rare]) rare = i;
    for (let q = this.inAt[rare]; q < this.inAt[rare + 1]; q++) {
      const row = this.inRow[q], size = this.size(row);
      if (size >= want.length && size <= most && this.covers(row, want) && fn(row)) return true;
    }
    return false;
  }
  /** The places of these names, or null when one of them is in no recipe and no list here. */
  places(ids: readonly string[]): number[] | null {
    const out: number[] = [];
    for (const id of ids) { const i = this.at.get(id); if (i === undefined) return null; out.push(i); }
    return out;
  }
  /** The first recipe made of exactly these pieces, or -1. */
  find(ids: readonly string[]): number {
    const want = this.places(ids); let hit = -1;
    if (want?.length) this.some(want, row => { hit = row; return true; }, want.length);
    return hit;
  }
  /** What a thing goes into, each once, in the order of the catalogue. */
  uses(i: number): number[] {
    const out: number[] = [];
    for (let q = this.inAt[i]; q < this.inAt[i + 1]; q++) { const k = this.makes[this.inRow[q]]; if (out[out.length - 1] !== k) out.push(k); }
    return out;
  }
}

const made = new WeakMap<readonly Discovery[], RecipeIndex>();
/** The index of this database, built once. */
export function recipeIndex(db: Source): RecipeIndex {
  let x = made.get(db.nodes);
  if (!x || x.items !== db.nodes.length) made.set(db.nodes, x = new RecipeIndex(recipeArrays(db)).link());
  return x;
}
/** The browser's copy comes with its index. */
export function giveRecipeIndex(nodes: readonly Discovery[], x: RecipeIndex): void { made.set(nodes, x); }

/** An item (or worked state) of the database by name, without building another table of names. */
export function itemOf(db: Source, id: string): Discovery | undefined {
  const i = recipeIndex(db).at.get(id);
  return i === undefined ? undefined : i < db.nodes.length ? db.nodes[i] : db.states?.[i - db.nodes.length];
}

/** A table with one value for each item, worked out when asked: a Map to whoever reads it, a few numbers in memory. */
export class ItemMap<V> implements ReadonlyMap<string, V> {
  private readonly index: Pick<RecipeIndex, 'ids' | 'at' | 'items'>;
  private readonly value: (i: number) => V;
  constructor(index: Pick<RecipeIndex, 'ids' | 'at' | 'items'>, value: (i: number) => V) { this.index = index; this.value = value; }
  get size(): number { return this.index.items; }
  has(id: string): boolean { const i = this.index.at.get(id); return i !== undefined && i < this.index.items; }
  get(id: string): V | undefined { const i = this.index.at.get(id); return i !== undefined && i < this.index.items ? this.value(i) : undefined; }
  *keys(): MapIterator<string> { for (let i = 0; i < this.index.items; i++) yield this.index.ids[i]; }
  *values(): MapIterator<V> { for (let i = 0; i < this.index.items; i++) yield this.value(i); }
  *entries(): MapIterator<[string, V]> { for (let i = 0; i < this.index.items; i++) yield [this.index.ids[i], this.value(i)]; }
  [Symbol.iterator](): MapIterator<[string, V]> { return this.entries(); }
  forEach(fn: (value: V, key: string, map: ReadonlyMap<string, V>) => void): void { for (let i = 0; i < this.index.items; i++) fn(this.value(i), this.index.ids[i], this); }
}
