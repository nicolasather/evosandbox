import type { KState } from './index';

/* What each stage of civilization LOOKS like on the model. Two kinds:
     - levels: 0..1 amounts driven by how much of an era the player holds (lights, farms, ice...);
     - landmarks: a structure that appears when the player crafts one of its items. Making the item lays the first stone: the
       structure is then BUILT by the scale itself, and is finished when the civilization is big enough to own it
       (a Dyson sphere at Type II, by definition).
   To make a new item visible, add its id to a landmark here (and, for a new shape, a builder in components/kardashev/scene.ts). */

export interface Levels { ice: number; fire: number; farm: number; city: number; industry: number; electric: number; network: number; future: number; /** Type I to Type II: how far the civilization has spread over the solar system */ system: number }

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export function levelsOf(s: KState): Levels {
  const e = (id: string) => s.share[id] ?? 0;
  return {
    ice: c01(1 - (e('origins') + e('fire') + e('settlement')) / 2.4),
    fire: c01(e('origins') * 0.35 + e('fire') * 0.65),
    farm: c01(e('settlement') * 0.25 + e('agriculture') * 0.75),
    city: c01(e('settlement') * 0.05 + e('civilization') * 0.25 + e('trade') * 0.05 + e('metallurgy') * 0.15 + e('industry') * 0.25 + e('computing') * 0.25),
    industry: c01(e('industry')),
    electric: c01(e('industry') * 0.12 + e('electric') * 0.58 + e('computing') * 0.2 + e('network') * 0.1),
    network: c01(e('computing') * 0.35 + e('network') * 0.65),
    future: c01(s.frontier),
    system: c01(s.k - 1),
  };
}

export type LandmarkId = 'station' | 'elevator' | 'ring' | 'solar' | 'moon' | 'mars' | 'swarm' | 'sphere' | 'ringworld';
export interface Landmark { id: LandmarkId; label: string; items: readonly string[]; /** K at which it is finished */ doneAt: number }
export const LANDMARKS: readonly Landmark[] = [
  { id: 'station', label: 'Space station', items: ['international_space_station', 'space_station'], doneAt: 0 },
  { id: 'elevator', label: 'Space elevator', items: ['space_elevator'], doneAt: 0.85 },
  { id: 'solar', label: 'Orbital solar power', items: ['space_based_solar_power_station', 'orbital_solar_collector_swarm', 'solar_power_satellite', 'space_based_solar_power'], doneAt: 1 },
  { id: 'ring', label: 'Orbital ring', items: ['orbital_ring'], doneAt: 1 },
  { id: 'moon', label: 'Lunar industry', items: ['lunar_industrial_complex', 'lunar_mass_driver', 'moon_based_observatory', 'lunar_oxygen_factory'], doneAt: 1 },
  { id: 'mars', label: 'Living Mars', items: ['terraforming_system', 'mars_industrial_settlement', 'mars_greenhouse_network'], doneAt: 1.2 },
  { id: 'swarm', label: 'Dyson swarm', items: ['dyson_swarm_collector', 'dyson_cloud', 'dyson_bubble'], doneAt: 1.8 },
  { id: 'sphere', label: 'Dyson sphere', items: ['dyson_sphere'], doneAt: 2 },
  { id: 'ringworld', label: 'Ringworld', items: ['ringworld'], doneAt: 2 },
];

const FROM = 0.73;
/** How much of each landmark stands: absent when its item was never made; from 4% to 100% as K grows. */
export function landmarksOf(found: Pick<ReadonlySet<string>, 'has'>, k: number): Map<LandmarkId, number> {
  const out = new Map<LandmarkId, number>();
  for (const l of LANDMARKS) if (l.items.some(i => found.has(i))) out.set(l.id, l.doneAt <= FROM ? 1 : Math.max(0.04, c01((k - FROM) / (l.doneAt - FROM))));
  return out;
}

const SIGNS: [keyof Levels, number, string][] = [
  ['network', 0.12, 'No satellites'], ['electric', 0.06, 'No electric light'], ['industry', 0.08, 'No factories'], ['city', 0.12, 'No cities'], ['farm', 0.12, 'No farms'], ['fire', 0.3, 'No fire'],
];
/** What the world of `then` does not have yet, seen from `now`: the newest things first. */
export function missingFrom(then: KState, now: KState): string[] {
  const a = levelsOf(then), b = levelsOf(now);
  const out = SIGNS.filter(([l, at]) => a[l] < at && b[l] >= at).map(s => s[2]);
  if (a.ice > 0.45 && b.ice < 0.2) out.push('Ice covers the north');
  return out;
}
