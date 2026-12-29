import type { RecipeIndex } from '../recipe-index';

/* THE STOREHOUSE of a later chapter (./index.ts). Such a game begins with a small bag, but everything people had by then exists. So that
   there is always something to try, and a way to every great find, old things come out of the storehouse a few at a time: what the next
   great find is waiting for, and what makes the most new pairs when few are left. Pure numbers; the engine asks after each find. */

/** as long as this many new things can be made, nothing more is brought than the next great find needs */
export const ENOUGH = 8;
const AT_MOST = 3;

export interface Shelf {
  recipes: RecipeIndex;
  /** the year of each item, by its place in the catalogue */ year: ArrayLike<number>;
  /** the year the chapter begins */ start: number;
  held(i: number): boolean;
  /** can it be made as soon as its pieces are there? */ open(i: number): boolean;
  /** pieces still missing, by recipe */ lack: ArrayLike<number>;
  /** great finds the player should be able to reach now, by place */ goals: readonly number[];
  /** new things that can be made this moment */ supply: number;
  /** how well known a thing is: 0 to 1, for choosing between two that open as much */ known(i: number): number;
}

/** A way to a great find: what has to be made, each with its pieces. It stays good, because things are only ever added. */
export interface Plan { goal: number; steps: { makes: number; row: number }[] }

/** The shortest way to one of the goals, with everything old taken for free. */
function planFor(s: Shelf, goals: readonly number[]): Plan | null {
  const { recipes: r, year, start } = s, last = goals.reduce((m, g) => Math.max(m, year[g]), start) + 60, want = new Set(goals);
  // held or old things are free; the others have to be made on the way
  const free = new Uint8Array(r.ids.length); for (let i = 0; i < free.length; i++) free[i] = i >= r.items || !(year[i] > start) || s.held(i) ? 1 : 0;
  const need = new Uint8Array(r.count), way = new Int32Array(r.items).fill(-1), queue: number[] = [];
  for (let k = 0; k < r.items; k++) if (!free[k] && year[k] <= last) for (let row = r.first[k]; row < r.first[k + 1]; row++) {
    let n = 0; for (let p = r.start[row]; p < r.start[row + 1]; p++) { const i = r.piece[p]; if (free[i]) continue; let twice = false; for (let q = r.start[row]; q < p; q++) if (r.piece[q] === i) twice = true; if (!twice) n++; }
    if (n) need[row] = n; else if (way[k] < 0) { way[k] = row; queue.push(k); }
  }
  let goal = -1;
  for (let q = 0; q < queue.length && goal < 0; q++) { const i = queue[q]; if (want.has(i)) { goal = i; break; } for (let a = r.inAt[i]; a < r.inAt[i + 1]; a++) { const row = r.inRow[a]; if (!need[row]) continue; if (--need[row] === 0) { const k = r.makes[row]; if (way[k] < 0) { way[k] = row; queue.push(k); } } } }
  if (goal < 0) return null;
  const steps: Plan['steps'] = [], seen = new Set<number>(), back = [goal];
  while (back.length) { const i = back.pop()!; if (seen.has(i)) continue; seen.add(i); const row = way[i]; steps.push({ makes: i, row }); for (let p = r.start[row]; p < r.start[row + 1]; p++) if (!free[r.piece[p]]) back.push(r.piece[p]); }
  return { goal, steps };
}

/** The old pieces that the next step of the plan waits for; none when a step is ready. */
function forPlan(s: Shelf, plan: Plan): number[] {
  const { recipes: r, year, start } = s; let first: number[] | null = null;
  for (const { makes, row } of plan.steps) {
    if (s.held(makes)) continue; const lack: number[] = []; let later = false;
    for (let p = r.start[row]; p < r.start[row + 1]; p++) { const i = r.piece[p]; if (s.held(i) || lack.includes(i)) continue; if (i < r.items && year[i] > start) { later = true; break; } lack.push(i); }
    if (later) continue; if (!lack.length) return []; if (!first || lack.length < first.length) first = lack;
  }
  return first ?? [];
}

/** What to bring now: a few old things, or nothing. */
export function bring(s: Shelf, before: Plan | null = null): { bring: number[]; plan: Plan | null } {
  const goals = s.goals.filter(g => !s.held(g)), plan = !goals.length ? null : before && goals.includes(before.goal) ? before : planFor(s, goals);
  const out = plan ? forPlan(s, plan).slice(0, AT_MOST) : [], r = s.recipes; if (s.supply >= ENOUGH) return { bring: out, plan };
  const opens = new Map<number, number>(), counted = new Set<string>(); let pair: number[] | null = null, best = -1;
  for (let row = 0; row < r.count; row++) {
    const n = s.lack[row]; if (n !== 1 && n !== 2) continue; const k = r.makes[row]; if (!(s.year[k] > s.start) || s.held(k)) continue;
    const lack: number[] = []; let old = true;
    for (let p = r.start[row]; p < r.start[row + 1]; p++) { const i = r.piece[p]; if (s.held(i) || lack.includes(i)) continue; if (i >= r.items || s.year[i] > s.start) { old = false; break; } lack.push(i); }
    if (!old || !lack.length || !s.open(k)) continue;
    if (lack.length === 1) { const key = `${lack[0]} ${k}`; if (!counted.has(key)) { counted.add(key); opens.set(lack[0], (opens.get(lack[0]) ?? 0) + 1); } }
    else { const w = Math.min(s.known(lack[0]), s.known(lack[1])) + 0.5 * s.known(k); if (w > best) { best = w; pair = lack; } }
  }
  const worth = [...opens].map(([i, n]) => [i, Math.log2(1 + n) * (0.25 + s.known(i))] as const).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  for (const [i] of worth) { if (out.length >= AT_MOST) break; if (!out.includes(i)) out.push(i); }
  if (!out.length && pair) out.push(...(pair as number[]));
  return { bring: out, plan };
}
