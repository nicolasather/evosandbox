import { playDb } from '@/lib/processing';
import { ItemMap, recipeIndex } from '@/lib/recipe-index';
import type { ScaleRules } from '@/lib/engine';
import type { Discovery } from '@/lib/types';
import { kardashevModel, type GameKModel } from './static';
import { held as waits, waitingAt } from './trials';
import { giftsOf, milestonesUpTo, nextMilestone, reservedAt, timeLock } from './rules';

/* The bridge the engine is given (Engine option `scale`). Items made up while playing (AI items) are not in the shipped model:
   they are never closed by date and do not move milestones until the Earth tab counts them. */

export function scaleRules(model: GameKModel, nodes: ReadonlyMap<string, Discovery>): ScaleRules {
  // the scale of a set that only grows: add what is new, start over when it shrinks (a new game)
  let seen: ReadonlySet<string> | null = null, size = 0, k = model.startK, counted = new Set<string>();
  const real = nodes.has('nuclear_test_ban');
  const standing = (held: ReadonlySet<string>): number => Math.min(model.maxK, real ? waits(k, model.startK, held) : k);
  const scaleOf = (held: ReadonlySet<string>): number => {
    if (held === seen && held.size === size) return standing(held);
    if (held !== seen || held.size < size) { counted = new Set(); k = model.startK; seen = held; }
    for (const id of held) if (!counted.has(id)) { counted.add(id); k += model.gain.get(id) ?? 0; }
    size = held.size;
    return standing(held);
  };
  // the last step of the scale is made of everything there is, the thing it brings included: that thing's own share must not hold it back
  const reach = (held: ReadonlySet<string>): number => {
    const now = scaleOf(held), next = nextMilestone(now);
    const own = next.items.reduce((t, id) => t + (held.has(id) || reservedAt(id) === undefined ? 0 : model.gain.get(id) ?? 0), 0);
    return own > 0 && now + own >= next.k - 1e-6 ? next.k : now;
  };
  return {
    wanted: held => { const k = scaleOf(held), t = real ? waitingAt(held) : null; return t && k >= t.k - 0.02 && model.startK < 1 ? t.items : []; },
    lock: (node, held) => (nodes.has(node.id) ? timeLock(node, scaleOf(held)) : null),
    due: (held, given) => milestonesUpTo(reach(held)).filter(m => m.k > model.startK + 1e-9 && !given.has(m.k)).slice(0, 1).map(m => ({ k: m.k, name: m.name, ids: giftsOf(m, model, nodes, held) })),
  };
}

let shared: { model: GameKModel; nodes: ReadonlyMap<string, Discovery> } | null = null;
export function gameScale(): ScaleRules {
  shared ??= { model: kardashevModel(), nodes: new ItemMap(recipeIndex(playDb), i => playDb.nodes[i]) };
  return scaleRules(shared.model, shared.nodes);
}
