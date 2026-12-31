/* ONLINE RACE, the browser's side: one seat in one match. Asks the referee (/api/online) what is happening about once a second,
   keeps the start on the server's clock, and never touches the solo save. The seat lives in sessionStorage so a reload comes back to it.
   The number of things still to be made, and what a hint says, are worked out here, from what this player holds (lib/online/path.ts). */
import { alone, outcomeIn, pauseFor, pointsIn, type Player } from './crowd';
import type { Guide } from './guide';
import { FACE_MS, HINT_MS, hintSteps, rungById, SHELF, USUAL, worth, type Rung } from './ladder';
import { FIRST_TRIES, NEXT_TRIES, type Step } from './path';
import { cleanCard, record, type Card } from './record';

/** One thing that was done, in places of the catalogue (lib/online/server.ts reads them): [pieces…, what came of it], [what went from the full shelf]. */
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
  /** What is on the shelf now, each in its own place: whatever pushes something out takes the place of it. */
  have: readonly string[];
  /** The shelf is full: what would go next, and what went last (`n` counts them). */
  next: string | null;
  went: { id: string; n: number } | null;
  /** The face the other player makes, until then. */
  face: number | null;
  faceUntil: number;
  /** Time was up, and it was decided by who was closer. */
  timeUp: boolean;
  /** How many things this player has made. */
  made: number;
  /** What this race added to the points. */
  points: number;
  /** Races with this same person so far: mine, theirs, level. */
  series: { w: number; l: number; d: number };
  /** One whole way from the start of this race, for looking at afterwards. */
  way: readonly { made: string; pieces: readonly string[] }[];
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
  /** A race of three and more. Null: two. */
  crowd: Crowd | null;
}
export interface Crowd {
  /** this player's own number, and whether it is they who start the race */
  seat: number; host: boolean;
  /** so many fit; when it starts by itself, on this device's performance clock (null: not yet) */
  most: number; opensAt: number | null;
  players: readonly Player[];
  /** the others are still at it */
  on: boolean;
}
interface Wire {
  error?: string; match?: string; key?: string; status?: 'waiting' | 'playing' | 'done'; reason?: string | null; code?: string | null;
  target?: number | null; kit?: number[]; rung?: Rung['id']; round?: number; won?: boolean | null; theirs?: number; theirLeft?: number | null; quiet?: boolean; startsIn?: number | null; took?: number | null;
  them?: unknown; limit?: number; place?: number; of?: number; hints?: number; hintMine?: boolean | null; hintIn?: number | null; swapMine?: boolean; swapTheirs?: boolean; refused?: boolean;
  face?: number | null; faceFor?: number | null;
  crowd?: boolean; seat?: number; host?: boolean; most?: number; opensIn?: number | null; players?: Player[];
}
export type Send = (body: object) => Promise<Wire>;
/** A step that was uncovered. */
type Open = Step & { half: boolean };

const KEEP = 'evo.online.seat';
export const BENCH_KEEP = 'evo.online.bench';
const EVERY = 900;
const lobby = (error: string | null = null): Race => ({
  phase: 'lobby', code: null, target: null, rung: null, round: 1, kit: [], have: [], next: null, went: null, face: null, faceUntil: 0, timeUp: false, made: 0, points: 0, series: { w: 0, l: 0, d: 0 }, way: [], path: null, left: null, theirLeft: null, hints: [], hintAt: Infinity, hinted: 0, hintMine: false, swapMine: false, swapTheirs: false,
  startAt: 0, theirs: 0, quiet: false, won: null, gone: false, them: cleanCard(null), limit: 600_000, took: 0, offline: false, claiming: false, error, since: 0, seeking: false, crowd: null,
});
const SAY: Record<string, string> = {
  no_room: 'No room is open under that code. Check it, or ask for a new one.',
  begun: 'That race has begun already. Ask for the next one.',
  packed: 'That room is full.',
  full: 'Every seat is taken right now. Try again in a minute.',
  gone: 'That race has closed. Start a new one.',
  old: 'The game has been updated. Reload the page to race.',
  versions: 'One of you has an older copy of the game open. Reload the page on both computers, then try again.',
};
const sorry = (e?: string) => SAY[e ?? ''] ?? 'The race server did not answer. Check your connection and try again.';

/** Now and then the server never answers one call (its worker was just closing). The next one gets through, so the calls a race lives on do not wait long. */
const PATIENCE: Readonly<Record<string, number>> = { tick: 3000, claim: 4000, final: 4000 };
const post: Send = async body => {
  const r = await fetch('/api/online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(PATIENCE[(body as { op?: string }).op ?? ''] ?? 8000) });
  if (r.status >= 500) throw new Error(`online ${r.status}`);
  return r.json();
};

export class RaceClient {
  state: Race = lobby();
  private seat: { match: string; key: string; crowd?: true } | null = null;
  private over = false; // the referee has said the last word
  moves: Move[] = [];
  private guide: Guide | null = null;
  /** The target, the kit and everything made, as places in the catalogue. */
  private goal = -1;
  private kit: number[] = [];
  /** what is held, the oldest first; and the same as it lies on the shelf */
  private shelf = new Set<number>();
  private places: number[] = [];
  private plan: Step[] | null = null;
  private open: Open[] = [];
  private series = { w: 0, l: 0, d: 0 }; private counted = ''; // the last race that is in it, so that a reload of the result does not count it again
  private asked: Rung['id'] = USUAL;
  private basics = new Set<number>();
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

  /** `rung`: how long a race. */
  find = (rung: Rung['id'] = this.asked, crowd = !!this.state.crowd) => this.enter({ op: 'find', rung, crowd });
  room = (rung: Rung['id'] = this.asked, crowd = false) => this.enter({ op: 'room', rung, crowd });
  join = (code: string) => this.enter({ op: 'join', code: code.trim() });
  again = () => (this.seat ? this.enter({ op: 'again', ...this.seat }) : this.find());

  private async enter(body: { op: string } & Record<string, unknown>) {
    const turn = this.fresh();
    if (body.rung) this.asked = body.rung as Rung['id'];
    if (body.op !== 'again') this.series = { w: 0, l: 0, d: 0 };
    this.state = lobby(); this.set({ phase: 'asking', since: this.now(), seeking: body.op === 'find' });
    try {
      this.guide ??= await this.fetchGuide();
      if (turn !== this.turn) return;
      const t0 = this.now(), w = await this.send({ ...body, v: this.guide.v, card: this.card() });
      if (turn !== this.turn) { if (w.match) void this.send({ op: 'leave', match: w.match, key: w.key }).catch(() => {}); return; }
      if (w.error || !w.match || !w.key) { this.seat = null; this.keep(); this.state = lobby(sorry(w.error)); this.set({}); return; }
      this.seat = { match: w.match, key: w.key, ...(w.crowd && { crowd: true as const }) }; this.over = false;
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
  ask = () => { if (this.running() && this.now() >= this.state.hintAt) { this.set({ hintAt: this.now() + HINT_MS }); this.say('hint'); } };
  /** Offer to race for another item. */
  swap = () => { if (this.running() && this.state.round === 1 && !this.state.swapMine) { this.set({ swapMine: true }); this.say('swap'); } };
  private faced = -Infinity;
  /** Make a face at the other one; not more than one every two seconds. */
  makeFace = (face: number): boolean => { if (this.state.phase !== 'racing' || this.now() - this.faced < 2100) return false; this.faced = this.now(); this.say('face', { face }); return true; };
  /** The room is full enough: start (only whoever opened it). */
  start = () => { if (this.state.crowd?.host && this.state.phase === 'waiting') this.say('begin'); };
  private say(op: 'hint' | 'swap' | 'face' | 'begin', more: object = {}) {
    const turn = this.turn, t0 = this.now(); if (!this.seat || !this.guide) return;
    this.send({ op, ...this.seat, v: this.guide.v, ...more }).then(w => { if (turn === this.turn && !w.error) this.take(w, this.now() - t0); }, () => { if (turn === this.turn) this.set({ offline: true, ...(op === 'hint' ? { hintAt: this.now() } : op === 'swap' ? { swapMine: false } : {}) }); });
  }

  /** Put pieces together. Null: they make nothing (or it is not time for it). */
  combine = (...names: string[]): { id: string; isNew: boolean; /** the number went down by it */ closer: boolean; /** what had to go for it */ out: string | null } | null => {
    const g = this.guide; if (!g || !this.running()) return null;
    const pieces = names.map(g.at); if (!pieces.every(i => this.shelf.has(i))) return null;
    const made = g.make(pieces); if (made < 0) return null;
    const isNew = !this.shelf.has(made);
    const { left, went } = this.state; if (isNew) this.gain([...pieces, made]);
    return { id: g.id(made), isNew, closer: (this.state.left ?? 0) < (left ?? 0), out: this.state.went !== went ? this.state.went!.id : null };
  };

  /** Something new is on the shelf. When that is one too many, what is of least use goes. */
  private gain(move: Move) {
    const g = this.guide!, made = move[move.length - 1], claiming = made === this.goal; let { went } = this.state;
    this.moves.push(move); this.shelf.add(made); this.places.push(made); this.count(NEXT_TRIES);
    if (this.shelf.size > SHELF && !claiming) {
      const out = g.spare(this.goal, [...this.shelf], this.plan, new Set([...this.basics, made]));
      if (out >= 0) {
        const needed = this.plan?.some(s => g.pieces(s.row).includes(out));
        this.drop(out); this.moves.push([out]); went = { id: g.id(out), n: (went?.n ?? 0) + 1 };
        if (needed) this.count(NEXT_TRIES);
      }
    }
    this.set({ claiming, went, ...this.shown() });
    this.keep();
    if (claiming) this.loop(0);
  }

  /** It goes, and what came last takes its place, so that everything else stays where the eye left it. */
  private drop(out: number) { this.shelf.delete(out); const last = this.places.pop()!; this.places = this.places.map(i => (i === out ? last : i)); }
  /** Work the number out again from what is on the shelf; steps that were uncovered and are no longer on the way are replaced by others. */
  private count(tries: number) {
    this.plan = this.guide!.plan(this.goal, this.shelf, this.plan, tries);
    const by = new Map(this.plan?.map(p => [p.item, p.row])), stale = this.open.filter(o => !this.shelf.has(o.item) && !by.has(o.item)).length;
    this.open = this.open.filter(o => by.has(o.item)).map(o => ({ item: o.item, half: o.half, row: by.get(o.item)! })); // the way may make it out of something else now
    for (let i = 0; i < stale; i++) this.uncover();
  }
  /** One more step of the way, the next that is not uncovered yet: the plan lists first what can be made of what is held right now. The very last one is
   *  uncovered in two halves. */
  private uncover() {
    const next = this.plan?.find(p => !this.open.some(o => o.item === p.item && !o.half)); if (!next) return;
    const had = this.open.findIndex(o => o.item === next.item);
    if (had >= 0) this.open[had] = { ...next, half: false };
    else this.open.push({ ...next, half: next.item === this.goal });
  }
  private shown(): Pick<Race, 'left' | 'hints' | 'have' | 'next' | 'made'> {
    const g = this.guide!;
    const full = this.shelf.size >= SHELF, out = full ? g.spare(this.goal, [...this.shelf], this.plan, this.basics) : -1;
    const place = (o: Open) => this.plan!.findIndex(p => p.item === o.item); // what can be made now stands first
    return {
      made: this.made(), have: this.places.map(g.id), next: out >= 0 ? g.id(out) : null,
      left: this.plan?.length ?? null,
      hints: [...this.open].sort((a, b) => place(a) - place(b)).map(o => { const p = g.pieces(o.row), far = p.reduce((a, b) => (g.num(b) > g.num(a) ? b : a)); return { made: g.id(o.item), pieces: (o.half ? [far] : p).map(g.id), half: o.half }; }),
    };
  }

  /** The goal of this race (or of the second round) is known: lay out the shelf and count the way. */
  private begin(goal: number, kit: number[], moves: Move[], was?: { plan?: Step[] | null; open?: Open[] }) {
    const g = this.guide!;
    this.goal = goal; this.kit = kit; this.moves = moves; this.open = []; this.seen = 0; this.basics = new Set(g.start);
    this.shelf = new Set([...g.start, ...kit]); this.places = [...this.shelf];
    this.plan = g.plan(goal, this.shelf, null, FIRST_TRIES);
    const path = this.plan?.length ?? null, way = (this.plan ?? []).map(s => ({ made: g.id(s.item), pieces: g.pieces(s.row).map(g.id) }));
    for (const m of moves) if (m.length === 1) this.drop(m[0]); else { this.shelf.add(m[m.length - 1]); this.places.push(m[m.length - 1]); }
    if (was) { if (Array.isArray(was.plan)) this.plan = was.plan; if (Array.isArray(was.open)) this.open = was.open; } // after a reload: the way one was on, and what was uncovered of it
    if (moves.length || was) this.count(NEXT_TRIES);
    this.set({ target: g.id(goal), kit: kit.map(g.id), path, way, claiming: this.shelf.has(goal), hinted: 0, theirLeft: null, went: null, face: null, ...this.shown() });
  }
  /** How many things were made (what went does not count). */
  private made(): number { return this.moves.filter(m => m.length > 2).length; }

  /** After a reload: sit down again in the race this browser tab was in. */
  resume = async () => {
    if (this.seat || this.state.phase !== 'lobby') return;
    let k: { match: string; key: string; crowd?: true; v: string; round: number; goal: number; kit: number[]; moves: Move[]; plan?: Step[] | null; open?: Open[]; seen: number; series: Race['series']; counted?: string; asked: Rung['id'] } | null = null;
    try { k = JSON.parse(window.sessionStorage.getItem(KEEP) ?? 'null'); } catch { /* storage closed or broken: start from the lobby */ }
    if (!k?.match || !k.key || !Array.isArray(k.moves) || !Array.isArray(k.kit)) return;
    const turn = this.fresh(); this.seat = { match: k.match, key: k.key, ...(k.crowd && { crowd: true as const }) }; this.over = false; this.series = k.series ?? this.series; this.counted = k.counted ?? ''; this.asked = rungById(k.asked)?.id ?? USUAL;
    this.set({ phase: 'asking', since: this.now() });
    try {
      this.guide ??= await this.fetchGuide(); if (turn !== this.turn) return;
      if (this.guide.v !== k.v) throw new Error('old');
      if (k.goal >= 0) { this.begin(k.goal, k.kit, k.moves, k); this.seen = k.seen || 0; this.set({ round: k.round || 1, hinted: this.seen, ...this.shown() }); }
      this.loop(0);
    } catch (e) { if (turn === this.turn) { this.seat = null; this.keep(); this.state = lobby(sorry((e as Error).message)); this.set({}); } }
  };

  stop = () => { clearTimeout(this.timer); };

  private fresh() { clearTimeout(this.timer); this.bestTrip = Infinity; return ++this.turn; }
  private clearBench() { try { window.sessionStorage.removeItem(BENCH_KEEP); } catch { /* no storage */ } }

  private keep() {
    try {
      if (this.seat) window.sessionStorage.setItem(KEEP, JSON.stringify({ ...this.seat, v: this.guide?.v, round: this.state.round, goal: this.goal, kit: this.kit, series: this.series, counted: this.counted, asked: this.asked, moves: this.moves, plan: this.plan, open: this.open, seen: this.seen }));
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
      // the time is up: show the referee what was left to be made
      const over = !claim && this.state.phase === 'racing' && t0 >= this.state.startAt + this.state.limit && this.plan;
      try {
        const w = await this.send(claim ? { op: 'claim', ...this.seat, round, moves: this.moves } : over ? { op: 'final', ...this.seat, round, moves: this.moves, rest: over.map(s => [...this.guide!.pieces(s.row), s.item]) } : { op: 'tick', ...this.seat, made: this.made(), left: this.state.left });
        if (turn !== this.turn) return;
        if (w.error || w.refused) { this.fresh(); this.seat = null; this.keep(); this.state = lobby(sorry(w.error)); this.set({}); return; }
        this.take(w, this.now() - t0);
      } catch { if (turn !== this.turn) return; this.set({ offline: true }); }
      if (!this.over) this.loop(this.state.claiming ? 250 : this.pause());
    }, after);
  }

  /** In a crowd everybody asks less often, and least of all whoever has arrived and only watches. */
  private pause(): number { const c = this.state.crowd; return !c ? EVERY : this.state.phase === 'done' ? 3000 : pauseFor(c.players.length); }

  private take(w: Wire, trip: number) {
    if (w.match && w.key && this.seat && w.match !== this.seat.match) { this.seat = { match: w.match, key: w.key }; this.keep(); } // the referee has put two together who were both looking
    const round = w.round ?? 1;
    if (round < this.state.round) return; // an answer from before the item was changed
    const moved = round > this.state.round;
    if (moved) { this.bestTrip = Infinity; this.clearBench(); }
    if (w.target != null && (moved || this.goal !== w.target)) { this.state = { ...this.state, round }; this.begin(w.target, w.kit ?? [], []); this.keep(); }
    const p: Partial<Race> = { offline: false, code: w.code ?? null, rung: w.rung ?? null, round, theirs: w.theirs ?? 0, theirLeft: w.theirLeft ?? null, quiet: !!w.quiet, them: cleanCard(w.them), limit: w.limit ?? 600_000, swapMine: !!w.swapMine, swapTheirs: !!w.swapTheirs, series: this.series };
    const all = w.players?.map(x => ({ ...x, card: cleanCard(x.card) })), mine = all?.find(x => x.no === w.seat);
    if (all && mine) {
      const rest = all.filter(x => x !== mine && x.left !== null).map(x => x.left!);
      p.crowd = { seat: mine.no, host: !!w.host, most: w.most ?? all.length, opensAt: w.opensIn == null ? null : this.now() - trip / 2 + w.opensIn, players: all, on: w.status === 'playing' };
      p.theirLeft = rest.length ? Math.min(...rest) : null; p.swapTheirs = all.some(x => x !== mine && x.swap && !x.gone);
    }
    if (w.faceFor != null && w.faceFor < FACE_MS && w.face != null) { p.face = w.face; p.faceUntil = this.now() - trip / 2 + FACE_MS - w.faceFor; }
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
    if (all && mine && (w.status === 'done' || mine.took != null)) {
      this.over = w.status === 'done';
      const o = outcomeIn(all, mine), points = pointsIn(rungById(w.rung), all, mine);
      if (this.seat) record.add(o, this.seat.key, points, this.state.target);
      this.keep();
      Object.assign(p, { phase: 'done', won: o === 'd' ? null : o === 'w', gone: alone(all, mine), timeUp: mine.took == null, points, took: w.took ?? 0, claiming: false });
    } else if (w.status === 'done') {
      this.over = true;
      const o = w.won == null ? 'd' : w.won ? 'w' : 'l', left = w.reason === 'left', points = worth(rungById(w.rung), o, left);
      if (this.seat) record.add(o, this.seat.key, points, left ? null : this.state.target);
      if (this.seat && this.counted !== this.seat.match) { this.counted = this.seat.match; this.series = { ...this.series, [o]: this.series[o] + 1 }; }
      this.keep();
      Object.assign(p, { phase: 'done', won: w.won ?? null, gone: left, timeUp: w.reason === 'time', points, series: this.series, took: w.took ?? 0, claiming: false });
    }
    this.set(p);
  }
}
