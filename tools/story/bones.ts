/* The bones of every creature with a backbone, as a few lines each, out of the same bodies the game shows in 3D -> data/story/bones.json.
   Run: npx tsx tools/story/bones.ts */
import { writeFileSync } from 'node:fs';
import type { Mesh } from 'three';
import { CREATURES } from '../../lib/life/food';
import { formOf } from '../../lib/life/body';
import { Kit } from '../../components/scale/kit';
import { Store } from '../../components/scale/stock';
import { make } from '../../components/scale/fam';
import { FRAMES } from '../../components/life/frames';
import type { Frame } from '../../components/scale/clay';
type P = readonly number[];
const ok = new Set(['beast', 'bird', 'dino', 'reptile', 'snake', 'amphi', 'fish']), out: Record<string, unknown> = {}, round = (n: number) => Math.round(n * 1000);
for (const c of CREATURES.values()) {
  const form = formOf(c); if (!ok.has(form)) continue;
  try {
    const store = new Store(false), kit = new Kit(false, store), m = make(kit, c.spec); let f: Frame | undefined; m.root.traverse(o => { f ??= (o as Mesh).userData?.frame as Frame | undefined; }); f ??= FRAMES[c.spec.split(',')[0]];
    if (!f) { console.log('no frame', c.id, c.spec); continue; }
    const flat = (p: P) => [round(p[0]), -round(p[1])], up = (p: P) => [round(p[0] - Math.abs(p[2]) * 0.25), -round(p[1] + Math.abs(p[2]) * 0.8)], leg = (p: P) => [round(p[0] + p[2] * 0.35), -round(p[1] - p[2] * 0.05)];
    out[c.id] = { f: form === 'beast' && c.plan === 'whale' ? 'whale' : form, m: f.mid.map(flat), r: f.r.map(round), h: flat(f.head), k: round(f.hr), n: flat(f.nose), ...(f.neck ? { c: f.neck.map(flat) } : {}), ...(f.legs ? { l: f.legs.map(l => l.map(leg)) } : {}), ...(f.wings ? { w: f.wings.map(l => l.map(up)) } : {}), ...(f.tail ? { t: f.tail.map(flat) } : {}) };
    kit.dispose(); store.dispose();
  } catch (e) { console.log('left out', c.id, (e as Error).message); }
}
writeFileSync('data/story/bones.json', JSON.stringify(out)); console.log(Object.keys(out).length, 'skeletons', JSON.stringify(out).length);
