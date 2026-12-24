/* The dimension dive: while an item is being inspected a creature may fly into its 3D space and orbit it. Close the view while
   it is inside (or close the whole browser tab) and it is stranded there: it calls for help for a few seconds, and is out again when that
   item is inspected, when it is clicked, or by itself.
   This file is the pure part and the tiny store; components/characters/DiveLayer.tsx draws it. */
import type { CharacterId } from './types';

export const DIVE_KEY = 'evo.crew.dive.v1';
export const DIVE_CHANCE = 0.22;
/** how long one that was shut in calls for help before it finds its own way out: a joke, not a task that follows the player about */
export const SOS_MS = 9_000;
/** where it comes down when it leaves the model, as a share of the screen's width: the flight and the creature itself meet there */
export const DIVE_LANDS = 0.55;
export const DIVE_COOLDOWN_MS = 12_000;
export const ORBIT_MIN_MS = 5_000;
export const ORBIT_MAX_MS = 10_000;

export interface Inspecting { id: string; name: string }
export interface Stranded { char: CharacterId; id: string; name: string }
export interface DiveState { inspect: Inspecting | null; stranded: Stranded | null }

export const orbitMs = (rnd: () => number = Math.random) => Math.round(ORBIT_MIN_MS + rnd() * (ORBIT_MAX_MS - ORBIT_MIN_MS));

/** Where the creature is at `t` seconds of orbit, in the box's own pixels. `depth` is -1 (far) … 1 (near). */
export function orbitPoint(t: number, w: number, h: number): { x: number; y: number; scale: number; depth: number; roll: number } {
  const a = t * 1.75 - Math.PI / 2;
  const depth = Math.sin(a);
  return {
    x: w / 2 + Math.cos(a) * w * 0.36,
    y: h / 2 + depth * h * 0.2 + Math.sin(t * 0.9) * h * 0.1,
    scale: 0.78 + depth * 0.3,
    depth,
    roll: -Math.sin(a) * 14 + Math.cos(t * 1.3) * 10,
  };
}

export function parseStranded(raw: string | null): Stranded | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<Stranded>;
    return (d.char === 'kip' || d.char === 'vex' || d.char === 'orra') && typeof d.id === 'string' && typeof d.name === 'string' ? { char: d.char, id: d.id, name: d.name.slice(0, 80) } : null;
  } catch { return null; }
}

const ls = (): Storage | null => { try { return typeof window === 'undefined' ? null : window.localStorage; } catch { return null; } };
const SERVER: DiveState = { inspect: null, stranded: null };
let state: DiveState = SERVER;
let loaded = false;
const subs = new Set<() => void>();
const set = (patch: Partial<DiveState>) => { state = { ...state, ...patch }; for (const f of [...subs]) f(); };

export const diveStore = {
  load(): void { if (loaded) return; loaded = true; set({ stranded: parseStranded(ls()?.getItem(DIVE_KEY) ?? null) }); },
  get: (): DiveState => state,
  getServer: (): DiveState => SERVER,
  subscribe(fn: () => void): () => void { subs.add(fn); return () => { subs.delete(fn); }; },
  setInspect(v: Inspecting | null): void { if (state.inspect?.id !== v?.id) set({ inspect: v }); },
  /** written the moment it is inside, so closing the browser tab strands it too */
  strand(v: Stranded): void { loaded = true; try { ls()?.setItem(DIVE_KEY, JSON.stringify(v)); } catch { /* private mode */ } set({ stranded: v }); },
  free(): void { try { ls()?.removeItem(DIVE_KEY); } catch { /* ignore */ } if (state.stranded) set({ stranded: null }); },
  _reset(): void { state = SERVER; loaded = false; subs.clear(); },
};
