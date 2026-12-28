/* ============================================================================
   ROUTES — the "Explore routes" view of an exhibit.

   Everything here is computed from the recipes in the database: which pair
   makes a discovery, and, for a route the player has actually walked, the
   shortest chain of earlier discoveries standing behind it. Nothing is
   written by hand and nothing is implied about history — a recipe is a
   game's shorthand for how ideas connect.
   ========================================================================== */

import type { Engine } from './engine';
import type { ActionId, Discovery } from './types';

export interface RoutePath {
  /** 1-based, as printed: PATH 01, PATH 02… */
  index: number;
  a: Discovery;
  b: Discovery;
  /** Everything the route takes: 2–5 pieces, or one piece and an action. */
  items: Discovery[];
  /** Set when the route is working one thing with a hand rather than putting things together. */
  action: ActionId | null;
  /** The player has made it this way. Unfound routes are shown closed. */
  found: boolean;
  /** Earlier discoveries behind this route, from a bare start to the ingredients. Empty when not found. */
  chain: Discovery[];
}

/** For every recipe of `node`, its ingredients and, when walked, the chain behind them. */
export function routePaths(engine: Engine, node: Discovery): RoutePath[] {
  /** The way back from a thing goes through its shallowest recipe. */
  const parents = new Map<string, string[]>();
  const parentsOf = (n: Discovery): string[] => {
    let best = parents.get(n.id);
    if (best) return best;
    best = [];
    if (!n.primitive) {
      let bd = Infinity;
      for (const rec of n.rec ?? []) {
        const d = Math.max(...rec.map(i => engine.get(i)?.depth ?? 99));
        if (d < bd) { bd = d; best = rec; }
      }
    }
    parents.set(n.id, best);
    return best;
  };

  /** Everything behind these pieces, themselves included. A list of work, not a function that calls itself: with the whole
   *  game unlocked the way back can be thousands of steps long. */
  const back = (from: readonly string[]): Discovery[] => {
    const seen = new Set<string>(), out: Discovery[] = [], todo = [...from];
    while (todo.length) {
      const id = todo.pop()!;
      if (seen.has(id)) continue;
      seen.add(id);
      const n = engine.get(id);
      if (!n) continue;
      out.push(n);
      todo.push(...parentsOf(n));
    }
    return out;
  };

  return engine.availableRecipes(node.id)
    .filter(r => r.items.length > 0)
    .map((r, i) => ({ r, i }))
    .sort((p, q) => Number(q.r.found) - Number(p.r.found) || p.i - q.i)   // routes walked come first
    .map(({ r }, i) => {
      const chain = r.found ? back(r.items.map(x => x.id)).sort((p, q) => (p.depth || 0) - (q.depth || 0) || p.no - q.no) : [];
      return { index: i + 1, a: r.a, b: r.b, items: r.items, action: r.action, found: r.found, chain };
    });
}
