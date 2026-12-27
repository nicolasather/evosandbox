/* Online race data. `npx tsx tools/online/build.ts [target]`; `... build.ts --function` only bundles the edge function again.
   Writes data/online/arena.json (recipes within four steps of the four starting pieces) and bundles the edge function. */
import { writeFileSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { playDb } from '../../lib/processing/assemble';
import { createEngine } from '../../lib/engine';

function arena() {
  const target = process.argv[2] ?? 'clothing';
  const STEPS = 4;
  const engine = createEngine(playDb);
  const start = playDb.primitives as string[];
  const ids = [...start];
  const pairs = (each: (a: number, b: number, r: string) => void) => {
    const n = ids.length;
    for (let i = 0; i < n; i++) for (let j = i; j < n; j++) { const r = engine.recipeFor(ids[i], ids[j]); if (r) each(i, j, r); }
  };
  for (let s = 0; s < STEPS; s++) { const add = new Set<string>(); pairs((_a, _b, r) => { if (!ids.includes(r)) add.add(r); }); ids.push(...add); }
  if (!ids.includes(target)) throw new Error(`${target} cannot be made within ${STEPS} steps`);
  const recipes: string[] = [];
  pairs((a, b, r) => { const k = ids.indexOf(r); if (k >= 0) recipes.push([a, b, k].map(n => n.toString(36)).join('.')); });
  writeFileSync('data/online/arena.json', JSON.stringify({ target, start, ids, recipes: recipes.join(' ') }) + '\n');
  console.log(`arena: ${ids.length} items, ${recipes.length} recipes, target ${target}`);
}

if (!process.argv.includes('--function')) arena();
buildSync({ entryPoints: ['tools/online/edge.ts'], outfile: 'supabase/functions/online/index.js', bundle: true, format: 'esm', external: ['npm:*'], minify: true, tsconfig: 'tsconfig.json' });
