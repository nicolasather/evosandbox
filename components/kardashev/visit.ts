import type { WorldEvent } from '@/lib/kardashev/deep';
import type { Animal, Beast, Fact, Kin, Place, Row } from '@/lib/kardashev/story';
import { metres } from './ground2d';

/* Something on the page that one can go and look at: where it is, when it was, and what to say there. Pure. */

export interface Visit {
  key: string; title: string; /** where, in words */ at: string; p: readonly [number, number]; scene: string; text: string; more?: string;
  fig?: Place['f']; beast?: Beast & { n: string }; lines?: string[];
  /** nobody knows: a guess about times to come */ guess?: boolean;
  /** when it lived or lasted: the clock is turned into that time if it stands outside; the bar marks it */
  from?: number; to?: number;
  event?: WorldEvent;
}
/** Where the clock has to go: nowhere if it already stands in that time, else into it, close to its end, for that is where the story is. */
export function clockFor(v: Visit, now: number): number | null {
  if (v.from === undefined || v.to === undefined) return null; if (now >= v.from && now < v.to) return null;
  return now < v.from ? v.from + (v.to - v.from) * 0.05 : Math.max(v.from, v.to - Math.max(2, Math.min((v.to - v.from) * 0.3, (2026 - v.to) * 0.05)));
}
const GROUND: Record<WorldEvent['k'], string> = { eruption: 'ash', impact: 'lava', quake: 'town', wave: 'wave', flood: 'flood', lava: 'lava', freeze: 'ice', storm: 'night', drought: 'desert', fire: 'lava', field: 'night' };
export const ofFact = (f: Fact): Visit | null => (f.place ? { key: `f:${f.t}`, title: f.place.at, at: f.place.at, p: f.place.p, scene: f.place.s, text: f.t, more: [f.d, f.place.m].filter(Boolean).join(' ') || undefined, fig: f.place.f, guess: /^A guess/.test(f.t) || /^A guess/.test(f.d ?? '') || undefined, ...(f.y !== undefined ? { from: f.y, to: f.y + 1 } : {}) } : null);
export const ofEvent = (e: WorldEvent): Visit => ({ key: e.id, title: e.n, at: e.at, p: e.p, scene: GROUND[e.k], text: e.t, more: e.m, fig: e.f, guess: e.t.startsWith('A guess') || undefined, from: e.y, to: e.y + Math.max(1, Math.abs(2026 - e.y) * 0.004), event: e });
export const weight = (kg: number): string => (kg >= 1000 ? `${+(kg / 1000).toFixed(1)} tonnes` : kg >= 1 ? `${Math.round(kg)} kg` : `${Math.round(kg * 1000)} g`);
/** "2.9 m to the shoulder", and beside a person of 70 kg */
export function bodyLines(b: Beast): string[] {
  const [k, m] = b.s, out = [`${metres(m)} ${k === 's' ? 'to the shoulder' : k === 't' ? 'tall' : k === 'w' ? (b.shape === 'drone' ? 'wide' : 'from wing tip to wing tip') : 'long'}`];
  if (b.kg) out.push(`${weight(b.kg)}${b.kg >= 140 ? `, as much as ${Math.round(b.kg / 70).toLocaleString('en-US')} people` : ''}`); return out;
}
export const ofAnimal = (a: Animal): Visit => ({ key: `a:${a.n}`, title: a.n, at: a.where, p: a.p, scene: a.h ?? 'savanna', text: a.t, beast: a, lines: bodyLines(a), from: a.from, to: a.gone });
export const ofFuture = (a: Animal): Visit => ({ ...ofAnimal(a), key: `z:${a.n}`, guess: true });
export const ofKin = (k: Kin): Visit => ({ key: `k:${k.n}`, title: k.n, at: k.tag, p: k.p, scene: k.role === 'us' ? 'camp' : k.p[0] > 40 ? 'cave' : 'savanna', text: k.t, beast: k, lines: bodyLines(k), from: k.from, to: k.to ?? 2030 });
export const ofCity = (r: Row, p: readonly [number, number], year: number): Visit => ({ key: `c:${r.value}`, title: r.value, at: r.value, p, scene: year > 1880 ? 'city' : 'town', text: `The largest city of its time: ${r.note}.`, more: year < 1800 ? 'A city that size needs grain from far away, and somebody who keeps count of it.' : 'More people live here than lived on the whole Earth for most of our history.' });
