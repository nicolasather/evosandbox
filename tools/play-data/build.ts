/* Packs the finished game database for the browser into public/play-data/<version>/ (see lib/play). Run by `npm run build` and
   `npm run dev`; after changing data under `npm run dev`, run it again. */
import { createHash } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnvConfig } from '@next/env';

const ROOT = process.cwd();
const OUT = join(ROOT, 'public', 'play-data');

async function main() {
  const dev = process.argv.includes('--dev');
  (process.env as Record<string, string>).NODE_ENV = dev ? 'development' : 'production';
  loadEnvConfig(ROOT, dev);

  const { playDb } = await import('../../lib/processing/assemble');
  const { EXPANSION_IDS } = await import('../../lib/expansion/assemble');
  const { EXTRA_ART } = await import('../../lib/processing/art');
  const { EXPANSION_ART_REF } = await import('../../lib/expansion/assemble');
  const { SAME_ART } = await import('../../lib/name-fix/renamed');
  const { BASE_ART } = await import('../../lib/play/baseArt');
  const { packDb } = await import('../../lib/play/codec');
  const { packArt } = await import('../../lib/play/art');
  const { packTables } = await import('../../lib/play/tables');
  const { kardashevModel } = await import('../../lib/kardashev/static');
  const { listWhole } = await import('../../lib/civprog');
  const { staticProgressionData } = await import('../../lib/civprog/static');
  const { recipeArrays, recipeIndex } = await import('../../lib/recipe-index');
  const { fitPaths, packPaths, packReferee } = await import('../../lib/online/table');
  const { FROM, TO } = await import('../../lib/online/daily');
  const { FIRST_ERAS } = await import('../../lib/play/load');

  const first = new Set(playDb.eras.slice(0, FIRST_ERAS).map(e => e.id as string));
  // the opening film shows a few things from much later: their drawings come with the first download
  const { TUNNEL_OBJECTS } = await import('../../lib/intro/objects');
  const film = new Set<string>(TUNNEL_OBJECTS.map(o => o.id));
  // a drawing that an early item borrows comes with the first download too
  for (const n of playDb.nodes) if (first.has(n.era) && SAME_ART.has(n.id)) film.add(SAME_ART.get(n.id)!);
  const later = new Set(playDb.nodes.filter(n => !first.has(n.era) && !film.has(n.id)).map(n => n.id));
  type Refs = Map<string, NonNullable<ReturnType<(typeof EXPANSION_ART_REF)['get']>>>;
  const parts = () => ({ text: {} as Record<string, string>, refs: new Map() as Refs, same: [] as [string, string][] });
  const art = { first: parts(), later: parts() };
  const part = (id: string) => (later.has(id) ? art.later : art.first);
  // exactly what lib/glyphs would find: EXTRA_ART first, then data/art.json
  const drawn = new Set<string>();
  for (const id of Object.getOwnPropertyNames(EXTRA_ART)) {
    drawn.add(id);
    if (SAME_ART.has(id)) { part(id).same.push([id, SAME_ART.get(id)!]); continue; }
    const lazy = Object.getOwnPropertyDescriptor(EXTRA_ART, id)!.get;
    if (lazy) part(id).refs.set(id, EXPANSION_ART_REF.get(id as never)!);
    else part(id).text[id] = EXTRA_ART[id];
  }
  for (const [id, markup] of Object.entries(BASE_ART)) if (!drawn.has(id)) part(id).text[id] = markup;

  const place = recipeArrays(playDb), { core, text } = packDb(playDb, EXPANSION_IDS, out => packTables(out, playDb.nodes, kardashevModel(), listWhole(staticProgressionData())));
  const files: Record<string, Uint8Array> = { 'core.bin': core, 'text.bin': text, 'art-first.bin': packArt(art.first, place), 'art-later.bin': packArt(art.later, place) };
  // online races: the shortest known way to everything, for the players and for the referee
  const recipes = recipeIndex(playDb), paths = fitPaths(recipes, playDb.primitives, new Uint8Array(gunzipSync(readFileSync(join(ROOT, 'data', 'online', 'paths.bin.gz')))));
  if (paths.lost) console.warn(`online: ${paths.lost} items lost their way since the table of paths was worked out. They are not raced for; tools/online/paths/README.md says how to work it out again.`);
  // the item of each day, by name: an item that has left the game, or has become a longer way, is passed over by the players and the referee alike
  const daily = (JSON.parse(readFileSync(join(ROOT, 'data', 'online', 'daily.json'), 'utf8')) as string[]).map(id => { const i = recipes.at.get(id) ?? -1; return i >= 0 && paths.num[i] >= FROM && paths.num[i] <= TO ? i : -1; });
  files['paths.bin'] = packPaths(paths, daily); files['referee.bin'] = packReferee(recipes, playDb.primitives, paths, daily);
  const hash = createHash('sha256');
  for (const [name, body] of Object.entries(files)) hash.update(name).update(body);
  const version = hash.digest('hex').slice(0, 12);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, version), { recursive: true });
  // the squeezed copy is what browsers fetch; the plain one is for those that cannot open it (lib/play/load.ts)
  const sent: string[] = [];
  for (const [name, body] of Object.entries(files)) {
    const small = gzipSync(body, { level: 9 });
    writeFileSync(join(OUT, version, name), body); writeFileSync(join(OUT, version, `${name}.gz`), small);
    sent.push(`${name} ${(body.length / 1e6).toFixed(1)} MB (${(small.length / 1e6).toFixed(1)} sent)`);
  }
  writeFileSync(join(OUT, 'version.txt'), version);
  console.log(`play-data ${version}: ${sent.join(', ')}`);
}

main().catch(e => { console.error(e); process.exit(1); });
