/* The online referee: draws what is raced for, checks what is claimed, and lets the database decide the rest (supabase/online).
   Runs in the Supabase edge function; tools/online/dev-server.ts runs the same code on this computer. */
import { CRATES_AT, LADDER, rungById, SHELF, USUAL } from './ladder';
import { FACES } from './faces';
import { headStart } from './path';
import { cleanCard } from './record';
import type { Book } from './table';

export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;
/** The book of a version of the catalogue; null when there is none under that name. */
export type Books = (v: string) => Promise<Book | null>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, VERSION = /^[0-9a-f]{12}$/;
const bad = { status: 400, body: { error: 'bad_request' } }, old = { status: 200, body: { error: 'old' } };

/** Three things on the way, the same for both; each takes one. `at`: from which second on. The last one of a goal is the gift: only for whoever lost the race before. */
export interface Crate { at: number; of: number[] }
export interface Goal { t: number; n: number; rung: string; s: number; kit: number[]; crates: Crate[]; gift: number[] }

/** Three of these for a crate: one that spares little, one more, one most, so that there is something to choose. None when there are not two. */
function fill(from: readonly { item: number; saves: number }[], used: Set<number>, dice: () => number): number[] {
  const free = from.filter(g => !used.has(g.item)), pool = free.length >= 3 ? free : from; if (pool.length < 2) return [];
  const third = pool.length / 3, of = pool.length < 3 ? pool.map(g => g.item) : [0, 1, 2].map(k => pool[Math.min(pool.length - 1, Math.floor(k * third) + Math.floor(dice() * Math.max(1, Math.floor((k + 1) * third) - Math.floor(k * third))))].item);
  of.forEach(i => used.add(i));
  return [...new Set(of)].map(i => [dice(), i]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
}

/** What two players will race for: any item of the length that was asked for, the kit both get, and what lies in the crates. */
export function draw(book: Book, asked: unknown, dice: () => number = Math.random): Goal {
  const rung = rungById(asked) ?? rungById(USUAL)!; let k = LADDER.indexOf(rung); while (!book.size(k)) k = (k + 1) % LADDER.length;
  const t = book.pick(k, dice()), left = book.leftOf(t), kit = left ? headStart(book, t, left) : [], used = new Set<number>();
  // nothing in a crate may hand over the race: at most a quarter of the way
  const all = book.gifts(t, kit).filter(g => g.item !== t && !kit.includes(g.item) && g.saves > 0), most = Math.max(2, Math.ceil(all.length / 4)), small = all.filter(g => g.saves <= most);
  const s = LADDER[k].minutes * 60, crates = all.length < 4 ? [] : CRATES_AT.map(at => ({ at: Math.round(at * s), of: fill(small, used, dice) })).filter(c => c.of.length);
  return { t, n: book.num[t], rung: LADDER[k].id, s, kit, crates, gift: all.length < 4 ? [] : fill(small.filter(g => g.saves <= 2), used, dice) };
}

/** What a seat did, one after the other. [pieces…, what they made]; [which crate, what was taken out of it]; [what went from the full shelf]. */
export type Move = readonly number[];
const GIFT = 9;
/** Is this a real way from what was handed out to what is held at the end, with never more than fits on the shelf? Returns the shelf, or null.
 *  `ms`: how long the race has been going, so that no crate is opened before its time. */
export function shelfAfter(book: Book, goal: Pick<Goal, 't' | 'kit' | 'crates' | 'gift'>, moves: unknown, ms = Infinity, gift = false): Set<number> | null {
  if (!Array.isArray(moves) || moves.length > 900) return null;
  const have = new Set([...book.start, ...goal.kit]), opened = new Set<number>();
  for (const m of moves) {
    if (!Array.isArray(m) || !m.length || m.length > 6 || !m.every(x => Number.isInteger(x) && x >= 0)) return null;
    if (m.length === 1) { if (book.start.includes(m[0]) || !have.delete(m[0])) return null; continue; }
    if (have.size > SHELF) return null;
    const made = m[m.length - 1] as number;
    if (m.length === 2) {
      const [k] = m as number[], c = k === GIFT ? (gift ? { at: 0, of: goal.gift } : undefined) : goal.crates?.[k];
      if (!c || opened.has(k) || !c.of.includes(made) || ms < c.at * 1000 - 1500) return null;
      opened.add(k);
    } else { const pieces = m.slice(0, -1) as number[]; if (!pieces.every(p => have.has(p)) || !book.has(pieces, made)) return null; }
    have.add(made);
  }
  return have;
}
/** The referee asks before it names a winner. */
export function provesGoal(book: Book, goal: Pick<Goal, 't' | 'kit' | 'crates' | 'gift'>, moves: unknown, ms = Infinity, gift = false): boolean { return !!shelfAfter(book, goal, moves, ms, gift)?.has(goal.t); }
/** Time is up: how many crafts were still to be made? The player shows how it would have gone on; every craft of that has to be one. Null: not shown. */
export function provesLeft(book: Book, goal: Pick<Goal, 't' | 'kit' | 'crates' | 'gift'>, moves: unknown, rest: unknown, ms = Infinity, gift = false): number | null {
  const have = shelfAfter(book, goal, moves, ms, gift); if (!have || !Array.isArray(rest) || rest.length > 400) return null;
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
  const p_card = cleanCard(q.card), whole = (x: unknown) => (Number.isInteger(x) ? x as number : null);
  switch (q.op) {
    case 'find': { const b = await book(q.v); return b ? ask('online_find', { p_goal: draw(b, q.rung), p_v: q.v, p_card }) : old; }
    case 'room': { const b = await book(q.v); return b ? ask('online_room', { p_goal: draw(b, q.rung), p_v: q.v, p_card }) : old; }
    case 'join': return typeof q.v !== 'string' || !VERSION.test(q.v) ? old : typeof q.code === 'string' && /^[a-z0-9]{5}$/i.test(q.code) ? ask('online_join', { p_code: q.code, p_v: q.v, p_card }) : { status: 200, body: { error: 'no_room' } };
    case 'tick': return seated ? ask('online_tick', { ...seat, p_made: whole(q.made) ?? 0, p_left: whole(q.left) }) : bad;
    case 'hint': return seated ? ask('online_hint', seat) : bad;
    case 'dust': return seated ? ask('online_dust', seat) : bad;
    case 'face': return seated && whole(q.face) !== null && (q.face as number) >= 0 && (q.face as number) < FACES ? ask('online_face', { ...seat, p_face: q.face }) : bad;
    case 'swap': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { rung } = await rpc('online_asked', seat) as { rung: unknown }; return ask('online_swap', { ...seat, p_goal: draw(b, rung) }); // as long as the one before
    }
    case 'claim': case 'final': {
      if (!seated) return bad;
      const m = await rpc(q.op === 'claim' ? 'online_look' : 'online_peek', seat) as { error?: string; v: string; goal: Goal; round: number; ms: number; gift: boolean }; if (m.error) return { status: 200, body: m };
      const b = await book(m.v); if (!b) return old;
      const p_round = whole(q.round) ?? 1;
      if (q.op === 'final') return ask('online_final', { ...seat, p_round, p_left: provesLeft(b, m.goal, q.moves, q.rest, m.ms, m.gift) });
      return ask('online_claim', { ...seat, p_made: Array.isArray(q.moves) ? q.moves.filter(x => Array.isArray(x) && x.length > 2).length : 0, p_round, p_true: provesGoal(b, m.goal, q.moves, m.ms, m.gift) });
    }
    case 'leave': return seated ? ask('online_leave', seat) : bad;
    case 'pace': return seated && Number.isInteger(q.ms) && (q.ms as number) >= 100 && (q.ms as number) <= 3000 ? ask('online_pace', { ...seat, p_ms: q.ms }) : bad;
    case 'again': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { rung } = await rpc('online_asked', seat) as { rung: unknown }; return ask('online_again', { ...seat, p_goal: draw(b, rung), p_v: q.v, p_card });
    }
    default: return bad;
  }
}
