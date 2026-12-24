/* What each creature says when it first walks on. The screen goes dark behind it and nothing else happens until it has finished
   (components/characters/CrewIntro.tsx), so the lines are short and each one says one thing. `clip` is what it does while it says it. */
import type { CharacterId } from './types';

export interface IntroLine { text: string; clip: string }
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
      { text: 'Psst! Down here. Hello!', clip: 'guide-wave-over' },
      { text: 'I’m Kip. This is my shell. I keep my tools in it. And snacks.', clip: 'cheer-hop-clap' },
      { text: 'You put two things together and made a NEW thing. How did you do that?!', clip: 'emotion-delighted' },
      { text: 'I’m staying. I’ll be walking around down here. Poke me if you get bored!', clip: 'cheer-two-arm' },
    ],
    done: 'Welcome, Kip!',
  },
  vex: {
    enter: 'drop',
    lines: [
      { text: 'Nobody move. I was never here.', clip: 'emotion-curious' },
      { text: 'Fine. I’m Vex. If something goes missing, it was Kip.', clip: 'prank-innocent-whistle' },
      { text: 'I do tricks. I bump into buttons. Sometimes I even say sorry.', clip: 'jump-spin' },
      { text: 'Go on, make something. I’ll be watching. From everywhere.', clip: 'cheer-spin-burst' },
    ],
    done: 'Hi, Vex',
  },
  orra: {
    enter: 'drift',
    lines: [
      { text: 'Good evening. Please, do not get up.', clip: 'guide-wave-over' },
      { text: 'I am Orra. I write down everything that ever happened.', clip: 'object-inspect-close' },
      { text: 'You have built cities. That will take me several pages.', clip: 'emotion-delighted' },
      { text: 'Carry on. I shall float nearby and be quietly impressed.', clip: 'cheer-two-arm' },
    ],
    done: 'Nice to meet you, Orra',
  },
};

/** How long one letter takes to appear, ms. */
export const LETTER_MS = 26;
