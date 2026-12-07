/* Đo tỷ lệ cặp 2 nguyên liệu "có kết quả" ở các mốc số item đã có (sắp theo độ sâu craft).
   Chạy: npx tsx tools/crew/measure-craft-coverage.ts [--early]  — in số thật, không ước lượng. */
import { playDb } from '@/lib/processing';
import { multiKey } from '@/lib/processing/overlay';
import { makeReactor } from '@/lib/processing/reactions';

const early = process.argv.includes('--early');
const nodes = playDb.nodes.filter(n => !early || n.stone_age_tier === 'olduvai' || n.stone_age_tier === 'middle' || playDb.primitives.includes(n.id));
const states = playDb.states ?? [];
const held = [...nodes].sort((a, b) => (a.depth ?? 99) - (b.depth ?? 99) || a.no - b.no);

const pairs = new Set<string>();
for (const n of playDb.nodes) for (const r of n.rec) if (r.length === 2) pairs.add(multiKey(r));
const byId = new Map(playDb.nodes.map(n => [n.id, n]));
const eraIdx = new Map(playDb.eras.map((e, i) => [e.id, i]));
const reactor = makeReactor({ get: id => byId.get(id), eraIndex: e => eraIdx.get(e as never) ?? 0, proc: playDb.proc });
const reactFn = (a: string, b: string) => !!reactor.find(a, b);

const marks = early ? [4, 8, 15, 30, 60, 120, 250, held.length] : [10, 25, 50, 150, 400, 900, held.length];
for (const k of marks) {
  const s = held.slice(0, k).map(n => n.id);
  let recipe = 0, react = 0, total = 0;
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
    total++;
    if (pairs.has(multiKey([s[i], s[j]]))) recipe++;
    else if (reactFn(s[i], s[j])) react++;
  }
  console.log(`${String(k).padStart(5)} item | ${total} cặp | công thức ${recipe} (${(100 * recipe / total).toFixed(1)}%) | phản ứng ${react} (${(100 * react / total).toFixed(1)}%) | CÓ KẾT QUẢ ${(100 * (recipe + react) / total).toFixed(1)}%`);
}
console.log(`states=${states.length} nodes=${playDb.nodes.length}`);
