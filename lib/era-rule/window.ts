/* How close in time the pieces of a way must be to the result (anh Tuấn, 25/12/2026). Used by the era rule and the source rule. */

/** [result year below, widest gap in years]. Later than the last row: LAST. */
const BANDS: [number, number][] = [
  [-10_000, 500_000], [-3_000, 10_000], [1, 3_000], [500, 1_000], [1500, 700], [1800, 300], [1900, 100], [1950, 60], [2101, 40], [2501, 150],
];
const LAST = 400;
/** Before this the Stone Age counts as one period. */
const DEEP = -500_000;
const PREHISTORY = -10_000;
/** The four starting pieces carry no date ("Older than us"): usable for anything made before 10,000 BCE. */
const UNDATED = new Set(['stone', 'wood', 'bone', 'fiber']);

export function eraWindow(year: number): number {
  return BANDS.find(([below]) => year < below)?.[1] ?? LAST;
}

/** May a thing made in `year` use this piece? */
export function fitsInTime(year: number, id: string, ingredientYear: number): boolean {
  if (year < PREHISTORY && UNDATED.has(id)) return true;
  if (year < DEEP) return ingredientYear <= PREHISTORY;
  const window = eraWindow(year);
  const gap = year - ingredientYear;
  // a piece may be a little newer than the result, a tenth of the window at most
  return gap <= window && gap >= -Math.floor(window / 10);
}
