/* Packs the finished game database for the browser into public/play-data/<version>/ (see lib/play). Run by `npm run build` and
   `npm run dev`; after changing data under `npm run dev`, run it again. */
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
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
  const { FIRST_ERAS } = await import('../../lib/play/load');

  const first = new Set(playDb.eras.slice(0, FIRST_ERAS).map(e => e.id as string));
  // the opening film shows a few things from much later: their drawings come with the first download
  const { TUNNEL_OBJECTS } = await import('../../lib/intro/objects');
  const film = new Set<string>(TUNNEL_OBJECTS.map(o => o.id));
  // a drawing that an early item borrows comes with the first download too
  for (const n of playDb.nodes) if (first.has(n.era) && SAME_ART.has(n.id)) film.add(SAME_ART.get(n.id)!);
  const later = new Set(playDb.nodes.filter(n => !first.has(n.era) && !film.has(n.id)).map(n => n.id));
  const art = { first: { text: {} as Record<string, string>, refs: [] as unknown[], same: [] as unknown[] }, later: { text: {} as Record<string, string>, refs: [] as unknown[], same: [] as unknown[] } };
  const part = (id: string) => (later.has(id) ? art.later : art.first);
  // exactly what lib/glyphs would find: EXTRA_ART first, then data/art.json
  const drawn = new Set<string>();
  for (const id of Object.getOwnPropertyNames(EXTRA_ART)) {
    drawn.add(id);
    if (SAME_ART.has(id)) { part(id).same.push([id, SAME_ART.get(id)]); continue; }
    const lazy = Object.getOwnPropertyDescriptor(EXTRA_ART, id)!.get;
    if (lazy) part(id).refs.push([id, EXPANSION_ART_REF.get(id as never)]);
    else part(id).text[id] = EXTRA_ART[id];
  }
  for (const [id, markup] of Object.entries(BASE_ART)) if (!drawn.has(id)) part(id).text[id] = markup;

  const files: Record<string, string> = {
    'db.json': JSON.stringify(packDb(playDb, EXPANSION_IDS)),
    'art-first.json': JSON.stringify(art.first),
    'art-later.json': JSON.stringify(art.later),
  };
  const hash = createHash('sha256');
  for (const [name, body] of Object.entries(files)) hash.update(name).update(body);
  const version = hash.digest('hex').slice(0, 12);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(join(OUT, version), { recursive: true });
  for (const [name, body] of Object.entries(files)) writeFileSync(join(OUT, version, name), body);
  writeFileSync(join(OUT, 'version.txt'), version);
  console.log(`play-data ${version}: ` + Object.entries(files).map(([n, b]) => `${n} ${(Buffer.byteLength(b) / 1e6).toFixed(1)} MB`).join(', '));
}

main().catch(e => { console.error(e); process.exit(1); });
