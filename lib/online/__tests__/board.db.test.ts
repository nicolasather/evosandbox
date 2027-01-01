/** @jest-environment node */
/* The leaderboard against a real PostgreSQL in memory, every migration applied. */
import { localRpc } from '@/tools/online/dev-server';
import { referee, type Rpc } from '../server';
import { shareWithMore, type BoardView } from '../board';

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
let rpc: Rpc;
beforeAll(async () => { ({ rpc } = await localRpc()); }, 120_000);
const ask = async (q: object) => referee(JSON.stringify(q), rpc, async () => null);
const board = async (n: number, finds: number, points: number) => (await ask({ op: 'board', id: id(n), finds, points })).body as BoardView;

test('places players by points, then by finds, and counts who holds more', async () => {
  await board(1, 500, 3);
  await board(2, 9000, 1);
  const me = await board(3, 700, 3);
  expect(me).toMatchObject({ players: 3, place: 1, more: 1 });
  expect(me.top.map(r => [r.place, r.finds, r.me])).toEqual([[1, 700, true], [2, 500, false], [3, 9000, false]]);
  expect(me.top[0].tag).toMatch(/^[0-9A-F]{4}$/);
  expect(JSON.stringify(me)).not.toContain(id(1)); // nobody else's key leaves the server
  expect(shareWithMore(me)).toBe(33.4);
});

test('writes one row per player, removes it on leaving, and refuses odd numbers', async () => {
  expect((await board(1, 600, 8)).players).toBe(3);
  await ask({ op: 'unboard', id: id(1) });
  expect((await board(2, 9000, 1)).players).toBe(2);
  expect((await ask({ op: 'board', id: id(4), finds: -1, points: 0 })).status).toBe(400);
  expect((await ask({ op: 'board', id: 'nobody', finds: 1, points: 0 })).status).toBe(400);
  expect((await ask({ op: 'board', id: id(4), finds: 1, points: 1e9 })).status).toBe(400);
});
