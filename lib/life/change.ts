/* CHANGE BEFORE ONE'S EYES: three cases in which people have watched a kind of animal change, played with a small population. The rule is the same
   each time: they differ, the difference is inherited, and not all of them come through. The population is made up and small; the real numbers stand
   beside it. Pure and deterministic with a seed. */

export type Rng = () => number;
export function rng(seed: number): Rng { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const normal = (r: Rng) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r());
export const mean = (v: readonly number[]): number => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

/* ── finches: the depth of the beak in millimetres ── */
export const FINCH = { start: 9.4, spread: 0.95, size: 240, inherited: 0.8 };
export type Season = 'dry' | 'wet' | 'usual';
export const finches = (r: Rng): number[] => Array.from({ length: FINCH.size }, () => FINCH.start + normal(r) * FINCH.spread);
/** Who lives through the season. Dry: only large hard seeds are left. Wet: small soft ones everywhere, and a large beak is slow with them. */
export function winnow(birds: readonly number[], season: Season, r: Rng): number[] {
  const m = mean(birds), chance = (b: number) => (season === 'dry' ? 0.16 * Math.exp(0.62 * (b - m)) : season === 'wet' ? 0.55 * Math.exp(-0.3 * (b - m)) : 0.7); return birds.filter(b => r() < Math.min(0.95, chance(b)));
}
/** The next generation: children are like their parents, but not quite. */
export function breed(living: readonly number[], size: number, r: Rng): number[] {
  if (living.length < 2) return [...living]; const m = mean(living), pick = () => living[Math.floor(r() * living.length)]; return Array.from({ length: size }, () => { const mid = (pick() + pick()) / 2; return m + (mid - m) * FINCH.inherited + normal(r) * FINCH.spread * 0.82; });
}

/* ── moths on bark: dark or pale ── */
export interface Moth { id: number; dark: boolean; x: number; y: number; a: number }
export const MOTHS = 36;
export function moths(share: number, r: Rng): Moth[] { const n = Math.round(share * MOTHS); return Array.from({ length: MOTHS }, (_, i) => { const c = i % 9, w = Math.floor(i / 9); return { id: i, dark: false, x: (c + 0.18 + r() * 0.64) / 9, y: (w + 0.18 + r() * 0.64) / 4, a: r() * 360 }; }).map((m, i, all) => ({ m, k: r(), i, all })).sort((a, b) => a.k - b.k).map(({ m }, i) => ({ ...m, dark: i < n })); }
/** how easily a bird sees it, 0..1: the more it differs from the bark */
export const seen = (dark: boolean, soot: number): number => 0.12 + 0.88 * Math.abs((dark ? 1 : 0) - soot);
/** The birds hunt by themselves: they take `n`, the easy ones first, now and then another. */
export function hunt(list: readonly Moth[], n: number, soot: number, r: Rng): Set<number> { const got = new Set<number>(), left = [...list]; while (got.size < n && left.length) { const w = left.map(m => seen(m.dark, soot) ** 2), all = w.reduce((a, b) => a + b, 0); let q = r() * all, i = 0; while (i < left.length - 1 && (q -= w[i]) > 0) i++; got.add(left[i].id); left.splice(i, 1); } return got; }
/** Share of dark ones among the young of those that are left. Now and then a new dark or pale one turns up. */
export const heirs = (left: readonly Moth[]): number => { const s = left.length ? left.filter(m => m.dark).length / left.length : 0.5; return Math.min(0.97, Math.max(0.03, s)); };

/* ── elephants: females without tusks ── */
export const TUSK = { before: 0.185, after: 0.509, herd: 60 };
/** One generation of a herd: hunters take those with tusks. A daughter of a mother without tusks has none in about half the cases. */
export function herd(share: number, hunters: number): { share: number; left: number } {
  const lives = (tusk: boolean) => (tusk ? 1 - 0.93 * hunters : 1 - 0.68 * hunters), without = share * lives(false), withT = (1 - share) * lives(true), left = without + withT; const s = left ? without / left : share;
  return { share: s, left };
}
/** without hunters the share goes slowly back, for a mother without tusks has fewer sons that live */
export const peace = (share: number): number => share + (0.185 - share) * 0.18;
