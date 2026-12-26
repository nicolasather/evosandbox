import itemsJson from '@/data/expansion/era31k/items.json';
import { fixThing } from '../../name-fix/fixThing';
import type { Category, Discovery } from '../../types';
import type { ArtRef } from '../master/art';

/* What list items still lacked to be made logically (anh Tuấn, 26/12/2026): the real source of their first word
   ("Edo artisans") and, where nothing of their kind was close enough in time, the thing as it stood then ("1850s abacus").
   Names, years and stages are from the list he filled in; the lines the player reads are built here from the short
   descriptions of the words and things. Dates are estimates, no source has been checked. */

type Row = [id: string, name: string, year: number, cat: Category, era: Discovery['era'], rec: string[][], art: ArtRef, role: number, key: string];
const data = itemsJson as unknown as { roles: string[]; full: Record<string, string>; words: Record<string, string>; things: Record<string, string>; items: Row[] };
/** numbers well above every other list */
const FIRST_NO = 300_000;

const ROLE_LINES: Record<string, string> = {
  '{} homeland': 'The land where the {} way of doing things took root.', '{} artisans': 'The people who made things the {} way.',
  '{} workshop': 'A workshop where {} work was done.', '{} market': 'The market where {} goods changed hands.', '{}': 'The real {} behind the things that carry the name.',
  '{} hide': 'Hide taken from the {}.', '{} bone': 'Bone taken from the {}.', '{} range': 'The ground where the {} lived.', '{} plant': 'The {} plant itself.',
  '{} seed': 'Seed kept from the {} for the next sowing.', '{} harvest': 'The {} crop brought in.', '{} field': 'Ground sown with {}.',
  '{} deposit': 'A natural deposit of {}.', '{} quarry': 'The place where {} was dug or broken out.', '{} workers': 'The people who worked {}.',
  '{} patent': 'A patent on a {} invention.', '{} drawings': 'Working drawings of {} designs.', '{} specification': 'The written rules of {}.',
  '{} software': 'The program that runs {}.', '{} developers': 'The people who build {}.', '{} manual': 'The manual that explains {}.',
  '{} idea': 'The idea behind the things called {}.', '{} design studio': 'A studio that designs in the {} manner.', '{} handbook': 'A handbook of the {} manner.',
  '{} movement': 'People who took up the {} way together.', '{} region': 'The part of space called {}.', '{} station': 'A station working at {}.',
  '{} engineers': 'The engineers who build for {}.', '{} works': 'Works that build for {}.',
};

const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const when = (year: number) => (year < 0 ? `${-year} BCE` : `${year}`);

function lines([, , year, , , , , role, key]: Row): [string, string] {
  let l1: string, l2: string;
  if (role < 0) {
    const thing = fixThing(key);
    l1 = data.things[key] ?? `The ${thing} as it was in its own time.`;
    l2 = `The ${thing} in the form it had around ${when(year)}.`;
  } else {
    const word = data.full[key] ?? key;
    l1 = ROLE_LINES[data.roles[role]].replace('{}', word);
    const said = data.words[key];
    l2 = said ? `Known for ${low(said.replace(/^Rooted in /, ''))}` : `In this game it is where “${word}” things come from.`;
  }
  // what does not exist yet is told as a prediction, as everywhere in the game
  return [l1, year > 2026 ? `Prediction: ${low(l2)}` : l2];
}

export const ERA31K_NODES: Discovery[] = data.items.map((row, k) => {
  const [id, n, ds, cat, era, rec] = row;
  const [l1, l2] = lines(row);
  return {
    id, no: FIRST_NO + k, n, era, cat, date: ds < 0 ? `EST. ${-ds} BCE` : `${ds} CE`, ds, rar: ds > 2026 ? 'uncommon' : 'common', l1, l2, l3: '', ev: 'Not yet sourced', src: ['source_required'],
    rec, tags: [cat], vis: 'line_procedural', caution: ds > 2026 ? 'This is a guess about the future.' : 'The date is an estimate.', depth: null, need: 0, uses: [],
  } as unknown as Discovery;
});

export const ERA31K_ART_REF: ReadonlyMap<string, ArtRef> = new Map(data.items.map(r => [r[0], r[6]]));
