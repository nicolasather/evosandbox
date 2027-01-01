/* The player's history by day, for the calendar and the circle in the Archive (components/archive/History.tsx). Days are the
   player's own local days. Pure. */

/** '2026-12-31' of a moment, in local time */
export const dayKey = (ms: number): string => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const dayDate = (key: string): Date => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); };

/** Entries by day, in the order they come; those without a time under ''. */
export function byDay<T>(list: readonly T[], at: (x: T) => number | undefined): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const x of list) { const t = at(x), k = t ? dayKey(t) : ''; const l = out.get(k); if (l) l.push(x); else out.set(k, [x]); }
  return out;
}

export interface Share { /** '' for all the other days together */ day: string; count: number; /** whole per cent; together 100 */ percent: number }
/** The best days and their part of everything that has a date, the best first; the rest in one. */
export function shares(days: ReadonlyMap<string, readonly unknown[]>, top = 4): Share[] {
  const dated = [...days].filter(([k]) => k).map(([day, l]) => ({ day, count: l.length })).sort((a, b) => b.count - a.count || b.day.localeCompare(a.day));
  const all = dated.reduce((n, d) => n + d.count, 0);
  if (!all) return [];
  const parts = dated.slice(0, top);
  if (dated.length > top) parts.push({ day: '', count: dated.slice(top).reduce((n, d) => n + d.count, 0) });
  // whole per cents that add up to a hundred: the largest remainders get the ones left over
  const exact = parts.map(p => (p.count * 100) / all), percent = exact.map(Math.floor);
  const over = 100 - percent.reduce((a, b) => a + b, 0);
  exact.map((e, i) => [e - percent[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, over).forEach(([, i]) => percent[i]++);
  return parts.map((p, i) => ({ ...p, percent: percent[i] }));
}

/** The weeks of a month, Monday first: a day of the month, or 0 for a blank. */
export function monthGrid(year: number, month: number): number[][] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7, days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array<number>(lead).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(0);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}
