import { createHash } from 'node:crypto';

/* Deterministic randomness for procedural art: same seed, same drawing, on every server and in tests. */

export function seedOf(text: string): number {
  return createHash('sha256').update(text).digest().readUInt32LE(0);
}

export interface Rng {
  /** uniform in [0, 1) */
  next(): number;
  /** uniform in [lo, hi) */
  range(lo: number, hi: number): number;
  /** one element, uniformly */
  pick<T>(items: readonly T[]): T;
}

/** mulberry32: small, fast, good enough for drawings. */
export function rngFrom(seed: number): Rng {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (lo, hi) => lo + (hi - lo) * next(),
    pick: items => items[Math.floor(next() * items.length) % items.length],
  };
}
