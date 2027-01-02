/* The online referee: draws what is raced for, checks what is claimed, and lets the database decide the rest (supabase/online).
   Runs in the Supabase edge function; tools/online/dev-server.ts runs the same code on this computer. */
import { LADDER, rungById, SHELF, USUAL } from './ladder';
import { FACES } from './faces';
import { itemOfDay } from './daily';
import { headStart } from './path';
import { cleanCard } from './record';
import type { Book } from './table';

export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;
/** The book of a version of the catalogue; null when there is none under that name. */
export type Books = (v: string) => Promise<Book | null>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, VERSION = /^[0-9a-f]{12}$/, DAY = /^20\d\d-(0\d|1[0-2])-([0-2]\d|3[01])$/;
const bad = { status: 400, body: { error: 'bad_request' } }, old = { status: 200, body: { error: 'old' } };

export interface Goal { t: number; n: number; rung: string; s: number; kit: number[] }

/** What two players will race for: any item of the length that was asked for, and the kit both get. */
export function draw(book: Book, asked: unknown, dice: () => number = Math.random): Goal {
  const rung = rungById(asked) ?? rungById(USUAL)!; let k = LADDER.indexOf(rung); while (!book.size(k)) k = (k + 1) % LADDER.length;
  const t = book.pick(k, dice()), left = book.leftOf(t), kit = left ? headStart(book, t, left) : [];
  return { t, n: book.num[t], rung: LADDER[k].id, s: LADDER[k].minutes * 60, kit };
}

/** What a seat did, one after the other. [pieces…, what they made]; [what went from the full shelf]. */
export type Move = readonly number[];
/** Is this a real way from what was handed out to what is held at the end, with never more than fits on the shelf? Returns the shelf, or null. */
export function shelfAfter(book: Book, goal: Pick<Goal, 't' | 'kit'>, moves: unknown): Set<number> | null {
  if (!Array.isArray(moves) || moves.length > 900) return null;
  const have = new Set([...book.start, ...goal.kit]);
  for (const m of moves) {
    if (!Array.isArray(m) || !m.length || m.length > 6 || !m.every(x => Number.isInteger(x) && x >= 0)) return null;
    if (m.length === 2) return null;
    if (m.length === 1) { if (book.start.includes(m[0]) || !have.delete(m[0])) return null; continue; }
    if (have.size > SHELF) return null;
    const made = m[m.length - 1] as number;
    const pieces = m.slice(0, -1) as number[]; if (!pieces.every(p => have.has(p)) || !book.has(pieces, made)) return null;
    have.add(made);
  }
  return have;
}
/** The referee asks before it names a winner. */
export function provesGoal(book: Book, goal: Pick<Goal, 't' | 'kit'>, moves: unknown): boolean { return !!shelfAfter(book, goal, moves)?.has(goal.t); }
/** Time is up: how many crafts were still to be made? The player shows how it would have gone on; every craft of that has to be one. Null: not shown. */
export function provesLeft(book: Book, goal: Pick<Goal, 't' | 'kit'>, moves: unknown, rest: unknown): number | null {
  const have = shelfAfter(book, goal, moves); if (!have || !Array.isArray(rest) || rest.length > 400) return null;
  for (const m of rest) {
    if (!Array.isArray(m) || m.length < 3 || m.length > 6 || !m.every(x => Number.isInteger(x) && x >= 0)) return null;
    const pieces = m.slice(0, -1) as number[]; if (!pieces.every(p => have.has(p)) || !book.has(pieces, m[m.length - 1])) return null;
    have.add(m[m.length - 1]);
  }
  return have.has(goal.t) ? rest.length : null;
}

export async function referee(text: string, rpc: Rpc, books: Books): Promise<{ status: number; body: unknown }> {
  if (text.length > 80_000) return bad;
  let q: Record<string, unknown>;
  try { q = JSON.parse(text); } catch { return bad; }
  if (!q || typeof q !== 'object') return bad;
  const seat = { p_match: q.match, p_key: q.key };
  const seated = typeof q.match === 'string' && UUID.test(q.match) && typeof q.key === 'string' && UUID.test(q.key);
  const ask = async (fn: string, args: Record<string, unknown>) => ({ status: 200, body: await rpc(fn, args) });
  const book = async (v: unknown) => (typeof v === 'string' && VERSION.test(v) ? books(v) : null);
  /** three and more have rows and functions of their own (supabase/online/0007_crowd.sql) */
  const crowd = q.crowd === true, of = (f: string) => (crowd ? `online_crowd_${f}` : `online_${f}`);
  const p_card = cleanCard(q.card), whole = (x: unknown) => (Number.isInteger(x) ? x as number : null);
  switch (q.op) {
    case 'find': { const b = await book(q.v); return b ? ask(crowd ? 'online_crowd_find' : 'online_find', { p_goal: draw(b, q.rung), p_v: q.v, p_card }) : old; }
    case 'room': { const b = await book(q.v); return b ? ask(crowd ? 'online_crowd_room' : 'online_room', { p_goal: draw(b, q.rung), p_v: q.v, p_card }) : old; }
    case 'join': return typeof q.v !== 'string' || !VERSION.test(q.v) ? old : typeof q.code === 'string' && /^[a-z0-9]{5}$/i.test(q.code) ? ask('online_enter', { p_code: q.code, p_v: q.v, p_card }) : { status: 200, body: { error: 'no_room' } };
    case 'tick': return seated ? ask(of('tick'), { ...seat, p_made: whole(q.made) ?? 0, p_left: whole(q.left) }) : bad;
    case 'hint': return seated ? ask(of('hint'), seat) : bad;
    case 'begin': return seated && crowd ? ask('online_crowd_begin', seat) : bad;
    case 'face': return seated && !crowd && whole(q.face) !== null && (q.face as number) >= 0 && (q.face as number) < FACES ? ask('online_face', { ...seat, p_face: q.face }) : bad;
    case 'swap': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { rung } = await rpc(of('asked'), seat) as { rung: unknown }; return ask(of('swap'), { ...seat, p_goal: draw(b, rung) }); // as long as the one before
    }
    case 'claim': case 'final': {
      if (!seated) return bad;
      const m = await (crowd ? rpc('online_crowd_look', { ...seat, p_claim: q.op === 'claim' }) : rpc(q.op === 'claim' ? 'online_look' : 'online_peek', seat)) as { error?: string; v: string; goal: Goal; round: number; }; if (m.error) return { status: 200, body: m };
      const b = await book(m.v); if (!b) return old;
      const p_round = whole(q.round) ?? 1;
      if (q.op === 'final') return ask(of('final'), { ...seat, p_round, p_left: provesLeft(b, m.goal, q.moves, q.rest) });
      return ask(of('claim'), { ...seat, p_made: Array.isArray(q.moves) ? q.moves.filter(x => Array.isArray(x) && x.length > 2).length : 0, p_round, p_true: provesGoal(b, m.goal, q.moves) });
    }
    case 'leave': return seated ? ask(of('leave'), seat) : bad;
    // the leaderboard (supabase/online/0009_board.sql): the numbers are the browser's word, only their size is checked
    case 'board': {
      const finds = whole(q.finds), points = whole(q.points);
      return typeof q.id === 'string' && UUID.test(q.id) && finds !== null && finds >= 0 && finds <= 5_000_000 && points !== null && points >= 0 && points <= 99_999
        ? ask('online_board', { p_id: q.id, p_finds: finds, p_points: points }) : bad;
    }
    case 'unboard': return typeof q.id === 'string' && UUID.test(q.id) ? ask('online_unboard', { p_id: q.id }) : bad;
    // the item of the day (supabase/online/0010_daily.sql): the clock is the database's, the crafts are checked here
    case 'day_start': { const b = await book(q.v); return !b ? old : typeof q.id === 'string' && UUID.test(q.id) ? ask('online_daily_start', { p_id: q.id }) : bad; }
    case 'day_view': return typeof q.id === 'string' && UUID.test(q.id) && typeof q.day === 'string' && DAY.test(q.day) ? ask('online_daily_view', { p_id: q.id, p_day: q.day }) : bad;
    case 'day_forget': return typeof q.id === 'string' && UUID.test(q.id) ? ask('online_daily_forget', { p_id: q.id }) : bad;
    case 'day_done': {
      if (typeof q.id !== 'string' || !UUID.test(q.id) || typeof q.day !== 'string' || !DAY.test(q.day)) return bad;
      const b = await book(q.v); if (!b) return old;
      const t = itemOfDay(b.daily, q.day), p_made = Array.isArray(q.moves) ? q.moves.filter(x => Array.isArray(x) && x.length > 2).length : 0, true_ = t >= 0 && provesGoal(b, { t, kit: [] }, q.moves);
      return ask('online_daily_done', { p_id: q.id, p_day: q.day, p_made, p_over: true_ ? Math.max(0, p_made - b.num[t]) : null, p_face: typeof q.face === 'string' && /^[a-z0-9:_-]{1,60}$/.test(q.face) ? q.face : null });
    }
    case 'pace': return seated && Number.isInteger(q.ms) && (q.ms as number) >= 100 && (q.ms as number) <= 3000 ? ask(of('pace'), { ...seat, p_ms: q.ms }) : bad;
    case 'again': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { rung } = await rpc(of('asked'), seat) as { rung: unknown }; return ask(of('again'), { ...seat, p_goal: draw(b, rung), p_v: q.v, p_card });
    }
    default: return bad;
  }
}
