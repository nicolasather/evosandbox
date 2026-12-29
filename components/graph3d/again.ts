/* WHEN TO ASK FOR THE 3D PICTURE AGAIN. A driver that was reset is back in a second; a browser that has had enough of a page says no for
   about two minutes. So: soon at first, then with more and more patience, and never not at all. */

/** a picture that has stood this long is steady: what went wrong before no longer counts */
export const UNSTEADY_MS = 30_000;
const WAIT_MS = [1200, 3000, 8000, 20_000, 45_000, 60_000];

/** how long to wait before the next try, after `tries` in vain. `lost`: when pictures were lost; three within half a minute and the card gets a real rest. Pure. */
export function nextTry(tries: number, lost: readonly number[], now: number): number {
  const lately = lost.filter(t => now - t < UNSTEADY_MS).length;
  return Math.max(WAIT_MS[Math.min(tries, WAIT_MS.length - 1)], lately >= 3 ? 125_000 : 0);
}
