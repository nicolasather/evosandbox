import file from '@/data/kardashev/rules.json';
import { isFrontier, yearText, type KModel } from './index';

/* WHAT THE SCALE DOES TO THE GAME (owner, 23/12/2026):
     - horizon: a civilization cannot make things from too far ahead of it;
     - milestones: each 0.1 of the scale brings a few essentials by itself;
     - reserved: a few items only the scale can bring (the Dyson sphere, at Type II).
   Pure: the engine asks, this answers. All numbers live in data/kardashev/rules.json. */

export interface Milestone { k: number; name: string; items: readonly string[] }
export interface TimeLock {
  /** the scale at which it opens */
  opensAt: number;
  now: number;
  reserved: boolean;
  message: string;
}
/** Only what the rules need to know about an item. */
export interface Dated { id: string; n: string; ds?: number; state?: unknown }

const points = file.horizon.points as [number, number][];
const RESERVED = new Map(Object.entries(file.reserved).filter((e): e is [string, number] => typeof e[1] === 'number'));
const EPS = 1e-9;

/** The latest year a civilization at `k` can make things from. Infinity past the last point. */
export function horizonAt(k: number): number {
  const last = points[points.length - 1];
  if (k >= last[0]) return Infinity;
  const i = Math.max(1, points.findIndex(p => p[0] > k));
  const [a, ya] = points[i - 1], [b, yb] = points[i];
  return ya + (yb - ya) * Math.max(0, (k - a) / (b - a));
}
/** The scale at which things from `year` open. */
export function scaleFor(year: number): number {
  if (year <= points[0][1]) return 0;
  for (let i = 1; i < points.length; i++) { const [a, ya] = points[i - 1], [b, yb] = points[i]; if (year <= yb) return a + ((b - a) * (year - ya)) / (yb - ya || 1); }
  return points[points.length - 1][0];
}
export const reservedAt = (id: string): number | undefined => RESERVED.get(id);
export const reservedIds = (): string[] => [...RESERVED.keys()];

const up = (k: number, digits: number) => (Math.ceil(k * 10 ** digits - 1e-7) / 10 ** digits).toFixed(digits);

export function timeLock(node: Dated, k: number): TimeLock | null {
  if (node.state) return null;
  const r = RESERVED.get(node.id);
  if (r !== undefined) return { opensAt: r, now: k, reserved: true, message: `This cannot be made by hand. It comes by itself when your civilization reaches ${up(r, 1)} on the Kardashev scale.` };
  if (typeof node.ds !== 'number' || node.ds <= horizonAt(k)) return null;
  const at = scaleFor(node.ds);
  return { opensAt: at, now: k, reserved: false, message: `Too early. This belongs to ${yearText(node.ds)}, and your world stands at ${k.toFixed(3)}. It opens at ${up(at, 3)}.` };
}

/** Every milestone up to `k`, lists from the file and automatic ones in between, oldest first. */
export function milestonesUpTo(k: number): Milestone[] {
  const out: Milestone[] = [];
  const n = Math.floor((k + EPS) / file.step);
  for (let i = 1; i <= n; i++) { const at = Math.round(i * file.step * 1000) / 1000; out.push(file.milestones.find(m => Math.abs(m.k - at) < EPS) ?? { k: at, name: `Scale ${at.toFixed(1)}`, items: [] }); }
  return out;
}
export function nextMilestone(k: number): Milestone {
  const at = Math.round((Math.floor((k + EPS) / file.step) + 1) * file.step * 1000) / 1000;
  return file.milestones.find(m => Math.abs(m.k - at) < EPS) ?? { k: at, name: `Scale ${at.toFixed(1)}`, items: [] };
}

/** What a milestone gives this player: its own list, or the automatic choice. Items already held are left out. */
export function giftsOf(m: Milestone, model: KModel & { why: ReadonlyMap<string, { opens: number }> }, nodes: Pick<ReadonlyMap<string, Dated>, 'get' | 'has'>, held: ReadonlySet<string>): string[] {
  if (m.items.length) return m.items.filter(id => nodes.has(id) && !held.has(id));
  const limit = horizonAt(m.k);
  const future = m.k > model.todayK;
  // the few that open the most, best first; the catalogue is far too long to sort for that
  const best: { id: string; opens: number }[] = [];
  for (const i of model.items.values()) {
    if (i.itemClass === 'non_civilization' || isFrontier(i.itemClass) !== future || i.key || held.has(i.id) || RESERVED.has(i.id)) continue;
    const n = nodes.get(i.id); if (!n || (n.ds ?? 0) > limit) continue;
    const opens = model.why.get(i.id)?.opens ?? 0; let at = best.length;
    while (at > 0 && (best[at - 1].opens - opens || i.id.localeCompare(best[at - 1].id)) < 0) at--;
    if (at < file.automatic) { best.splice(at, 0, { id: i.id, opens }); if (best.length > file.automatic) best.pop(); }
  }
  return best.map(i => i.id);
}

/** The highest scale the present catalogue can reach: items that only open above it cannot count. */
export function reachable(model: KModel): number {
  let k = model.maxK;
  for (const [id, at] of [...RESERVED].sort((a, b) => b[1] - a[1])) { const g = model.gain.get(id) ?? 0; if (k - g < at) k -= g; }
  return k;
}
