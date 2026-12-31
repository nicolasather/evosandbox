/* Last step of working out the table of paths (see README.md): what the C++ programs found, tried with the players' own code and kept as
   data/online/paths.bin.gz. `npx tsx tools/online/paths/keep.ts <folder>` */
import { fork } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { RecipeIndex } from '../../../lib/recipe-index';
import { FAR, HEAD_LEFT } from '../../../lib/online/ladder';
import { FIRST_TRIES, headStart, PathFinder } from '../../../lib/online/path';
import { fitPaths, keepPaths } from '../../../lib/online/table';

const dir = process.argv[2], part = process.argv[3] ? Number(process.argv[3]) : -1, parts = Math.max(1, cpus().length);
const words = (f: string) => { const b = readFileSync(join(dir, f)); return new Uint32Array(b.buffer, b.byteOffset, b.length / 4); };
const ids = JSON.parse(readFileSync(join(dir, 'ids.json'), 'utf8')) as string[], first = words('first.bin');
const t = new RecipeIndex({ ids, at: new Map(ids.map((x, i) => [x, i])), items: first.length - 1, first, start: words('start.bin'), piece: words('piece.bin') }).link();
const rows = readFileSync(join(dir, 'way.txt'), 'utf8').trim().split('\n').map(l => l.split(' ').map(Number));
const num = Uint16Array.from(rows, r => Math.min(r[1], 65535)), way = Uint8Array.from(rows, r => (r[2] < 0 ? 255 : r[2]));
/** item, whole way needed (or length of the head start), steps, the way */
type Row = [number, number, number, number[]?];
const four = readFileSync(join(dir, 'prim.txt'), 'utf8').trim().split(' ').map(Number);
/** the whole ways of the short ones */
function shortPlans(): Map<number, number[]> {
  const b = words('plans.bin'), out = new Map<number, number[]>(); let at = 0;
  for (let i = 0; i < t.items; i++) { const n = b[at++]; if (n && num[i] < FAR && num[i] >= 3) out.set(i, Array.from(b.subarray(at, at + n))); at += n; }
  return out;
}

if (part >= 0) {
  const plans = shortPlans(), start = new Set(four), finder = new PathFinder(t, way, num), knowing = new PathFinder(t, way, num, plans), out: Row[] = [];
  const table = { num, pieces: (i: number) => finder.pieces(t.first[i] + way[i]) };
  for (let i = part; i < t.items; i += parts) {
    if (way[i] === 255) continue;
    if (num[i] < FAR) { // is the player's own search as good as the best way that is known?
      const plan = plans.get(i); if (!plan) continue;
      const alone = finder.plan(i, start, null, FIRST_TRIES)?.length ?? Infinity, found = knowing.plan(i, start, null, FIRST_TRIES)!; // without and with the whole way to start from
      out.push([i, alone > found.length ? 1 : 0, found.length, found.map(s => s.item)]);
      continue;
    }
    // far away: how many of the last things have to be left out of the head start so that a race worth the name remains
    let left = 0, really = 0;
    for (const n of [HEAD_LEFT, HEAD_LEFT + 6, HEAD_LEFT + 14, HEAD_LEFT + 24]) {
      const kit = headStart(table, i, n); if (kit.length > 40) break;
      const plan = finder.plan(i, new Set([...four, ...kit]), null, 8); if (plan && plan.length >= 20 && plan.length <= 34) { left = n; really = plan.length; break; }
    }
    out.push([i, left, really]);
  }
  process.send!(out, () => process.exit(0));
} else void (async () => {
  const got = (await Promise.all(Array.from({ length: parts }, (_, k) => new Promise<Row[]>((ok, no) => {
    let out: Row[] | null = null;
    fork(process.argv[1], [dir, String(k)], { serialization: 'advanced' }).on('message', m => { out = m as typeof out; }).on('exit', c => (out ? ok(out) : no(new Error(`part ${k}: ${c}`))));
  })))).flat();
  const plans = new Map<number, number[]>(), left = new Uint8Array(t.items), spread: Record<string, number> = {}; let unfit = 0, shorter = 0;
  for (const [i, a, n, plan] of got) {
    if (num[i] < FAR) { if (n < num[i]) { shorter++; num[i] = n; } if (a) plans.set(i, plan!); }
    else { left[i] = a; if (!a) unfit++; else spread[n] = (spread[n] ?? 0) + 1; }
  }
  const bytes = keepPaths(t, { way, num, plans, left }), fit = fitPaths(t, four.map(i => ids[i]), bytes);
  writeFileSync('data/online/paths.bin.gz', gzipSync(bytes, { level: 9 }));
  console.log(JSON.stringify({ items: t.items, numbered: num.filter(n => n > 0).length, plansKept: plans.size, foundShorter: shorter, farUnfit: unfit, stepsAfterHeadStart: spread, lost: fit.lost, bytes: bytes.length }));
})();
