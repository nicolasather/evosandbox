import { playDb } from '@/lib/processing';
import type { ScaleRules } from '@/lib/engine';
import type { Discovery } from '@/lib/types';
import { kardashevModel, type GameKModel } from './static';
import { giftsOf, milestonesUpTo, timeLock } from './rules';

/* The bridge the engine is given (Engine option `scale`). Items made up while playing (AI items) are not in the shipped model:
   they are never closed by date and do not move milestones until the Earth tab counts them. */

export function scaleRules(model: GameKModel, nodes: ReadonlyMap<string, Discovery>): ScaleRules {
  // the scale of a set that only grows: add what is new, start over when it shrinks (a new game)
  let seen: ReadonlySet<string> | null = null, size = 0, k = model.startK, counted = new Set<string>();
  const scaleOf = (held: ReadonlySet<string>): number => {
    if (held === seen && held.size === size) return k;
    if (held !== seen || held.size < size) { counted = new Set(); k = model.startK; seen = held; }
    for (const id of held) if (!counted.has(id)) { counted.add(id); k += model.gain.get(id) ?? 0; }
    size = held.size;
    return k;
  };
  return {
    lock: (node, held) => (nodes.has(node.id) ? timeLock(node, scaleOf(held)) : null),
    due: (held, given) => milestonesUpTo(scaleOf(held)).filter(m => !given.has(m.k)).slice(0, 1).map(m => ({ k: m.k, name: m.name, ids: giftsOf(m, model, nodes, held) })),
  };
}

let shared: { model: GameKModel; nodes: Map<string, Discovery> } | null = null;
export function gameScale(): ScaleRules {
  shared ??= { model: kardashevModel(), nodes: new Map(playDb.nodes.map(n => [n.id, n])) };
  return scaleRules(shared.model, shared.nodes);
}
