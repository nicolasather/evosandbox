/* THE DAILY ITEM — one item a day, the same for everybody, changed at 00:00 UTC, made from the four pieces. Only the first try of a day is ranked.
   The numbers of it, and the player's own side: one run, kept in this browser. The referee (lib/online/server.ts) checks the crafts and holds the clock;
   without it the day is played all the same and counts here only. */
import type { Guide } from './guide';
import { SHELF } from './ladder';
import { FIRST_TRIES, NEXT_TRIES, type Step } from './path';
import { BENCH_KEEP, type Move } from './race';

export const FROM = 6, TO = 12;
export const LIMIT_MS = 20 * 60_000, FULL = 1000, LEAST = 100, EXTRA = 40;
const DAY_MS = 86_400_000, FIRST_DAY = Date.UTC(2027, 0, 1) / DAY_MS;
export const dayOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);
export const nextDayIn = (ms: number): number => DAY_MS - (ms % DAY_MS);
/** `list`: places in the catalogue, in the order of the days; -1 where an item has left it since. */
export function itemOfDay(list: readonly number[], day: string): number {
  const n = Date.parse(`${day}T00:00:00Z`) / DAY_MS - FIRST_DAY; if (!Number.isInteger(n) || !list.length) return -1;
  for (let i = 0; i < list.length; i++) { const t = list[(((n + i) % list.length) + list.length) % list.length]; if (t >= 0) return t; }
  return -1;
}
/** 1,000, less 40 for each craft too many and one for each second, never under 100; nothing once the time is over. */
export const scoreOf = (ms: number, over: number): number | null => (ms > LIMIT_MS ? null : Math.max(LEAST, FULL - EXTRA * Math.max(0, over) - Math.floor(ms / 1000)));

export interface DailyRow { place: number; tag: string; score: number; took: number; made: number; face: string | null; me: boolean }
export interface DailyView { day: string; done: boolean; score: number | null; took: number | null; made: number | null; players: number; place: number | null; top: DailyRow[] }
type Answer = Partial<DailyView> & { begun?: boolean; ago?: number; error?: string };
export interface Daily {
  phase: 'closed' | 'ready' | 'asking' | 'playing' | 'done';
  day: string; target: string | null; /** crafts of the shortest way that is known */ path: number; left: number | null;
  have: readonly string[]; next: string | null; made: number;
  /** the start, on Date's clock */ startAt: number;
  /** this player's own result; `score` null: not made in time */ score: number | null; took: number; won: boolean;
  /** made for the board: false when the referee was not there at the start, or when this was not the first try */ ranked: boolean;
  view: DailyView | null; way: readonly { made: string; pieces: readonly string[] }[];
}
interface Kept { day: string; startAt: number; moves: Move[]; ranked: boolean; done: boolean; won: boolean; took: number; score: number | null }
const ID = 'evo.daily.id', KEEP = 'evo.daily.run';
const closed = (): Daily => ({ phase: 'closed', day: '', target: null, path: 0, left: null, have: [], next: null, made: 0, startAt: 0, score: null, took: 0, won: false, ranked: false, view: null, way: [] });
export type Post = (body: Record<string, unknown>) => Promise<unknown>;
const post: Post = async body => { const r = await fetch('/api/online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(6000) }); if (!r.ok) throw new Error(`online ${r.status}`); return r.json(); };
const read = (k: string): string | null => { try { return window.localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => { try { if (v === null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, v); } catch { /* it lasts this visit */ } };
export const dailyId = (): string | null => read(ID);

/** Shaped like a race (`state`, `combine`), so that the bench of the races serves here too (components/online/RaceBoard.tsx). */
export class DailyRun {
  state: Daily = closed();
  private goal = -1;
  private shelf = new Set<number>();
  private places: number[] = [];
  private moves: Move[] = [];
  private plan: Step[] | null = null;
  private guide: Guide | null = null;
  private subs = new Set<() => void>();
  constructor(private fetchGuide: () => Promise<Guide>, private onDay: (day: string) => void, private face: () => string | null = () => null, private send: Post = post, private now: () => number = () => Date.now()) {}
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.state;
  private set(p: Partial<Daily>) { this.state = { ...this.state, ...p }; this.subs.forEach(f => f()); }
  private kept(): Kept | null { try { const k = JSON.parse(read(KEEP) ?? 'null') as Kept | null; return k && typeof k.day === 'string' && Array.isArray(k.moves) && typeof k.startAt === 'number' ? k : null; } catch { return null; } }
  private keep() { const s = this.state; write(KEEP, JSON.stringify({ day: s.day, startAt: s.startAt, moves: this.moves, ranked: s.ranked, done: s.phase === 'done', won: s.won, took: s.took, score: s.score } satisfies Kept)); }

  /** What today asks for. Nothing is sent. A run that was broken off by a reload goes on. */
  look = async () => {
    if (this.state.phase === 'playing' || this.state.phase === 'asking') return;
    try { this.guide ??= await this.fetchGuide(); } catch { return; }
    if (['playing', 'asking'].includes(this.get().phase)) return;
    const g = this.guide, day = dayOf(this.now()), k = this.kept(), on = k && !k.done && this.now() - k.startAt < LIMIT_MS, of = on || k?.day === day ? k!.day : day;
    if (this.state.phase === 'done' && this.state.day === of) return;
    const goal = itemOfDay(g.daily, of); if (goal < 0) { this.set(closed()); return; }
    this.lay(of, goal);
    if (k && of === k.day) {
      for (const m of k.moves) if (m.length === 1) this.drop(m[0]); else if (!this.shelf.has(m[m.length - 1])) { this.shelf.add(m[m.length - 1]); this.places.push(m[m.length - 1]); }
      this.moves = k.moves; this.count(FIRST_TRIES);
      this.set({ startAt: k.startAt, ranked: k.ranked, won: k.won, took: k.took, score: k.score, ...this.shown() });
      if (k.done) { this.set({ phase: 'done' }); if (k.ranked) void this.board(); }
      else if (on) this.set({ phase: 'playing' });
      else { this.set({ phase: 'playing' }); this.finish(false); }
    }
  };
  private lay(day: string, goal: number) {
    const g = this.guide!; this.goal = goal; this.moves = []; this.shelf = new Set(g.start); this.places = [...g.start]; this.plan = g.plan(goal, this.shelf, null, FIRST_TRIES);
    const way = (this.plan ?? []).map(s => ({ made: g.id(s.item), pieces: g.pieces(s.row).map(g.id) }));
    this.state = { ...closed(), phase: 'ready', day, target: g.id(goal), path: Math.min(g.num(goal), way.length || 99), way }; this.set(this.shown());
  }
  /** "Play": the first try of a day asks the referee to start the clock. */
  play = async () => {
    try { window.sessionStorage.removeItem(BENCH_KEEP); } catch { /* no storage */ }
    const g = this.guide, s = this.state; if (!g || (s.phase !== 'ready' && s.phase !== 'done')) return;
    const today = dayOf(this.now()), first = s.phase === 'ready' || s.day !== today; if (s.day !== today || s.phase === 'done') this.lay(today, itemOfDay(g.daily, today));
    if (!first) { this.set({ phase: 'playing', startAt: this.now(), ranked: false }); this.keep(); return; }
    this.set({ phase: 'asking' }); let startAt = this.now(), ranked = false, over: Answer | null = null;
    try {
      let id = dailyId(); if (!id) { id = crypto.randomUUID(); write(ID, id); }
      const a = await this.send({ op: 'day_start', id, v: g.v }) as Answer;
      if (a.begun && a.day === today) { if (a.done) over = a; else { ranked = true; startAt = this.now() - Math.max(0, a.ago ?? 0); } }
    } catch { /* played here only */ }
    if (!ranked) startAt = this.now();
    this.set({ phase: 'playing', startAt, ranked }); if (over) this.seen(over); this.keep();
  };
  combine = (...names: string[]): { id: string; isNew: boolean; closer: boolean; out: string | null } | null => {
    const g = this.guide; if (!g || this.state.phase !== 'playing' || this.now() - this.state.startAt > LIMIT_MS) return null;
    const p = names.map(g.at); if (!p.every(i => this.shelf.has(i))) return null; const made = g.make(p); if (made < 0) return null;
    const isNew = !this.shelf.has(made), { left } = this.state; let out: string | null = null;
    if (isNew) {
      this.moves.push([...p, made]); this.shelf.add(made); this.places.push(made); this.count(NEXT_TRIES);
      if (this.shelf.size > SHELF && made !== this.goal) { const x = g.spare(this.goal, [...this.shelf], this.plan, new Set([...g.start, made])); if (x >= 0) { this.drop(x); this.moves.push([x]); out = g.id(x); this.count(NEXT_TRIES); } }
      this.set(this.shown()); this.keep(); if (made === this.goal) this.finish(true);
    }
    return { id: g.id(made), isNew, closer: (this.state.left ?? 0) < (left ?? 0), out };
  };
  private drop(out: number) { this.shelf.delete(out); const last = this.places.pop()!; this.places = this.places.map(i => (i === out ? last : i)); }
  private count(tries: number) { this.plan = this.guide!.plan(this.goal, this.shelf, this.plan, tries); }
  private shown(): Partial<Daily> { const g = this.guide!, out = this.shelf.size >= SHELF ? g.spare(this.goal, [...this.shelf], this.plan, new Set(g.start)) : -1; return { have: this.places.map(g.id), next: out >= 0 ? g.id(out) : null, left: this.plan?.length ?? null, made: this.moves.filter(m => m.length > 2).length }; }
  /** Time is up, or "Give up". */
  stop = () => { if (this.state.phase === 'playing') this.finish(false); };
  private finish(won: boolean) {
    const s = this.state, took = Math.min(LIMIT_MS, Math.max(0, this.now() - s.startAt)), score = won ? scoreOf(took, s.made - s.path) : null;
    this.set({ phase: 'done', won, took, score }); this.keep(); this.onDay(s.day); if (s.ranked) void this.hand();
  }
  private async hand() {
    const s = this.state; try { this.seen(await this.send({ op: 'day_done', id: dailyId(), v: this.guide!.v, day: s.day, moves: s.won ? this.moves : null, face: this.face() }) as Answer, true); } catch { this.set({ view: null }); }
  }
  board = async () => { const id = dailyId(); if (id && this.state.day) try { this.seen(await this.send({ op: 'day_view', id, day: this.state.day }) as Answer); } catch { /* the board is not there just now */ } };
  private seen(a: Answer, mine = false) { if (a.error || !Array.isArray(a.top) || a.day !== this.state.day) return; this.set({ view: a as DailyView, ...(mine && a.score ? { score: a.score, took: a.took ?? this.state.took } : {}) }); if (mine) this.keep(); }
  /** Takes every result of this browser off the boards. */
  forget = async () => { const id = dailyId(); if (!id) return; await this.send({ op: 'day_forget', id }); write(ID, null); this.set({ view: null, ranked: false }); this.keep(); };
}
