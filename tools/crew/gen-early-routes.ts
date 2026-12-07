/* Sinh đường craft mới cho đoạn ĐẦU game (stone age) bằng cách thay 1 nguyên liệu bằng "họ hàng" cùng loại.
   Quy tắc giữ nguyên logic gốc: không làm item nào nông hơn (depth) hay rẻ hơn (tree-cost); không tạo vòng; không đè công thức có sẵn.
   Chạy: npx tsx tools/crew/gen-early-routes.ts [--write] [--max 3] */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import rawDb from '@/data/db.json';
import { baseProcessingData } from '@/lib/processing';
import { multiKey, applyProcessing } from '@/lib/processing/overlay';
import type { Db } from '@/lib/types';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const MAX = Number(arg('--max', '3'));
const base = applyProcessing(rawDb as unknown as Db, baseProcessingData);
const by = new Map(base.nodes.map(n => [n.id, n]));
const early = (id: string) => { const n = by.get(id); return !!n && (n.stone_age_tier === 'olduvai' || n.stone_age_tier === 'middle' || base.primitives.includes(id)); };
const FAM = new Set(['vessel', 'prep', 'tool', 'animal', 'mineral', 'technique']);
const famOf = (id: string) => (by.get(id)?.tags ?? []).filter(t => FAM.has(t));

// tree cost (cheapest way to make each thing, counting every step) and reachability closure over ALL recipes
const cost = new Map<string, number>(base.primitives.map(p => [p, 0]));
for (let pass = 0; pass < 60; pass++) {
  let ch = false;
  for (const n of base.nodes) for (const r of n.rec) {
    if (!r.every(i => cost.has(i))) continue;
    const c = 1 + r.reduce((s, i) => s + cost.get(i)!, 0);
    if (!cost.has(n.id) || c < cost.get(n.id)!) { cost.set(n.id, c); ch = true; }
  }
  if (!ch) break;
}
const anc = new Map<string, Set<string>>();
const ancOf = (id: string, seen = new Set<string>()): Set<string> => {
  const hit = anc.get(id); if (hit) return hit;
  const out = new Set<string>();
  const n = by.get(id);
  if (n && !seen.has(id)) { seen.add(id); for (const r of n.rec) for (const i of r) { out.add(i); ancOf(i, seen).forEach(x => out.add(x)); } seen.delete(id); }
  anc.set(id, out); return out;
};

const taken = new Set<string>();
for (const n of base.nodes) for (const r of n.rec) taken.add(multiKey(r));
const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };

const earlyIds = base.nodes.filter(n => early(n.id)).map(n => n.id);
const out: { targetId: string; ingredientIds: string[] }[] = [];
for (const T of earlyIds) {
  const t = by.get(T)!;
  if (base.primitives.includes(T)) continue;
  const cand: { key: string; ing: string[] }[] = [];
  for (const r of t.rec) {
    if (r.length !== 2) continue;
    for (const pos of [0, 1]) {
      const orig = r[pos], other = r[1 - pos];
      const fo = famOf(orig);
      if (!fo.length || !early(orig)) continue;
      for (const s of earlyIds) {
        if (s === orig || s === T || s === other) continue;
        const sn = by.get(s)!, on = by.get(orig)!;
        if (sn.cat !== on.cat || !famOf(s).some(f => fo.includes(f))) continue;
        if ((sn.depth ?? 99) < (on.depth ?? 0) || (cost.get(s) ?? 0) < (cost.get(orig) ?? 0)) continue;
        if ((sn.depth ?? 99) >= (t.depth ?? 0) || ancOf(s).has(T)) continue;
        const key = multiKey([s, other]);
        if (taken.has(key)) continue;
        cand.push({ key, ing: [s, other] });
      }
    }
  }
  cand.sort((a, b) => h(T + a.key) - h(T + b.key));
  let n = 0;
  for (const c of cand) { if (n >= MAX) break; if (taken.has(c.key)) continue; taken.add(c.key); out.push({ targetId: T, ingredientIds: c.ing }); n++; }
}
console.log(`đường mới: ${out.length} cho ${new Set(out.map(o => o.targetId)).size} item đầu game`);
if (process.argv.includes('--write')) {
  writeFileSync(join(process.cwd(), 'data', 'crew', 'routes.early.json'), JSON.stringify({ schemaVersion: 1, note: 'Sinh bởi tools/crew/gen-early-routes.ts — không sửa tay', routes: out }, null, 1) + '\n');
  console.log('đã ghi data/crew/routes.early.json');
}
