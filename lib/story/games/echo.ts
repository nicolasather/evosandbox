/* ECHO — four signs, four notes. Play back what was played; it grows by one note a round. */
export const NOTES = [0, 4, 7, 12] as const, ROUNDS = 5, NOTE_MS = 420, GAP_MS = 120;
export const tuneFor = (round: number, r: () => number): number[] => { const out: number[] = []; for (let i = 0; i < round + 2; i++) { let k = Math.floor(r() * 4); if (i > 1 && out[i - 1] === k && out[i - 2] === k) k = (k + 1) % 4; out.push(k); } return out; };
