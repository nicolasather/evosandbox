import type { StreakId } from './questions';
export type RoundId = 'brush' | 'fire' | 'spin' | 'throw' | 'echo' | 'connect';
export type GameId = StreakId | RoundId;
/** every small game: when its door opens (finds), and where it belongs */
export const GAMES: readonly { id: GameId; n: string; from: number; run: boolean; /** lines in a square of 48 */ d: string }[] = [
  { id: 'joke', n: 'Real or joke?', from: 25, run: true, d: 'M9 11h30v26H9zM14 18h20M14 24h9M28 24a3 3 0 1 1 4 3v2M32 32v1' }, { id: 'reverse', n: 'Reverse Evolution', from: 28, run: true, d: 'M12 14a5 5 0 1 0 .1 0M36 14a5 5 0 1 0 .1 0M24 32a5 5 0 1 0 .1 0M21 33L14 24M27 33l7-9' },
  { id: 'famous', n: 'Who is more famous?', from: 29, run: true, d: 'M16 15a5 5 0 1 0 .1 0M7 36q0-10 9-10t9 10M33 12a6 6 0 1 0 .1 0M29 28q12-4 12 9' }, { id: 'when', n: 'When is this?', from: 34, run: true, d: 'M6 30h36M12 26v8M24 26v8M36 26v8M30 12v12M26 20l4 5 4-5' },
  { id: 'sudoku', n: 'Tech Sudoku', from: 35, run: true, d: 'M7 18h9v12H7zM19 18h9v12h-9zM31 18h9v12h-9zM12 38h24M32 34l5 4-5 4' }, { id: 'bigger', n: 'Which is bigger?', from: 42, run: true, d: 'M15 24a5 5 0 1 0 .1 0M31 9a14 14 0 1 0 .1 0' },
  { id: 'bones', n: 'Whose bones?', from: 45, run: true, d: 'M14 34L34 14M10 32a4 4 0 1 0 5 5M33 11a4 4 0 1 1 5 5M17 24l7 7M24 17l7 7' }, { id: 'hello', n: 'Where do they say this?', from: 48, run: true, d: 'M8 10h32v22H24l-8 7v-7H8zM15 18h18M15 24h11' },
  { id: 'brush', n: 'Brush', from: 65, run: false, d: 'M34 8L22 22M24 20l6 6q-2 12-16 14 4-4 4-14z' }, { id: 'fire', n: 'Keep the fire', from: 75, run: false, d: 'M24 8q12 12 10 22a10 10 0 0 1-20 0q0-7 6-11 1 5 4 6 2-8 0-17M10 42h28' },
  { id: 'spin', n: 'Keep it turning', from: 85, run: false, d: 'M24 7a17 17 0 1 0 .1 0M24 16a8 8 0 1 0 .1 0M24 7v9M24 32v9M7 24h9M32 24h9' }, { id: 'throw', n: 'Throw and catch', from: 95, run: false, d: 'M10 38Q14 10 36 14M30 10l7 4-5 6M10 34a4 4 0 1 0 .1 0' },
  { id: 'echo', n: 'Echo', from: 110, run: false, d: 'M14 24q4-10 0-10M10 24a3 3 0 1 0 .1 0M22 33q6-9 0-18M29 38q10-14 0-28' }, { id: 'connect', n: 'Connect', from: 8050, run: false, d: 'M10 36a4 4 0 1 0 .1 0M38 36a4 4 0 1 0 .1 0M24 6a4 4 0 1 0 .1 0M14 38h20M12 36l10-20M36 36L26 16' },
];
export const gameOf = (id: string) => GAMES.find(g => g.id === id);
