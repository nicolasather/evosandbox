/* Small derived-progress helpers shared by the runtime, the journey and the share card. */
import type { Engine } from '../engine';
import type { Discovery } from '../types';

/** Discoveries the player has actually made: raw materials and worked states are not counted. */
export function madeDiscoveries(engine: Engine): Discovery[] {
  const prim = new Set(engine.db.primitives);
  const out: Discovery[] = [];
  for (const id of engine.order) {
    const n = engine.get(id);
    if (n && !n.state && !prim.has(id)) out.push(n);
  }
  return out;
}
/** How many things the player has made: the one number that the whole game goes by (engine.made). */
export function personalCount(engine: Engine): number { return engine.made; }
