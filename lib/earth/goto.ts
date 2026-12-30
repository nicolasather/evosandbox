/* A way into the Earth tab from anywhere else in the game: somebody asks for a place, a world or an animal, the tab opens, and takes the
   request with it. One request at a time; it is forgotten when it has been taken. */
export type EarthRequest = { kind: 'entry'; id: string } | { kind: 'planet'; id: string; year?: number } | { kind: 'life'; species: string } | { kind: 'event'; id: string };
let waiting: EarthRequest | null = null;
const listeners = new Set<() => void>();
export function askEarth(r: EarthRequest): void { waiting = r; listeners.forEach(f => f()); }
export function takeRequest(): EarthRequest | null { const r = waiting; waiting = null; return r; }
/** for a tab that is open already */
export function onRequest(f: () => void): () => void { listeners.add(f); return () => { listeners.delete(f); }; }
