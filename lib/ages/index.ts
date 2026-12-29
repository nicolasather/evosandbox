import type { Db, Discovery, EraId } from '../types';
import type { MajorDef } from '../world/types';
import ages from '@/data/ages/ages.json';

/* THE AGES AFTER TODAY (owner, 29/12/2026: many new eras in the future chapter). data/db.json ends with one age, "Simulation", that
   once held everything from 2015 to a million years from now. Here it keeps what is known, and what lies ahead is told apart by its
   year. Nothing in the source data is edited: ids, years and ways stay as they are. Everything in data/ages/ages.json: the names, the
   first year of each age, and the great finds that open the next one. The scale is not touched: it goes by years, not by ages. */

export interface Age { id: EraId; name: string; blurb: string; /** first year */ from: number; /** the colour of the world, dark theme */ tint: string; /** the great finds of the age; all of them open the next one */ great: readonly string[] }
export const AGES: readonly Age[] = ages.ages as unknown as readonly Age[];
export const LAST_KNOWN = 'simulation';
/** the first year that is ahead of us */
export const FIRST_AHEAD = AGES[0].from;

export const PAST_ERAS = ['origins', 'fire', 'settlement', 'agriculture', 'civilization', 'trade', 'metallurgy', 'science', 'industry', 'electric', 'computing', 'network', 'games', LAST_KNOWN] as const;
/** every age of the game in order */
export const ALL_ERAS: readonly EraId[] = [...PAST_ERAS, ...AGES.map(a => a.id)];

export function ageOfYear(year: number): Age | undefined {
  let i = AGES.length - 1; while (i >= 0 && AGES[i].from > year) i--;
  return AGES[i];
}

/** what an item says about itself where it is counted by the game: written into the data long ago, and wrong as soon as something new is made from it */
const USES = /In this game (?:nothing else is made from it yet|it goes into [\d,]+ other things?)\./g;
export const usesLine = (n: number): string => (n ? `In this game it goes into ${n} other ${n === 1 ? 'thing' : 'things'}.` : 'In this game nothing else is made from it yet.');
export const countedNow = (text: string, uses: number): string => text.replace(USES, usesLine(uses));

/** The last step of putting the game together: the ages ahead, and the counts as they are now. */
export function withAges(db: Db): Db {
  if (!db.eras.some(e => e.id === LAST_KNOWN)) return db;
  const nodes = db.nodes.map((n): Discovery => {
    const age = n.era === LAST_KNOWN && n.ds >= FIRST_AHEAD ? ageOfYear(n.ds) : undefined;
    const l2 = n.l2 && n.l2.includes('In this game ') ? countedNow(n.l2, n.uses.length) : n.l2;
    return age || l2 !== n.l2 ? { ...n, ...(age ? { era: age.id } : {}), l2 } : n;
  });
  const used = new Set(nodes.map(n => n.era));
  return { ...db, eras: [...db.eras, ...AGES.filter(a => used.has(a.id)).map(a => ({ id: a.id, name: a.name, blurb: a.blurb }))], nodes };
}

/** The great finds of the ages ahead. Every one is a guess, and the globe says so. */
export const AGE_MAJORS: readonly MajorDef[] = AGES.flatMap(a => a.great.map(id => {
  const p = (ages.places as unknown as Record<string, [number, number, string, string, string]>)[id];
  return { id, tier: 'B', required: true, lat: p[0], lon: p[1], precision: 'region', geo: p[2], region: p[3], civ: 'A guess', period: a.name, certainty: 'guess', fact: p[4] } as MajorDef;
}));
