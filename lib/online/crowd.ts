/* A RACE OF THREE AND MORE — who stands where, and what that is worth. The same race as between two (lib/online/race.ts): one item, the same pieces,
   the same hints. Whoever makes it has a place at once, and the others race on for the next one. Pure. */
import type { Rung } from './ladder';
import type { Card, Outcome } from './record';

export interface Player {
  /** the number on the seat: the only name anybody has here */ no: number;
  left: number | null; made: number;
  /** 1 is the best; so many share it */ place: number; ties: number;
  /** when they made it, ms after the start; null: not yet */ took: number | null;
  card: Card;
  /** they gave up or have not been heard from for half a minute */ gone: boolean;
  quiet: boolean; swap: boolean;
}
/** So few are a crowd. */
export const FEWEST = 3;
/** So long after the last hint somebody else may ask for the next one, for all; whoever asked last waits a whole HINT_MS. */
export const CROWD_HINT_MS = 30_000;

/** First is a win, last a loss, everybody between them a draw: so a crowd says as much about someone as a race of two. Sharing a place is a draw. */
export function outcomeIn(all: readonly Player[], me: Player): Outcome {
  if (me.gone) return 'l';
  if (me.ties > 1) return 'd';
  return me.place === 1 ? 'w' : me.place === all.length ? 'l' : 'd';
}
/** Everybody else went away before anybody was there. */
export const alone = (all: readonly Player[], me: Player): boolean => me.took === null && !me.gone && all.every(p => p === me || p.gone);
/** The first gets twice what the race is worth, the second all of it, the third half, the last nothing. */
export function pointsIn(rung: Rung | null, all: readonly Player[], me: Player): number {
  if (!rung || me.gone) return 0;
  if (alone(all, me)) return 1;
  const at = me.place + me.ties - 1; if (at >= all.length) return 0;
  return at === 1 ? rung.points * 2 : at === 2 ? rung.points : at === 3 ? Math.floor(rung.points / 2) : 0;
}
/** How often each browser asks: less often the more there are, so that a full room costs the referee little. */
export const pauseFor = (players: number): number => Math.min(3000, Math.max(900, players * 250));
export const ordinal = (n: number): string => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'}`;
/** Best first. */
export const standing = (all: readonly Player[]): Player[] => [...all].sort((a, b) => a.place - b.place || a.no - b.no);
