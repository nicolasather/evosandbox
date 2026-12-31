/* The online referee: draws what is raced for, checks what is claimed, and lets the database decide the rest (supabase/online).
   Runs in the Supabase edge function; tools/online/dev-server.ts runs the same code on this computer. */
import { drawRung, LADDER } from './ladder';
import { headStart } from './path';
import { cleanCard } from './record';
import type { Book } from './table';

export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;
/** The book of a version of the catalogue; null when there is none under that name. */
export type Books = (v: string) => Promise<Book | null>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/, VERSION = /^[0-9a-f]{12}$/;
const bad = { status: 400, body: { error: 'bad_request' } }, old = { status: 200, body: { error: 'old' } };
const RUNGS = new Set<unknown>(LADDER.map(r => r.id));

export interface Goal { t: number; n: number; rung: string; s: number; kit: number[]; asked: string | null }

/** What two players will race for: a class by the dice (or the one asked for), then any item of it. */
export function draw(book: Book, asked: unknown, dice: () => number = Math.random): Goal {
  let k = drawRung(dice(), asked); while (!book.size(k)) k = (k + 1) % LADDER.length;
  const t = book.pick(k, dice()), left = book.leftOf(t);
  return { t, n: book.num[t], rung: LADDER[k].id, s: LADDER[k].minutes * 60, kit: left ? headStart(book, t, left) : [], asked: RUNGS.has(asked) ? asked as string : null };
}

/** Is this a real way from the starting pieces to the goal? The referee asks before it names a winner. A move: the pieces, then what they made. */
export function provesGoal(book: Book, goal: Pick<Goal, 't' | 'kit'>, moves: unknown): boolean {
  if (!Array.isArray(moves) || !moves.length || moves.length > 600) return false;
  const have = new Set([...book.start, ...goal.kit]);
  for (const m of moves) {
    if (!Array.isArray(m) || m.length < 3 || m.length > 6 || !m.every(x => Number.isInteger(x) && x >= 0)) return false;
    const pieces = m.slice(0, -1) as number[], made = m[m.length - 1] as number;
    if (!pieces.every(p => have.has(p)) || !book.has(pieces, made)) return false;
    have.add(made);
  }
  return have.has(goal.t);
}

export async function referee(text: string, rpc: Rpc, books: Books): Promise<{ status: number; body: unknown }> {
  if (text.length > 60_000) return bad;
  let q: Record<string, unknown>;
  try { q = JSON.parse(text); } catch { return bad; }
  if (!q || typeof q !== 'object') return bad;
  const seat = { p_match: q.match, p_key: q.key };
  const seated = typeof q.match === 'string' && UUID.test(q.match) && typeof q.key === 'string' && UUID.test(q.key);
  const ask = async (fn: string, args: Record<string, unknown>) => ({ status: 200, body: await rpc(fn, args) });
  const book = async (v: unknown) => (typeof v === 'string' && VERSION.test(v) ? books(v) : null);
  const p_card = cleanCard(q.card), whole = (x: unknown) => (Number.isInteger(x) ? x as number : null);
  switch (q.op) {
    case 'find': { const b = await book(q.v); return b ? ask('online_find', { p_goal: draw(b, null), p_v: q.v, p_card }) : old; }
    case 'room': { const b = await book(q.v); return b ? ask('online_room', { p_goal: draw(b, q.rung), p_v: q.v, p_card }) : old; }
    case 'join': return typeof q.v !== 'string' || !VERSION.test(q.v) ? old : typeof q.code === 'string' && /^[a-z0-9]{5}$/i.test(q.code) ? ask('online_join', { p_code: q.code, p_v: q.v, p_card }) : { status: 200, body: { error: 'no_room' } };
    case 'tick': return seated ? ask('online_tick', { ...seat, p_made: whole(q.made) ?? 0, p_left: whole(q.left) }) : bad;
    case 'hint': return seated ? ask('online_hint', seat) : bad;
    case 'swap': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { asked, rung } = await rpc('online_asked', seat) as { asked: string | null; rung: unknown }; return ask('online_swap', { ...seat, p_goal: { ...draw(b, rung), asked: asked ?? null } }); // as hard as the one before
    }
    case 'claim': {
      if (!seated) return bad;
      const m = await rpc('online_look', seat) as { error?: string; v: string; goal: Goal; round: number }; if (m.error) return { status: 200, body: m };
      const b = await book(m.v); if (!b) return old;
      const p_true = provesGoal(b, m.goal, q.moves);
      return ask('online_claim', { ...seat, p_made: Array.isArray(q.moves) ? q.moves.length : 0, p_round: whole(q.round) ?? 1, p_true });
    }
    case 'leave': return seated ? ask('online_leave', seat) : bad;
    case 'pace': return seated && Number.isInteger(q.ms) && (q.ms as number) >= 100 && (q.ms as number) <= 3000 ? ask('online_pace', { ...seat, p_ms: q.ms }) : bad;
    case 'again': {
      if (!seated) return bad; const b = await book(q.v); if (!b) return old;
      const { asked } = await rpc('online_asked', seat) as { asked: unknown }; return ask('online_again', { ...seat, p_goal: draw(b, asked), p_v: q.v, p_card });
    }
    default: return bad;
  }
}
