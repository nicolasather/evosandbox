/* KARDASHEV SCALE of the player's Earth. Pure: no DOM, no storage, no data import.

   Rules (owner, 23/12/2026): every item moves the scale up a little, and different items move it by different amounts; the
   real-world catalogue tops out at today's 0.73; future items go past it, with no upper limit; adding items to the game must never
   need a code change here.

   How it works, and how it re-fits itself:
     - Each era owns a fixed slice of the scale: from where the real world stood when the era began to where it stood when it ended
       (config `eras`). Finishing every item of an era earns its whole slice.
     - Inside an era, KEY_SHARE of the slice belongs to its major inventions and the rest to everything else (Model C, 17/12/2026:
       quantity cannot replace the key technologies). Each part is shared by weight (weigh.ts: energy role x key technology x reach). Add 100 items to an era and the
       same slice is shared by more items; the end of the era stays where history puts it.
     - An era with very few items would make each of them far too heavy, so it pools its slice with the era after it until it has
       enough of its own (THIN).
     - Future and speculative items share the room above todayK. That room GROWS with their total weight (config `frontier`), so the
       ceiling moves by itself towards 1, 2 and beyond.
     - An era the config does not know gets a slice of its own between its neighbours. */

export type KClass = 'real_world' | 'future' | 'speculative' | 'non_civilization';
export interface KItem { id: string; era: string; itemClass: KClass; weight: number; /** one of the world's major inventions */ key?: boolean }
export interface KConfig {
  startK: number;
  todayK: number;
  eras: Readonly<Record<string, { k: number; year: number; label?: string }>>;
  frontier: { typeOneAt: number; exponent: number };
  forecast: { fromYear: number; growthPerYear: number };
}

export interface KModel {
  /** K added by each item */
  gain: ReadonlyMap<string, number>;
  items: ReadonlyMap<string, KItem>;
  eraIds: readonly string[];
  /** K at the end of each era, same order as eraIds */
  eraEnd: readonly number[];
  eraWeight: ReadonlyMap<string, number>;
  /** K earned by each whole era, and by all future items ('frontier') */
  eraGain: ReadonlyMap<string, number>;
  frontierWeight: number;
  startK: number;
  todayK: number;
  /** K when every item is held */
  maxK: number;
  /** real-world years at known values of K, rising */
  history: readonly { k: number; year: number; label?: string }[];
  forecast: { fromYear: number; growthPerYear: number };
}

export interface KState {
  k: number;
  /** world power use in watts */
  watts: number;
  /** era id -> 0..1, share of the era's slice earned */
  share: Readonly<Record<string, number>>;
  /** 0..1, share of the future items' room earned */
  frontier: number;
  held: number;
  total: number;
}

const FRONTIER = 'frontier';
/** An era whose items weigh less than this share of the average era pools its slice with a neighbour. */
export const THIN = 0.15;
/** Part of an era's slice that its major inventions share. Same value as the Civilization Index (lib/civprog). */
export const KEY_SHARE = 0.7;
export const isFrontier = (c: KClass): boolean => c === 'future' || c === 'speculative';
export const wattsOf = (k: number): number => 10 ** (10 * k + 6);
export const kOfWatts = (w: number): number => (Math.log10(w) - 6) / 10;

/** End-of-era K, never falling, for whatever eras the game has. Unknown eras are spread between their known neighbours. */
export function eraEnds(eraIds: readonly string[], cfg: KConfig): number[] {
  const known = eraIds.map(id => cfg.eras[id]?.k);
  const out: number[] = [];
  let prev = cfg.startK;
  for (let i = 0; i < eraIds.length; i++) {
    let v = known[i];
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      let j = i;
      while (j < eraIds.length && typeof known[j] !== 'number') j++;
      const next = j < eraIds.length ? (known[j] as number) : cfg.todayK;
      v = prev + (next - prev) / (j - i + 1);
    }
    prev = Math.max(prev, Math.min(v, cfg.todayK));
    out.push(prev);
  }
  if (out.length) out[out.length - 1] = cfg.todayK;
  return out;
}

export function frontierRoom(weight: number, cfg: KConfig): number {
  return weight <= 0 ? 0 : (1 - cfg.todayK) * (weight / cfg.frontier.typeOneAt) ** cfg.frontier.exponent;
}

export function buildKardashev(eraIds: readonly string[], list: Iterable<KItem>, cfg: KConfig): KModel {
  const items = new Map<string, KItem>();
  const eraWeight = new Map<string, number>();
  let frontierWeight = 0;
  const seen = new Set(eraIds);
  const eras = [...eraIds];
  for (const raw of list) {
    if (items.has(raw.id)) continue;
    const it = raw.weight > 0 ? raw : { ...raw, weight: 1 };
    items.set(it.id, it);
    if (isFrontier(it.itemClass)) { frontierWeight += it.weight; continue; }
    if (!seen.has(it.era)) { seen.add(it.era); eras.push(it.era); }
    eraWeight.set(it.era, (eraWeight.get(it.era) ?? 0) + it.weight);
  }
  const eraEnd = eraEnds(eras, cfg);
  // K per unit of weight, era by era, thin eras pooled with the next one (the last one with the one before)
  const w = (e: string) => eraWeight.get(e) ?? 0;
  const average = eras.reduce((s, e) => s + w(e), 0) / (eras.length || 1);
  interface Pool { eras: string[]; weight: number; slice: number }
  const pools: Pool[] = [];
  let open: Pool | null = null;
  eras.forEach((e, i) => {
    open ??= { eras: [], weight: 0, slice: 0 };
    open.eras.push(e); open.weight += w(e); open.slice += eraEnd[i] - (i ? eraEnd[i - 1] : cfg.startK);
    if (open.weight >= average * THIN) { pools.push(open); open = null; }
  });
  if (open) { const o: Pool = open; const p = pools[pools.length - 1]; if (p) { p.eras.push(...o.eras); p.weight += o.weight; p.slice += o.slice; } else pools.push(o); }
  const poolOf = new Map(pools.flatMap(p => p.eras.map(e => [e, p] as const)));
  const keyWeight = new Map<Pool, number>();
  for (const it of items.values()) if (it.key && !isFrontier(it.itemClass)) { const p = poolOf.get(it.era)!; keyWeight.set(p, (keyWeight.get(p) ?? 0) + it.weight); }
  /** K per unit of weight, for the major inventions and for everything else */
  const rate = new Map(pools.map(p => { const kw = keyWeight.get(p) ?? 0, ow = p.weight - kw; const ks = kw > 0 ? (ow > 0 ? KEY_SHARE : 1) : 0; return [p, { key: kw > 0 ? (p.slice * ks) / kw : 0, rest: ow > 0 ? (p.slice * (1 - ks)) / ow : 0 }] as const; }));
  const room = frontierRoom(frontierWeight, cfg);
  const gain = new Map<string, number>();
  const eraGain = new Map<string, number>();
  let maxK = cfg.startK;
  for (const it of items.values()) {
    const g = isFrontier(it.itemClass) ? (room * it.weight) / frontierWeight : rate.get(poolOf.get(it.era)!)![it.key ? 'key' : 'rest'] * it.weight;
    gain.set(it.id, g);
    maxK += g;
    const group = isFrontier(it.itemClass) ? FRONTIER : it.era;
    eraGain.set(group, (eraGain.get(group) ?? 0) + g);
  }
  const history = Object.values(cfg.eras).map(e => ({ ...e })).sort((a, b) => a.k - b.k);
  return { gain, items, eraIds: eras, eraEnd, eraWeight, eraGain, frontierWeight, startK: cfg.startK, todayK: cfg.todayK, maxK, history, forecast: cfg.forecast };
}

export function kardashev(model: KModel, found: Iterable<string>): KState {
  const got = new Map<string, number>();
  let k = model.startK;
  let held = 0;
  for (const id of new Set(found)) {
    const it = model.items.get(id);
    if (!it) continue;
    held++;
    const g = model.gain.get(id) ?? 0;
    k += g;
    const key = isFrontier(it.itemClass) ? FRONTIER : it.era;
    got.set(key, (got.get(key) ?? 0) + g);
  }
  const share: Record<string, number> = {};
  for (const e of model.eraIds) { const all = model.eraGain.get(e) ?? 0; share[e] = all ? Math.min(1, (got.get(e) ?? 0) / all) : 0; }
  const room = model.eraGain.get(FRONTIER) ?? 0;
  return { k, watts: wattsOf(k), share, frontier: room ? Math.min(1, (got.get(FRONTIER) ?? 0) / room) : 0, held, total: model.items.size };
}

/** What a world at `k` would be like, for looking ahead of the player: every era the real world had finished by then, and the
 *  future opening up in step with the scale. */
export function worldAt(model: KModel, k: number): KState {
  const share: Record<string, number> = {};
  model.eraIds.forEach((e, i) => { const a = i ? model.eraEnd[i - 1] : model.startK, b = model.eraEnd[i]; share[e] = b > a ? Math.max(0, Math.min(1, (k - a) / (b - a))) : k >= b ? 1 : 0; });
  return { k, watts: wattsOf(k), share, frontier: Math.max(0, Math.min(1, (k - model.todayK) / (1 - model.todayK))), held: 0, total: model.items.size };
}

/** The year a civilization at this level belongs to: read off history up to today, and a FORECAST beyond it (world energy use
 *  growing at a steady rate, config `forecast`). */
export function yearAt(model: KModel, k: number): { year: number; forecast: boolean } {
  const h = model.history;
  if (k >= model.todayK - 1e-9) {
    const { fromYear, growthPerYear } = model.forecast;
    return { year: fromYear + (Math.max(0, k - model.todayK) * 10 * Math.LN10) / Math.log(1 + growthPerYear), forecast: k > model.todayK + 1e-9 };
  }
  if (!h.length || k <= h[0].k) return { year: h[0]?.year ?? model.forecast.fromYear, forecast: false };
  const i = Math.max(1, h.findIndex(x => x.k > k));
  const a = h[i - 1], b = h[i], t = (k - a.k) / (b.k - a.k || 1);
  // deep time is read on a log scale of years ago, the recent past on a plain one
  const now = model.forecast.fromYear + 1;
  return { year: b.year < 1000 ? now - Math.exp(Math.log(now - a.year) + (Math.log(now - b.year) - Math.log(now - a.year)) * t) : a.year + (b.year - a.year) * t, forecast: false };
}

/** "12,000 BCE", "1 CE", "1950": rounded to what the estimate can bear. */
export function yearText(y: number): string {
  const ago = Math.abs(y - 2025);
  const step = ago > 1e6 ? 1e5 : ago > 1e5 ? 1e4 : ago > 12000 ? 1000 : ago > 3000 ? 100 : ago > 400 ? 50 : ago > 60 ? 10 : 1;
  const r = Math.round(y / step) * step;
  if (r < 0) return r <= -1e6 ? `${(-r / 1e6).toFixed(1)} million BCE` : `${(-r).toLocaleString('en-US')} BCE`;
  return r < 1000 ? `${Math.max(1, r)} CE` : r >= 10000 ? r.toLocaleString('en-US') : String(r);
}
