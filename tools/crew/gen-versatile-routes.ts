/* Đường craft dùng VẬT PHẨM ĐA DỤNG (versatile): Binding Mix, Handle Stock, Fastener… thay cho một nguyên liệu cùng loại vật chất.
   Theo thứ tự thời gian; mỗi state chỉ thay cho nguyên liệu có era nằm trong [minEra, maxEra] của nó.
   State không có depth nên không bao giờ làm item nông hơn (không có đường tắt). Không đè công thức có sẵn.
   Chạy: npx tsx tools/crew/gen-versatile-routes.ts [--write] [--max 4] */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import rawDb from '@/data/db.json';
import { baseProcessingData, earlyRoutes, eraRoutes, stateRoutes } from '@/lib/processing';
import { multiKey, applyProcessing } from '@/lib/processing/overlay';
import { VERSATILE, classOf } from '@/lib/processing/reactions';
import type { Db } from '@/lib/types';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const MAX = Number(arg('--max', '4'));
const base = applyProcessing(rawDb as unknown as Db, baseProcessingData);
const by = new Map(base.nodes.map(n => [n.id, n]));
const ERAS = ['origins', 'fire', 'settlement', 'agriculture', 'civilization', 'trade', 'metallurgy', 'science', 'industry', 'electric', 'computing', 'network', 'games', 'simulation'];
const ei = (era: string) => ERAS.indexOf(era);
const taken = new Set<string>();
for (const n of base.nodes) for (const r of n.rec) taken.add(multiKey(r));
for (const e of baseProcessingData.recipes.add) taken.add(multiKey(e.rec));
for (const r of [...earlyRoutes, ...stateRoutes, ...eraRoutes]) taken.add(multiKey(r.ingredientIds));
const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };

type Row = { era: string; targetId: string; ingredientIds: string[] };
const out: Row[] = [];
const targets = base.nodes.filter(n => !base.primitives.includes(n.id)).sort((a, b) => ei(a.era) - ei(b.era) || a.no - b.no);
for (const t of targets) {
  const cand: { key: string; ing: string[]; v: string }[] = [];
  for (const r of t.rec) {
    if (r.length !== 2) continue;
    for (const pos of [0, 1]) {
      const z = by.get(r[pos]), other = r[1 - pos];
      if (!z) continue;
      const cz = classOf(z, base.proc), e = ei(z.era);
      for (const v of VERSATILE) {
        if (!v.classes.includes(cz) || e < ei(v.minEra) || e > ei(v.maxEra)) continue;
        const key = multiKey([v.id, other]);
        if (!taken.has(key)) cand.push({ key, ing: [v.id, other], v: v.id });
      }
    }
  }
  cand.sort((a, b) => h(t.id + a.key) - h(t.id + b.key));
  const used = new Set<string>(); let k = 0;
  for (const c of cand) { if (k >= MAX) break; if (taken.has(c.key) || used.has(c.v)) continue; used.add(c.v); taken.add(c.key); out.push({ era: t.era, targetId: t.id, ingredientIds: c.ing }); k++; }
}
const perV = new Map<string, number>(); for (const o of out) perV.set(o.ingredientIds[0], (perV.get(o.ingredientIds[0]) ?? 0) + 1);
console.log(`đường đa dụng: ${out.length} cho ${new Set(out.map(o => o.targetId)).size} item`);
console.log([...perV].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' '));
if (process.argv.includes('--write')) {
  writeFileSync(join(process.cwd(), 'data', 'crew', 'routes.versatile.json'), JSON.stringify({ schemaVersion: 1, note: 'Sinh bởi tools/crew/gen-versatile-routes.ts — theo thứ tự thời gian, không sửa tay', order: ERAS, routes: out }) + '\n');
}
