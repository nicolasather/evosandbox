/* Writes data/online/daily.json: the items of the daily puzzle, by name, in the order of the days. Run once:
   `NODE_OPTIONS=--max_old-space-size=6144 npx tsx tools/online/daily.ts`. Run again only on purpose: it deals the days anew.
   What is in it: items that take 6 to 12 crafts from the four pieces, by the table of paths, each kind of thing in its turn. */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { FROM, TO } from '../../lib/online/daily';

async function main() {
  const { playDb } = await import('../../lib/processing/assemble'), { recipeIndex } = await import('../../lib/recipe-index'), { fitPaths } = await import('../../lib/online/table');
  const t = recipeIndex(playDb), p = fitPaths(t, playDb.primitives, new Uint8Array(gunzipSync(readFileSync('data/online/paths.bin.gz'))));
  const ids: string[] = []; for (let i = 0; i < t.items; i++) if (p.num[i] >= FROM && p.num[i] <= TO) ids.push(t.ids[i]);
  let dice = 20270102; const roll = () => (dice = (dice * 48271) % 2147483647) / 2147483647;
  ids.sort(); for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  writeFileSync('data/online/daily.json', JSON.stringify(ids));
  console.log(ids.length, ids.slice(0, 40).map(id => `${id}:${p.num[t.at.get(id)!]}`).join(' '));
}
void main();
