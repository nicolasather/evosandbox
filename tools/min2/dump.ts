// Ghi trạng thái playDb ra JSON để các script Python kiểm tra. Dùng: npx tsx --tsconfig tsconfig.json tools/min2/dump.ts <file ra>
import { playDb } from '../../lib/processing';
import { EXPANSION_IDS } from '../../lib/expansion';
import { writeFileSync } from 'fs';
const out = process.argv[2];
if (!out) { console.error('Thiếu đường dẫn file ra. Cách sửa: thêm tham số <file ra>.'); process.exit(1); }
const d: any = playDb;
writeFileSync(out, JSON.stringify({
  nodes: d.nodes.map((n: any) => ({ id: n.id, n: n.n, ds: n.ds, rec: n.rec, exp: EXPANSION_IDS.has(n.id), prim: !!n.primitive })),
  states: (d.states ?? []).map((s: any) => ({ id: s.id, n: s.n })) }));
