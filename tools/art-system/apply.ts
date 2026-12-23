/* Vẽ lại mọi item không phải vẽ riêng bằng hệ thống lib/ai-gen/art/system.
   Chạy: npx tsx tools/art-system/apply.ts            (chạy thử, chỉ in số)
         npx tsx tools/art-system/apply.ts --write    (sao lưu rồi ghi)
         npx tsx tools/art-system/apply.ts --restore  (trả lại đúng hình cũ từ old_3223.json)
   Đầu vào: tools/art-system/targets.json (id -> nhóm), data/art-library.json. Không gọi mạng, không gọi AI.
   Không đổi id, recipe, mô tả hay bất kỳ item vẽ riêng nào. */
import fs from 'node:fs';
import path from 'node:path';
import { drawFromLibrary, finish, fit, findNoun } from '../../lib/ai-gen/art/system/compose';
import { parseMarkup } from '../../lib/ai-gen/art/system/geom';
import { validateArtMarkup } from '../../lib/families/art';

const ROOT = path.join(__dirname, '..', '..');
const rd = <T,>(p: string): T => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')) as T;
type Node = { id: string; n: string };
type Group = 'khung_tam' | 'he_thong_158' | 'khuon_7' | 'ghi_de' | 'ghep_thu_vien' | 'ghep_canh';
const targets = rd<{ groups: Record<Group, string[]> }>('tools/art-system/targets.json').groups;
const restore = rd<Record<string, string>>('tools/art-system/restored_153.json');
const FILES = ['data/art.json', 'data/expansion/art_merged.json', 'data/expansion/batch5398/art_5398.json'];
const store = FILES.map(f => rd<Record<string, string>>(f));
const OLD = 'tools/art-system/old_3223.json';                     // hình cũ: vừa là bản sao lưu, vừa là nguồn cho nhóm giữ bố cục
const old: Record<string, string> = fs.existsSync(path.join(ROOT, OLD)) ? rd(OLD) : {};
const before = (k: number, id: string) => old[id] ?? store[k][id];
/** Ghi từng file đúng kiểu dấu cách gốc để diff gọn. */
function save(changes: Map<string, string>[]) {
  FILES.forEach((f, i) => {
    if (!changes[i].size) return;
    const p = path.join(ROOT, f), loose = fs.readFileSync(p, 'utf8').slice(0, 200).includes('": "'), next = { ...store[i], ...Object.fromEntries(changes[i]) };
    fs.writeFileSync(p, loose ? '{' + Object.entries(next).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ') + '}' : JSON.stringify(next), 'utf8');
    console.log('ghi', f, changes[i].size, 'item');
  });
  fs.appendFileSync(path.join(ROOT, 'nhat-ky.txt'), `${new Date().toISOString()} | INFO | art-system | ${process.argv.includes('--restore') ? 'trả lại hình cũ' : 'vẽ lại hình'}: ${changes.reduce((t, m) => t + m.size, 0)} item\n`);
}
if (process.argv.includes('--restore')) {
  if (!Object.keys(old).length) { console.error('LỖI ART-01: không có old_3223.json nên không trả lại được. Cách sửa: dùng Git lấy lại 3 file data.'); process.exit(1); }
  save(store.map(s => new Map(Object.entries(old).filter(([id]) => id in s)))); process.exit(0);
}
const names = new Map<string, string>();
for (const f of ['data/db.json', 'data/expansion/merge/layer.json', 'data/expansion/batch5398/layer_5398.json']) for (const n of rd<{ nodes: Node[] }>(f).nodes) names.set(n.id, n.n);

/** Core stone-age scenes keep their composition: drop the random tilt, the corner marks and the duplicate-breaking badges. */
function cleanScene(m: string): string {
  const wrap = /^<g transform="translate\([^)]*\) rotate\([^)]*\) scale\([^)]*\) translate\(-50 -50\)">(.*)<\/g><g data-z="8">(?:<path d="[^"]*" fill="none" stroke="currentColor" stroke-width="1\.1" opacity="\.55"\/>)+<\/g>$/.exec(m);
  if (wrap) m = wrap[1];
  m = m.replace(/<path d="M20 20 L20 28 M20 20 L28 20[^"]*"[^>]*\/>/g, '');
  m = m.replace(/<path d="M(?:18 27 L18 22 L23 22|82 27 L82 22 L77 22|82 77 L82 82 L77 82|18 77 L18 82 L23 82|50 14 L50 26 M44 20 L56 20)"[^>]*\/>/g, '');   // khung ngắm máy ảnh
  return m.replace(/<g data-z="-4"(?: transform="[^"]*")?><line x1="10" y1="88"[^>]*\/><line[^>]*\/><\/g>/g, '');
}

/** Counts items per body + texture + scene, so that siblings get different compositions. */
const taken = new Map<string, number>(), seen = new Set<string>();
function library(name: string) {
  const first = drawFromLibrary(name); if (!first) return null;
  const k = `${first.key}|${first.material}|${first.scene}`; let n = taken.get(k) ?? 0, d = n ? drawFromLibrary(name, n)! : first;
  while (seen.has(d.markup) && n < 40) d = drawFromLibrary(name, ++n)!;
  taken.set(k, n + 1); seen.add(d.markup);
  return d;
}

const out = store.map(() => new Map<string, string>());
const fail: string[] = [], used: Record<string, string> = {}, count: Record<string, number> = {};
for (const [group, ids] of Object.entries(targets) as [Group, string[]][]) {
  for (const id of ids) {
    const k = store.findIndex(s => id in s), name = names.get(id);
    if (k < 0 || !name) { fail.push(`${id}: không tìm thấy`); continue; }
    let markup: string | null = null, key = '';
    if (group === 'ghi_de') { let n = 0; do markup = finish(restore[id], name, [], n, true).markup; while (seen.has(markup) && ++n < 8); seen.add(markup); key = '(hình vẽ riêng khôi phục)'; }
    else if (group === 'ghep_canh') {
      const hit = findNoun(name);
      if (hit?.exact) { const d = library(name)!; markup = d.markup; key = d.key; }
      else { const b = fit(cleanScene(before(k, id)), 7, 1.7); let n = 0; do markup = finish(b, name, undefined, n ? n : 0, true).markup; while (seen.has(markup) && ++n < 8); seen.add(markup); key = '(cảnh ghép giữ bố cục)'; }
    } else { const d = library(name); if (d) { markup = d.markup; key = d.key; } }
    if (!markup) { fail.push(`${id} (${name}): chưa có danh từ`); continue; }
    const bad = validateArtMarkup(markup) ?? (markup.length > 20_000 ? 'quá dài' : null) ?? (/#[0-9a-f]{3,8}\b|fill="(?!none|currentColor)/i.test(markup) ? 'có màu' : null) ?? (parseMarkup(markup).length < 2 ? 'quá ít nét' : null);
    if (bad) { fail.push(`${id} (${name}): ${bad}`); continue; }
    out[k].set(id, markup); used[id] = key; count[group] = (count[group] ?? 0) + 1;
  }
}
const all = out.flatMap(m => [...m.values()]);
console.log('đã vẽ', all.length, count, '| lỗi', fail.length, '| hình khác nhau hoàn toàn', new Set(all).size, '| dài nhất', Math.max(...all.map(x => x.length)), '| trung bình', Math.round(all.reduce((t, x) => t + x.length, 0) / all.length));
const by: Record<string, string[]> = {}; for (const [id, k] of Object.entries(used)) if (!k.startsWith('(')) (by[k] ??= []).push(id);
const sizes = Object.entries(by).sort((a, b) => b[1].length - a[1].length);
console.log('thân hình đã dùng', sizes.length, '| dùng nhiều nhất', sizes.slice(0, 30).map(([k, v]) => `${k}:${v.length}`).join(' '));
const same = new Map<string, string[]>(); out.forEach(m => m.forEach((v, id) => same.set(v, [...(same.get(v) ?? []), names.get(id)!])));
console.log('trùng khít', [...same.values()].filter(v => v.length > 1).map(v => v.join(' = ')).slice(0, 60).join('\n'));
if (fail.length) console.log(fail.slice(0, 40).join('\n'));

const pv = process.argv.indexOf('--preview'); if (pv > 0) fs.writeFileSync(process.argv[pv + 1], JSON.stringify(out.flatMap((m, k) => [...m].map(([id, v]) => ({ id, n: names.get(id), k: used[id], v, w: before(k, id) })))));

if (process.argv.includes('--write')) {
  if (fail.length) { console.error('LỖI ART-02: còn item chưa vẽ được (danh sách ở trên), không ghi gì. Cách sửa: thêm danh từ vào tools/art-system/lib_*.py, chạy build_library.py rồi chạy lại.'); process.exit(1); }
  if (!Object.keys(old).length) fs.writeFileSync(path.join(ROOT, OLD), JSON.stringify(Object.fromEntries(out.flatMap((m, k) => [...m.keys()].map(id => [id, store[k][id]])))));
  save(out);
}
