/* Sparse, authored, character-specific lines. No generation, no network. Each carries a `voiceCueId` for a future voice
   pass (playback is disabled today). Policy: 1-5 words for ordinary lines, 6 at most for help. */
import type { CharacterId, DialogueLine } from './types';

export const MAX_WORDS = 6;
export const LINE_MIN_MS = 1200;
export const LINE_MAX_MS = 2200;

const L = (speakerId: CharacterId, id: string, text: string): DialogueLine => ({ id, speakerId, text, voiceCueId: `vc.${speakerId}.${id}` });

export const DIALOGUE: readonly DialogueLine[] = [
  L('kip', 'kip.found', 'Nice. That works.'), L('kip', 'kip.oops', 'Oh. My mistake.'), L('kip', 'kip.help', 'Happy to help.'),
  L('kip', 'kip.hmm', 'Hm. Let me think.'), L('kip', 'kip.hi', 'Hello again.'), L('kip', 'kip.poke', 'Hey, hello up there.'),
  L('kip', 'kip.worry', 'Careful with that.'), L('kip', 'kip.done', 'Good work, everyone.'), L('kip', 'kip.hint', 'Maybe try this one?'), L('kip', 'kip.try', 'Can I have a go?'), L('kip', 'kip.gift', 'Oh, thanks. That is kind.'),
  L('vex', 'vex.innocent', 'Oops! Too much bounce!'), L('vex', 'vex.prank', 'Pick me! Pick ME!'), L('vex', 'vex.found', 'WOOHOO! New thing!'),
  L('vex', 'vex.fail', 'Kaboom! Again, again!'), L('vex', 'vex.poke', 'Boing! Do that again!'), L('vex', 'vex.bored', 'Can I jump on it?'),
  L('vex', 'vex.done', 'We are SO good!'), L('vex', 'vex.worry', 'Eek! I mean… wheee!'), L('vex', 'vex.hint', 'This one! It looks bouncy!'), L('vex', 'vex.back', 'Boing! Miss me?'), L('vex', 'vex.gift', 'A present! Does it bounce?'),
  L('orra', 'orra.interest', 'Fascinating. Do you have sources?'), L('orra', 'orra.putback', 'Please label that first.'), L('orra', 'orra.found', 'As my model predicted!'),
  L('orra', 'orra.fail', 'A negative result. Still data.'), L('orra', 'orra.poke', 'Yes? I was calculating.'), L('orra', 'orra.done', 'Peer reviewed. By me.'),
  L('orra', 'orra.worry', 'The error bars are large.'), L('orra', 'orra.hint', 'Look at the evidence.'), L('orra', 'orra.pattern', 'Ooh. There is a pattern.'), L('orra', 'orra.hello', 'You are 0.3 seconds late.'), L('orra', 'orra.gift', 'A specimen! For my collection?'),
];

const BY_ID = new Map(DIALOGUE.map(d => [d.id, d]));
export const getLine = (id: string): DialogueLine | undefined => BY_ID.get(id);
export const wordCount = (t: string) => t.trim().split(/\s+/).length;

/** Which line (if any) a speaking character reaches for, by tone. */
export const LINE_BY_TONE: Record<CharacterId, Partial<Record<string, string>>> = {
  kip: { greet: 'kip.hi', poke: 'kip.poke', big: 'kip.found', celebrate: 'kip.found', fail: 'kip.oops', worry: 'kip.worry', complete: 'kip.done', hint: 'kip.hint', question: 'kip.hmm', confused: 'kip.hmm', locked: 'kip.help', work: 'kip.try' },
  vex: { greet: 'vex.back', poke: 'vex.poke', big: 'vex.found', celebrate: 'vex.found', fail: 'vex.fail', worry: 'vex.worry', complete: 'vex.done', hint: 'vex.hint', question: 'vex.prank', idle: 'vex.bored', work: 'vex.innocent' },
  orra: { greet: 'orra.hello', poke: 'orra.poke', big: 'orra.found', celebrate: 'orra.found', fail: 'orra.fail', worry: 'orra.worry', complete: 'orra.done', hint: 'orra.hint', question: 'orra.interest', observe: 'orra.pattern', confused: 'orra.interest' },
};

