/* The online referee: checks a request, then lets the database decide (supabase/online/0001_online.sql).
   Runs in the Supabase edge function; tools/online/dev-server.ts runs the same code on this computer. */
import { provesTarget, TARGET } from './arena';
import { cleanCard } from './record';

export type Rpc = (fn: string, args: Record<string, unknown>) => Promise<unknown>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const bad = { status: 400, body: { error: 'bad_request' } };

export async function referee(text: string, rpc: Rpc): Promise<{ status: number; body: unknown }> {
  if (text.length > 40_000) return bad;
  let q: Record<string, unknown>;
  try { q = JSON.parse(text); } catch { return bad; }
  if (!q || typeof q !== 'object') return bad;
  const seat = { p_match: q.match, p_key: q.key };
  const seated = typeof q.match === 'string' && UUID.test(q.match) && typeof q.key === 'string' && UUID.test(q.key);
  const ask = async (fn: string, args: Record<string, unknown>) => ({ status: 200, body: await rpc(fn, args) });
  const p_card = cleanCard(q.card);
  switch (q.op) {
    case 'find': return ask('online_find', { p_target: TARGET, p_card });
    case 'room': return ask('online_room', { p_target: TARGET, p_card });
    case 'join': return typeof q.code === 'string' && /^[a-z0-9]{5}$/i.test(q.code) ? ask('online_join', { p_code: q.code, p_card }) : { status: 200, body: { error: 'no_room' } };
    case 'tick': return seated ? ask('online_tick', { ...seat, p_made: Number.isInteger(q.made) ? q.made : 0 }) : bad;
    case 'claim': return seated && provesTarget(q.moves) ? ask('online_claim', { ...seat, p_made: (q.moves as unknown[]).length }) : bad;
    case 'leave': return seated ? ask('online_leave', seat) : bad;
    case 'pace': return seated && Number.isInteger(q.ms) && (q.ms as number) >= 100 && (q.ms as number) <= 3000 ? ask('online_pace', { ...seat, p_ms: q.ms }) : bad;
    case 'again': return seated ? ask('online_again', { ...seat, p_card }) : bad;
    default: return bad;
  }
}
