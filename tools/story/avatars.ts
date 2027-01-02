/* Draws the pictures of the achievements into lib/retention/art/avatars.generated.ts: the drawings of things in the game, and five of the story's own.
   Run: NODE_OPTIONS=--max-old-space-size=7000 npx tsx tools/story/avatars.ts */
import { readFileSync, writeFileSync } from 'node:fs';
const OWN: Record<string, string> = {
  tock: '<path d="M14 60Q16 30 50 27Q84 30 86 60Q50 76 14 60Z"/><path d="M50 27L36 44L42 66M50 27L64 44L58 66M36 44L17 52M64 44L83 52M36 44H64"/><path d="M12 58Q30 84 50 85Q70 84 88 58" data-accent="ochre"/><path d="M24 70L20 80M36 78L34 89M50 80V92M64 78L66 89M76 70L80 80" data-accent="ochre"/><path d="M40 55A10 10 0 0 0 60 55M44 51H44.1M56 51H56.1"/><path d="M24 72Q10 78 12 66M76 72Q90 78 88 66"/>',
  vox: '<path d="M30 20H70L78 52H22Z"/><path d="M36 30H64L67 42H33Z"/><path d="M42 36A8 5 0 0 0 58 36"/><path d="M38 52L36 74H64L62 52"/><path d="M36 60H64M36 74L64 74" data-accent="ochre"/><path d="M50 20V13M50 13L45 10L55 7L46 4"/><path d="M42 74L38 78L46 81L38 84L46 87L38 91M58 74L62 78L54 81L62 84L54 87L62 91"/><path d="M37 58Q22 60 20 72M63 58Q78 60 80 72"/>',
  ama: '<path d="M20 48Q22 18 50 16Q78 18 80 48Q50 58 20 48Z"/><ellipse cx="50" cy="44" rx="44" ry="10" stroke-dasharray="6 5"/><path d="M42 40A3 3 0 1 0 42 39.9M58 40A3 3 0 1 0 58 39.9M44 47Q50 51 56 47"/><path d="M26 52Q30 70 24 86M38 55Q42 74 36 92M50 56V94M62 55Q58 74 64 92M74 52Q70 70 76 86"/><path d="M14 66Q50 78 86 64" data-accent="ochre"/><path d="M34 71.5A3 3 0 1 0 34 71.4M52 73A3 3 0 1 0 52 72.9M70 70A3 3 0 1 0 70 69.9" data-accent="ochre"/>',
  chair: '<path d="M30 12L34 56M66 12L62 56M32 22H65M33 34H64M33 46H63"/><path d="M26 56H72L76 64H22Z" data-accent="ochre"/><path d="M26 64L22 92M72 64L76 92M36 64L35 84M62 64L63 84"/>',
};
async function main() {
  const { playDb } = await import('../../lib/processing/assemble'); const { markup } = await import('../../lib/glyphs'); const { HAND, HAND_LINES } = await import('../../lib/story/worlds');
  const xs = HAND.map(p => p[0]), ys = HAND.map(p => p[1]), k = 76 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), x0 = (Math.max(...xs) + Math.min(...xs)) / 2, y0 = (Math.max(...ys) + Math.min(...ys)) / 2;
  const at = HAND.map(([x, y]) => [+(50 + (x - x0) * k).toFixed(1), +(50 + (y - y0) * k).toFixed(1)]);
  OWN.hand = at.map(([x, y]) => `<path d="M${x - 4} ${y}H${x + 4}M${x} ${y - 4}V${y + 4}" data-accent="ochre"/>`).join('') + `<path opacity=".6" d="${HAND_LINES.replace(/([\d.]+) ([\d.]+)/g, (_, x, y) => `${+(50 + (+x - x0) * k).toFixed(1)} ${+(50 + (+y - y0) * k).toFixed(1)}`)}"/>`;
  const all = [...JSON.parse(readFileSync('data/retention/achievements.json', 'utf8')), ...JSON.parse(readFileSync('data/story/achievements.json', 'utf8'))] as { id: string; name: string; art?: string }[];
  const byId = new Map(playDb.nodes.map(n => [n.id, n])), out: Record<string, { l: string; b: string }> = {};
  for (const a of all) { if (!a.art) continue; const n = byId.get(a.art); if (!n && !OWN[a.art]) throw new Error(`no drawing ${a.art}`); out[a.id] = { l: a.name, b: OWN[a.art] ?? markup(n!) }; }
  writeFileSync('lib/retention/art/avatars.generated.ts', `/* Made by tools/story/avatars.ts. Do not edit by hand. */\nimport type { Art } from './loader';\nexport const ART: Readonly<Record<string, Art>> = ${JSON.stringify(out, null, 1)};\n`);
  console.log(Object.keys(out).length);
}
void main();
