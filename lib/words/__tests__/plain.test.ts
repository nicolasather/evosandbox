import chronicle from '@/data/news/chronicle.json';
import humanity from '@/data/news/humanity.json';
import story from '@/data/earth/story.json';
import more from '@/data/earth/more.json';
import world from '@/data/earth/world.json';
import texts from '@/data/expansion/item_text.json';
import { PERIODS } from '@/components/timeline3d/periods';
import { plain } from '../plain';

const words = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(words) : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => k !== '_note' && k !== 'sources' && k !== 's').flatMap(([, v]) => words(v)) : []);

test('takes the mark off and leaves the sentence', () => {
  expect(plain('A guess: gardens climb the towers.')).toBe('Gardens climb the towers.');
  expect(plain('Prediction: It could notice.')).toBe('It could notice.');
  expect(plain('Forecast of the United Nations. In 1950 it was one in eleven.')).toBe('In 1950 it was one in eleven.');
  expect(plain('A forecast.')).toBe(''); expect(plain(undefined)).toBeUndefined();
  expect(plain('Guesses run from two million years.')).toBe('Guesses run from two million years.');
});
test('no line that the player reads begins with such a mark', () => {
  const all = [chronicle, humanity, story, more, world, texts].flatMap(words).concat(PERIODS.map(p => p.says)).map(t => plain(t));
  expect(all.filter(t => /^(a )?(guess|prediction|forecast)\b/i.test(t))).toEqual([]);
});
