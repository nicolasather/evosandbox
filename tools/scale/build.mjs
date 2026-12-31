// The many things of the Scale: tools/scale/things/*.txt → data/scale/things.json.   node tools/scale/build.mjs
// One a line: name | metres | model | what it is | one more. Edit there, never the json. Islands and countries take their size from outlines.json.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const here = new URL('./things/', import.meta.url), out = JSON.parse(readFileSync(new URL('../../data/scale/outlines.json', import.meta.url), 'utf8')), all = [], ids = new Set(), bad = [];
for (const f of readdirSync(here).sort()) readFileSync(new URL(f, here), 'utf8').split('\n').forEach((l, i) => {
  if (!l.trim() || l[0] === '#') return; const p = l.split('|').map(q => q.trim()), at = `${f}:${i + 1}`; if (p.length < 5) { bad.push(`${at} has ${p.length} parts`); return; }
  let id = p[0].toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (ids.has(id)) { bad.push(`${at} twice: ${id}`); return; } ids.add(id);
  const [kind, arg] = p[2].split(':'), km = kind === 'isle' ? out[arg]?.km : undefined, m = km ? km * 1000 : Number(p[1]); if (!(m > 0)) bad.push(`${at} size ${p[1]}`);
  all.push([id, p[0], m, p[2], p[3], ...p.slice(4)]);
});
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
all.sort((a, b) => a[2] - b[2]); writeFileSync(new URL('../../data/scale/things.json', import.meta.url), `[\n${all.map(a => JSON.stringify(a)).join(',\n')}\n]\n`); console.log(all.length, 'things');
