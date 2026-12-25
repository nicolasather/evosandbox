import { writeFileSync, mkdirSync } from 'node:fs';
const m = await import('@/lib/processing/index.ts');
const { playDb } = m;
const exp = await import('@/lib/expansion/index.ts');
const slim = n => ({ id: n.id, n: n.n, no: n.no, ds: n.ds, date: n.date, era: n.era, cat: n.cat, rec: n.rec, via: n.via, hidden: !!n.hidden, state: !!n.state, depth: n.depth, future: n.future, l1: n.l1, tier: n.stone_age_tier||null, src: (n.src||[]).length });
mkdirSync(new URL('./work/', import.meta.url), { recursive: true });
writeFileSync(new URL('./work/play.json', import.meta.url), JSON.stringify({ nodes: playDb.nodes.map(slim), states: playDb.states.map(slim), primitives: playDb.primitives, transforms: playDb.proc.transforms, unlocks: playDb.proc.unlocks, caps: Object.fromEntries(Object.entries(playDb.proc.capSet).map(([k,v])=>[k,[...v]])), eras: playDb.eras.map(e=>e.id), expIds: [...exp.EXPANSION_IDS] }));
console.log(playDb.nodes.length, playDb.states.length, playDb.nodes.reduce((a, n) => a + n.rec.length, 0), playDb.primitives);
