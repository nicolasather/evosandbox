import { EVENTS, type WorldEvent } from '@/lib/kardashev/deep';
import { plain } from '@/lib/words/plain';
import { newsYear, type Entry } from '@/lib/news/chronicle';
import { ANIMALS } from '@/lib/kardashev/story';
import type { Animal, Beast, Fact, Kin, Place, Row } from '@/lib/kardashev/story';
import world from '@/data/earth/world.json';
import { metres } from './ground2d';

/* Something on the page that one can go and look at: where it is, when it was, and what to say there. Pure. */

export interface Visit {
  key: string; title: string; /** its own year, where the clock would only say "about" */ when?: string; /** where, in words */ at: string; p: readonly [number, number]; scene: string; text: string; more?: string;
  fig?: Place['f']; beast?: Beast & { n: string }; lines?: string[];
  /** nobody knows: a guess about times to come */ guess?: boolean;
  /** when it lived or lasted: the clock is turned into that time if it stands outside; the bar marks it */
  from?: number; to?: number;
  event?: WorldEvent;
  /** a real photograph of the place: its file on Wikimedia Commons, and what it shows */ pic?: { file: string; caption: string };
}
/** A drawing is made only where there is a size to show: an animal, a human or a measured thing beside a person. A place by itself is
    never drawn, since an invented view under its name would be taken for the place; one stays above it on the globe. */
export const draws = (v: Visit): boolean => !!(v.beast || v.fig);
/** Where the clock has to go: nowhere if it already stands in that time, else into it, close to its end, for that is where the story is. */
export function clockFor(v: Visit, now: number): number | null {
  if (v.from === undefined || v.to === undefined) return null; if (now >= v.from && now < v.to) return null;
  return now < v.from ? v.from + (v.to - v.from) * 0.05 : Math.max(v.from, v.to - Math.max(2, Math.min((v.to - v.from) * 0.3, (2026 - v.to) * 0.05)));
}
/** file on Commons, what the photograph shows, and one thing to know (tools/earth/cities.txt) */
const CITY_VIEWS = world.cityViews as unknown as Record<string, [string, string, string]>;
/** the photograph for a food chain or a food web (tools/earth/habitats.txt), if there is one */
export function habitatView(key: string): Visit['pic'] { const v = (world.habitatViews as unknown as Record<string, [string, string] | undefined>)[key]; return v && { file: v[0], caption: v[1] }; }
const GROUND: Record<WorldEvent['k'], string> = { eruption: 'ash', impact: 'lava', quake: 'town', wave: 'wave', flood: 'flood', lava: 'lava', freeze: 'ice', storm: 'night', drought: 'desert', fire: 'lava', field: 'night' };
export const ofFact = (f: Fact): Visit | null => (f.place ? { key: `f:${f.t}`, title: f.place.at, at: f.place.at, p: f.place.p, scene: f.place.s, text: plain(f.t), more: [plain(f.d), f.place.m].filter(Boolean).join(' ') || undefined, fig: f.place.f, guess: /^A guess/.test(f.t) || /^A guess/.test(f.d ?? '') || undefined, ...(f.y !== undefined ? { from: f.y, to: f.y + 1 } : {}) } : null);
export const ofEvent = (e: WorldEvent): Visit => ({ key: e.id, title: e.n, at: e.at, p: e.p, scene: GROUND[e.k], text: plain(e.t), more: plain(e.m), fig: e.f, guess: e.t.startsWith('A guess') || undefined, from: e.y, to: e.y + Math.max(1, Math.abs(2026 - e.y) * 0.004), event: e });
export const weight = (kg: number): string => (kg >= 1000 ? `${+(kg / 1000).toFixed(1)} tonnes` : kg >= 1 ? `${Math.round(kg)} kg` : `${Math.round(kg * 1000)} g`);
/** "2.9 m to the shoulder", and beside a person of 70 kg */
export function bodyLines(b: Beast): string[] {
  const [k, m] = b.s, out = [`${metres(m)} ${k === 's' ? 'to the shoulder' : k === 't' ? 'tall' : k === 'w' ? (b.shape === 'drone' ? 'wide' : 'from wing tip to wing tip') : 'long'}`];
  if (b.kg) out.push(`${weight(b.kg)}${b.kg >= 140 ? `, as much as ${Math.round(b.kg / 70).toLocaleString('en-US')} people` : ''}`); return out;
}
export const ofAnimal = (a: Animal): Visit => ({ key: `a:${a.n}`, title: a.n, at: a.where, p: a.p, scene: a.h ?? 'savanna', text: a.t, beast: a, lines: bodyLines(a), from: a.from, to: a.gone });
export const ofFuture = (a: Animal): Visit => ({ ...ofAnimal(a), key: `z:${a.n}`, guess: true });
export const ofKin = (k: Kin): Visit => ({ key: `k:${k.n}`, title: k.n, at: k.tag, p: k.p, scene: k.role === 'us' ? 'camp' : k.p[0] > 40 ? 'cave' : 'savanna', text: k.t, beast: k, lines: bodyLines(k), from: k.from, to: k.to ?? 2030 });
export function ofCity(r: Row, p: readonly [number, number], year: number): Visit {
  const view = CITY_VIEWS[r.value];
  return { key: `c:${r.value}`, title: r.value, at: r.value, p, scene: year > 1880 ? 'city' : 'town', text: `The largest city of its time: ${r.note}.`, more: view?.[2], pic: view && { file: view[0], caption: view[1] } };
}
/** What grows round a place, roughly: enough not to put an acacia into Manchester. In the ice age the cold reached much farther. */
export function landAt([lat, lon]: readonly [number, number], y: number): string {
  const a = Math.abs(lat), cold = y < -11700 ? 14 : 0, within = (s: number, n: number, w: number, e: number) => lat >= s && lat <= n && lon >= w && lon <= e;
  if (a + cold > 78 || lat < -62 || within(60, 84, -58, -20)) return 'ice'; if (a + cold > 62 && lat > 0) return 'snow';
  if (within(15, 33, -17, 60) || within(36, 46, 52, 78) || within(38, 46, 85, 108) || within(-31, -18, 118, 142) || within(-28, -17, 12, 20) || within(28, 38, -119, -108) || within(-27, -15, -76, -68)) return 'desert';
  if (within(-6, 6, 8, 30) || within(-14, 8, -78, -46) || within(-11, 22, 92, 155) || within(7, 21, -98, -77) || within(-26, -12, 43, 51)) return 'jungle';
  if (within(-35, 15, -17, 52) || within(-20, -11, 122, 146)) return 'savanna'; if (within(30, 52, -106, -94) || within(44, 52, 28, 62)) return 'field'; return a > 34 ? 'forest' : 'quiet';
}
const SCENE: Record<Entry['k'], (e: Entry) => string> = {
  people: e => (e.y < -10000 ? 'camp' : e.y > 1880 ? 'city' : 'town'), tech: e => (e.y < -10000 ? 'camp' : 'room'), science: e => (e.y < -5000 ? 'night' : /sky|star|comet|Sun|eclipse|Moon/.test(e.t) ? 'night' : 'room'),
  climate: e => (/^Fires|corals/.test(e.t) ? (/corals/.test(e.t) ? 'sea' : 'ash') : Math.abs(e.p[0]) > 62 ? 'ice' : /rain|flood|sea|hippo|swim/i.test(e.t) ? 'shore' : /dry|dust|drought|desert/i.test(e.t) ? 'desert' : /cold|ice|snow|frozen|winter|freez/i.test(e.t) ? 'snow' : landAt(e.p, e.y)),
  disaster: e => (/from space/i.test(e.t) ? 'lava' : /after the snow, the rain/i.test(e.t) ? 'flood' : /volcano|erupt|ash|caldera|mountain/i.test(`${e.t} ${e.d}`) ? 'ash' : /wave|flood|storm|hurricane|cyclone/i.test(e.t) ? 'storm' : 'town'), animal: e => (/whale|coral|\bturtle|\bfish\b(?! for)|river dolphin|the sea has/i.test(e.t) ? 'sea' : landAt(e.p, e.y)),
};
/** A story of the world news: the animal or the event it is about, when the Earth tab knows it, else the place itself. */
export function ofEntry(e: Entry): Visit {
  const beast = e.beast ? ANIMALS.find(a => a.n === e.beast) : undefined; if (beast) return ofAnimal(beast);
  const ev = e.k === 'disaster' || e.k === 'climate' ? EVENTS.find(q => q.y === e.y && Math.abs(q.p[0] - e.p[0]) < 3) : undefined; if (ev) return ofEvent(ev);
  return { key: `n:${e.id}`, title: e.at, at: e.at, p: e.p, scene: SCENE[e.k](e), when: newsYear(e.y), text: e.t, more: e.d, guess: e.s === 'guess' || undefined, from: e.y, to: e.y + Math.max(1, Math.abs(2026 - e.y) * 0.004) };
}
