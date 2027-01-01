import type { Engine } from '@/lib/engine';
import { aiItemInfos } from '@/lib/news/useNewsFeed';
import { kardashev, type KState } from './index';
import { kardashevModel, type GameKModel } from './static';

/* The scale of a running game, worked out once per change of the engine and shared by the tab, the top bar and the globe reveal.
   It only READS the engine. */

export interface LiveK { model: GameKModel; state: KState; found: ReadonlySet<string>; /** discoveries, oldest first, without the raw materials everyone starts with */ order: readonly string[] }

const cache = new WeakMap<Engine, { version: number; order: readonly string[]; length: number; last: string | undefined; live: LiveK }>();
let shippedModel: GameKModel | null = null;

export function liveK(engine: Engine): LiveK {
  const hit = cache.get(engine);
  if (hit && hit.version === engine.version) return hit.live;
  // most changes (a failed try, a hint) leave what is held as it was: counting 300,000 things again takes a fifth of a second
  if (hit && hit.order === engine.order && hit.length === engine.order.length && hit.last === engine.order[engine.order.length - 1]) { hit.version = engine.version; return hit.live; }
  const raw = new Set(engine.db.primitives);
  const order = engine.order.filter(id => !raw.has(id));
  const found = new Set(engine.order);
  const ai = aiItemInfos(found);
  const model = ai.length ? kardashevModel(ai) : (shippedModel ??= kardashevModel());
  const live: LiveK = { model, state: kardashev(model, found), found, order };
  cache.set(engine, { version: engine.version, order: engine.order, length: engine.order.length, last: engine.order[engine.order.length - 1], live });
  return live;
}

/** The part of `order` that had been made when the scale stood at `k`. */
export function madeBy(live: LiveK, k: number): Set<string> {
  const out = new Set(live.found);
  for (const id of live.order) out.delete(id);
  let at = live.model.startK;
  for (const id of out) at += live.model.gain.get(id) ?? 0;
  for (const id of live.order) { at += live.model.gain.get(id) ?? 0; if (at > k + 1e-12) break; out.add(id); }
  return out;
}
