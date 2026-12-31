/* THE MINIMUM PATH — how few things have to be made, from what lies on the shelf, until the target is there. Counted in crafts: a thing that
   several others need is made once. The table that comes with the game (tools/online/paths) knows a short way to everything; from there this works
   out the player's own number after every craft, and which craft brings it down by one. Whatever is on the plan and gets made always takes exactly
   one off. Finding the very shortest way through a million recipes is not always possible, so the number is the shortest way anybody found: it can
   turn out shorter while one plays, never longer. No clock and no dice from outside: the same shelf gives both players the same number. */
import type { RecipeIndex } from '../recipe-index';

type Recipes = Pick<RecipeIndex, 'first' | 'start' | 'piece' | 'makes' | 'items'>;
/** What is still to be made, each with the recipe for it, in an order in which it can be made. */
export interface Step { item: number; row: number }

/** how hard it is looked for a shorter way: once at the start (both players the same), and after each craft */
export const FIRST_TRIES = 60, NEXT_TRIES = 14;

export class PathFinder {
  private readonly t: Recipes;
  private readonly way: Uint8Array;
  private readonly num: Uint16Array;
  private readonly plans: ReadonlyMap<number, readonly number[]>;
  /** work tables, one place for each thing: how many open needs want it anyway, where it stands, when it was last looked at */
  private readonly want: Int32Array;
  private readonly at: Uint8Array;
  private readonly seen: Int32Array;
  private readonly place: Int32Array;
  private look = 0;
  private dice = 1;

  /** `way`: the best known recipe of each item, counted from its first one (255: none). `num`: how many crafts from the four pieces.
   *  `plans`: whole ways, where putting the best recipes together comes out longer. */
  constructor(t: Recipes, way: Uint8Array, num: Uint16Array, plans: ReadonlyMap<number, readonly number[]> = new Map()) {
    this.t = t; this.way = way; this.num = num; this.plans = plans;
    let most = t.items; for (const p of t.piece) if (p >= most) most = p + 1;
    this.want = new Int32Array(most); this.at = new Uint8Array(most); this.seen = new Int32Array(most); this.place = new Int32Array(most).fill(-1);
  }

  pieces(row: number): number[] { const out: number[] = []; for (let p = this.t.start[row]; p < this.t.start[row + 1]; p++) if (!out.includes(this.t.piece[p])) out.push(this.t.piece[p]); return out; }
  private known(i: number): boolean { return i < this.t.items && this.way[i] !== 255; }

  /** Everything the table's way to `i` still needs, itself first; null when that is more than `most`. */
  private follow(i: number, have: ReadonlySet<number>, most: number): number[] | null {
    if (have.has(i)) return [];
    if (!this.known(i)) return null;
    const out = [i], look = ++this.look; this.seen[i] = look;
    for (let q = 0; q < out.length; q++) {
      const row = this.t.first[out[q]] + this.way[out[q]];
      for (let p = this.t.start[row]; p < this.t.start[row + 1]; p++) {
        const x = this.t.piece[p];
        if (this.seen[x] === look || have.has(x)) continue;
        if (!this.known(x) || out.length >= most) return null;
        this.seen[x] = look; out.push(x);
      }
    }
    return out;
  }

  /** The things of `set` that are enough for the target, in an order in which they can be made; null when they are not enough. */
  settle(target: number, have: ReadonlySet<number>, set: readonly number[]): Step[] | null {
    const { first, start, piece } = this.t, n = set.length, place = this.place;
    set.forEach((x, i) => { place[x] = i; });
    const of: number[] = [], needs: number[][] = [], rows: number[] = [], users: number[][] = set.map(() => []);
    set.forEach((x, i) => {
      next: for (let r = first[x]; r < first[x + 1]; r++) {
        const need: number[] = [];
        for (let p = start[r]; p < start[r + 1]; p++) { const y = piece[p]; if (have.has(y)) continue; const k = place[y]; if (k < 0 || k === i) continue next; if (!need.includes(k)) need.push(k); }
        need.forEach(k => users[k].push(of.length)); of.push(i); needs.push(need); rows.push(r);
      }
    });
    const goal = place[target]; set.forEach(x => { place[x] = -1; });
    if (goal === undefined || goal < 0) return null;
    let on = new Uint8Array(n).fill(1); const lack = new Uint8Array(of.length), held = new Uint8Array(n), why = new Int32Array(n); let line: number[] = [];
    const run = (without: number): boolean => {
      held.fill(0); line = [];
      const add = (i: number, r: number) => { if (i !== without && on[i] && !held[i]) { held[i] = 1; why[i] = r; line.push(i); } };
      for (let r = 0; r < of.length; r++) { lack[r] = needs[r].length; if (!lack[r]) add(of[r], r); }
      for (let q = 0; q < line.length && !held[goal]; q++) for (const r of users[line[q]]) if (--lack[r] === 0) add(of[r], r);
      return !!held[goal];
    };
    const keep = () => { const k = new Uint8Array(n), todo = [goal]; k[goal] = 1; while (todo.length) for (const p of needs[why[todo.pop()!]]) if (!k[p]) { k[p] = 1; todo.push(p); } on = k; };
    if (!run(-1)) return null;
    keep();
    const order = [...set.keys()].filter(i => on[i] && i !== goal).sort((a, b) => this.num[set[b]] - this.num[set[a]] || set[b] - set[a]);
    for (const i of order) if (on[i] && run(i)) keep();
    run(-1); keep();
    return line.filter(i => on[i]).map(i => ({ item: set[i], row: rows[why[i]] }));
  }

  /** One way, built from the target down: always the furthest open need next, by the recipe that adds least to what is planned anyway. */
  private build(target: number, have: ReadonlySet<number>, lists: Map<number, number[] | null>, most: number, noise: number): Step[] | null {
    const { want, at, seen } = this, { first, start, piece } = this.t, open = [target], done: number[] = [], above = new Map<number, number[]>();
    const list = (i: number) => { let l = lists.get(i); if (l === undefined) lists.set(i, l = this.follow(i, have, most)); return l; };
    const count = (i: number, by: number) => { for (const x of list(i) ?? [i]) want[x] += by; };
    at[target] = 1; count(target, 1); let good = true;
    while (open.length) {
      let far = 0; for (let i = 1; i < open.length; i++) if (this.num[open[i]] > this.num[open[far]]) far = i;
      const x = open[far]; open[far] = open[open.length - 1]; open.pop(); count(x, -1); at[x] = 2; done.push(x);
      if (done.length + open.length > most) { good = false; break; }
      // nothing may be made from what is made out of it
      const no = new Set([x]); for (const y of no) for (const z of above.get(y) ?? []) no.add(z);
      let best = Infinity, by = -1;
      next: for (let r = first[x]; r < first[x + 1]; r++) {
        let more = 0; const look: number[] = [];
        for (let p = start[r]; p < start[r + 1]; p++) { const y = piece[p]; if (no.has(y)) continue next; if (!have.has(y) && !look.includes(y)) look.push(y); }
        for (const y of look) if (!at[y] && !list(y)) continue next; // (looks things up: has to come before the count below)
        const now = ++this.look;
        for (const y of look) if (!at[y]) for (const z of lists.get(y)!) if (seen[z] !== now) { seen[z] = now; if (!want[z] && !at[z]) more++; }
        if (noise) { this.dice = (this.dice * 48271) % 2147483647; more += noise * (this.dice / 2147483647); }
        if (more < best) { best = more; by = r; }
      }
      if (by < 0) { good = false; break; }
      for (let p = start[by]; p < start[by + 1]; p++) { const y = piece[p]; if (have.has(y)) continue; if (!at[y]) { at[y] = 1; open.push(y); count(y, 1); } above.set(y, [...(above.get(y) ?? []), x]); }
    }
    for (const x of open) { count(x, -1); at[x] = 0; } for (const x of done) at[x] = 0;
    return good ? this.settle(target, have, done) : null;
  }

  /** The shelf is full: which of these is of least use? What the way ahead does not need goes first, of that what the things ahead can least be made of
   *  in any other way, then what has lain there longest. When all of it is needed: whatever costs the fewest crafts to have again. */
  spare(target: number, shelf: readonly number[], plan: readonly Step[] | null, keep: ReadonlySet<number>): number {
    const can = shelf.filter(i => !keep.has(i) && i !== target); if (!can.length) return -1;
    const need = new Set(plan?.flatMap(s => this.pieces(s.row))), free = can.filter(i => !need.has(i)), { first, start, piece } = this.t;
    if (free.length) {
      const uses = new Map<number, number>(free.map(i => [i, 0]));
      for (const s of plan ?? []) for (let p = start[first[s.item]]; p < start[first[s.item + 1]]; p++) { const n = uses.get(piece[p]); if (n !== undefined) uses.set(piece[p], n + 1); }
      return free.reduce((a, b) => (uses.get(b)! < uses.get(a)! ? b : a));
    }
    let out = can[0], least = Infinity;
    for (const i of can) { const n = this.plan(target, new Set(shelf.filter(x => x !== i)), plan, 2)?.length ?? Infinity; if (n < least) { least = n; out = i; } }
    return out;
  }

  /** The shortest way to the target from this shelf that can be found quickly, never longer than `from`. */
  plan(target: number, have: ReadonlySet<number>, from: readonly Step[] | null = null, tries = FIRST_TRIES): Step[] | null {
    if (have.has(target)) return [];
    let best = from ? this.settle(target, have, from.map(s => s.item).filter(i => !have.has(i))) : null;
    this.dice = 1;
    const reach = () => (best ? best.length : 400), take = (p: Step[] | null) => { if (p && (!best || p.length < best.length)) best = p; };
    if (!best) for (const all of [this.plans.get(target)?.filter(i => !have.has(i)), this.follow(target, have, 400)]) if (all) take(this.settle(target, have, all));
    if (best && best.length <= 1) return best;
    const lists = new Map<number, number[] | null>();
    for (let i = 0; i < tries && (!best || best.length > 1); i++) take(this.build(target, have, lists, reach() + 6, i ? 0.4 + (i % 4) * 0.9 : 0));
    return best;
  }
}

/** Both sides look at the same table: the four pieces everybody has, and for things that are too far away the pieces one is handed with them. */
export interface Table { num: Uint16Array; /** the pieces of the best known way */ pieces: (i: number) => readonly number[] }

/** A head start: the last `left` things of the way stay to be made, what they are made of lies ready. Always taken apart next is what adds least to
 *  the kit, so that the kit stays small. */
export function headStart(t: Table, target: number, left: number): number[] {
  const parts = (i: number) => [...new Set(t.pieces(i))].filter(p => t.num[p] > 0), make = new Set([target]), open = new Set(parts(target));
  while (make.size < left && open.size) {
    let by = -1, least = Infinity;
    for (const i of open) {
      let more = 0; for (const p of parts(i)) if (!make.has(p) && !open.has(p)) more++;
      if (more < least || (more === least && (t.num[i] > t.num[by] || (t.num[i] === t.num[by] && i > by)))) { least = more; by = i; }
    }
    open.delete(by); make.add(by); for (const p of parts(by)) if (!make.has(p)) open.add(p);
  }
  return [...open].sort((a, b) => a - b);
}

/** One of the last things on the way, and how many crafts whoever is handed it is spared. */
export interface Gift { item: number; saves: number }
/** The same for something with a head start, from the table alone. */
export function giftsOf(t: Table, target: number, kit: readonly number[]): Gift[] {
  const have = new Set(kit), reach = (without: number) => { const seen = new Set([target]); for (const i of seen) for (const p of t.pieces(i)) if (p !== without && t.num[p] > 0 && !have.has(p)) seen.add(p); return seen; };
  const all = reach(-1); return [...all].filter(i => i !== target).map(item => ({ item, saves: all.size - reach(item).size })).sort((a, b) => a.saves - b.saves || a.item - b.item);
}
