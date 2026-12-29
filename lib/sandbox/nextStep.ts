/* ============================================================================
   NEXT STEP — which recipe to hand to a player who is stuck.

   Not just any recipe: the one that moves the story on. The major inventions
   still missing from the earliest unfinished era come first (they are what
   opens the next era), then the nearest major of any open era, then the plainest
   thing within reach. When the goal is several steps away, the answer is the
   first of those steps that can be made right now.

   Reads the engine only. No timers, no React, nothing saved.
   ========================================================================== */
import type { Engine } from '../engine';
import type { ActionId, Db, Discovery, ProcessRoute, StoneAgeTier } from '../types';

const TIERS: readonly StoneAgeTier[] = ['olduvai', 'middle', 'late'];

export interface NextStep {
  /** What it makes (shown only after it is made). */
  result: Discovery;
  /** The pieces to bring together, or the single piece to work. */
  items: Discovery[];
  /** Set when the step is working one thing with the hands. */
  action: ActionId | null;
  /** The major invention this leads to, when the step itself is not one. */
  toward: Discovery | null;
}

type Way = { set: string[] } | { via: ProcessRoute };

/** Can this entry really be made right now, and how? The plainest way wins: a pair, then one thing worked, then a larger set. */
function readyWay(engine: Engine, n: Discovery, hands: boolean): Way | null {
  if (engine.has(n.id) || !engine.isRecipeUnlocked(n.id) || engine.regionLocked(n.id)) return null;
  let best: string[] | null = null;
  for (const r of n.rec ?? []) {
    if (best && r.length >= best.length) continue;
    if (r.every(i => engine.holds(i)) && engine.recipeOf(r) === n.id) best = r;
  }
  const via = hands ? n.via?.find(v => engine.canWork(v)) : undefined;
  if (best && (best.length === 2 || !via)) return { set: best };
  return via ? { via } : best ? { set: best } : null;
}

const parts = new WeakMap<Db['nodes'], [string, Discovery[]][]>();
/** The catalogue by era, without what stays hidden: sorted out once. */
function eraParts(db: Db): [string, Discovery[]][] {
  let p = parts.get(db.nodes);
  if (!p) {
    const m = new Map<string, Discovery[]>();
    for (const n of db.nodes) if (!n.hidden) { const l = m.get(n.era); if (l) l.push(n); else m.set(n.era, [n]); }
    parts.set(db.nodes, p = [...m]);
  }
  return p;
}

/** Cheapest number of new things to make before each entry is held. Cost adds up over a recipe's missing pieces. */
function costs(engine: Engine): { cost: Map<string, number>; best: Map<string, Way> } {
  const cost = new Map<string, number>(), { at } = engine.recipes;
  const best = new Map<string, Way>();
  const of = (id: string) => (engine.holds(id) ? 0 : cost.get(id) ?? Infinity);
  // eras beyond the next one are closed anyway: leaving them out keeps this quick enough to run between two frames
  const eraOpen = new Map(engine.db.eras.map(e => [e.id as string, engine.isEraOpen(e.id)]));
  const open = eraParts(engine.db).filter(([era]) => eraOpen.get(era)).flatMap(([, part]) => part).sort((a, b) => at.get(a.id)! - at.get(b.id)!).filter(n => !engine.has(n.id) && engine.isRecipeUnlocked(n.id) && !engine.regionLocked(n.id));
  const ways = new Map(open.map(n => [n.id, n.rec ?? []])); // read once: they are looked at up to twelve times
  // a few sweeps settle everything near the player; far-away entries simply stay expensive
  for (let pass = 0; pass < 12; pass++) {
    let changed = false;
    for (const n of open) {
      let c = cost.get(n.id) ?? Infinity;
      for (const r of ways.get(n.id)!) {
        let s = 1;
        for (const i of new Set(r)) { s += of(i); if (s >= c) break; }
        if (s < c) { c = s; best.set(n.id, { set: r }); changed = true; }
      }
      for (const v of n.via ?? []) {
        const s = 1 + of(v.from) + (engine.canWork(v) || !engine.holds(v.from) ? 0 : 2);
        if (s < c) { c = s; best.set(n.id, { via: v }); changed = true; }
      }
      if (c < Infinity) cost.set(n.id, c);
    }
    if (!changed) break;
  }
  return { cost, best };
}

/** Walk back from the goal to the first thing on the way that can be made now. */
function firstReady(engine: Engine, goal: string, best: Map<string, Way>, hands: boolean): { n: Discovery; way: Way } | null {
  let id = goal;
  for (let guard = 0; guard < 60; guard++) {
    const n = engine.get(id);
    if (!n) return null;
    const now = readyWay(engine, n, hands);
    if (now) return { n, way: now };
    const way = best.get(id);
    if (!way) return null;
    const missing = 'set' in way ? way.set.find(i => !engine.holds(i)) : engine.holds(way.via.from) ? undefined : way.via.from;
    if (!missing) return null;
    id = missing;
  }
  return null;
}

/**
 * The step to show. `skip` holds results already shown and not acted on, so a second hint offers something else
 * while there is something else. `hands: false` leaves techniques out (they are not on screen yet).
 */
export function pickNextStep(engine: Engine, opts: { hands?: boolean; skip?: ReadonlySet<string> } = {}): NextStep | null {
  const hands = opts.hands ?? true;
  const skip = opts.skip ?? new Set<string>();
  const { cost, best } = costs(engine);
  const eraAt = new Map(engine.db.eras.map((e, i) => [e.id as string, i]));

  // the majors still to find, earliest unfinished era first, nearest first inside it
  const goals = engine.world.majors.map(m => engine.get(m.id)!)
    .filter(n => !engine.has(n.id) && !(n.ds <= engine.startYear) && (cost.get(n.id) ?? Infinity) < Infinity)
    .sort((a, b) => (eraAt.get(a.era) ?? 0) - (eraAt.get(b.era) ?? 0) || cost.get(a.id)! - cost.get(b.id)! || (a.depth || 0) - (b.depth || 0) || a.no - b.no);

  // where the scale waits for safeguards (lib/kardashev/trials.ts), those come first
  const safe = new Set(engine.wanted()); if (safe.size) goals.unshift(...[...safe].map(id => engine.get(id)!).filter(n => n && !engine.has(n.id) && (cost.get(n.id) ?? Infinity) < Infinity).sort((a, b) => cost.get(a.id)! - cost.get(b.id)!));

  const make = (f: { n: Discovery; way: Way }, goal: string | null): NextStep => ({
    result: f.n,
    items: ('set' in f.way ? f.way.set : [f.way.via.from]).map(i => engine.get(i)!),
    action: 'set' in f.way ? null : f.way.via.action,
    toward: goal && goal !== f.n.id ? engine.get(goal) ?? null : null,
  });

  for (const g of goals.slice(0, 24)) {
    const f = firstReady(engine, g.id, best, hands);
    if (f && !skip.has(f.n.id)) return make(f, g.id);
  }
  // a Stone Age stage that is still shut opens by count: finds of the stage before it come first
  const shut = TIERS.map(t => engine.gate(t)).find(g => !g.open);
  const helps = (n: Discovery) => (shut?.prevTier && n.stone_age_tier === shut.prevTier ? 0 : 1);
  // the hand-written catalogue before the generated one
  const base = (n: Discovery) => (n.no <= 3000 ? 0 : 1);
  // a chapter that begins later is about what comes after its start
  const old = (n: Discovery) => (n.ds <= engine.startYear ? 1 : 0);
  const plain = engine.withinReach(false)
    .sort((a, b) => old(a) - old(b) || helps(a) - helps(b) || base(a) - base(b) || (a.depth || 0) - (b.depth || 0) || (eraAt.get(a.era) ?? 0) - (eraAt.get(b.era) ?? 0) || a.no - b.no);
  for (const n of plain) {
    if (skip.has(n.id)) continue;
    const way = readyWay(engine, n, hands);
    if (way) return make({ n, way }, null);
  }
  return skip.size ? pickNextStep(engine, { hands }) : null;
}
