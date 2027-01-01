/* HOW LONG A RACE IS — the players choose it themselves; nothing is dealt by chance. A longer race is for something further away (its minimum path,
   lib/online/path.ts) and is worth more. Also every number the balance of a race hangs on. Pure. */

export interface Rung { id: 'm3' | 'm5' | 'm8' | 'm10'; minutes: number; /** shortest path in this length */ from: number; /** the most crafts one starts with in front of oneself */ steps: number; /** points gained by winning and by a draw */ win: number; draw: number; /** points taken for losing */ loss: number }

/** `steps` is a promise: tools/online/paths/keep.ts leaves out whatever would take more. */
export const LADDER: readonly Rung[] = [
  { id: 'm3', minutes: 3, from: 3, steps: 9, win: 2, draw: 1, loss: 1 },
  { id: 'm5', minutes: 5, from: 10, steps: 14, win: 3, draw: 2, loss: 1 },
  { id: 'm8', minutes: 8, from: 20, steps: 16, win: 5, draw: 3, loss: 2 },
  { id: 'm10', minutes: 10, from: 60, steps: 20, win: 6, draw: 4, loss: 2 },
];
export const USUAL: Rung['id'] = 'm5';
export const rungById = (id: unknown): Rung | null => LADDER.find(r => r.id === id) ?? null;

/** So many things fit on the shelf, the four pieces among them. One more, and the one that is of least use goes. */
export const SHELF = 20;
/** From so many crafts on both are handed a kit, so that only the last part of the way is left to make. */
export const NEAR = 15;
/** The kit leaves room on the shelf. */
export const KIT_MOST = 14;
/** How many of the last things a kit may leave to be made: the first that works out. */
export const leftTries = (path: number): number[] => (path < 20 ? [13, 11, 9] : path < 60 ? [16, 14, 12] : [20, 18, 16, 14, 12, 10]);

/** Which length a path belongs to; -1: too short for a race. */
export function rungOf(path: number): number { let k = -1; LADDER.forEach((r, i) => { if (path >= r.from) k = i; }); return k; }

/** Hints: each player may ask once in this long, the first time this long after the start, and both get one, always a single step: in ten minutes nine at most for each, and
 *  eighteen to be had (the referee's clock: supabase/online/0008_a_hint_a_minute.sql). */
export const HINT_MS = 60_000;
/** For so long after the start both may agree on another item. */
export const SWAP_MS = 30_000;
/** The last stretch: the clock says so. */
export const LAST_MS = 30_000, FINAL_MS = 10_000;
/** How long a face is shown to the other one. */
export const FACE_MS = 4_000;
/** What a finished race does to the points (owner, 01/01/2027): the table above. Winning because the other one simply left is worth one point only,
 *  so that a friend who leaves again and again is no way up. */
export const worth = (r: Rung | null, o: 'w' | 'd' | 'l', left = false): number => (!r ? 0 : o === 'l' ? -r.loss : left ? 1 : o === 'w' ? r.win : r.draw);

/* THE RANKS — six of them, each in three steps, III (the lowest), II and I; above them one with no steps, for the joke of it. Points never go below 0. */
export const RANKS = ['Gatherer', 'Toolmaker', 'Farmer', 'Smith', 'Engineer', 'Star sailor', '5 y/o'] as const;
const TIERS = ['III', 'II', 'I'] as const;
/** III to II takes 5 points, II to I takes 10, I to the next rank's III takes 15. */
const TIER_AT = [0, 5, 15] as const, RANK_SPAN = 30;
export const TOP = RANKS.length - 1;
/** the points at which a rank begins */
export const rankFrom = (rank: number): number => rank * RANK_SPAN;
export interface Rank { /** place in RANKS */ at: number; name: string; /** null: the highest, which has no steps */ tier: (typeof TIERS)[number] | null; from: number; /** "Toolmaker II" */ full: string }
const STEPS: readonly Rank[] = RANKS.flatMap((name, at): Rank[] => (at === TOP ? [{ at, name, tier: null, from: rankFrom(at), full: name }] : TIERS.map((tier, i) => ({ at, name, tier, from: rankFrom(at) + TIER_AT[i], full: `${name} ${tier}` }))));
const stepOf = (points: number): number => STEPS.reduce((k, s, i) => (points >= s.from ? i : k), 0);
export const rankOf = (points: number): Rank => STEPS[stepOf(points)];
/** the steps of one rank, the lowest first; the highest rank has one */
export const stepsOf = (rank: number): readonly Rank[] => STEPS.filter(s => s.at === rank);
/** the step after it; null at the top */
export const nextRank = (points: number): Rank | null => STEPS[stepOf(points) + 1] ?? null;
