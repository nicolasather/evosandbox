/* Offline: replace the art of expansion items whose drawing is a duplicate of another item's, using the grammar.
   Keeps the first item of each duplicate group. Writes art_5398.json (backup first). No network, no provider.
   Run: npx tsx tools/expansion5398/regrammar.ts            (dry run: prints counts only)
        npx tsx tools/expansion5398/regrammar.ts --write    (backs up, then writes)  */
import fs from 'node:fs';
import path from 'node:path';
import { partsFor, drawParts, MONO } from '../../lib/ai-gen/art/grammar';
import { validateArtMarkup } from '../../lib/families/art';
import { validateSvgDocument } from '../../lib/ai-gen/art/validateSvg';

const DIR = path.join(__dirname, '..', '..', 'data', 'expansion', 'batch5398');
const WRITE = process.argv.includes('--write');
const artPath = path.join(DIR, 'art_5398.json');
const layerPath = path.join(DIR, 'layer_5398.json');

const art: Record<string, string> = JSON.parse(fs.readFileSync(artPath, 'utf8'));
const layer = JSON.parse(fs.readFileSync(layerPath, 'utf8')).nodes as Array<Record<string, any>>;
const byId = new Map(layer.map(n => [n.id as string, n]));

/** What the eye sees: drop ids, colours and numbers. */
const shape = (s: string) => s
  .replace(/data-[a-z-]+="[^"]*"/g, '')
  .replace(/#[0-9A-Fa-f]{3,8}\b/g, 'C')
  .replace(/-?\d+(\.\d+)?/g, '#')
  .replace(/\s+/g, ' ').trim();

const groups = new Map<string, string[]>();
for (const n of layer) {
  const a = art[n.id];
  if (!a) continue;
  const k = shape(a);
  groups.set(k, [...(groups.get(k) ?? []), n.id]);
}
const replace: string[] = [];
for (const ids of groups.values()) if (ids.length > 1) replace.push(...ids.slice(1));

const ingredientNames = (n: Record<string, any>): string[] => {
  const pair = Array.isArray(n.rec) && n.rec.length ? n.rec[0] : null;
  if (!pair) return [];
  return pair.map((id: string) => String(byId.get(id)?.n ?? id));
};

const out: Record<string, string> = { ...art };
const failed: string[] = [];
let done = 0;
for (const id of replace) {
  const n = byId.get(id)!;
  const parts = partsFor(String(n.n), ingredientNames(n), String(n.l1 ?? ''));
  const inner = drawParts(parts, MONO);
  const markup = `<g data-z="0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="g${String(parts[0].f).padStart(3, '0')}">${markup}</svg>`;
  if (validateArtMarkup(inner) || validateSvgDocument(svg)) { failed.push(id); continue; }
  out[id] = markup;
  done++;
}

console.log(`items=${layer.length} groups_with_duplicates=${[...groups.values()].filter(g => g.length > 1).length} to_replace=${replace.length} replaced=${done} failed=${failed.length}`);
if (failed.length) console.log('failed:', failed.slice(0, 10));

if (WRITE) {
  const backup = artPath.replace('.json', `.bak-${new Date().toISOString().slice(0, 10)}.json`);
  fs.copyFileSync(artPath, backup);
  // Same layout as the original file: one line, ": " and ", " separators, no trailing newline.
  const text = '{' + Object.entries(out).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
  fs.writeFileSync(artPath, text, 'utf8');
  console.log('backup:', backup, 'written:', artPath);
}
