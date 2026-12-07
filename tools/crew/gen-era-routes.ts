/* Sinh đường craft mới cho TOÀN BỘ game, theo THỨ TỰ THỜI GIAN (era 1 → era cuối), phần đầu game đã có ở routes.early/state.
   Hai loại, đều không đè công thức có sẵn và không tạo đường tắt:
   (a) thay 1 nguyên liệu bằng "họ hàng" cùng loại (cùng cat + chung tag đặc trưng), era của nguyên liệu mới ≤ era của item đích
       (không lấy thứ của tương lai làm nguyên liệu), depth/tree-cost không thấp hơn nguyên liệu gốc, không tạo vòng;
   (b) thay nguyên liệu bằng sản phẩm phụ của phản ứng vật liệu (state, không có depth).
   Chạy: npx tsx tools/crew/gen-era-routes.ts [--write] [--max 2] [--state 1] */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import rawDb from '@/data/db.json';
import { baseProcessingData, earlyRoutes, stateRoutes } from '@/lib/processing';
import { multiKey, applyProcessing } from '@/lib/processing/overlay';
import { REACTION_STATES, classOf } from '@/lib/processing/reactions';
import rx from '@/data/crew/reactions.json';
import type { Db } from '@/lib/types';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const MAX = Number(arg('--max', '2')), MAXSTATE = Number(arg('--state', '1'));
const base = applyProcessing(rawDb as unknown as Db, baseProcessingData);
const by = new Map(base.nodes.map(n => [n.id, n]));
const ERAS = ['origins', 'fire', 'settlement', 'agriculture', 'civilization', 'trade', 'metallurgy', 'science', 'industry', 'electric', 'computing', 'network', 'games', 'simulation'];
const ei = (id: string) => ERAS.indexOf(by.get(id)!.era);
const early = (id: string) => { const n = by.get(id); return !!n && (n.stone_age_tier === 'olduvai' || n.stone_age_tier === 'middle' || base.primitives.includes(id)); };

// specific tags only: generic provenance tags (hundreds of items) say nothing about what a thing IS
const tagCount = new Map<string, number>();
for (const n of base.nodes) for (const t of new Set(n.tags ?? [])) tagCount.set(t, (tagCount.get(t) ?? 0) + 1);
const GENERIC = /^(expansion|design|source|physical|anc27|research|educational|exp\d|late|crafted|stone age|olduvai|middle)/;
const fam = (id: string) => (by.get(id)?.tags ?? []).filter(t => !GENERIC.test(t) && (tagCount.get(t) ?? 0) >= 3 && (tagCount.get(t) ?? 0) <= 80);

const cost = new Map<string, number>(base.primitives.map(p => [p, 0]));
for (let pass = 0; pass < 120; pass++) {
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
for (const e of baseProcessingData.recipes.add) taken.add(multiKey(e.rec));
for (const r of [...earlyRoutes, ...stateRoutes]) taken.add(multiKey(r.ingredientIds));
const h = (s: string) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };

const classesOf = new Map<string, string[]>();
for (const r of (rx as unknown as { rows: string[][] }).rows) classesOf.set(r[2], [r[0], r[1]]);
const products = REACTION_STATES.map(s => s.id).filter(id => classesOf.has(id));

// family index: tag → ids, to find relatives without an N² scan
const byTag = new Map<string, string[]>();
for (const n of base.nodes) for (const t of fam(n.id)) (byTag.get(t) ?? byTag.set(t, []).get(t)!).push(n.id);

type Row = { era: string; targetId: string; ingredientIds: string[] };
const out: Row[] = [];
const targets = base.nodes.filter(n => !early(n.id) && !base.primitives.includes(n.id)).sort((a, b) => ERAS.indexOf(a.era) - ERAS.indexOf(b.era) || a.no - b.no);
for (const t of targets) {
  const candA: { key: string; ing: string[] }[] = [], candB: { key: string; ing: string[] }[] = [];
  for (const r of t.rec) {
    if (r.length !== 2) continue;
    for (const pos of [0, 1]) {
      const orig = r[pos], other = r[1 - pos], on = by.get(orig);
      if (!on) continue;
      const fo = fam(orig);
      const rel = new Set<string>(); for (const f of fo) for (const s of byTag.get(f) ?? []) rel.add(s);
      for (const s of rel) {
        if (s === orig || s === t.id || s === other) continue;
        const sn = by.get(s)!;
        if (sn.cat !== on.cat || ei(s) > ei(t.id)) continue;
        if ((sn.depth ?? 99) < (on.depth ?? 0) || (cost.get(s) ?? 0) < (cost.get(orig) ?? 0)) continue;
        if ((sn.depth ?? 99) >= (t.depth ?? 0) || ancOf(s).has(t.id)) continue;
        const key = multiKey([s, other]); if (!taken.has(key)) candA.push({ key, ing: [s, other] });
      }
      const cz = classOf(on, base.proc);
      for (const p of products) if (classesOf.get(p)!.includes(cz)) { const key = multiKey([p, other]); if (!taken.has(key)) candB.push({ key, ing: [p, other] }); }
    }
  }
  const take = (c: { key: string; ing: string[] }[], max: number) => {
    c.sort((a, b) => h(t.id + a.key) - h(t.id + b.key));
    let k = 0; for (const x of c) { if (k >= max) break; if (taken.has(x.key)) continue; taken.add(x.key); out.push({ era: t.era, targetId: t.id, ingredientIds: x.ing }); k++; }
  };
  take(candA, MAX); take(candB, MAXSTATE);
}
const perEra = ERAS.map(e => `${e}:${out.filter(o => o.era === e).length}`).join(' ');
console.log(`đường mới theo thời gian: ${out.length} cho ${new Set(out.map(o => o.targetId)).size} item — ${perEra}`);
if (process.argv.includes('--write')) {
  writeFileSync(join(process.cwd(), 'data', 'crew', 'routes.eras.json'), JSON.stringify({ schemaVersion: 1, note: 'Sinh bởi tools/crew/gen-era-routes.ts — theo thứ tự thời gian, không sửa tay', order: ERAS, routes: out }, null, 1) + '\n');
  console.log('đã ghi data/crew/routes.eras.json');
}
