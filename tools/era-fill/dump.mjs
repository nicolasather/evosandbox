// every way the data holds, before the era rule filters any: a new pair must not be one of these either
import { writeFileSync, mkdirSync } from 'node:fs';
process.env.NEXT_PUBLIC_ERA_RULE = 'off';
const { playDb } = await import('@/lib/processing/index.ts');
mkdirSync('tools/era-rule/work', { recursive: true });
// run again with NEXT_PUBLIC_EXPANSION_3255=off for base.json: the small game's ways must stay its own
const out = process.env.NEXT_PUBLIC_EXPANSION_3255 === 'off' ? 'base' : 'raw';
writeFileSync(`tools/era-rule/work/${out}.json`, JSON.stringify(playDb.nodes.filter(n => !n.id.startsWith('ef_')).map(n => ({ n: n.n, rec: n.rec }))));
