/* The browser's copy of the game data. The objects are empty until lib/play/load.ts fills them; nothing that reads them is
   loaded before that (components/PlayGate.tsx). */
import type { Db } from '../types';

export const playDb = {} as Db;
export const expansionIds = new Set<string>();

let artVersion = 0;
const listeners = new Set<() => void>();
/** Drawings that arrive after the game has started are announced, so what is on screen is drawn again. */
export const subscribeArt = (fn: () => void): (() => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getArtVersion = (): number => artVersion;
export function artArrived(): void { artVersion++; listeners.forEach(fn => fn()); }

let fetchLater: (() => void) | null = null;
/** lib/play/load.ts says how the drawings of the later ages are fetched. */
export function setArtFetcher(fn: () => void): void { fetchLater = fn; }
/** Something is about to need them: fetch once. */
export function needLaterArt(): void { const f = fetchLater; fetchLater = null; f?.(); }
