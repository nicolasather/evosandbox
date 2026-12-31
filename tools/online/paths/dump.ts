/* First step of working out the table of paths (see README.md): the catalogue as plain numbers, for the C++ programs. `npx tsx tools/online/paths/dump.ts <folder>` */
import '../../../lib/expansion/envOn';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { playDb } from '../../../lib/processing/assemble';
import { recipeIndex } from '../../../lib/recipe-index';

const dir = process.argv[2], t = recipeIndex(playDb), put = (f: string, a: Uint32Array) => writeFileSync(join(dir, f), Buffer.from(a.buffer, a.byteOffset, a.byteLength));
put('first.bin', t.first); put('start.bin', t.start); put('piece.bin', t.piece);
writeFileSync(join(dir, 'ids.json'), JSON.stringify(t.ids));
writeFileSync(join(dir, 'prim.txt'), playDb.primitives.map(id => t.at.get(id)).join(' '));
console.log(`${t.items} items, ${t.count} recipes`);
