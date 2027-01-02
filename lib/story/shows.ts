import type { CharacterId } from '../characters/types';
import type { Row } from './script';

/* What the crew does with a thing that means something to them: a short show at the bench before the line (the 18 clues that are made). `how`
   is the way the thing moves beside the one who holds it; `glow` is the signal that only these things give. */
export type How = 'tap' | 'fit' | 'up' | 'sit' | 'climb' | 'hold' | 'carve' | 'drop' | 'round' | 'read' | 'hear' | 'ring' | 'look' | 'write' | 'drift' | 'play';
export type Glow = 'knocks' | 'hex' | 'hand' | 'nine' | 'notes' | 'stars' | 'blank';
export interface Show { who: CharacterId; how: How; clip: string; ms: number; glow?: Glow; /** who has to be there too */ with?: readonly CharacterId[] }
export const SHOWS: Record<string, Show> = {
  K2: { who: 'kip', how: 'tap', clip: 'object-tap-test', ms: 3000, glow: 'knocks' }, K5: { who: 'kip', how: 'fit', clip: 'idle-shell-adjust', ms: 2400, glow: 'hex' }, K7: { who: 'kip', how: 'up', clip: 'idle-look-up', ms: 2200 },
  K9: { who: 'kip', how: 'sit', clip: 'idle-blink-slow', ms: 3000 }, K10: { who: 'kip', how: 'climb', clip: 'idle-look-up', ms: 2600 },
  V2: { who: 'vex', how: 'hold', clip: 'emote-shocked', ms: 1900, glow: 'hand' }, V3: { who: 'vex', how: 'carve', clip: 'act-write', ms: 2900, glow: 'nine' }, V6: { who: 'vex', how: 'drop', clip: 'idle-look-down', ms: 2200 },
  V8: { who: 'vex', how: 'round', clip: 'walk-hurry', ms: 2300 }, V15: { who: 'vex', how: 'play', clip: 'idle-listen', ms: 2400, glow: 'notes', with: ['kip'] },
  O2: { who: 'orra', how: 'read', clip: 'act-read-clue', ms: 3000 }, O4: { who: 'orra', how: 'hear', clip: 'idle-listen', ms: 2600, glow: 'notes' }, O9: { who: 'orra', how: 'ring', clip: 'idle-listen', ms: 2400, glow: 'knocks' },
  O11: { who: 'orra', how: 'look', clip: 'idle-look-down', ms: 3000 }, O14: { who: 'orra', how: 'write', clip: 'act-write', ms: 2600, glow: 'blank' }, O16: { who: 'orra', how: 'drift', clip: 'move-float', ms: 2600 },
  C2: { who: 'orra', how: 'hold', clip: 'object-inspect-close', ms: 2600, with: ['kip', 'vex'] }, C5: { who: 'kip', how: 'hold', clip: 'idle-look-up', ms: 2600, glow: 'stars' },
};
/** the show as rows for the stage at the bench */
export const showRows = (id: string, say: { who: string; say: string }): Row[] => { const s = SHOWS[id]; return [...(s.with ?? []).map((who): Row => ({ who, ms: 0 })), { who: s.who, ms: s.ms, clip: s.clip, cue: `show:${id}` }, { who: say.who as Row['who'], ms: 200, clip: 'idle-look-at-user', say: say.say }]; };
/** twelve half steps to the octave: the tune everybody knows, eight notes (Echo, the song of the clouds, beat 14) */
export const TUNE8 = [0, 4, 7, 5, 12, 11, 7, 12] as const;
