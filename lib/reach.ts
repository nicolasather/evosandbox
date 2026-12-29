import { currentChapter, inChapter } from './chapters';

/* HOW FAR PEOPLE GET, so that the game can be made better where they stop. When a browser first makes its 1st, 10th, 32nd, 100th and
   1,000th find of a chapter, one page view is counted under a made-up address like /reached/10. Nothing about the player, the finds or
   the device goes along, and a browser that asks not to be tracked is left out. app/privacy says the same. */
export const MARKS = [1, 10, 32, 100, 1000] as const;
const KEY = 'evo.reach.v1';
type Send = (view: { path: string; route: string }) => void;
const tell: Send = view => { void import('@vercel/analytics').then(a => a.pageview(view)).catch(() => {}); };
export function countReach(made: number, send: Send = tell): void {
  try {
    if (typeof window === 'undefined' || navigator.doNotTrack === '1') return;
    const key = inChapter(KEY), told = Number(window.localStorage.getItem(key)) || 0, now = MARKS.filter(m => m <= made).pop() ?? 0;
    if (now <= told) return;
    window.localStorage.setItem(key, String(now));
    // an old save that is loaded for the first time says where it stands, once
    const c = currentChapter().id; send({ path: `/reached/${c === 'stone' ? '' : `${c}/`}${now}`, route: '/reached/[finds]' });
  } catch { /* counting is never worth an error */ }
}
