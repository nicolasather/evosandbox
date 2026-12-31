import { breadth, STOPS, THINGS } from './things';

/* THE LINE THAT THE EYE GLIDES ALONG in the Scale: a few things out of all, in order of size, as numbers in THINGS. A step goes to the neighbour; a far jump
   passes only some that stand between. The place on it is a number with a fraction: 3.5 is half way from the fourth to the fifth. */
export const AIR = 0.32;
/** where in a sorted list something is, or would be */
export function nearest(l: readonly number[], n: number): number { let a = 0, b = l.length - 1; while (a < b) { const m = (a + b) >> 1; if (l[m] < n) a = m + 1; else b = m; } return a > 0 && Math.abs(l[a - 1] - n) < Math.abs(l[a] - n) ? a - 1 : a; }
/** A new line from where the eye is now to `n`. What is on both sides of the eye stays, so nothing jumps. null: `n` lies just between those two. */
export function link(line: readonly number[], at: number, n: number, seq: readonly number[], built: readonly number[]): { line: number[]; at: number; to: number } | null {
  const f = Math.min(line.length - 1, Math.max(0, at)), i = Math.floor(f), lo = line[i], hi = line[Math.min(line.length - 1, i + 1)], part = f - i, still = part < 0.02 || hi === lo, A = lo, B = still ? lo : hi; if (n > A && n < B) return null;
  const s = new Set<number>([A, B, n]), around = (c: number, k: number) => { const j = nearest(seq, c); for (let d = -k; d <= k; d++) if (seq[j + d] !== undefined) s.add(seq[j + d]); }; around(n, 4); for (const q of [i - 2, i - 1, i + 1, i + 2, i + 3]) if (line[q] !== undefined) s.add(line[q]);
  const a = nearest(seq, n > B ? B : n), b = nearest(seq, n > B ? n : A); if (b - a <= 9) for (let j = a; j <= b; j++) s.add(seq[j]);
  else { const from = Math.min(n, A), to = Math.max(n, B), span = STOPS[to] - STOPS[from], gap = Math.max(0.7, span / 9); let z = STOPS[from] + 0.4; for (const j of [...built].sort((x, y) => x - y)) if (j > from && j < to && STOPS[j] >= z && STOPS[j] < STOPS[to] - 0.4) { s.add(j); z = STOPS[j] + gap; } }
  // on the way only what lies between; nothing may push itself between the two that the eye is between
  const out = [...s].filter(j => (j <= A || j >= B) && j >= 0 && j < THINGS.length).sort((x, y) => x - y); return { line: out, at: out.indexOf(A) + (still ? 0 : part), to: out.indexOf(n) };
}
export interface Way { /** the size of the picture, as a power of ten */ z: number; /** what one looks at */ at: number; seen: { i: number; /** in pictures, from the middle */ x: number; big: number }[] }
const apart = (a: number, b: number): number => (breadth(THINGS[a]) + breadth(THINGS[b])) / 2 + breadth(THINGS[b]) * AIR;
/** What is in sight at a place of the line: evenly in size from one thing to the next, straight in place, so that nothing swings. */
export function along(line: readonly number[], at: number): Way {
  const f = Math.min(line.length - 1, Math.max(0, at)), i = Math.min(Math.max(0, line.length - 2), Math.floor(f)), t = f - i, a = line[i], b = line[Math.min(line.length - 1, i + 1)], dz = STOPS[b] - STOPS[a], z = STOPS[a] + dz * t, q = dz < 1e-5 ? t : (10 ** (dz * t) - 1) / (10 ** dz - 1), eye = a === b ? 0 : q * apart(a, b), u = 10 ** -z, seen: Way['seen'] = [];
  const see = (j: number, x: number): boolean => { const big = breadth(THINGS[j]) * u, X = (x - eye) * u; if (big > 0.0035 && big < 90 && Math.abs(X) - big * 0.62 < 2.4 + big * 0.1) seen.push({ i: j, x: X, big }); return big > 0.0035 && big < 90 && Math.abs(X) < 60; };
  let x = 0; for (let j = i; j >= 0; j--) { if (j < i) x -= apart(line[j], line[j + 1]); if (!see(line[j], x) && j < i) break; } x = 0; for (let j = i + 1; j < line.length; j++) { x += apart(line[j - 1], line[j]); if (!see(line[j], x)) break; }
  return { z, at: t > 0.6 ? b : a, seen };
}
