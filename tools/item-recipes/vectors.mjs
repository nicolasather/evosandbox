/* Trích vector từ (wink-embeddings-sg-100d, giấy phép MIT) cho các từ có trong tên/mô tả item.
   Chạy: node vectors.mjs <thư mục node_modules> <items.json> <out.json>  — items.json do dump.ts ghi. */
import { readFileSync, writeFileSync } from 'node:fs';
const [, , nm, items, out] = process.argv;
const { vectors } = JSON.parse(readFileSync(`${nm}/wink-embeddings-sg-100d/wink-embeddings-sg-100d.json`, 'utf8'));
const words = new Set();
for (const x of JSON.parse(readFileSync(items, 'utf8'))) for (const w of `${x.n} ${x.l1} ${x.l2}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().match(/[a-z]+/g) ?? []) words.add(w);
const o = {};
for (const w of words) if (Object.hasOwn(vectors, w)) o[w] = [...vectors[w].slice(0, 100), vectors[w][101]];   // [100 số, thứ hạng tần suất]
writeFileSync(out, JSON.stringify(o));
console.log(`${Object.keys(o).length}/${words.size} từ có vector`);
