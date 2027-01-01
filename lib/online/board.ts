/* The leaderboard, the browser's side. Nothing is sent until the player presses "Join": from then on their browser keeps a random id,
   and sends it with how many things they hold and their online points whenever a place that shows the board is opened. */
const KEY = 'evo.online.board';

export interface BoardRow { place: number; tag: string; points: number; finds: number; me: boolean }
export interface BoardView { players: number; place: number; /** players who hold more things */ more: number; tag: string; top: BoardRow[] }

export function boardId(): string | null { try { return window.localStorage.getItem(KEY); } catch { return null; } }

async function ask(body: Record<string, unknown>): Promise<unknown> {
  const r = await fetch('/api/online', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(`online ${r.status}`);
  return r.json();
}

/** Puts the numbers on the board (making the id on the first time) and reads it. */
export async function readBoard(finds: number, points: number): Promise<BoardView> {
  let id = boardId();
  if (!id) { id = crypto.randomUUID(); window.localStorage.setItem(KEY, id); }
  const v = await ask({ op: 'board', id, finds, points }) as Partial<BoardView>;
  if (!Array.isArray(v.top) || typeof v.players !== 'number') throw new Error('online: no board');
  return v as BoardView;
}

export async function leaveBoard(): Promise<void> {
  const id = boardId();
  if (!id) return;
  await ask({ op: 'unboard', id });
  window.localStorage.removeItem(KEY);
}

/** The share of players who hold more, in per cent, never rounded down to nothing while somebody does. */
export function shareWithMore(v: Pick<BoardView, 'players' | 'more'>): number {
  return v.players > 0 ? Math.ceil((v.more / v.players) * 1000) / 10 : 0;
}
