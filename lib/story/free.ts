import { useSyncExternalStore } from 'react';
import { deployEnvironment } from '../dev/env';
import { story } from './store';

/* THE STORY WITHOUT HAVING TO MAKE ANYTHING, for the owner only (owner, 02/01/2027): `?story=free` on a preview, never on the live site, where
   the address is nothing special. It keeps a story of its own, so the real one stays as it was. Kept for this tab until it is left. */
const KEY = 'evo.story.free', SAVE = 'evo.story.free.v1';
let on: boolean | null = null;
export function storyFree(): boolean {
  if (on !== null) return on;
  if (typeof window === 'undefined' || deployEnvironment() === 'production' || process.env.NODE_ENV === 'test') return false;
  try { if (new URLSearchParams(window.location.search).get('story') === 'free') window.sessionStorage.setItem(KEY, '1'); on = window.sessionStorage.getItem(KEY) === '1'; } catch { on = false; }
  if (on) story.use(SAVE);
  return on;
}
export function leaveFree() { try { window.sessionStorage.removeItem(KEY); } catch { /* nothing was kept */ } window.location.href = window.location.pathname; }
const never = () => () => undefined;
export const useStoryFree = (): boolean => useSyncExternalStore(never, storyFree, () => false);
