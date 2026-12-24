/* Vẽ lại 1.944 hình của nhóm craft (data/expansion/craft_art.json) từ các thân hình trong craft_bodies.json.
   Chạy: npx tsx tools/art-system/craft/apply_craft.ts            (chạy thử, chỉ in số)
         npx tsx tools/art-system/craft/apply_craft.ts --write    (cất hình cũ vào old_craft_art.json rồi ghi)
         npx tsx tools/art-system/craft/apply_craft.ts --restore  (trả lại đúng hình cũ)
   Không đổi id, tên, công thức ghép hay hình nằm ngoài targets_craft.json. Không gọi mạng, không gọi AI. */
import fs from 'node:fs';
import path from 'node:path';
import { fit, hash } from '../../../lib/ai-gen/art/system/compose';
import { validateArtMarkup } from '../../../lib/families/art';
import type { Material } from '../../../lib/ai-gen/art/system/depth';
import { craftDepth } from './craft_depth';

const ROOT = path.join(__dirname, '..', '..', '..'), HERE = 'tools/art-system/craft/';
const ART = path.join(ROOT, 'data/expansion/craft_art.json'), OLD = path.join(ROOT, HERE, 'old_craft_art.json');
const fail = (m: string): never => { console.error('LỖI ' + m); log('ERROR', m); process.exit(1); };
const log = (lv: string, m: string) => fs.appendFileSync(path.join(ROOT, 'nhat-ky.txt'), `${new Date().toISOString()} | ${lv} | art-system/craft | ${m}\n`);
const rd = <T,>(p: string): T => { try { return JSON.parse(fs.readFileSync(p, 'utf8')) as T; } catch { return fail(`CRAFT-01: không đọc được ${path.relative(ROOT, p)}. Cách sửa: lấy lại file này bằng GitHub Desktop.`); } };

const raw = fs.existsSync(ART) ? fs.readFileSync(ART, 'utf8') : '';
const art = rd<Record<string, string>>(ART), ids = Object.keys(art);
if (process.argv.includes('--restore')) {
  if (!fs.existsSync(OLD)) fail('CRAFT-02: không có old_craft_art.json nên không trả lại được. Cách sửa: dùng GitHub Desktop lấy lại data/expansion/craft_art.json.');
  const old = rd<Record<string, string>>(OLD);
  fs.writeFileSync(ART, JSON.stringify(Object.fromEntries(ids.map(id => [id, old[id] ?? art[id]]))) + (raw.endsWith('\n') ? '\n' : ''), 'utf8');
  log('INFO', `trả lại hình cũ: ${Object.keys(old).length} item`); console.log('đã trả lại', Object.keys(old).length, 'hình cũ'); process.exit(0);
}
const targets = rd<Record<string, string>>(path.join(ROOT, HERE, 'targets_craft.json'));
const bodies = rd<Record<string, { mat: string; svg: string }>>(path.join(ROOT, HERE, 'craft_bodies.json'));
const next = { ...art }, old: Record<string, string> = fs.existsSync(OLD) ? rd(OLD) : {}, bad: string[] = [];
let n = 0;
for (const [id, name] of Object.entries(targets)) {
  const b = bodies[name];
  if (!(id in art) || !b) { bad.push(`${name}: ${b ? 'không có id trong craft_art.json' : 'thiếu thân hình'}`); continue; }
  const svg = craftDepth(fit(b.svg, 5, 1.8), { material: b.mat as Material, seed: hash(name.toLowerCase()), hide: true });
  const why = validateArtMarkup(svg);
  if (why) { bad.push(`${name}: ${why}`); continue; }
  old[id] ??= art[id]; next[id] = svg; n++;
}
if (bad.length) fail(`CRAFT-03: ${bad.length} hình chưa đạt, chưa ghi gì. Cách sửa: sửa các hình sau trong lib_*.py rồi chạy lại.\n` + bad.slice(0, 30).join('\n'));
console.log('hình vẽ lại:', n, '| giữ nguyên:', ids.length - n, '| tổng:', ids.length);
if (process.argv.includes('--write')) {
  fs.writeFileSync(OLD, JSON.stringify(old), 'utf8');
  fs.writeFileSync(ART, JSON.stringify(next) + (raw.endsWith('\n') ? '\n' : ''), 'utf8');
  log('INFO', `vẽ lại hình: ${n} item, giữ nguyên ${ids.length - n}`); console.log('đã ghi data/expansion/craft_art.json, hình cũ ở', HERE + 'old_craft_art.json');
}
