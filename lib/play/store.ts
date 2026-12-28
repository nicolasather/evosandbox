/* The browser's copy of the game data. The objects are empty until lib/play/load.ts fills them; nothing that reads them is
   loaded before that (components/PlayGate.tsx). */
import type { Db } from '../types';

export const playDb = {} as Db;
/** Which items the expansion added: asked one at a time, so the packed list answers instead of a set of 300,000 names. */
export const expansionIds: Pick<ReadonlySet<string>, 'has'> = { has: id => isExtra(id) };
let isExtra: (id: string) => boolean = () => false;
export const setExpansion = (has: (id: string) => boolean): void => { isExtra = has; };

/** Drawings that came packed (lib/play/art.ts), looked up by item. */
let drawing: (id: string) => string | undefined = () => undefined;
export const setDrawings = (fn: (id: string) => string | undefined): void => { drawing = fn; };
export const packedArt = (id: string): string | undefined => drawing(id);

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
