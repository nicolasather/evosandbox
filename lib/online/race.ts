/* ONLINE RACE, the browser's side: one seat in one match. Asks the referee (/api/online) what is happening about once a second,
   keeps the start on the server's clock, and never touches the solo save. The seat lives in sessionStorage so a reload comes back to it.
   The number of things still to be made, and what a hint says, are worked out here, from what this player holds (lib/online/path.ts). */
import type { Guide } from './guide';
import { hintSteps, type Rung } from './ladder';
import { FIRST_TRIES, NEXT_TRIES, type Step } from './path';
import { cleanCard, record, type Card } from './record';

/** What was put together, and what came of it: places in the catalogue, the thing made last. */
export type Move = number[];
export type Phase = 'lobby' | 'asking' | 'waiting' | 'racing' | 'done';
/** One uncovered step: put these together. `half`: one of the pieces is kept back (it is the very last step). */
export interface Hint { made: string; pieces: readonly string[]; half: boolean }
export interface Race {
  phase: Phase;
  /** Room code to hand to a friend, while waiting in a private room. */
  code: string | null;
  /** What is to be made. Null until both sit down. */
  target: string | null;
  rung: Rung['id'] | null;
  /** 2 once both have agreed on another item. */
  round: number;
  /** What both were handed at the start on top of the four pieces. */
  kit: readonly string[];
  have: readonly string[];
  /** The minimum path from the start of this race, and from what this player holds now. */
  path: number | null;
  left: number | null;
  /** The other player's number, as their browser counts it. */
  theirLeft: number | null;
  /** Hints that are still of use, the newest last. */
  hints: readonly Hint[];
  /** From when on this player may ask for the next one, on this device's performance clock. */
  hintAt: number;
  /** How many hints there have been, and whether this player asked for the last one. */
  hinted: number;
  hintMine: boolean;
  swapMine: boolean;
  swapTheirs: boolean;
  /** The start, on this device's performance clock. */
  startAt: number;
  theirs: number;
  /** The other player has not been heard from for a few seconds. */
  quiet: boolean;
  /** Null once it is over: a draw. */
  won: boolean | null;
  gone: boolean;
  /** What the other player brought: wins, draws, losses, scale. */
  them: Card;
  /** How long a race lasts at most, ms. */
  limit: number;
  took: number;
  /** The referee could not be reached at the last try. */
  offline: boolean;
  /** This player has made it and is waiting for the referee's word. */
  claiming: boolean;
  error: string | null;
  /** When this player began to look for somebody, on this device's performance clock. */
  since: number;
  /** Looking for anybody at all (not a room, not a friend's code). */
  seeking: boolean;
}
interface Wire {
  error?: string; match?: string; key?: string; status?: 'waiting' | 'playing' | 'done'; reason?: string | null; code?: string | null;
  target?: number | null; kit?: number[]; rung?: Rung['id']; round?: number; won?: boolean | null; theirs?: number; theirLeft?: number | null; quiet?: boolean; startsIn?: number | null; took?: number | null;
  them?: unknown; limit?: number; place?: number; of?: number; hints?: number; hintMine?: boolean | null; hintIn?: number | null; swapMine?: boolean; swapTheirs?: boolean; refused?: boolean;
}
export type Send = (body: object) => Promise<Wire>;
/** A step that was uncovered. */
type Open = Step & { half: boolean };

const KEEP = 'evo.online.seat';
export const BENCH_KEEP = 'evo.online.bench';
const EVERY = 900;
const lobby = (error: string | null = null): Race => ({
  phase: 'lobby', code: null, target: null, rung: null, round: 1, kit: [], have: [], path: null, left: null, theirLeft: null, hints: [], hintAt: Infinity, hinted: 0, hintMine: false, swapMine: false, swapTheirs: false,
  startAt: 0, theirs: 0, quiet: false, won: null, gone: false, them: cleanCard(null), limit: 600_000, took: 0, offline: false, claiming: false, error, since: 0, seeking: false,
});
const SAY: Record<string, string> = {
  no_room: 'No room is open under that code. Check it, or ask for a new one.',
  full: 'Every seat is taken right now. Try again in a minute.',
  gone: 'That race has closed. Start a new one.',
  old: 'The game has been updated. Reload the page to race.',
  versions: 'One of you has an older copy of the game open. Reload the page on both computers, then try again.',
};
const sorry = (e?: string) => SAY[e ?? ''] ?? 'The race server did not answer. Check your connection and try again.';

const post: Send = async body => {
  const r = await fetch('/api/online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (r.status >= 500) throw new Error(`online ${r.status}`);
  return r.json();
};

export class RaceClient {
  state: Race = lobby();
  private seat: { match: string; key: string } | null = null;
  moves: Move[] = [];
  private guide: Guide | null = null;
  /** The target, the kit and everything made, as places in the catalogue. */
  private goal = -1;
  private kit: number[] = [];
  private shelf = new Set<number>();
  private plan: Step[] | null = null;
  private open: Open[] = [];
  /** How many hints of this round have been worked out. */
  private seen = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Raised whenever the seat changes, so an answer to an older question is dropped. */
  private turn = 0;
  private bestTrip = Infinity;
  private subs = new Set<() => void>();

  constructor(private fetchGuide: () => Promise<Guide>, private send: Send = post, private now: () => number = () => performance.now(), private card: () => Card = () => cleanCard(null)) {}

  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.state;
  private set(p: Partial<Race>) { this.state = { ...this.state, ...p }; this.subs.forEach(f => f()); }

  find = () => this.enter({ op: 'find' });
  /** `rung`: how hard; left out, anything may come. */
  room = (rung?: Rung['id']) => this.enter({ op: 'room', rung });
  join = (code: string) => this.enter({ op: 'join', code: code.trim() });
  again = () => (this.seat ? this.enter({ op: 'again', ...this.seat }) : this.find());

  private async enter(body: { op: string } & Record<string, unknown>) {
    const turn = this.fresh();
    this.state = lobby(); this.set({ phase: 'asking', since: this.now(), seeking: body.op === 'find' });
    try {
      this.guide ??= await this.fetchGuide();
      if (turn !== this.turn) return;
      const t0 = this.now(), w = await this.send({ ...body, v: this.guide.v, card: this.card() });
      if (turn !== this.turn) { if (w.match) void this.send({ op: 'leave', match: w.match, key: w.key }).catch(() => {}); return; }
      if (w.error || !w.match || !w.key) { this.seat = null; this.keep(); this.state = lobby(sorry(w.error)); this.set({}); return; }
      this.seat = { match: w.match, key: w.key };
      this.goal = -1; this.moves = [];
      this.clearBench();
      this.take(w, this.now() - t0);
      this.keep();
      this.loop();
    } catch { if (turn === this.turn) { this.seat = null; this.keep(); this.state = lobby(sorry()); this.set({}); } }
  }

  /** Give up the seat and go back to the start of the tab. */
  leave = () => {
    const seat = this.seat, over = this.state.phase === 'done';
    if (seat && this.state.phase === 'racing') record.add('l', seat.key);
    this.fresh(); this.seat = null; this.keep();
    this.state = lobby(); this.set({});
    if (seat && !over) void this.send({ op: 'leave', ...seat }).catch(() => {});
  };

  /** How this hand stands among everybody's in the warm-up. Null: nobody can say (no seat, no answer, a referee that does not know yet). */
  pace = async (ms: number): Promise<{ place: number; of: number } | null> => {
    if (!this.seat || this.state.phase !== 'waiting') return null;
    try { const w = await this.send({ op: 'pace', ...this.seat, ms: Math.round(ms) }); return w.place && w.of && w.place <= w.of ? { place: w.place, of: w.of } : null; } catch { return null; }
  };

  /** Is anything to be done at the bench right now? */
  private running(): boolean { const s = this.state, t = this.now(); return s.phase === 'racing' && !s.claiming && t >= s.startAt && t < s.startAt + s.limit; }

  /** Ask for a hint: both players get one. */
  ask = () => { if (this.running() && this.now() >= this.state.hintAt) { this.set({ hintAt: this.now() + 30_000 }); this.say('hint'); } };
  /** Offer to race for another item. */
  swap = () => { if (this.running() && this.state.round === 1 && !this.state.swapMine) { this.set({ swapMine: true }); this.say('swap'); } };
  private say(op: 'hint' | 'swap') {
    const turn = this.turn, t0 = this.now(); if (!this.seat || !this.guide) return;
    this.send({ op, ...this.seat, v: this.guide.v }).then(w => { if (turn === this.turn && !w.error) this.take(w, this.now() - t0); }, () => { if (turn === this.turn) this.set(op === 'hint' ? { hintAt: this.now(), offline: true } : { swapMine: false, offline: true }); });
  }

  /** Every craft so far, by name: the pieces, then what they made (for the bench after a reload). */
  crafts = (): string[][] => this.moves.map(m => m.map(this.guide!.id));

  /** Put pieces together. Null: they make nothing (or it is not time for it). */
  combine = (...names: string[]): { id: string; isNew: boolean } | null => {
    const g = this.guide; if (!g || !this.running()) return null;
    const pieces = names.map(g.at); if (!pieces.every(i => this.shelf.has(i))) return null;
    const made = g.make(pieces); if (made < 0) return null;
    const isNew = !this.shelf.has(made), id = g.id(made);
    if (isNew) {
      this.moves.push([...pieces, made]); this.shelf.add(made);
      this.count(NEXT_TRIES);
      const claiming = made === this.goal;
      this.set({ have: [...this.state.have, id], claiming, ...this.shown() });
      this.keep();
      if (claiming) this.loop(0);
    }
    return { id, isNew };
  };

  /** Work the number out again from what is on the shelf; steps that were uncovered and are no longer on the way are replaced by others. */
  private count(tries: number) {
    this.plan = this.guide!.plan(this.goal, this.shelf, this.plan, tries);
    const on = new Set(this.plan?.map(p => p.item)), stale = this.open.filter(o => !this.shelf.has(o.item) && !on.has(o.item)).length;
    this.open = this.open.filter(o => on.has(o.item));
    for (let i = 0; i < stale; i++) this.uncover();
  }
  /** One more step of the way, the next that is not uncovered yet. The very last one is uncovered in two halves. */
  private uncover() {
    const next = this.plan?.find(p => !this.open.some(o => o.item === p.item && !o.half)); if (!next) return;
    const had = this.open.findIndex(o => o.item === next.item);
    if (had >= 0) this.open[had] = { ...next, half: false };
    else this.open.push({ ...next, half: next.item === this.goal });
  }
  private shown(): Pick<Race, 'left' | 'hints'> {
    const g = this.guide!;
    return {
      left: this.plan?.length ?? null,
      hints: this.open.map(o => { const p = g.pieces(o.row), far = p.reduce((a, b) => (g.num(b) > g.num(a) ? b : a)); return { made: g.id(o.item), pieces: (o.half ? [far] : p).map(g.id), half: o.half }; }),
    };
  }

  /** The goal of this race (or of the second round) is known: lay out the shelf and count the way. */
  private begin(goal: number, kit: number[], moves: Move[]) {
    const g = this.guide!;
    this.goal = goal; this.kit = kit; this.moves = moves; this.open = []; this.seen = 0;
    this.shelf = new Set([...g.start, ...kit]);
    this.plan = g.plan(goal, this.shelf, null, FIRST_TRIES);
    const path = this.plan?.length ?? null;
    for (const m of moves) this.shelf.add(m[m.length - 1]);
    if (moves.length) this.count(NEXT_TRIES);
    const have = [...g.start, ...kit, ...moves.map(m => m[m.length - 1])].map(g.id);
    this.set({ target: g.id(goal), kit: kit.map(g.id), have, path, claiming: this.shelf.has(goal), hinted: 0, theirLeft: null, ...this.shown() });
  }

  /** After a reload: sit down again in the race this browser tab was in. */
  resume = async () => {
    if (this.seat || this.state.phase !== 'lobby') return;
    let k: { match: string; key: string; v: string; round: number; goal: number; kit: number[]; moves: Move[]; open: Open[]; seen: number } | null = null;
    try { k = JSON.parse(window.sessionStorage.getItem(KEEP) ?? 'null'); } catch { /* storage closed or broken: start from the lobby */ }
    if (!k?.match || !k.key || !Array.isArray(k.moves) || !Array.isArray(k.kit)) return;
    const turn = this.fresh(); this.seat = { match: k.match, key: k.key };
    this.set({ phase: 'asking', since: this.now() });
    try {
      this.guide ??= await this.fetchGuide(); if (turn !== this.turn) return;
      if (this.guide.v !== k.v) throw new Error('old');
      if (k.goal >= 0) { this.begin(k.goal, k.kit, k.moves); this.open = Array.isArray(k.open) ? k.open.filter(o => this.plan?.some(p => p.item === o.item)) : []; this.seen = k.seen || 0; this.set({ round: k.round || 1, hinted: this.seen, ...this.shown() }); }
      this.loop(0);
    } catch (e) { if (turn === this.turn) { this.seat = null; this.keep(); this.state = lobby(sorry((e as Error).message)); this.set({}); } }
  };

  stop = () => { clearTimeout(this.timer); };

  private fresh() { clearTimeout(this.timer); this.bestTrip = Infinity; return ++this.turn; }
  private clearBench() { try { window.sessionStorage.removeItem(BENCH_KEEP); } catch { /* no storage */ } }

  private keep() {
    try {
      if (this.seat) window.sessionStorage.setItem(KEEP, JSON.stringify({ ...this.seat, v: this.guide?.v, round: this.state.round, goal: this.goal, kit: this.kit, moves: this.moves, open: this.open, seen: this.seen }));
      else window.sessionStorage.removeItem(KEEP);
    } catch { /* no storage: a reload loses the seat, nothing else */ }
  }

  private loop(after = EVERY) {
    clearTimeout(this.timer);
    const turn = this.turn;
    this.timer = setTimeout(async () => {
      if (turn !== this.turn || !this.seat) return;
      const t0 = this.now(), { round } = this.state;
      const claim = this.state.claiming && this.state.phase !== 'asking' && t0 >= this.state.startAt;
      try {
        const w = await this.send(claim ? { op: 'claim', ...this.seat, round, moves: this.moves } : { op: 'tick', ...this.seat, made: this.moves.length, left: this.state.left });
        if (turn !== this.turn) return;
        if (w.error || w.refused) { this.fresh(); this.seat = null; this.keep(); this.state = lobby(sorry(w.error)); this.set({}); return; }
        this.take(w, this.now() - t0);
      } catch { if (turn !== this.turn) return; this.set({ offline: true }); }
      if (this.state.phase !== 'done') this.loop(this.state.claiming ? 250 : EVERY);
    }, after);
  }

  private take(w: Wire, trip: number) {
    const round = w.round ?? 1;
    if (round < this.state.round) return; // an answer from before the item was changed
    const moved = round > this.state.round;
    if (moved) { this.bestTrip = Infinity; this.clearBench(); }
    if (w.target != null && (moved || this.goal !== w.target)) { this.state = { ...this.state, round }; this.begin(w.target, w.kit ?? [], []); this.keep(); }
    const p: Partial<Race> = { offline: false, code: w.code ?? null, rung: w.rung ?? null, round, theirs: w.theirs ?? 0, theirLeft: w.theirLeft ?? null, quiet: !!w.quiet, them: cleanCard(w.them), limit: w.limit ?? 600_000, swapMine: !!w.swapMine, swapTheirs: !!w.swapTheirs };
    if (w.startsIn != null && trip < this.bestTrip) { // the quickest answer tells the server's clock best
      this.bestTrip = trip;
      p.startAt = this.now() - trip / 2 + w.startsIn;
    }
    if (w.hintIn != null) { const at = this.now() - trip / 2 + w.hintIn; if (!(Math.abs(at - this.state.hintAt) < 500)) p.hintAt = at; }
    const given = w.hints ?? 0;
    if (given > this.seen && this.plan) {
      for (; this.seen < given; this.seen++) for (let i = hintSteps(this.plan.length, p.theirLeft ?? null); i > 0; i--) this.uncover();
      Object.assign(p, { hinted: given, hintMine: !!w.hintMine }, this.shown());
      this.keep();
    }
    if (w.status === 'waiting') p.phase = 'waiting';
    if (w.status === 'playing') p.phase = 'racing';
    if (w.status === 'done') {
      if (this.seat) record.add(w.won == null ? 'd' : w.won ? 'w' : 'l', this.seat.key);
      Object.assign(p, { phase: 'done', won: w.won ?? null, gone: w.reason === 'left', took: w.took ?? 0, claiming: false });
    }
    this.set(p);
  }
}
