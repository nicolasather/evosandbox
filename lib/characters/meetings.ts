/* WHEN TWO OF THEM MEET. Seldom: every few minutes one goes over to another, in its own way, they have a word, and each goes back to its
   own business. Who they are shows in it: Orra knows everything, Vex cannot stand still, Kip is the sensible one.
   Only a list of beats; the stage plays them (CharacterStage, `meet`). A beat ends when its clips and its words have been seen. */
import type { CharacterId } from './types';

export interface Beat {
  /** whose beat it is: 0 the one who comes, 1 the one who is visited */ who: 0 | 1;
  /** near: beside the other · over: in one jump to the far side of the other · above: in the air over the other · jump: straight up · rise: higher · away: off again */
  move?: 'near' | 'over' | 'above' | 'jump' | 'rise' | 'away';
  say?: string; clip?: string; /** what the other one does meanwhile */ other?: string;
}
export interface Meeting { id: string; cast: readonly [CharacterId, CharacterId]; beats: readonly Beat[] }

/** from one meeting to the next; the first comes a little sooner */
export const MEET_MS: readonly [number, number] = [150_000, 300_000];
export const nextMeeting = (first: boolean, rnd: () => number = Math.random): number => (first ? 0.5 : 1) * (MEET_MS[0] + rnd() * (MEET_MS[1] - MEET_MS[0]));

export const MEETINGS: readonly Meeting[] = [
  { id: 'leapfrog', cast: ['vex', 'kip'], beats: [
    { who: 0, move: 'near', say: 'Duck!' }, { who: 1, clip: 'shell-tuck' }, { who: 0, move: 'over' }, { who: 1, say: 'You could walk around.', clip: 'idle-curious-cock' }, { who: 0, say: 'Walk? Never heard of it!', clip: 'emote-laugh' }] },
  { id: 'sideways', cast: ['orra', 'kip'], beats: [
    { who: 0, move: 'near', say: 'Question. Do you walk sideways?', clip: 'act-write' }, { who: 1, say: 'Only when I am late.', clip: 'guide-think-pose' }, { who: 0, say: 'Remarkable. Writing that down.', clip: 'act-write', other: 'emote-smile' }] },
  { id: 'gravity', cast: ['vex', 'orra'], beats: [
    { who: 0, move: 'near', say: 'Come down and bounce!' }, { who: 1, move: 'rise', say: 'Gravity and I disagree.', clip: 'guide-gently-correct' }, { who: 0, move: 'jump' }, { who: 0, move: 'jump', say: 'Almost got you!' }, { who: 1, say: 'Off by eleven centimetres.', clip: 'object-measure', other: 'emote-laugh' }] },
  { id: 'five', cast: ['kip', 'vex'], beats: [
    { who: 0, move: 'near', say: 'Good jumping today.', clip: 'guide-nod-correct' }, { who: 1, say: 'Good climbing! Up top!', clip: 'emote-bounce-excited' }, { who: 0, clip: 'cheer-high-five', other: 'cheer-high-five' }, { who: 1, clip: 'cheer-spin-burst', other: 'emote-smile' }] },
  { id: 'sums', cast: ['orra', 'vex'], beats: [
    { who: 0, move: 'near', say: 'Quick. Seven times eight?', clip: 'guide-count-on-fingers' }, { who: 1, say: 'A lot! Do I win?', clip: 'silly-dance-terribly' }, { who: 0, say: 'Fifty-six. But nice dancing.', clip: 'guide-gently-correct' }] },
  { id: 'floating', cast: ['kip', 'orra'], beats: [
    { who: 0, move: 'near', say: 'How do you stay up?', clip: 'idle-look-up' }, { who: 1, say: 'Buoyancy. And reading a lot.', clip: 'act-read-clue' }, { who: 0, say: 'I will stick to walls.', clip: 'emote-thumbs-up', other: 'cheer-quiet-pride' }] },
  { id: 'overhead', cast: ['orra', 'kip'], beats: [
    { who: 0, move: 'above', say: 'Do not mind me. Measuring.', clip: 'object-measure' }, { who: 1, say: 'Measuring what?', clip: 'idle-look-up' }, { who: 0, say: 'Your shell. It is hexagonal-ish.', clip: 'act-write', other: 'emotion-proud' }, { who: 0, move: 'away' }] },
  { id: 'race', cast: ['vex', 'kip'], beats: [
    { who: 0, move: 'near', say: 'Race you to the wall!', clip: 'emote-bounce-excited' }, { who: 1, say: 'You go. I have time.', clip: 'emote-smile' }, { who: 0, move: 'away', say: 'I won! I won!' }, { who: 0, clip: 'cheer-victory-pose', other: 'cheer-applause' }] },
];

/** One that these can hold now, and not the same as last time. */
export function pickMeeting(free: readonly CharacterId[], last: string | null, rnd: () => number = Math.random, fits: (m: Meeting) => boolean = () => true): Meeting | null {
  const can = MEETINGS.filter(m => m.cast.every(c => free.includes(c)) && fits(m)), fresh = can.filter(m => m.id !== last), list = fresh.length ? fresh : can;
  return list[Math.floor(rnd() * list.length)] ?? null;
}
