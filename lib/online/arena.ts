/* THE ARENA — what can be made in an online race. A small, fixed slice of the game's own recipes
   (tools/online/build-arena.ts writes it), the same in the browser and on the server. Pure: no engine, no save. */
import data from '@/data/online/arena.json';

export const START: readonly string[] = data.start;
export const TARGET: string = data.target;

/** One combination: two pieces and what they made. */
export type Move = [a: string, b: string, made: string];

const key = (a: string, b: string) => (a < b ? `${a} ${b}` : `${b} ${a}`);
const RECIPES = new Map<string, string>(
  data.recipes.split(' ').map(t => { const [a, b, r] = t.split('.').map(n => data.ids[parseInt(n, 36)]); return [key(a, b), r]; }),
);

const WAYS = new Map<string, string[][]>();
for (const [k, r] of RECIPES) WAYS.set(r, [...(WAYS.get(r) ?? []), k.split(' ')]);

/** Every pair that makes this item. */
export const waysTo = (id: string): string[][] => WAYS.get(id) ?? [];
export const ARENA_IDS: readonly string[] = data.ids;
export const makes = (a: string, b: string): string | null => RECIPES.get(key(a, b)) ?? null;

/** Is this a real way from the starting pieces to the target? The server asks before it names a winner. */
export function provesTarget(moves: unknown, target = TARGET): boolean {
  if (!Array.isArray(moves) || moves.length === 0 || moves.length > 400) return false;
  const have = new Set(START);
  for (const m of moves) {
    if (!Array.isArray(m) || typeof m[0] !== 'string' || typeof m[1] !== 'string') return false;
    const r = makes(m[0], m[1]);
    if (!r || !have.has(m[0]) || !have.has(m[1])) return false;
    have.add(r);
  }
  return have.has(target);
}
