/* Last step of working out the table of paths (see README.md): what the C++ programs found, tried with the players' own code and kept as
   data/online/paths.bin.gz. `npx tsx tools/online/paths/keep.ts <folder>` */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { RecipeIndex } from '../../../lib/recipe-index';
import { KIT_MOST, LADDER, leftTries, NEAR, rungOf, SHELF } from '../../../lib/online/ladder';
import { FIRST_TRIES, headStart, PathFinder, type Step } from '../../../lib/online/path';
import { fitPaths, keepPaths } from '../../../lib/online/table';

const dir = process.argv[2], part = process.argv[3] ? Number(process.argv[3]) : -1, parts = Math.max(1, cpus().length);
const words = (f: string) => { const b = readFileSync(join(dir, f)); return new Uint32Array(b.buffer, b.byteOffset, b.length / 4); };
const ids = JSON.parse(readFileSync(join(dir, 'ids.json'), 'utf8')) as string[], first = words('first.bin');
const t = new RecipeIndex({ ids, at: new Map(ids.map((x, i) => [x, i])), items: first.length - 1, first, start: words('start.bin'), piece: words('piece.bin') }).link();
const rows = readFileSync(join(dir, 'way.txt'), 'utf8').trim().split('\n').map(l => l.split(' ').map(Number));
const num = Uint16Array.from(rows, r => Math.min(r[1], 65535)), way = Uint8Array.from(rows, r => (r[2] < 0 ? 255 : r[2]));
/** For these the whole best way is known; for what is further away the table's recipes are the best way. */
const FAR = 60;
/** item, whole way needed, steps, the way, how many of the last things the kit leaves, steps after it */
type Row = [number, number, number, number[] | undefined, number, number];
const four = readFileSync(join(dir, 'prim.txt'), 'utf8').trim().split(' ').map(Number);
/** the whole ways of the short ones */
function shortPlans(): Map<number, number[]> {
  const b = words('plans.bin'), out = new Map<number, number[]>(); let at = 0;
  for (let i = 0; i < t.items; i++) { const n = b[at++]; if (n && num[i] < FAR && num[i] >= 3) out.set(i, Array.from(b.subarray(at, at + n))); at += n; }
  return out;
}

/** Can it be won on a shelf of twenty, in whatever order the way is gone, without anything that is still needed having to go? */
function fits(finder: PathFinder, plan: readonly Step[], have: ReadonlySet<number>): boolean {
  let dice = 7; const rows = plan.map(s => finder.pieces(s.row));
  for (let turn = 0; turn < 5; turn++) {
    const shelf = new Set(have), todo = new Set(plan.keys());
    while (todo.size) {
      const can = [...todo].filter(i => rows[i].every(p => shelf.has(p))); dice = (dice * 48271) % 2147483647;
      const i = can[turn ? dice % can.length : 0]; todo.delete(i); shelf.add(plan[i].item);
      const need = new Set([...todo].flatMap(k => rows[k])); let live = four.length; for (const x of shelf) if (!four.includes(x) && (need.has(x) || x === plan[i].item)) live++;
      if (live > SHELF) return false;
    }
  }
  return true;
}

if (part >= 0) {
  const plans = shortPlans(), start = new Set(four), finder = new PathFinder(t, way, num), knowing = new PathFinder(t, way, num, plans), out: Row[] = [];
  const table = { num, pieces: (i: number) => finder.pieces(t.first[i] + way[i]) };
  for (let i = part; i < t.items; i += parts) {
    if (way[i] === 255 || num[i] < 3) continue;
    let whole = 0, steps = num[i], items: number[] | undefined, plan: Step[] | null = null, have: ReadonlySet<number> = start;
    if (num[i] < FAR) { // is the player's own search as good as the best way that is known?
      if (!plans.has(i)) continue;
      const alone = finder.plan(i, start, null, FIRST_TRIES)?.length ?? Infinity; plan = knowing.plan(i, start, null, FIRST_TRIES)!;
      whole = alone > plan.length ? 1 : 0; steps = plan.length; items = plan.map(s => s.item);
    }
    let left = 0;
    if (steps >= NEAR) for (const n of leftTries(steps)) { // a kit that leaves a race worth the name
      const kit = headStart(table, i, n); if (kit.length > KIT_MOST) continue;
      have = new Set([...four, ...kit]); plan = finder.plan(i, have, null, 8);
      if (plan && plan.length >= Math.min(9, n - 2) && plan.length <= LADDER[rungOf(steps)].steps && fits(finder, plan, have)) { left = n; break; }
    }
    out.push([i, whole, steps, items, left, plan?.length ?? 0]);
  }
  process.send!(out, () => process.exit(0));
} else void (async () => {
  const got = (await Promise.all(Array.from({ length: parts }, (_, k) => new Promise<Row[]>((ok, no) => {
    let out: Row[] | null = null;
    fork(process.argv[1], [dir, String(k)], { serialization: 'advanced' }).on('message', m => { out = m as typeof out; }).on('exit', c => (out ? ok(out) : no(new Error(`part ${k}: ${c}`))));
  })))).flat();
  const plans = new Map<number, number[]>(), left = new Uint8Array(t.items), spread: Record<string, Record<string, number>> = {}; let unfit = 0, shorter = 0;
  for (const [i, whole, steps, items, kit, after] of got) {
    if (steps < num[i]) { shorter++; num[i] = steps; }
    if (whole) plans.set(i, items!);
    left[i] = kit; if (steps >= NEAR && !kit) unfit++; else { const k = LADDER[rungOf(steps)].id, l = (spread[k] ??= {}); l[after] = (l[after] ?? 0) + 1; }
  }
  const bytes = keepPaths(t, { way, num, plans, left }), fit = fitPaths(t, four.map(i => ids[i]), bytes);
  writeFileSync('data/online/paths.bin.gz', gzipSync(bytes, { level: 9 }));
  console.log(JSON.stringify({ items: t.items, numbered: num.filter(n => n > 0).length, plansKept: plans.size, foundShorter: shorter, noKitFits: unfit, stepsAtTheStart: spread, lost: fit.lost, bytes: bytes.length }));
})();
