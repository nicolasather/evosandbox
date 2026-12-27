import cardsJson from '@/data/recipe-cards/cards.json';
import madeJson from '@/data/recipe-cards/made.json';
import { fitsInTime } from '../era-rule/window';
import { SPAN_WAYS } from '../expansion/span120k';
import type { Discovery } from '../types';

/* ============================================================================
   RECIPE CARDS: ways of making a thing that are true in real life (anh Tuấn, 27/12/2026).

   A thing with a card is made by the ways on its card and by nothing else, and every
   way says why it works. Cards are written in data/recipe-cards/cards.txt and checked
   by tools/recipe-cards/build.py. A pair on a card belongs to that card.
   Things of nature open from the first stage, or early things could not be made of them.
   NEXT_PUBLIC_RECIPE_CARDS=off gives the earlier ways back.
   ========================================================================== */

type Way = [ids: string[], why: string];
const DATA = cardsJson as unknown as { cards: Record<string, Way[]>; stage: Record<string, Discovery['era']>; nature: string[]; everlasting: Record<string, number | null> };

export const RECIPE_CARDS_ENABLED = process.env.NEXT_PUBLIC_RECIPE_CARDS !== 'off';
export const CARDS = DATA.cards;
/** Old things still in use, each with the year it went out of use (null: still used today). */
const STILL_USED = new Map(Object.entries(DATA.everlasting));
const NATURE = new Set(DATA.nature);
/** Stone tools, hides and places stayed in use to the end of the Stone Age: until then they are one period. */
const STONE_AGE_END = -10_000;

const key = (ids: readonly string[]) => [...ids].sort().join(' ');

/** Before this almost nothing but plain materials exists, so a way need not hold a piece of its own time. */
const EARLY = -3_000;
export const MOST_SAME_OLD = 2;
/** Before MODERN things changed slowly: a few ways may be made of old things only (lettuce = seed and garden). From then on none may. */
export const MOST_ALL_OLD = 2;
const MODERN = 1800;

/** Before this the Stone Age counts as one period (lib/era-rule/window.ts). */
const DEEP = -500_000;
/** Of the result's own time. Deep prehistory has a window so wide that its "a little newer" would let a resistor in,
    so on a card a piece may be newer by a tenth of the result's age at most (never less than 50 years). */
const inTime = (year: number, id: string, pieceYear: number) => fitsInTime(year, id, pieceYear) && (year < DEEP || pieceYear - year <= Math.max(50, Math.floor(Math.abs(year) / 10)));

/** May this piece be on the card? It is of the result's own time, or old and still in use then. */
export function cardFits(resultId: string, year: number, id: string, pieceYear: number): boolean {
  if (NATURE.has(resultId) || inTime(year, id, pieceYear)) return true;
  const until = STILL_USED.get(id);
  if (typeof until === 'number' && year > until) return false;
  if (NATURE.has(id)) return true;
  if (year <= STONE_AGE_END && pieceYear <= year) return true;
  return until !== undefined && pieceYear <= year;
}

const ageless = (resultId: string, year: number) => NATURE.has(resultId) || year <= EARLY;

/** Old things in moderation: fire and a modern thing make another modern thing, fire and a hammer do not.
    The same rule is in tools/recipe-cards/rule.py, which checks every card before the game reads it. */
export function wayFits(resultId: string, year: number, pieces: readonly (readonly [id: string, year: number])[]): boolean {
  return pieces.every(([id, y]) => cardFits(resultId, year, id, y)) && (ageless(resultId, year) || year < MODERN || pieces.some(([id, y]) => inTime(year, id, y)));
}

/** No old thing may stand in more than MOST_SAME_OLD ways of one item, and few ways may hold old things only. */
export function oldInModeration(resultId: string, year: number, ways: readonly (readonly (readonly [string, number])[])[]): boolean {
  if (ageless(resultId, year)) return true;
  const count = new Map<string, number>();
  for (const w of ways) for (const [id, y] of w) if (!inTime(year, id, y)) count.set(id, (count.get(id) ?? 0) + 1);
  const allOld = ways.filter(w => !w.some(([id, y]) => inTime(year, id, y))).length;
  return allOld <= MOST_ALL_OLD && [...count.values()].every(k => k <= MOST_SAME_OLD);
}

/** Ways the formula made (tools/recipe-cards/formula) for things that were short of four, or are new. They add to the ways a thing has. */
export const MADE: Readonly<Record<string, string[][]>> = { ...(madeJson as unknown as Record<string, string[][]>), ...SPAN_WAYS };

function addMade(nodes: Discovery[]): Discovery[] {
  const known = new Set(nodes.map(n => n.id));
  known.add('water');
  const taken = new Set<string>();
  for (const n of nodes) for (const r of n.rec) taken.add(key(r));
  return nodes.map(n => {
    const ways = MADE[n.id]?.filter(w => {
      const k = key(w);
      if (taken.has(k) || !w.every(i => known.has(i) || i.startsWith('rx_'))) return false;
      taken.add(k);
      return true;
    });
    return ways?.length ? { ...n, rec: [...n.rec, ...ways.map(w => [...w])] } : n;
  });
}

export function applyRecipeCards(nodes: Discovery[]): Discovery[] {
  const here = new Set(nodes.map(n => n.id));
  const claimed = new Set<string>();
  for (const [id, ways] of Object.entries(CARDS)) if (here.has(id)) for (const [ids] of ways) claimed.add(key(ids));
  return addMade(nodes.map(n => {
    const card = CARDS[n.id];
    if (card) return { ...n, era: DATA.stage[n.id] ?? n.era, ...(n.stone_age_tier && NATURE.has(n.id) ? { stone_age_tier: 'olduvai' as const } : {}), rec: card.map(([ids]) => [...ids]) };
    return n.rec.some(r => claimed.has(key(r))) ? { ...n, rec: n.rec.filter(r => !claimed.has(key(r))) } : n;
  }));
}
