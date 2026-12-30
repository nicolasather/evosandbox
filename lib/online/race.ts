/* ONLINE RACE, the browser's side: one seat in one match. Asks the referee (/api/online) what is happening about once a second,
   keeps the start on the server's clock, and never touches the solo save. The seat lives in sessionStorage so a reload comes back to it. */
import { makes, START, TARGET, type Move } from './arena';
import { cleanCard, record, type Card } from './record';

export type Phase = 'lobby' | 'asking' | 'waiting' | 'racing' | 'done';
export interface Race {
  phase: Phase;
  /** Room code to hand to a friend, while waiting in a private room. */
  code: string | null;
  target: string;
  have: readonly string[];
  /** The start, on this device's performance clock. */
  startAt: number;
  theirs: number;
  /** The other player has not been heard from for a few seconds. */
  quiet: boolean;
  /** Null once it is over: a draw. */
  won: boolean | null;
  left: boolean;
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
  target?: string; won?: boolean | null; theirs?: number; quiet?: boolean; startsIn?: number | null; took?: number | null;
  them?: unknown; limit?: number; place?: number; of?: number;
}
export type Send = (body: object) => Promise<Wire>;

const KEEP = 'evo.online.seat';
export const BENCH_KEEP = 'evo.online.bench';
const EVERY = 900;
const lobby = (error: string | null = null): Race => ({
  phase: 'lobby', code: null, target: TARGET, have: START, startAt: 0, theirs: 0, quiet: false, won: null, left: false, them: cleanCard(null), limit: 600_000, took: 0, offline: false, claiming: false, error, since: 0, seeking: false,
});
const SAY: Record<string, string> = {
  no_room: 'No room is open under that code. Check it, or ask for a new one.',
  full: 'Every seat is taken right now. Try again in a minute.',
  gone: 'That race has closed. Start a new one.',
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
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** Raised whenever the seat changes, so an answer to an older question is dropped. */
  private turn = 0;
  private bestTrip = Infinity;
  private subs = new Set<() => void>();

  constructor(private send: Send = post, private now: () => number = () => performance.now(), private card: () => Card = () => cleanCard(null)) {}

  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f); }; };
  get = () => this.state;
  private set(p: Partial<Race>) { this.state = { ...this.state, ...p }; this.subs.forEach(f => f()); }

  find = () => this.enter({ op: 'find' });
  room = () => this.enter({ op: 'room' });
  join = (code: string) => this.enter({ op: 'join', code: code.trim() });
  again = () => (this.seat ? this.enter({ op: 'again', ...this.seat }) : this.find());

  private async enter(body: { op: string } & Record<string, unknown>) {
    const turn = this.fresh();
    this.state = lobby(); this.set({ phase: 'asking', since: this.now(), seeking: body.op === 'find' });
    const t0 = this.now();
    try {
      const w = await this.send({ ...body, card: this.card() });
      if (turn !== this.turn) { if (w.match) void this.send({ op: 'leave', match: w.match, key: w.key }).catch(() => {}); return; }
      if (w.error || !w.match || !w.key) { this.seat = null; this.state = lobby(sorry(w.error)); this.set({}); return; }
      this.seat = { match: w.match, key: w.key };
      this.moves = [];
      try { window.sessionStorage.removeItem(BENCH_KEEP); } catch { /* no storage */ }
      this.keep();
      this.take(w, this.now() - t0);
      this.loop();
    } catch { if (turn === this.turn) { this.seat = null; this.state = lobby(sorry()); this.set({}); } }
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

  /** Put two pieces together. Null: they make nothing (or it is not time yet). */
  combine = (a: string, b: string): { id: string; isNew: boolean } | null => {
    const s = this.state;
    if (s.phase !== 'racing' || s.claiming || this.now() < s.startAt || this.now() >= s.startAt + s.limit || !s.have.includes(a) || !s.have.includes(b)) return null;
    const id = makes(a, b);
    if (!id) return null;
    const isNew = !s.have.includes(id);
    if (isNew) {
      this.moves.push([a, b, id]);
      this.set({ have: [...s.have, id], claiming: id === s.target });
      this.keep();
      if (id === s.target) this.loop(0);
    }
    return { id, isNew };
  };

  /** After a reload: sit down again in the race this browser tab was in. */
  resume = () => {
    if (this.seat || this.state.phase !== 'lobby') return;
    try {
      const k = JSON.parse(window.sessionStorage.getItem(KEEP) ?? 'null') as { match: string; key: string; moves: Move[] } | null;
      if (!k?.match || !k.key || !Array.isArray(k.moves)) return;
      this.seat = { match: k.match, key: k.key };
      this.moves = k.moves;
      const have = [...START, ...k.moves.map(m => m[2])];
      this.fresh();
      this.set({ phase: 'asking', have, claiming: have.includes(TARGET), since: this.now() });
      this.loop(0);
    } catch { /* storage closed or broken: start from the lobby */ }
  };

  stop = () => { clearTimeout(this.timer); };

  private fresh() { clearTimeout(this.timer); this.bestTrip = Infinity; return ++this.turn; }

  private keep() {
    try {
      if (this.seat) window.sessionStorage.setItem(KEEP, JSON.stringify({ ...this.seat, moves: this.moves }));
      else window.sessionStorage.removeItem(KEEP);
    } catch { /* no storage: a reload loses the seat, nothing else */ }
  }

  private loop(after = EVERY) {
    clearTimeout(this.timer);
    const turn = this.turn;
    this.timer = setTimeout(async () => {
      if (turn !== this.turn || !this.seat) return;
      const t0 = this.now();
      const claim = this.state.claiming && this.state.phase !== 'asking' && t0 >= this.state.startAt;
      try {
        const w = await this.send(claim ? { op: 'claim', ...this.seat, moves: this.moves } : { op: 'tick', ...this.seat, made: this.moves.length });
        if (turn !== this.turn) return;
        if (w.error) { this.fresh(); this.seat = null; this.keep(); this.state = lobby(sorry(w.error)); this.set({}); return; }
        this.take(w, this.now() - t0);
      } catch { if (turn !== this.turn) return; this.set({ offline: true }); }
      if (this.state.phase !== 'done') this.loop(this.state.claiming ? 250 : EVERY);
    }, after);
  }

  private take(w: Wire, trip: number) {
    const p: Partial<Race> = { offline: false, code: w.code ?? null, target: w.target ?? TARGET, theirs: w.theirs ?? 0, quiet: !!w.quiet, them: cleanCard(w.them), limit: w.limit ?? 600_000 };
    if (w.startsIn != null && trip < this.bestTrip) { // the quickest answer tells the server's clock best
      this.bestTrip = trip;
      p.startAt = this.now() - trip / 2 + w.startsIn;
    }
    if (w.status === 'waiting') p.phase = 'waiting';
    if (w.status === 'playing') p.phase = 'racing';
    if (w.status === 'done') {
      if (this.seat) record.add(w.won == null ? 'd' : w.won ? 'w' : 'l', this.seat.key);
      Object.assign(p, { phase: 'done', won: w.won ?? null, left: w.reason === 'left', took: w.took ?? 0, claiming: false });
    }
    this.set(p);
  }
}
