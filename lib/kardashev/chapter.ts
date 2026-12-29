import type { Chapter } from '../chapters';
import type { KModel } from './index';

/** What one find of a later chapter adds: some 1,700 of them lead from one type to the next. The great ones count for GREAT. */
export const STEP = 0.0006;
/** the weight of an ordinary thing (lib/kardashev/weigh.ts) */
const USUAL = 1;
const GREAT = 8, LEAST = 0.5, MOST = 3;

/** What each find adds in a game that begins later: nothing for what the world had by then, about a step for what comes after. */
class LaterGain implements ReadonlyMap<string, number> {
  private readonly m: KModel;
  private readonly year: number;
  constructor(m: KModel, year: number) { this.m = m; this.year = year; }
  get size() { return this.m.gain.size; }
  has(id: string) { return this.m.gain.has(id); }
  get(id: string): number | undefined {
    const i = this.m.items.get(id); if (!i) return undefined;
    return !((i.year ?? -Infinity) > this.year) ? 0 : i.last ? 1e-6 : i.key ? STEP * GREAT : STEP * Math.min(MOST, Math.max(LEAST, i.weight / USUAL));
  }
  *entries(): MapIterator<[string, number]> { for (const id of this.m.gain.keys()) yield [id, this.get(id)!]; }
  *values(): MapIterator<number> { for (const [, g] of this.entries()) yield g; }
  keys() { return this.m.gain.keys(); }
  [Symbol.iterator]() { return this.entries(); }
  forEach(fn: (value: number, key: string, map: ReadonlyMap<string, number>) => void) { for (const [id, g] of this.entries()) fn(g, id, this); }
}

/** The scale of a game that begins later (lib/chapters): it starts where the world stands in that year, and only what comes after moves it. */
export function chapterModel<M extends KModel>(m: M, c: Pick<Chapter, 'k' | 'year' | 'id'>): M {
  return c.id === 'stone' ? m : { ...m, gain: new LaterGain(m, c.year), startK: c.k, maxK: 3, begun: true };
}
