import food from '@/data/life/food.json';
import looks from '@/data/life/looks.json';

/* THE FOOD CHAINS OF THE WORLD, by climate. Who lives where and eats what is written in tools/life/creatures.txt and chains.txt (`python3 tools/life/build_food.py`),
   never in the json. Here: what one can ask about a chain. No drawing, no clock. */
export type Plan = 'plant' | 'tree' | 'alga' | 'fungus' | 'cell' | 'worm' | 'insect' | 'spider' | 'crab' | 'shell' | 'octo' | 'star' | 'jelly' | 'fish' | 'shark' | 'amphi' | 'reptile' | 'snake' | 'bird' | 'mammal' | 'hoof' | 'hoofone' | 'seal' | 'whale' | 'dino';
export interface Creature { id: string; n: string; plan: Plan; spec: string; size: readonly [string, number]; kg: number; years: number; eats: readonly string[]; t: string }
/** 0 makers, 1 plant-eaters, 2 hunters, 3 hunters whom nobody hunts, 4 those who clear up */
export type Level = 0 | 1 | 2 | 3 | 4;
export type Belt = 'polar' | 'cold' | 'temperate' | 'dry' | 'tropical' | 'monsoon' | 'mountain' | 'sea' | 'water' | 'past';
export interface Chain { id: string; belt: Belt; n: string; climate: string; where: string; p: readonly [number, number]; who: readonly (readonly [string, Level])[]; t: string; when?: string }
const data = food as unknown as { creatures: Creature[]; chains: Chain[] };
export const CREATURES: ReadonlyMap<string, Creature> = new Map(data.creatures.map(c => [c.id, c]));
export const CHAINS: readonly Chain[] = data.chains;
export const chainOf = (id: string): Chain => CHAINS.find(c => c.id === id) ?? CHAINS[0];
/** what the page offers to choose from */
export const BELTS: readonly { id: string; n: string; of: readonly Belt[] }[] = [{ id: 'cold', n: 'Ice and cold', of: ['polar', 'cold'] }, { id: 'mild', n: 'Four seasons', of: ['temperate'] }, { id: 'dry', n: 'Dry land', of: ['dry'] }, { id: 'hot', n: 'The tropics', of: ['tropical', 'monsoon'] }, { id: 'high', n: 'Mountains', of: ['mountain'] }, { id: 'sea', n: 'The sea', of: ['sea'] }, { id: 'near', n: 'River, field, city', of: ['water'] }, { id: 'past', n: 'Long ago', of: ['past'] }];
export const beltOf = (c: Chain): string => BELTS.find(b => b.of.includes(c.belt))!.id;
export const LEVELS: readonly { n: string; t: string }[] = [{ n: 'Makers', t: 'make food out of light' }, { n: 'Plant-eaters', t: 'eat the makers' }, { n: 'Hunters', t: 'eat animals, and are eaten' }, { n: 'Top hunters', t: 'nobody here hunts them' }, { n: 'Cleaners', t: 'eat what is dead' }];
const has = (c: Chain) => new Set(c.who.map(w => w[0]));
/** what it finds to eat in this place */
export const foodIn = (c: Chain, id: string): string[] => { const s = has(c); return (CREATURES.get(id)?.eats ?? []).filter(e => e !== id && s.has(e)); };
export const eatersIn = (c: Chain, id: string): string[] => c.who.map(w => w[0]).filter(w => w !== id && CREATURES.get(w)!.eats.includes(id));
export const links = (c: Chain): [eater: string, eaten: string][] => c.who.flatMap(([w]) => foodIn(c, w).map((e): [string, string] => [w, e]));
export const lightEater = (id: string): boolean => { const e = CREATURES.get(id)!.eats; return e.includes('sun') || e.includes('vent'); };
export const clearsUp = (id: string): boolean => CREATURES.get(id)!.eats.includes('dead');
/** The longest way from light to a hunter through `via`: one chain out of the web, easy to follow. */
export function oneWay(c: Chain, via?: string): string[] {
  const up = new Map<string, string[]>(), down = new Map<string, string[]>();
  const climb = (id: string, dir: 'up' | 'down', seen: ReadonlySet<string>): string[] => { const memo = dir === 'up' ? up : down, m = memo.get(id); if (m) return m; const next = (dir === 'up' ? eatersIn(c, id) : foodIn(c, id)).filter(n => !seen.has(n)), s = new Set(seen).add(id); let best: string[] = []; for (const n of next) { const w = climb(n, dir, s); if (w.length > best.length && w.length < 6) best = w; } const out = [id, ...best]; if (seen.size === 0) memo.set(id, out); return out; };
  if (via) { const d = climb(via, 'down', new Set()), u = climb(via, 'up', new Set(d.slice(1))); return [...d.slice(1).reverse(), via, ...u.slice(1)]; }
  let best: string[] = []; for (const [id, l] of c.who) { if (l !== 0) continue; const w = climb(id, 'up', new Set()); if (w.length > best.length) best = w; } return best;
}
/** Take some out. Whoever then finds nothing left to eat goes too, and so on. `more`: those who lose all who hunted them. Only what follows for certain from who
    eats whom; in nature many find something else, and others suffer who still find a little. */
export function without(c: Chain, gone: ReadonlySet<string>): { starve: Set<string>; more: Set<string> } {
  const starve = new Set<string>(), out = (id: string) => gone.has(id) || starve.has(id);
  for (let turned = true; turned;) { turned = false; for (const [id] of c.who) { if (out(id) || lightEater(id) || clearsUp(id)) continue; const f = foodIn(c, id); if (f.length && f.every(out)) { starve.add(id); turned = true; } } }
  const more = new Set<string>(); if (gone.size) for (const [id] of c.who) { if (out(id)) continue; const e = eatersIn(c, id); if (e.length && e.every(out)) more.add(id); } return { starve, more };
}
export const alsoIn = (id: string, but: string): Chain[] => CHAINS.filter(c => c.id !== but && c.who.some(w => w[0] === id));

/* ---- in words ---- */
const few = (v: number): string => (v >= 10 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(2)));
export const long = (m: number): string => (m >= 1 ? `${few(m)} m` : m >= 0.01 ? `${few(m * 100)} cm` : m >= 0.0001 ? `${few(m * 1000)} mm` : `${few(+(m * 1e6).toPrecision(2))} thousandths of a millimetre`);
export const sizeOf = (c: Creature): [string, string] => [{ l: 'Length', t: 'Height', s: 'To the shoulder', w: 'Wing tip to wing tip' }[c.size[0]]!, long(c.size[1])];
export const weightOf = (kg: number): string => (kg >= 1000 ? `${few(kg / 1000)} tonnes` : kg >= 1 ? `${few(kg)} kg` : kg >= 0.001 ? `${few(kg * 1000)} g` : kg >= 1e-6 ? `${few(kg * 1e6)} mg` : 'far too light for a scale');
export const yearsOf = (y: number): string => (y >= 2 ? `${few(y)} years` : y >= 0.9 ? 'a year or so' : y >= 0.08 ? `${Math.round(y * 12)} ${Math.round(y * 12) === 1 ? 'month' : 'months'}` : `${Math.max(1, Math.round(y * 365))} days`);
/** where its portrait is on the sheets of public/life/look */
export const lookAt = (id: string): { sheet: number; x: number; y: number; cols: number } | null => { const i = (looks.at as Record<string, number>)[id]; if (i === undefined) return null; const per = looks.cols * looks.cols, q = i % per; return { sheet: Math.floor(i / per), x: q % looks.cols, y: Math.floor(q / looks.cols), cols: looks.cols }; };

/* ---- all of them together ---- */
export const KINDS: readonly { id: string; n: string; of: (c: Creature) => boolean }[] = [
  { id: 'fur', n: 'Mammals', of: c => ['mammal', 'hoof', 'hoofone', 'seal', 'whale'].includes(c.plan) && !past.has(c.id) }, { id: 'bird', n: 'Birds', of: c => c.plan === 'bird' }, { id: 'cold', n: 'Snakes, lizards, frogs', of: c => ['snake', 'reptile', 'amphi'].includes(c.plan) && !past.has(c.id) }, { id: 'fish', n: 'Fish and sharks', of: c => (c.plan === 'fish' || c.plan === 'shark') && !past.has(c.id) },
  { id: 'small', n: 'Insects and spiders', of: c => (c.plan === 'insect' || c.plan === 'spider') && !past.has(c.id) }, { id: 'odd', n: 'Without a backbone', of: c => ['crab', 'octo', 'shell', 'star', 'jelly', 'worm'].includes(c.plan) && !past.has(c.id) }, { id: 'green', n: 'Plants, fungi, cells', of: c => ['plant', 'tree', 'alga', 'fungus', 'cell'].includes(c.plan) }, { id: 'past', n: 'Long gone', of: c => past.has(c.id) },
];
const past: ReadonlySet<string> = new Set(data.creatures.map(c => c.id).filter(id => { const l = CHAINS.filter(c => c.who.some(w => w[0] === id)); return l.length > 0 && l.every(c => c.belt === 'past'); }));
