import file from '@/data/news/funny.json';
import type { WorldEvent } from '@/lib/kardashev/deep';

/* THE FUNNY SIDE OF THE NEWS (owner, 30/12/2026). Three kinds: jokes that run between the headlines and fit the year; a remark after an alarm; and lines
   about the player's own bench. They are never written into the feed, never claim a real event; the notice page says that they are jokes. Where people died nothing
   is made fun of: such an alarm has its facts and no more. Pure; the words are in data/news/funny.json, most of them from tools/news/funny.txt. */

export interface Joke { a: number; z: number; c: string; t: string }
/** what an alarm can look like: the Earth's own ways, animals that are where they should not be, something in the sky, and people */
type Kind = WorldEvent['k'] | 'herd' | 'sky' | 'just';
/** Something that has the whole band to itself. A great event of the Earth (it can be gone to), or a little one made up for the time in between. */
export interface AlarmNews { id: string; k: Kind; y: number; n: string; at: string; t: string; /** made up */ guess?: boolean }
interface Small { a: number; z: number; k: Kind; n: string; at: string; t: string }
const F = file as unknown as { lines: Joke[]; small: Small[]; alerts: Record<Kind, string[]>; bench: Record<BenchGag, string[]> };
export type BenchGag = 'idle' | 'fails' | 'streak';
export const JOKES: readonly Joke[] = F.lines;

const mark = (s: string): number => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h >>> 0; };

/** The n-th joke that fits the year: every one of them once before any comes again. */
export function jokeAt(year: number, n: number, seed = 0): Joke | null {
  const pool = JOKES.filter(j => j.a <= year && year <= j.z); if (!pool.length) return null;
  return [...pool].sort((p, q) => mark(`${seed}${p.t}`) - mark(`${seed}${q.t}`))[n % pool.length];
}

/** One that fits the year and has not been told yet, also when the years move on between two of them. When all are told it begins again. `told` is written to. */
export function freshJoke(year: number, told: Set<string>, seed = 0): Joke | null {
  const pool = JOKES.filter(j => j.a <= year && year <= j.z); let left = pool.filter(j => !told.has(j.t));
  if (!left.length) { for (const j of pool) told.delete(j.t); left = pool; }
  const j = left.reduce<Joke | null>((a, b) => (!a || mark(`${seed}${b.t}`) < mark(`${seed}${a.t}`) ? b : a), null); if (j) told.add(j.t); return j;
}

/** events of written times that hurt nobody, or hardly: only these may be smiled at */
const HARMLESS: ReadonlySet<number> = new Set([232, 1859, 1908, 1912, 2010, 2013]);
export const mayJoke = (e: Pick<AlarmNews, 'y' | 'guess'>): boolean => !!e.guess || e.y < -3000 || e.y > 2025 || HARMLESS.has(e.y);
export const remarkOn = (e: AlarmNews, n: number): string | null => { const l = F.alerts[e.k]; return mayJoke(e) && l?.length ? l[(mark(e.id) + n) % l.length] : null; };
export const benchLine = (g: BenchGag, n: number): string => F.bench[g][n % F.bench[g].length];

/** What the alarm is called, for the red label */
export const ALARM: Readonly<Record<Kind, string>> = { eruption: 'Eruption', lava: 'Lava', impact: 'Impact', quake: 'Earthquake', wave: 'Giant wave', flood: 'Flood', freeze: 'Deep freeze', storm: 'Storm', drought: 'Drought', fire: 'Heat', field: 'Strange lights', herd: 'Animals at large', sky: 'In the sky', just: 'Just in' };
export const SMALL: readonly Small[] = F.small;
/** A little alarm for a quiet time in that year, one that has not been told. */
export function smallAlarm(year: number, told: ReadonlySet<string>, seed: number): AlarmNews | null {
  const pool = SMALL.filter(s => s.a <= year && year <= s.z && !told.has(`small:${s.n}`)).sort((p, q) => mark(`${seed}${p.n}`) - mark(`${seed}${q.n}`)), s = pool[0];
  return s ? { id: `small:${s.n}`, k: s.k, y: year, n: s.n, at: s.at, t: s.t, guess: true } : null;
}
/** The same, and when all that fit the year have been told they begin again. `told` is written to. */
export function freshAlarm(year: number, told: Set<string>, seed: number): AlarmNews | null {
  const e = smallAlarm(year, told, seed); if (e) return e; for (const s of SMALL) if (s.a <= year && year <= s.z) told.delete(`small:${s.n}`); return smallAlarm(year, told, seed + 1);
}

/** What the Earth did between two looks at the clock, the last one first. */
export const between = (events: readonly WorldEvent[], from: number, to: number): WorldEvent[] => events.filter(e => e.y > from && e.y <= to).sort((a, b) => b.y - a.y);

/* ── the bench ── */
export interface BenchWatch { made: number; failed: number; /** tries in vain since the last find */ vain: number; /** finds without a try in vain */ row: number; /** when something was last done, ms */ at: number; told: number }
export const watchBench = (made: number, failed: number, now: number): BenchWatch => ({ made, failed, vain: 0, row: 0, at: now, told: now });
const QUIET_MS = 150_000, APART_MS = 100_000;
/** One look at the bench: what is there to say about it, if anything. */
export function lookAtBench(w: BenchWatch, made: number, failed: number, now: number): { w: BenchWatch; gag: BenchGag | null } {
  const found = made - w.made, vain = failed - w.failed; let next = w;
  if (made < w.made) return { w: watchBench(made, failed, now), gag: null };
  if (found || vain) next = { ...w, made, failed, at: now, vain: found ? 0 : w.vain + vain, row: vain ? 0 : w.row + found };
  if (now - next.told < APART_MS) return { w: next, gag: null };
  const gag: BenchGag | null = found && next.row >= 5 ? 'streak' : next.vain >= 8 ? 'fails' : now - next.at > QUIET_MS ? 'idle' : null;
  return gag ? { w: { ...next, told: now, vain: gag === 'fails' ? 0 : next.vain, row: gag === 'streak' ? 0 : next.row, at: gag === 'idle' ? now : next.at }, gag } : { w: next, gag };
}
