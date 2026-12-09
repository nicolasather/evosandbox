/* Which face and which hand tool a clip shows. Pure: derived from the clip's id and effect marks, so all clips get one. */
import type { ClipDef } from './types';

export type Face = 'happy' | 'angry' | 'shocked' | 'dizzy' | 'sleepy' | 'blush' | 'hearts' | 'cry';
export type Gesture = 'point' | 'thumbs' | 'magnify' | 'clipboard' | 'tools' | 'scan' | 'grab' | 'highfive';

const FACE_RULES: [RegExp, Face][] = [
  [/cry|sulk|loser|disappoint|merge-fail|apolog/, 'cry'],
  [/sleep|doze|snooze|nap|yawn/, 'sleepy'],
  [/dizzy|spin-out|see-stars|hit-head|crash|bonk|wall|collide|fall-after/, 'dizzy'],
  [/angry|annoyed|frustrat|stomp|argue|brawl|fight-(?!victory|apology)|pout/, 'angry'],
  [/shock|surprise|startle|flee|scream|yelp|alarm|wake-up|lens/, 'shocked'],
  [/blush|embarrass/, 'blush'],
  [/hug|love|adore|nuzzle/, 'hearts'],
  [/cheer|celebrat|happy|delight|dance|victory|success|laugh|smile|wave|greet|high-five|proud/, 'happy'],
];
const FX_FACE: Partial<Record<string, Face>> = { anger: 'angry', tears: 'cry', zzz: 'sleepy', swirl: 'dizzy', stars: 'dizzy', hearts: 'hearts', blush: 'blush', exclaim: 'shocked', laugh: 'happy', smile: 'happy' };

const GESTURE_RULES: [RegExp, Gesture][] = [
  [/high-five|applause/, 'highfive'],
  [/thumbs/, 'thumbs'],
  [/inspect|peer|sniff|examine|lens|search|spot/, 'magnify'],
  [/note|map|blueprint|slate|plan|record|ledger|read|pretend-understand/, 'clipboard'],
  [/scan|decod|decipher|translate|signal/, 'scan'],
  [/point|demonstrate|suggest|show-target/, 'point'],
  [/polish|repair|build|struggle|hammer|forge|craft-combine|bring-together/, 'tools'],
  [/steal|pocket|grab|snatch|catch/, 'grab'],
];

export function faceFor(clip: ClipDef): Face | null {
  for (const [re, f] of FACE_RULES) if (re.test(clip.id)) return f;
  for (const k of clip.fx ?? []) if (FX_FACE[k]) return FX_FACE[k]!;
  return null;
}

export function gestureFor(clip: ClipDef): Gesture | null {
  if (clip.category === 'idle' || clip.category === 'walk') return null;
  for (const [re, g] of GESTURE_RULES) if (re.test(clip.id)) return g;
  return null;
}
