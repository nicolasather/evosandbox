/* What each creature says when it first walks on. The screen goes dark behind it and nothing else happens until it has finished
   (components/characters/CrewIntro.tsx), so the lines are short and each one says one thing. `clip` is what it does while it says it. */
import type { CharacterId } from './types';

export interface IntroLine { text: string; clip: string; /** said instead once the player has made more than `late` things */ late?: { over: number; text: string } }
export interface Introduction {
  /** How it comes on: up over the bottom edge, down from above, or drifting in. */
  enter: 'climb' | 'drop' | 'drift';
  lines: IntroLine[];
  /** The button on the last line. */
  done: string;
}

export const INTRODUCTIONS: Record<CharacterId, Introduction> = {
  kip: {
    enter: 'climb',
    lines: [
      { text: 'Hello. Down here.', clip: 'guide-wave-over' },
      { text: 'I’m Kip. I’m a crab. This is my shell.', clip: 'emote-smile' },
      { text: 'You put two things together and made a new one. Nicely done.', clip: 'emotion-delighted' },
      { text: 'I’ll be around. On the ground, mostly. Sometimes up a wall.', clip: 'cheer-two-arm' },
    ],
    done: 'Welcome, Kip!',
  },
  vex: {
    enter: 'drop',
    lines: [
      { text: 'BOING! Hi! Hello! Hi!', clip: 'emote-bounce-excited' },
      { text: 'I’m Vex! I have springs for legs! SPRINGS!', clip: 'jump-pogo' },
      { text: 'I can jump from anything to anything. Watch! Are you watching?', clip: 'jump-spin' },
      { text: 'Make more things! I need more things to jump on!', clip: 'cheer-spin-burst' },
      { text: 'Anyway. How did I get here?', clip: 'emote-scratch-head' },
    ],
    done: 'Hi, Vex',
  },
  orra: {
    enter: 'drift',
    lines: [
      { text: 'Good evening. Please, do not get up.', clip: 'guide-wave-over' },
      { text: 'I am Orra. I float, I read, and I write everything down. With footnotes.', clip: 'object-inspect-close' },
      { text: 'You have made sixty things. I counted them. Twice.', clip: 'emotion-delighted', late: { over: 69, text: 'You have made a great many things. I counted them. Twice.' } },
      { text: 'Carry on. I shall hover nearby and take notes.', clip: 'cheer-two-arm' },
    ],
    done: 'Nice to meet you, Orra',
  },
};

/** What it says to a player who has made this many things. */
export const introLines = (id: CharacterId, made: number): IntroLine[] =>
  INTRODUCTIONS[id].lines.map(l => (l.late && made > l.late.over ? { ...l, text: l.late.text } : l));

/** How long one letter takes to appear, ms. */
export const LETTER_MS = 26;
