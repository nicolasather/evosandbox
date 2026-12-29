import type { Db, Discovery } from '../types';

/* MATERIALS BEFORE THEIR TIME (owner, 29/12/2026). A few made-up items carry a metal, or silk, in their name and a year long before
   anybody had it: a "Carved Copper Awl" of 14,465 BCE. Their ways fit the years, so the years stay, and the thing is told as made of
   something people did have. Only the words shown change: ids, ways, years and saved games stay as they were. */
interface Early { word: RegExp; before: number; /** what to call it, the next one when that name is taken */ say: readonly string[]; lines?: readonly [string, string]; of: string }
const RULES: readonly Early[] = [
  { word: /\bCopper Awl\b/, before: -9000, say: ['Antler Awl'], lines: ['A pointed antler tool for making holes.', 'It pierces leather and bark.'], of: '' },
  { word: /\bArsenic Bronze\b/, before: -3500, say: ['Red Ochre'], lines: ['Red earth, ground fine for its colour.', 'People marked and painted with it long before anybody worked metal.'], of: '' },
  { word: /\bBronze Ingot\b/, before: -3500, say: ['Ochre Cake'], lines: ['Red earth pressed into a cake.', 'A cake of colour is easy to carry, and good to trade.'], of: '' },
  { word: /\bSilk\b/, before: -4000, say: ['Nettle', 'Bast'], of: 'plant fibre' },
  { word: /\bLead\b/, before: -7000, say: ['Horn', 'Antler', 'Hide'], of: 'horn and hide' },
  { word: /\bBronze\b/, before: -3500, say: ['Shell', 'Amber'], of: 'shell' },
];

export function applyEarly(db: Db): Db {
  const taken = new Set(db.nodes.map(n => n.n.toLowerCase()));
  const nodes = db.nodes.map((n): Discovery => {
    // only made-up items: the ones of the base game and of history keep their words
    if (!/^(ev|es)_/.test(n.id)) return n;
    const r = RULES.find(x => n.ds < x.before && x.word.test(n.n)); if (!r) return n;
    const name = r.say.map(w => n.n.replace(r.word, w)).find(x => !taken.has(x.toLowerCase())); if (!name) return n;
    taken.add(name.toLowerCase());
    const how = /In this \w+ version, .*$/.exec(n.l2)?.[0].replace('its metal was melted out of ore', 'it was heated in a fire');
    if (r.lines) return { ...n, n: name, l1: r.lines[0], l2: how ? `${r.lines[1]} ${how}` : r.lines[1] };
    return { ...n, n: name, l1: `Made of ${r.of}, long before anybody worked metal or silk.` };
  });
  return { ...db, nodes };
}
