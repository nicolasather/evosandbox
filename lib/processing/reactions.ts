import rawReactions from '@/data/crew/reactions.json';
import rawVersatile from '@/data/crew/versatile.json';
import { materialOf } from '../craft/materials';
import type { Discovery } from '../types';
import { physicsOf } from './physics';
import type { Processing, StateDef } from './types';

/* ============================================================================
   REACTIONS — most pairs on the bench used to do nothing. This layer gives a pair
   that has no recipe a physical answer, worked out from what the two pieces ARE
   (their material class), never from their names:

     stone + wood  →  Wood Shavings        (a held by-product, not a discovery)

   It decides nothing about progress: a by-product is a worked state, outside the
   archive and the counts, and may feed new recipes. A recipe always wins over a
   reaction. Whether a pair reacts is a pure function of the pair, so asking twice
   gives the same answer. Civilization turns the layer off (engine option).
   ========================================================================== */

export type RClass =
  | 'mineral' | 'wood' | 'bone' | 'fibre' | 'earth' | 'liquid' | 'flame' | 'living' | 'tool' | 'edge' | 'place' | 'idea'
  | 'metal' | 'glass' | 'machine' | 'energy' | 'signal';
export type ReactionFx = 'dust' | 'spark' | 'splash' | 'smoke' | 'snap' | 'rustle' | 'thud' | 'clink' | 'steam';

export interface Reaction {
  /** id of the by-product state */
  product: string;
  message: string;
  fx: ReactionFx;
  /** the class pair, in class order: "mineral|wood" */
  pair: string;
}

type Row = [RClass, RClass, string, string, string, string, ReactionFx];
type Generic = [RClass, string, string, string, string, ReactionFx];
interface ReactionData { classes: RClass[]; rows: Row[]; generic: Generic[]; inert: Record<string, number> }
const DATA = rawReactions as unknown as ReactionData;

const ORDER = new Map<RClass, number>(DATA.classes.map((c, i) => [c, i]));
const ROWS = new Map<string, Row>(DATA.rows.map(r => [`${r[0]}|${r[1]}`, r]));
const GENERIC = new Map<RClass, Generic>(DATA.generic.map(g => [g[0], g]));

/** Versatile by-products: generic, reusable intermediates (Binding Mix, Handle Stock, Fastener…) that stand in for a whole
 *  family of ingredients across many eras. A pair of classes with no hand-written reaction makes the one that fits it best. */
export interface Versatile { id: string; n: string; l1: string; classes: RClass[]; minEra: string; maxEra: string; fx: ReactionFx; say: string }
export const VERSATILE: Versatile[] = (rawVersatile as unknown as { states: Versatile[] }).states;
{
  const hashKey = (k: string) => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  for (let i = 0; i < DATA.classes.length; i++) for (let j = i; j < DATA.classes.length; j++) {
    const a = DATA.classes[i], b = DATA.classes[j], key = `${a}|${b}`;
    if (ROWS.has(key)) continue;
    const score = (v: Versatile) => (v.classes.includes(a) ? 1 : 0) + (v.classes.includes(b) ? 1 : 0);
    const best = Math.max(0, ...VERSATILE.map(score));
    if (!best) continue;
    const pool = VERSATILE.filter(v => score(v) === best);
    const v = pool[hashKey(key) % pool.length];
    ROWS.set(key, [a, b, v.id, v.n, v.l1, v.say, v.fx]);
  }
}

/** Prefix of every by-product id: by-products never react again, or the bag would fill with them. */
export const REACTION_PREFIX = 'rx_';

/** The by-products, as worked states the game can hold. */
export const REACTION_STATES: StateDef[] = [
  ...DATA.rows.map(r => ({ id: r[2], n: r[3], era: 'origins' as const, cat: 'material' as const, l1: r[4], tags: ['byproduct'] })),
  ...DATA.generic.map(g => ({ id: g[1], n: g[2], era: 'origins' as const, cat: 'material' as const, l1: g[3], tags: ['byproduct'] })),
  ...VERSATILE.map(v => ({ id: v.id, n: v.n, era: 'origins' as const, cat: 'material' as const, l1: v.l1, tags: ['byproduct', 'versatile'] })),
];

const PLACE_ID = /_(area|feature|context|layer)$/;

/** What kind of thing a piece is for the purpose of reacting. */
export function classOf(node: Pick<Discovery, 'id' | 'cat' | 'era'> & { tags?: string[] }, proc?: Processing): RClass {
  const m = materialOf(node);
  switch (m) {
    case 'stone': return 'mineral';
    case 'wood': return 'wood';
    case 'bone': return 'bone';
    case 'fibre': return 'fibre';
    case 'earth': return 'earth';
    case 'liquid': return 'liquid';
    case 'fire': return 'flame';
    case 'life': return 'living';
    case 'metal': return 'metal';
    case 'glass': return 'glass';
    case 'machine': return 'machine';
    case 'energy': return 'energy';
    case 'signal': return 'signal';
    case 'structure': return 'place';
    case 'tool': return physicsOf(proc, node).properties.includes('sharp') ? 'edge' : 'tool';
    case 'idea': return PLACE_ID.test(node.id) ? 'place' : 'idea';
    default: return 'idea';
  }
}

const hash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};

/** Pairs this far apart in time never react ("separated by most of human history"). */
export const FAR_ERAS = 6;

const fill = (tpl: string, a: string, b: string) => tpl.replace(/\{a\}/g, a).replace(/\{b\}/g, b);

export interface ReactorSource {
  get(id: string): Discovery | undefined;
  eraIndex(era: string): number;
  proc?: Processing;
}

export interface Reactor {
  find(aId: string, bId: string): Reaction | null;
}

export function makeReactor(src: ReactorSource): Reactor {
  const classCache = new Map<string, RClass>();
  const cls = (n: Discovery): RClass => {
    let c = classCache.get(n.id);
    if (!c) { c = classOf(n, src.proc); classCache.set(n.id, c); }
    return c;
  };
  return {
    find(aId, bId) {
      if (aId === bId || aId.startsWith(REACTION_PREFIX) || bId.startsWith(REACTION_PREFIX)) return null;
      const A = src.get(aId), B = src.get(bId);
      if (!A || !B) return null;
      if (Math.abs(src.eraIndex(A.era) - src.eraIndex(B.era)) >= FAR_ERAS) return null;
      let ca = cls(A), cb = cls(B);
      let first = A, second = B;
      if ((ORDER.get(ca) ?? 0) > (ORDER.get(cb) ?? 0) || (ca === cb && aId > bId)) { [ca, cb] = [cb, ca]; [first, second] = [B, A]; }
      const pair = `${ca}|${cb}`;
      const pct = DATA.inert[pair] ?? DATA.inert.default;
      const [x, y] = aId < bId ? [aId, bId] : [bId, aId];
      if (hash(`${x} ${y}`) % 100 < pct) return null;
      const row = ROWS.get(pair);
      if (row) return { product: row[2], message: fill(row[5], first.n, second.n), fx: row[6], pair };
      const g = GENERIC.get(cb) ?? GENERIC.get(ca);
      if (!g) return null;
      return { product: g[1], message: fill(g[4], first.n, second.n), fx: g[5], pair };
    },
  };
}
