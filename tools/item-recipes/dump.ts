/* Ghi toàn bộ item đang chơi (đã BỎ công thức bù) ra JSON cho gen.py và tools/item-text/base.py.
   Chạy: NEXT_PUBLIC_EXPANSION_3255=on npx tsx --tsconfig tsconfig.json tools/item-recipes/dump.ts <out.json> */
import fs from 'node:fs';
import rawDb from '@/data/db.json';
import { playDb, fillRoutes, baseProcessingData } from '@/lib/processing';
import type { Db } from '@/lib/types';
import { EXPANSION_FILL_ROUTES } from '@/lib/expansion';
import { multiKey, applyProcessing } from '@/lib/processing/overlay';
const fill = new Set([...fillRoutes, ...EXPANSION_FILL_ROUTES].map(r => multiKey(r.ingredientIds)));
const raw = new Map((rawDb as unknown as { nodes: { id: string; l1: string }[] }).nodes.map(n => [n.id, n]));
const depth = new Map(applyProcessing(rawDb as unknown as Db, baseProcessingData).nodes.map(n => [n.id, n.depth]));   // độ sâu TRƯỚC khi bù
const out = playDb.nodes.map(n => ({ id: n.id, n: n.n, era: n.era, ds: n.ds, depth: depth.get(n.id) ?? null, cat: n.cat, tags: n.tags, l1: n.l1, l2: n.l2, raw1: raw.get(n.id)?.l1 ?? n.l1, future: (n as { future?: boolean }).future, rec: n.rec.filter(r => !fill.has(multiKey(r))) }));
fs.writeFileSync(process.argv[2], JSON.stringify(out));
console.log(out.length, 'item');
