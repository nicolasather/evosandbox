import data from '@/data/story/script.json';
import type { WorldId } from './store';

/* What is said and looked for, as data (data/story/script.json, made by tools/story/build.py). */
export type Who = 'kip' | 'vex' | 'orra' | 'tock' | 'vox' | 'ama' | 'creator' | 'scene' | 'player';
export interface Row { who: Who; /** how long the action takes before the words, ms */ ms: number; clip?: string; say?: string; cue?: string }
export interface Beat { n: number; finds: number; /** B: at the bench; C: on a dark stage; D: a place of its own */ kind: 'B' | 'C' | 'D'; rows: Row[]; done?: string }
export interface Clue { id: string; finds: number; kind: 'game' | 'craft' | 'look'; /** the game, the item or the place */ what: string; name: string; way: string; hint: string; who?: Who; say?: string }
export interface Said { who: Who; say: string }
export type Stretch = WorldId | 'creator';
export const BEATS = data.beats as unknown as readonly Beat[];
export const beatOf = (n: number): Beat => BEATS.find(b => b.n === n)!;
export const CLUES = data.clues as unknown as readonly Clue[];
export const clueOf = (id: string): Clue | undefined => CLUES.find(c => c.id === id);
const LETTER: Record<string, Stretch> = { K: 'kip', V: 'vex', O: 'orra', C: 'creator' };
export const stretchOf = (id: string): Stretch => LETTER[id[0]];
export const cluesOf = (s: Stretch): readonly Clue[] => CLUES.filter(c => stretchOf(c.id) === s);
export const GATES = data.gates as { kip: { finds: number; clues: number }; vex: { finds: number; clues: number }; orra: { finds: number; clues: number }; creator: { finds: number; traces: number } };
export const AMBIENT = data.ambient as unknown as Record<Stretch, readonly Said[]>;
export const GAME_LINES = data.gameLines as unknown as Record<'first' | 'five' | 'ten' | 'twenty' | 'lost' | 'missed' | 'record' | 'won' | 'again' | 'tale', Said>;
export const GATE_LINES = data.gateLines as unknown as Record<'kip:short' | 'vex:short' | 'orra:short' | 'late' | 'open' | 'wait' | 'copy' | 'gift', Said>;
export const REVISIT = data.revisit as Record<'tock' | 'vox' | 'ama', readonly string[]>;
export const TALES = data.tales as unknown as readonly { days: number; title: string; rows: Row[] }[];
export const PAGES = data.pages as unknown as readonly { id: Stretch; ask: string; lines: readonly (readonly [number, string])[] }[];
export const STAR_LINES = data.starLines as Record<WorldId, string>;
