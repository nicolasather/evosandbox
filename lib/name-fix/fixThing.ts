import fixes from '@/data/name-fix/words.json';

const { phrases, words } = fixes as { phrases: Record<string, string>; words: Record<string, string> };

/** The thing part of a list item's name (all but the first word), written out. */
export function fixThing(thing: string): string {
  const whole = phrases[thing] ?? phrases[thing.replace(/(?<=\S) [a-z]$/, '')] ?? thing.replace(/(?<=\S) [a-z]$/, '');
  return whole.split(' ').map(w => words[w] ?? w).join(' ');
}
