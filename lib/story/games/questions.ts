import funny from '@/data/news/funny.json';
import chronicle from '@/data/news/chronicle.json';
import vital from '@/data/timeline/vital.json';
import famous from '@/data/story/famous.json';
import bones from '@/data/story/bones.json';
import { CREATURES, lookAt } from '@/lib/life/food';
import { THINGS } from '@/lib/scale/things';
import { STORIES, type Tongue } from '@/lib/language/all';
import type { Engine } from '@/lib/engine';
import { storyFree } from '../free';
import { itemOf, recipeIndex } from '@/lib/recipe-index';

/* THE QUESTIONS OF THE EIGHT GAMES WITHOUT A CLOCK. One function for each: how many were right so far → the next question. They get harder
   slowly, and none of them has two right answers. */
export type StreakId = 'joke' | 'reverse' | 'famous' | 'when' | 'sudoku' | 'bigger' | 'bones' | 'hello';
export interface Opt { id: string; n: string; sub?: string; /** told once it was answered */ told?: string; item?: string; beast?: string }
export type Question =
  | { k: 'joke'; key: string; year: string; text: string; real: boolean; why?: string }
  | { k: 'pick'; key: string; top?: { have: string; makes: string }; bones?: string; opts: Opt[]; right: number }
  | { k: 'when'; key: string; item: string; n: string; year: number; slack: number }
  | { k: 'order'; key: string; items: (Opt & { year: number })[] }
  | { k: 'map'; key: string; hello: string; say: string; voice: string; n: string; at: readonly [number, number]; km: number };
export type Rnd = () => number;
const any = <T,>(a: readonly T[], r: Rnd): T => a[Math.floor(r() * a.length)];
const mix = <T,>(a: readonly T[], r: Rnd): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const num = (n: number) => Math.round(n).toLocaleString('en-US');
export const yearText = (y: number): string => (y < 0 ? `${num(-y)} BCE` : y < 1000 ? `${y} CE` : String(y));

const LINES = (funny.lines as { a: number; z: number; t: string }[]).filter(l => l.t.length < 150), NEWS = (chronicle.news as { y: number; s: string; t: string; d?: string }[]).filter(n => n.s === 'known' && n.y <= 2025 && n.t.length < 150 && n.t.length > 24);
export function jokeQuestion(n: number, r: Rnd, used: ReadonlySet<string>): Question {
  const real = r() < 0.5;
  if (real) { const a = any(NEWS.filter(x => !used.has(x.t)), r); return { k: 'joke', key: a.t, year: yearText(a.y), text: a.t, real, why: a.d }; }
  // the year of a joke is the year of some real news it fits, so that the year gives nothing away
  const fresh = LINES.filter(x => !used.has(x.t)), tight = fresh.filter(x => x.z - x.a < 120), l = any(n >= 10 && tight.length ? tight : fresh, r), y = NEWS.filter(x => x.y >= l.a && x.y <= l.z);
  return { k: 'joke', key: l.t, year: yearText(y.length ? any(y, r).y : Math.round(l.a + (l.z - l.a) * r())), text: l.t, real };
}

/** pairs the player could have made: both pieces and the thing are had */
export function reverseQuestion(n: number, r: Rnd, used: ReadonlySet<string>, engine: Engine): Question | null {
  const db = engine.db, ix = recipeIndex(db), had = engine.found.size < 20 && storyFree() ? new Set([...engine.found, ...db.nodes.slice(0, 900).map(x => x.id)]) : engine.found, have = mix([...had].slice(-1500), r);
  for (const id of have) {
    if (used.has(id)) continue; const at = ix.places([id])?.[0]; if (at === undefined) continue;
    const pair = ix.recipesOf(at).find(p => p.length === 2 && p[0] !== p[1] && p.every(q => had.has(q))); if (!pair) continue;
    const [a, b] = r() < 0.5 ? pair : [pair[1], pair[0]], need = itemOf(db, b)!, wrong: string[] = [], alike = n >= 5;
    for (const o of have) { const q = itemOf(db, o); if (!q || o === a || o === b || o === id || wrong.includes(o) || (q.cat === need.cat) !== alike || ix.find([a, o]) >= 0) continue; wrong.push(o); if (wrong.length === 2) break; }
    for (const o of have) { if (wrong.length === 2) break; if (o !== a && o !== b && o !== id && !wrong.includes(o) && ix.find([a, o]) < 0) wrong.push(o); }
    if (wrong.length < 2) return null;
    const opts = mix([b, ...wrong], r).map((o): Opt => ({ id: o, n: itemOf(db, o)!.n, item: o }));
    return { k: 'pick', key: id, top: { have: a, makes: id }, opts, right: opts.findIndex(o => o.id === b) };
  }
  return null;
}

type Person = [string, string, number, string, number, string]; const PEOPLE = famous as unknown as Person[];
export function famousQuestion(n: number, r: Rnd, used: ReadonlySet<string>): Question {
  const gap = Math.max(3, 11 - n * 0.7); for (;;) {
    const a = any(PEOPLE, r), rest = PEOPLE.filter(p => Math.abs(p[4] - a[4]) >= gap && Math.abs(p[4] - a[4]) < gap + 6); if (!rest.length) continue; const b = any(rest, r), key = [a[0], b[0]].sort().join('|'); if (used.has(key)) continue;
    const opts = [a, b].map((p): Opt => ({ id: p[0], n: p[0], sub: `${p[1]}, born ${yearText(p[2])}`, item: p[5] })); return { k: 'pick', key, opts, right: a[4] > b[4] ? 0 : 1 };
  }
}

interface Made { id: string; n: string; year: number }
const ROAD = (vital.vital as { id: string; year: number }[]).filter(v => v.year <= 2026);
const road = (engine: Engine): Made[] => ROAD.flatMap(v => { const q = itemOf(engine.db, v.id); return q ? [{ id: v.id, n: q.n, year: v.year }] : []; });
/** where a year stands on the bar, 0 to 1: every step to the left is ten times as long ago */
const FAR = Math.log10(3_400_000), NOW = 2060;
export const barAt = (y: number): number => 1 - (Math.log10(Math.max(1, NOW - y)) - 1.5) / (FAR - 1.5);
export const yearAt = (x: number): number => NOW - 10 ** ((1 - x) * (FAR - 1.5) + 1.5);
export function whenQuestion(n: number, r: Rnd, used: ReadonlySet<string>, engine: Engine): Question {
  const all = road(engine), q = any(all.filter(v => !used.has(v.id)), r) ?? any(all, r); return { k: 'when', key: q.id, item: q.id, n: q.n, year: q.year, slack: 0.125 - Math.min(1, n / 9) * 0.085 };
}
export function sudokuQuestion(n: number, r: Rnd, used: ReadonlySet<string>, engine: Engine): Question {
  const all = mix(road(engine), r), want = Math.min(6, 3 + Math.floor(n / 5)), part = Math.max(0.035, 0.13 - n * 0.008); let out: Made[] = [];
  for (let tries = 0; tries < 40; tries++) { out = []; for (const v of mix(all, r)) { if (out.every(o => Math.abs(barAt(o.year) - barAt(v.year)) > part)) out.push(v); if (out.length === want) break; } if (out.length === want && !used.has(out.map(o => o.id).sort().join())) break; }
  return { k: 'order', key: out.map(o => o.id).sort().join(), items: out.map(o => ({ ...o, item: o.id, told: yearText(o.year) })) };
}

const SIZED = THINGS.filter(t => t.kind !== 'tiny' || t.m > 1e-10);
export function biggerQuestion(n: number, r: Rnd, used: ReadonlySet<string>): Question {
  const [lo, hi] = n < 5 ? [300, 30_000] : n < 10 ? [10, 200] : [2, 9]; for (;;) {
    const a = any(SIZED, r), rest = SIZED.filter(t => { const k = Math.max(t.m / a.m, a.m / t.m); return k >= lo && k <= hi; }); if (!rest.length) continue; const b = any(rest, r), key = [a.id, b.id].sort().join('|'); if (used.has(key)) continue;
    return { k: 'pick', key, opts: [a, b].map((t): Opt => ({ id: t.id, n: t.n, told: t.s })), right: a.m > b.m ? 0 : 1 };
  }
}

export interface Bones { f: string; m: number[][]; r: number[]; h: number[]; k: number; n: number[]; c?: number[][]; l?: number[][][]; w?: number[][][]; t?: number[][] }
export const BONES = bones as unknown as Record<string, Bones>;
const BEASTS = Object.keys(BONES).filter(id => CREATURES.has(id) && lookAt(id));
export function bonesQuestion(n: number, r: Rnd, used: ReadonlySet<string>): Question {
  const id = any(BEASTS.filter(b => !used.has(b)), r) ?? any(BEASTS, r), f = BONES[id].f, family = (o: string) => BONES[o].f === f, plan = (o: string) => CREATURES.get(o)!.plan, rest = mix(BEASTS.filter(o => o !== id), r);
  // the same kind of body, but never the same body: then nobody could tell
  const body = JSON.stringify(BONES[id].m), near = rest.filter(o => family(o) && plan(o) !== plan(id) && JSON.stringify(BONES[o].m) !== body), far = rest.filter(o => !family(o)); const wrong: string[] = [];
  for (const o of n >= 5 ? [...near.slice(0, 2), ...far] : far) { if (wrong.length < 3 && (n >= 5 || wrong.every(w => BONES[w].f !== BONES[o].f) || wrong.length === 2)) wrong.push(o); }
  const opts = mix([id, ...wrong], r).map((o): Opt => ({ id: o, n: CREATURES.get(o)!.n, beast: o })); return { k: 'pick', key: id, bones: id, opts, right: opts.findIndex(o => o.id === id) };
}

/** how far two places are from each other, km */
export function distance(a: readonly [number, number], b: readonly [number, number]): number {
  const k = Math.PI / 180, d = Math.sin(((b[0] - a[0]) * k) / 2) ** 2 + Math.cos(a[0] * k) * Math.cos(b[0] * k) * Math.sin(((b[1] - a[1]) * k) / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(d)));
}
export function helloQuestion(n: number, r: Rnd, used: ReadonlySet<string>, tongues: readonly Tongue[]): Question {
  const all = tongues.filter(t => t.story && STORIES[t.story]?.hello), left = all.filter(t => !used.has(t.story)), t = any(left.length ? left : all, r), s = STORIES[t.story];
  return { k: 'map', key: t.story, hello: s.hello, say: s.say, voice: s.voice, n: t.n, at: t.p, km: 3000 - Math.min(1, n / 9) * 1800 };
}
