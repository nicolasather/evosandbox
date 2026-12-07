/* Sinh đường craft mới cho đoạn ĐẦU game dùng SẢN PHẨM PHỤ của phản ứng vật liệu làm nguyên liệu:
   "mảnh xương vụn" thay cho "xương" trong công thức kim, v.v. Chỉ thay nguyên liệu bằng dạng đã gia công của chính nó.
   Sản phẩm phụ là state (không có depth) nên không bao giờ làm item nào nông hơn: không tạo đường tắt.
   Chạy: npx tsx tools/crew/gen-state-routes.ts [--write] [--max 3] */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import rawDb from '@/data/db.json';
import { baseProcessingData, earlyRoutes } from '@/lib/processing';
import { multiKey, applyProcessing } from '@/lib/processing/overlay';
import { REACTION_STATES, classOf } from '@/lib/processing/reactions';
import rx from '@/data/crew/reactions.json';
import type { Db } from '@/lib/types';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const MAX = Number(arg('--max', '3'));
const base = applyProcessing(rawDb as unknown as Db, baseProcessingData);
const by = new Map(base.nodes.map(n => [n.id, n]));
const early = (id: string) => { const n = by.get(id); return !!n && (n.stone_age_tier === 'olduvai' || n.stone_age_tier === 'middle'); };

const classesOf = new Map<string, string[]>();
for (const r of (rx as unknown as { rows: string[][] }).rows) classesOf.set(r[2], [r[0], r[1]]);
const products = REACTION_STATES.map(s => s.id).filter(id => classesOf.has(id));

const taken = new Set<string>();
for (const n of base.nodes) for (const r of n.rec) taken.add(multiKey(r));
for (const e of baseProcessingData.recipes.add) taken.add(multiKey(e.rec));
for (const r of earlyRoutes) taken.add(multiKey(r.ingredientIds));
const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };

const out: { targetId: string; ingredientIds: string[] }[] = [];
for (const n of base.nodes) {
  if (!early(n.id)) continue;
  const cand: { key: string; ing: string[] }[] = [];
  for (const r of n.rec) {
    if (r.length !== 2) continue;
    for (const pos of [0, 1]) {
      const z = by.get(r[pos]), other = r[1 - pos];
      if (!z || !early(z.id) && !base.primitives.includes(z.id)) continue;
      const cz = classOf(z, base.proc);
      for (const p of products) {
        if (!classesOf.get(p)!.includes(cz)) continue;
        const key = multiKey([p, other]);
        if (taken.has(key)) continue;
        cand.push({ key, ing: [p, other] });
      }
    }
  }
  cand.sort((a, b) => h(n.id + a.key) - h(n.id + b.key));
  let k = 0;
  for (const c of cand) { if (k >= MAX) break; if (taken.has(c.key)) continue; taken.add(c.key); out.push({ targetId: n.id, ingredientIds: c.ing }); k++; }
}
console.log(`đường dùng sản phẩm phụ: ${out.length} cho ${new Set(out.map(o => o.targetId)).size} item đầu game`);
if (process.argv.includes('--write')) {
  writeFileSync(join(process.cwd(), 'data', 'crew', 'routes.state.json'), JSON.stringify({ schemaVersion: 1, note: 'Sinh bởi tools/crew/gen-state-routes.ts — không sửa tay', routes: out }, null, 1) + '\n');
  console.log('đã ghi data/crew/routes.state.json');
}
