const { playDb } = await import('@/lib/processing/index.ts');
const { Engine } = await import('@/lib/engine.ts');
const { gameScale } = await import('@/lib/kardashev/engine.ts').then(m=>m.gameScale?m:import('@/lib/kardashev/static.ts'));
const fs = await import('node:fs');
const cards = JSON.parse(fs.readFileSync('data/recipe-cards/cards.json','utf8'));
const e = new Engine(playDb, { reactions: true, scale: gameScale(), hands: false });
const use = new Map(); const recs=[];
const cap = +process.env.CAP || 4000;
const eras=new Set(['origins','fire']);
const want = playDb.nodes.filter(n => n.id in cards.cards || eras.has(n.era) || ['spear','shelter','hafted_tool'].includes(n.id));
const pos=new Map(); const why=new Map(); let step=0;
const ids = Object.keys(cards.cards);
// reactions first give by-products, then every recipe that is open, round by round
for (let round=0; round<40 && step<cap; round++){
  const before=step;
  const held=[...playDb.nodes,...playDb.states].filter(n=>e.holds(n.id)).slice(0,260).map(n=>n.id);
  for(let i=0;i<held.length;i++)for(let j=i;j<held.length;j++){ if(e.reactor?.find&&!e.pairIndex.get(held[i]<=held[j]?`${held[i]}|${held[j]}`:'')) { const r=e.reactor.find(held[i],held[j]); if(r&&!e.holds(r.product)) e.combineMany([held[i],held[j]]); } }
  for (const s of playDb.proc.transforms) if (e.holds(s.from) && s.out.some(o=>!e.holds(o))) { e.discoverByBehaviour(s.action); const x=e.process(s.from, s.action); if(round>3&&x.status!=='ok'&&x.status!=='success') why.set(s.from+':'+s.action, x.status); }
  for (const n of want) { if (e.found.has(n.id)) continue;
    for (const r of n.rec) if (r.every(i=>e.holds(i))) { const x=e.combineMany(r); if (e.found.has(n.id)) { pos.set(n.id,++step); break; } } 
    if (step>=cap) break; }
  if (before===step) break;
}
console.log('found',e.found.size,'cards found',ids.filter(i=>e.found.has(i)).length,'/',ids.length,'eras open',playDb.eras.filter(x=>e.isEraOpen(x.id)).map(x=>x.id).join());
const N=new Map(playDb.nodes.map(n=>[n.id,n]));
console.log('missing',ids.filter(i=>!e.found.has(i)).map(i=>N.get(i).n+'/'+N.get(i).era).join('; '));
for (const i of ['spear','shelter','hafted_tool']) { const n=N.get(i); console.log(i,n.era,'open',e.isRecipeUnlocked(i), JSON.stringify(e.timeLock(n)), n.rec.some(r=>r.every(x=>e.holds(x)))); }

console.log('states', ['stick','bark','seed','soil','clay','sand','water','bone_shards'].filter(i=>!e.holds(i)), JSON.stringify([...why]).slice(0,700));
for (const i of ['eggs_cache','eggs_preparation','c_egg','sandal']) { const n=N.get(i); console.log(i,n.era,n.stone_age_tier,'found',e.found.has(i),'open',e.isRecipeUnlocked(i),'held',n.rec.map(r=>r.map(x=>e.holds(x))).join('|'), pos.get(i), e.pairIndex.get(n.rec[0].slice().sort().join('|')), JSON.stringify(e.combineMany(n.rec[0]).status)); }
