/* Which face a clip shows and what it needs in the claw. Pure: derived from the clip's id and effect marks, so all clips get one. */
import type { ClipDef, PropKind } from './types';

export type Face = 'happy' | 'angry' | 'shocked' | 'dizzy' | 'sleepy' | 'blush' | 'hearts' | 'cry';
export type Tool = 'magnify' | 'slate' | 'tools' | 'scan';
/** things only a trick takes out */
type TrickThing = 'rope' | 'spool' | 'hole' | 'hammer';
/** everything there is a drawing of in the shell (components/characters/CharacterRig, PROPS) */
export type HeldProp = Exclude<PropKind, 'proxy' | 'portal'> | Tool | TrickThing;

const FACE_RULES: [RegExp, Face][] = [
  [/cry|sulk|loser|disappoint|merge-fail|apolog/, 'cry'],
  [/(^|-)(sleep|doze|snooze|nap|yawn|perch)/, 'sleepy'],
  [/dizzy|spin-out|see-stars|hit-head|crash|bonk|wall|collide|fall-after|belly/, 'dizzy'],
  [/angry|annoyed|frustrat|stomp|argue|brawl|fight-(?!victory|apology)|pout/, 'angry'],
  [/shock|surprise|startle|flee|scream|yelp|alarm|wake-up|lens/, 'shocked'],
  [/blush|embarrass/, 'blush'],
  [/hug|love|adore|nuzzle/, 'hearts'],
  [/cheer|celebrat|happy|delight|dance|victory|success|laugh|smile|wave|greet|high-five|proud/, 'happy'],
];
const FX_FACE: Partial<Record<string, Face>> = { anger: 'angry', tears: 'cry', zzz: 'sleepy', swirl: 'dizzy', stars: 'dizzy', hearts: 'hearts', blush: 'blush', exclaim: 'shocked', laugh: 'happy', smile: 'happy' };

/* Pointing, a thumb up, a high five and a grab are acted with the creature's own claw (the clips already pose it). */
const TOOL_RULES: [RegExp, Tool][] = [
  [/inspect|peer|examine|search/, 'magnify'],
  [/note|map|blueprint|slate|plan|record|ledger|read|pretend-understand/, 'slate'],
  [/scan|decod|decipher|translate|signal/, 'scan'],
  [/polish|repair|build|hammer|forge/, 'tools'],
];

export function faceFor(clip: ClipDef): Face | null {
  for (const [re, f] of FACE_RULES) if (re.test(clip.id)) return f;
  for (const k of clip.fx ?? []) if (FX_FACE[k]) return FX_FACE[k]!;
  return null;
}

/** What a clip needs in the claw: its own prop, or a tool that goes with what it does. Nothing for most clips. */
export function heldFor(clip: ClipDef): HeldProp | null {
  if (clip.prop === 'portal') return null;
  if (clip.prop && clip.prop !== 'item' && clip.prop !== 'proxy') return clip.prop;
  if (clip.category !== 'idle' && clip.category !== 'walk') for (const [re, t] of TOOL_RULES) if (re.test(clip.id)) return t;
  return clip.prop ? 'item' : null;
}

/** clips in which it is off the ground for a while: the rotor on its feeler comes out */
export const flies = (clip: ClipDef): boolean => /float|hover|flight|glide/.test(clip.id);
/** clips in which the thing leaves the claw */
export const throws = (clip: ClipDef): boolean => /throw|toss|juggle|roll-to|kick/.test(clip.id);
