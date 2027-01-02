/* THE TABLE OF PATHS — for every item: how many crafts it takes, and the first recipe of the best way that was found.
   data/online/paths.bin.gz holds it by name (tools/online/paths writes it, a long calculation). When the site is built it is fitted to the catalogue
   of that day and written twice into public/play-data/<version>: `paths` for the players, `referee` for the online referee, which has no catalogue. */
import { Packed, Packer, readSmall, snug, writeSmall } from '../play/pack';
import type { RecipeIndex } from '../recipe-index';
import type { Table } from './path';
import { LADDER, NEAR, rungOf } from './ladder';

/** A name as two numbers: 40 bits, so that no two of a few hundred thousand names fall together (the build checks). */
export function nameMark(id: string): [number, number] {
  let a = 0x811c9dc5, b = 0x9e3779b9;
  for (let i = 0; i < id.length; i++) { const c = id.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = Math.imul(b ^ c, 0x85ebca6b); b ^= b >>> 13; }
  return [a >>> 0, (b ^ (b >>> 16)) & 255];
}
const nameKey = (a: number, b: number) => a * 256 + b;

/** A recipe as one number. The referee knows all of them and nothing else about the catalogue. `pieces` in any order. */
export function recipeMark(pieces: readonly number[], made: number): number {
  let h = 0x2545f491;
  for (const x of [...pieces].sort((a, b) => a - b).concat(made)) { h = Math.imul(h ^ (x + 1), 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; }
  return h >>> 0;
}

const total = (l: ArrayLike<number>): number => { let s = 0; for (let i = 0; i < l.length; i++) s += l[i]; return s; };

/** Whole ways, for the items where following the best recipes one by one comes out longer than the best way that is known: everything it makes. */
export type Plans = ReadonlyMap<number, readonly number[]>;
function addPlans(out: Packer, plans: Plans): Packer {
  const of = [...plans.keys()].sort((a, b) => a - b), steps: number[] = [];
  for (const i of of) [...plans.get(i)!].sort((a, b) => a - b).forEach((x, k, all) => steps.push(x - (k ? all[k - 1] : 0)));
  return out.numbers('planOf', Uint32Array.from(of)).numbers('planMany', snug(of.map(i => plans.get(i)!.length))).bytes('plans', writeSmall(steps));
}
function readPlans(f: Packed): Map<number, number[]> {
  const of = f.numbers('planOf'), many = f.numbers('planMany'), steps = readSmall(f.numbers<Uint8Array>('plans'), total(many)), out = new Map<number, number[]>();
  for (let i = 0, at = 0; i < of.length; i++) { const l: number[] = []; for (let k = 0; k < many[i]; k++) l.push(steps[at++] + (k ? l[k - 1] : 0)); out.set(of[i], l); }
  return out;
}

export interface Paths { way: Uint8Array; num: Uint16Array; plans: Plans; /** from NEAR on: how many of the last things the kit leaves to be made; 0: no kit fits, not raced for */ left: Uint8Array }

/** Keep the table: written by tools/online/paths, by name, so that new items in the catalogue do not shift it. */
export function keepPaths(t: RecipeIndex, p: Paths): Uint8Array {
  const ids = t.ids.slice(0, t.items), marks = ids.map(nameMark), pieces: number[] = [], many: number[] = [];
  for (let i = 0; i < t.items; i++) {
    const row = p.way[i] === 255 ? -1 : t.first[i] + p.way[i]; many.push(row < 0 ? 0 : t.size(row));
    if (row >= 0) for (let q = t.start[row]; q < t.start[row + 1]; q++) pieces.push(i - t.piece[q]);
  }
  return addPlans(new Packer(), p.plans).numbers('a', Uint32Array.from(marks, m => m[0])).numbers('b', Uint8Array.from(marks, m => m[1])).numbers('num', p.num).numbers('left', p.left)
    .numbers('many', Uint8Array.from(many)).bytes('pieces', writeSmall(pieces)).finish();
}

/** The kept table, fitted to today's catalogue. An item whose recipe is gone, and everything made by way of it, has no number: it is not raced for. */
export function fitPaths(t: RecipeIndex, start: readonly string[], bytes: Uint8Array): Paths & { lost: number; fresh: number } {
  const f = new Packed(bytes), a = f.numbers('a'), b = f.numbers('b'), num0 = f.numbers('num'), left0 = f.numbers('left'), many = f.numbers('many'), n = a.length;
  const back = readSmall(f.numbers<Uint8Array>('pieces'), total(many));
  const now = new Map<number, number>(); for (let i = 0; i < t.items; i++) { const k = nameKey(...nameMark(t.ids[i])); now.set(k, now.has(k) ? -1 : i); }
  const to = new Int32Array(n); for (let i = 0; i < n; i++) to[i] = now.get(nameKey(a[i], b[i])) ?? -1;
  const way = new Uint8Array(t.items).fill(255), num = new Uint16Array(t.items), left = new Uint8Array(t.items), from = new Uint32Array(n + 1);
  for (let i = 0; i < n; i++) from[i + 1] = from[i] + many[i];
  const four = new Set(start.map(id => t.at.get(id)));
  let lost = 0, open = Array.from({ length: n }, (_, i) => i).filter(i => num0[i]).sort((x, y) => num0[x] - num0[y]);
  for (let before = -1; open.length !== before;) { // what a thing is made of has to be settled first; the nearest first, so this is over in a few rounds
    before = open.length; const later: number[] = [];
    for (const i of open) {
      const k = to[i]; if (k < 0) { lost++; continue; }
      const want = Array.from(back.subarray(from[i], from[i + 1]), d => to[i - d]).sort((x, y) => x - y);
      if (want.some(p => p >= 0 && !num[p] && !four.has(p))) { later.push(i); continue; }
      let row = -1;
      if (want.every(p => p >= 0)) for (let r = t.first[k]; r < t.first[k + 1] && row < 0; r++) if (t.size(r) === want.length && Array.from(t.piece.subarray(t.start[r], t.start[r + 1])).sort((x, y) => x - y).every((p, j) => p === want[j])) row = r;
      if (row < 0 || row - t.first[k] > 254) { lost++; continue; }
      way[k] = row - t.first[k]; num[k] = num0[i]; left[k] = left0[i];
    }
    open = later;
  }
  lost += open.length;
  const plans = new Map<number, number[]>();
  for (const [i, l] of readPlans(f)) { const k = to[i], here = l.map(x => to[x]); if (k >= 0 && num[k] && here.every(x => x >= 0 && num[x] > 0)) plans.set(k, here); else if (k >= 0 && num[k]) { num[k] = 0; left[k] = 0; lost++; } }
  return { way, num, plans, left, lost, fresh: num.reduce((s, x) => s + (x ? 0 : 1), 0) };
}

/** What the players' browsers get. */
/** `daily`: the items of the days, in their order (lib/online/daily.ts). */
export const packPaths = (p: Paths, daily: readonly number[] = []): Uint8Array => addPlans(new Packer(), p.plans).numbers('way', p.way).numbers('num', snug(p.num)).json('daily', daily).finish();
export function openPaths(bytes: Uint8Array): Omit<Paths, 'left'> & { daily: readonly number[] } { const f = new Packed(bytes); return { daily: f.json<number[]>('daily'), way: f.numbers<Uint8Array>('way'), num: Uint16Array.from(f.numbers('num')), plans: readPlans(f) }; }

/** What the referee gets: the numbers, the pieces of the best ways, and the marks of all recipes. */
export function packReferee(t: RecipeIndex, start: readonly string[], p: Paths, daily: readonly number[] = []): Uint8Array {
  const pieces: number[] = [], many = new Uint8Array(t.items), marks = new Uint32Array(t.count);
  for (let i = 0; i < t.items; i++) if (p.way[i] !== 255) { const row = t.first[i] + p.way[i]; many[i] = t.size(row); for (let q = t.start[row]; q < t.start[row + 1]; q++) pieces.push(i - t.piece[q]); }
  for (let r = 0; r < t.count; r++) marks[r] = recipeMark(Array.from(t.piece.subarray(t.start[r], t.start[r + 1])), t.makes[r]);
  marks.sort();
  // the steps from one mark to the next, seven bits to a byte
  const steps = new Uint8Array(t.count * 5); let at = 0;
  for (let r = 0; r < marks.length; r++) { let v = marks[r] - (r ? marks[r - 1] : 0); while (v > 127) { steps[at++] = (v % 128) | 128; v = Math.floor(v / 128); } steps[at++] = v; }
  return new Packer().json('start', start.map(id => t.at.get(id))).json('daily', daily).numbers('num', snug(p.num)).numbers('left', p.left).numbers('many', many).bytes('pieces', writeSmall(pieces)).numbers('count', Uint32Array.of(t.count)).bytes('marks', steps.slice(0, at)).finish();
}

/** The referee's book, opened. */
export class Book implements Table {
  readonly start: readonly number[];
  readonly num: Uint16Array;
  /** the items of the days; none in a book from before there was one */
  readonly daily: readonly number[];
  private readonly left: Uint8Array;
  private readonly from: Uint32Array;
  private readonly back: Int32Array;
  private readonly marks: Uint32Array;
  /** the items of each class */
  private readonly rungs: Uint32Array[];

  constructor(bytes: Uint8Array) {
    const f = new Packed(bytes), many = f.numbers<Uint8Array>('many'), count = f.numbers('count')[0], steps = f.numbers<Uint8Array>('marks');
    this.start = f.json<number[]>('start'); this.daily = f.has('daily') ? f.json<number[]>('daily') : []; this.num = Uint16Array.from(f.numbers('num')); this.left = f.numbers<Uint8Array>('left');
    this.from = new Uint32Array(many.length + 1); for (let i = 0; i < many.length; i++) this.from[i + 1] = this.from[i] + many[i];
    this.back = readSmall(f.numbers<Uint8Array>('pieces'), this.from[many.length]);
    this.marks = new Uint32Array(count); let at = 0, sum = 0;
    for (let r = 0; r < count; r++) { let v = 0, by = 1, b; do { b = steps[at++]; v += (b & 127) * by; by *= 128; } while (b > 127); this.marks[r] = sum += v; }
    const lists: number[][] = LADDER.map(() => []); this.num.forEach((n, i) => { const k = rungOf(n); if (k >= 0 && (n < NEAR || this.left[i])) lists[k].push(i); });
    this.rungs = lists.map(l => Uint32Array.from(l));
  }
  pieces = (i: number): number[] => Array.from(this.back.subarray(this.from[i], this.from[i + 1]), d => i - d);
  /** Is this a recipe of the game? */
  has(pieces: readonly number[], made: number): boolean {
    const want = recipeMark(pieces, made); let lo = 0, hi = this.marks.length - 1;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (this.marks[mid] === want) return true; if (this.marks[mid] < want) lo = mid + 1; else hi = mid - 1; }
    return false;
  }
  size(rung: number): number { return this.rungs[rung].length; }
  pick(rung: number, dice: number): number { const l = this.rungs[rung]; return l[Math.min(l.length - 1, Math.floor(dice * l.length))]; }
  /** how many of the last things the kit leaves; 0: no kit */
  leftOf(i: number): number { return this.num[i] >= NEAR ? this.left[i] : 0; }
}
