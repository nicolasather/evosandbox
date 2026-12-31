/* FOOD WEBS that answer back. Each place is a handful of kinds with who eats whom, and a small model of their numbers: every kind has the number 1
   when the place is as it is. Take one out, or change the weather, and the others follow by the same few rules until they settle.
   It is a model with invented strengths: it shows which way things go, not by how much. What was really seen in such places is told in words. */

export interface Kind { id: string; n: string; /** 0 plants and other makers, 1 eats them, 2 and 3 eats animals */ level: 0 | 1 | 2 | 3; shape: string; size: readonly [string, number]; t: string; /** its branch in the tree of life */ life?: string }
/** eater, eaten, how strongly the eater holds the eaten down (0..1), how much the eater lives from it (0..1) */
export type Bite = readonly [eater: string, eaten: string, press: number, feed: number];
/** one kind makes room or a home for another without being eaten */
export type Help = readonly [helper: string, helped: string, much: number];
export interface Change { id: string; n: string; t: string; /** what it does to the growth of each kind */ push: Readonly<Record<string, number>> }
export interface Web { id: string; n: string; at: string; p: readonly [number, number]; /** years between which it is there; left out: today */ when?: string; line: string; kinds: readonly Kind[]; bites: readonly Bite[]; helps?: readonly Help[]; changes: readonly Change[]; /** what people have seen: which kind was gone, and what came of it */ seen: { gone: string; t: string; src: string; sure?: 'known' | 'debated' }[] }

const k = (id: string, n: string, level: Kind['level'], shape: string, size: Kind['size'], t: string, life?: string): Kind => ({ id, n, level, shape, size, t, life });
export const WEBS: readonly Web[] = [
  {
    id: 'kelp', n: 'A kelp forest', at: 'The Aleutian Islands, Alaska', p: [51.9, -176.6], line: 'A forest under water, thirty metres high. One small furry animal decides whether it stands.',
    kinds: [
      k('kelp', 'Giant kelp', 0, 'frond', ['t', 20], 'A brown alga that grows by up to half a metre a day. It feeds many and houses more.'),
      k('urchin', 'Sea urchin', 1, 'mat', ['l', 0.08], 'It gnaws the kelp off at the foot. When it is hungry it leaves its hole and marches.'),
      k('fish', 'Reef fish', 1, 'fish', ['l', 0.4], 'They hide among the stems and eat what lives on them.'),
      k('otter', 'Sea otter', 2, 'seal', ['l', 1.3], 'It has no fat, only fur. So it must eat a quarter of its weight a day, and it likes urchins.', 'seaotter'),
      k('orca', 'Orca', 3, 'dolphin', ['l', 7], 'Some families hunt mammals. In the 1990s a few of them began to take otters.', 'orca'),
    ],
    bites: [['urchin', 'kelp', 1.25, 0.6], ['otter', 'urchin', 1.1, 0.6], ['otter', 'fish', 0.15, 0.2], ['orca', 'otter', 0.45, 0.35]], helps: [['kelp', 'fish', 0.55]],
    changes: [
      { id: 'warm', n: 'A warmer sea', t: 'Warm water holds little food for kelp. After the hot years of 2014 to 2016 most of it was gone from northern California.', push: { kelp: -0.45 } },
      { id: 'hunt', n: 'Fur hunters come', t: 'By 1911 about 2,000 otters were left of several hundred thousand.', push: { otter: -0.7 } },
    ],
    seen: [{ gone: 'otter', t: 'Where the otters went, the urchins multiplied and ate the kelp down to bare rock. In the 1990s kelp became twelve times rarer on some islands within a few years.', src: 'J. Estes and others, Science 1998' }],
  },
  {
    id: 'savanna', n: 'The savanna', at: 'The Serengeti, Tanzania', p: [-2.3, 34.8], line: 'One and a half million wildebeest walk in a circle after the rain. Everything else follows them.',
    kinds: [
      k('grass', 'Grass', 0, 'frond', ['t', 0.6], 'It grows from below, so it does not mind being mown.'),
      k('tree', 'Acacia', 0, 'tree', ['t', 8], 'Thorns, and ants that defend it for sugar. Seedlings die in every fire.'),
      k('wildebeest', 'Wildebeest', 1, 'cow', ['s', 1.4], 'It mows the grass short, and then there is little left to burn.'),
      k('elephant', 'Elephant', 1, 'elephant', ['s', 3.2], 'It pushes over trees and digs for water. Others drink there after it.', 'africanelephant'),
      k('giraffe', 'Giraffe', 1, 'giraffe', ['t', 5], 'It eats where nobody else can reach.', 'giraffe'),
      k('lion', 'Lion', 2, 'lion', ['s', 1.1], 'It lives in a family and takes what the herd leaves behind.', 'lion'),
      k('vulture', 'Vulture', 3, 'flyer', ['w', 2.2], 'It clears a dead wildebeest within hours, before sickness can spread from it.'),
    ],
    bites: [['wildebeest', 'grass', 0.6, 1.05], ['elephant', 'tree', 0.55, 0.45], ['elephant', 'grass', 0.1, 0.45], ['giraffe', 'tree', 0.25, 0.9], ['lion', 'wildebeest', 0.3, 0.75], ['lion', 'giraffe', 0.2, 0.1], ['vulture', 'wildebeest', 0, 0.6]], helps: [['wildebeest', 'tree', 0.45]],
    changes: [
      { id: 'drought', n: 'Years of drought', t: 'Grass fails first. Those who walk far enough to find rain live.', push: { grass: -0.45, tree: -0.15 } },
      { id: 'plague', n: 'Cattle plague', t: 'Rinderpest came with cattle in the 1890s and killed most wildebeest and buffalo.', push: { wildebeest: -0.6 } },
      { id: 'ivory', n: 'Ivory hunters', t: 'Where elephants are shot, trees close over the grass.', push: { elephant: -0.65 } },
    ],
    seen: [{ gone: 'wildebeest', t: 'When the cattle plague was beaten in the 1960s, the wildebeest grew from about 300,000 to over a million. They ate the grass that had fed the fires, there were fewer fires, and trees came back.', src: 'R. Holdo and others, PLoS Biology 2009' }],
  },
  {
    id: 'wolves', n: 'Wolves and willows', at: 'Yellowstone, USA', p: [44.9, -110.2], line: 'The most famous food web in the world, and the one that is argued about most.',
    kinds: [
      k('willow', 'Willow and aspen', 0, 'tree', ['t', 5], 'Young shoots are the best thing on the menu in winter.'),
      k('elk', 'Elk', 1, 'deer', ['s', 1.4], 'A large deer. In 1995 there were some 17,000 in the north of the park.'),
      k('beaver', 'Beaver', 1, 'beaver', ['l', 1], 'It needs willows to build with, and its ponds make room for willows.', 'beaver'),
      k('bison', 'Bison', 1, 'buffalo', ['s', 1.8], 'Too large for most wolves. There are more of them since there are fewer elk.'),
      k('wolf', 'Grey wolf', 2, 'dog', ['s', 0.75], 'Shot out by 1926, brought back in 1995.', 'wolf'),
      k('raven', 'Raven', 3, 'flyer', ['w', 1.2], 'It follows the pack, and eats from almost every kill.'),
    ],
    bites: [['elk', 'willow', 0.5, 0.45], ['beaver', 'willow', 0.12, 0.95], ['bison', 'willow', 0.2, 0.2], ['wolf', 'elk', 0.5, 0.9], ['raven', 'elk', 0, 0.45]], helps: [['beaver', 'willow', 0.2], ['wolf', 'raven', 0.3]],
    changes: [
      { id: 'dry', n: 'Drier summers', t: 'Willows need wet feet. Warmer summers have dried out many streams.', push: { willow: -0.4 } },
      { id: 'hunting', n: 'Hunters outside the park', t: 'People, bears and cougars take elk too. That is one reason why it is hard to say what the wolves did.', push: { elk: -0.35 } },
    ],
    seen: [{ gone: 'wolf', sure: 'debated', t: 'After the wolves came back there were far fewer elk, and willows and aspens grew taller in places. How much of that is owed to the wolves is debated: a twenty-year experiment found the effect weak, for the beavers and the water were gone as well.', src: 'W. Ripple and others 2025; D. MacNulty and others 2025, Global Ecology and Conservation; N. T. Hobbs and others 2024' }],
  },
  {
    id: 'arctic', n: 'The edge of the ice', at: 'The Barents Sea', p: [77, 35], line: 'The meadow of the Arctic hangs upside down: algae grow under the ice.',
    kinds: [
      k('ice', 'Ice algae', 0, 'mat', ['l', 0.3], 'A brown lawn on the lower side of the ice. It starts the year, weeks before the open sea.'),
      k('krill', 'Tiny crustaceans', 1, 'shrimp', ['l', 0.01], 'As large as a grain of rice, and half of it is fat.'),
      k('cod', 'Polar cod', 2, 'fish', ['l', 0.25], 'It has antifreeze in its blood and hides in cracks of the ice.'),
      k('sealA', 'Ringed seal', 2, 'seal', ['l', 1.4], 'It keeps holes open with its claws and has its young in a cave of snow.', 'seal'),
      k('bearA', 'Polar bear', 3, 'whitebear', ['s', 1.4], 'It cannot catch a seal in open water. It needs the ice to stand on.', 'polarbear'),
    ],
    bites: [['krill', 'ice', 0.25, 0.75], ['cod', 'krill', 0.4, 0.95], ['sealA', 'cod', 0.35, 0.8], ['bearA', 'sealA', 0.4, 1]], helps: [['ice', 'bearA', 0.55], ['ice', 'sealA', 0.25]],
    changes: [
      { id: 'melt', n: 'The ice melts early', t: 'There is about 40 percent less ice in September than around 1980.', push: { ice: -0.6 } },
      { id: 'fishing', n: 'Fishing fleets', t: 'With the ice gone, ships can go where none could go before. Many countries have agreed to wait until 2037.', push: { cod: -0.5 } },
    ],
    seen: [{ gone: 'ice', t: 'In western Hudson Bay the ice now breaks up weeks earlier than in the 1980s. The bears are lighter, have fewer cubs, and there are about half as many.', src: 'Canadian surveys of 1987 to 2021; L. Archer and others, Science 2025' }],
  },
  {
    id: 'reef', n: 'A coral reef', at: 'Discovery Bay, Jamaica', p: [18.5, -77.4], line: 'A thousandth of the sea floor, and a quarter of all kinds of fish in the sea.',
    kinds: [
      k('coral', 'Coral', 0, 'column', ['t', 0.6], 'An animal that farms algae in its skin and builds in stone. Too hot, and it throws its lodgers out: it turns white.', 'corals'),
      k('weed', 'Seaweed', 0, 'frond', ['t', 0.3], 'It grows faster than coral and smothers it, if nobody mows.'),
      k('parrotfish', 'Parrotfish', 1, 'fish', ['l', 0.5], 'It scrapes algae off the stone and turns the stone to sand. Many a white beach is its work.'),
      k('diadema', 'Long-spined urchin', 1, 'spiny', ['l', 0.3], 'A black ball of needles that comes out at night to graze.'),
      k('grouper', 'Grouper', 2, 'lobefin', ['l', 1.2], 'It lies in wait in a cave, and born female, it ends as a male.'),
      k('reefshark', 'Reef shark', 3, 'shark', ['l', 2], 'Where sharks swim, the smaller hunters keep to their caves.', 'sharks'),
    ],
    bites: [['parrotfish', 'weed', 0.45, 0.8], ['diadema', 'weed', 0.7, 0.9], ['grouper', 'parrotfish', 0.3, 0.7], ['reefshark', 'grouper', 0.35, 0.65]], helps: [['weed', 'coral', -1.1], ['coral', 'parrotfish', 0.35], ['coral', 'grouper', 0.25]],
    changes: [
      { id: 'hot', n: 'A sea too hot', t: 'One degree more than in a usual summer, for four weeks, and corals bleach. In 1998, 2010, 2014 to 2017 and since 2023 it happened in every ocean.', push: { coral: -0.6 } },
      { id: 'overfish', n: 'Too many nets', t: 'First the sharks go, then the groupers, then the parrotfish.', push: { reefshark: -0.6, grouper: -0.5, parrotfish: -0.45 } },
    ],
    seen: [{ gone: 'diadema', t: 'In 1983 a sickness killed more than nine in ten of the black urchins of the Caribbean. The fish that grazed had been caught already. Within ten years the reefs of Jamaica were covered with weed: coral fell from half of the ground to less than a twentieth.', src: 'T. Hughes, Science 1994' }],
  },
  {
    id: 'steppe', n: 'The mammoth steppe', at: 'Siberia, 30,000 years ago', p: [68, 150], when: '30,000 years ago', line: 'The largest pasture there has ever been, from Spain to Canada. It is gone.',
    kinds: [
      k('herbs', 'Grass and herbs', 0, 'frond', ['t', 0.4], 'Dry, cold and full of light. Dung kept it growing.'),
      k('moss', 'Moss and shrubs', 0, 'mat', ['l', 0.5], 'It keeps the ground wet and cold, and hardly anybody can live on it.'),
      k('mammothS', 'Woolly mammoth', 1, 'mammoth', ['s', 3], 'It trod down snow and moss, and dunged the ground.', 'mammoth'),
      k('horseS', 'Wild horse', 1, 'horse', ['s', 1.3], 'It scrapes snow away with its hooves, and others graze after it.', 'horse'),
      k('lionS', 'Cave lion', 2, 'lion', ['s', 1.2], 'Larger than any lion of today.', 'lion'),
      k('people', 'People', 3, 'apeman', ['t', 1.7], 'They came to Siberia more than 40,000 years ago, with needles, dogs somewhat later, and spears.', 'sapiens'),
    ],
    bites: [['mammothS', 'herbs', 0.25, 0.95], ['horseS', 'herbs', 0.3, 1], ['mammothS', 'moss', 0.45, 0], ['horseS', 'moss', 0.25, 0], ['lionS', 'horseS', 0.35, 0.85], ['people', 'mammothS', 0.3, 0.2], ['people', 'horseS', 0.15, 0.2]], helps: [['mammothS', 'herbs', 0.45], ['moss', 'herbs', -0.6]],
    changes: [
      { id: 'thaw', n: 'It gets warm and wet', t: 'From 14,700 years ago rain and snow came back. Moss and bog spread where grass had been.', push: { moss: 0.55, herbs: -0.25 } },
      { id: 'more', n: 'More hunters', t: 'A mammoth has one calf in four or five years. A few more deaths a year are enough.', push: { mammothS: -0.45 } },
    ],
    seen: [{ gone: 'mammothS', sure: 'debated', t: 'When the large grazers went, grass gave way to moss and shrubs. Whether the plants changed because the animals were gone, or the animals went because the plants changed, is still being worked out. In a park in Siberia people have brought horses and bison back to see.', src: 'S. Zimov and others, Quaternary Science Reviews 2012; Y. Wang and others, Nature 2021' }],
  },
  {
    id: 'hellcreek', n: 'The last summer of the dinosaurs', at: 'Hell Creek, Montana, 66 million years ago', p: [47.5, -106.9], when: '66 million years ago', line: 'A warm river plain by an inland sea. Nobody there looks up.',
    kinds: [
      k('ferns', 'Ferns and flowers', 0, 'frond', ['t', 1], 'Palms, ferns, magnolias. There is hardly any grass yet.'),
      k('tri', 'Triceratops', 1, 'ceratops', ['l', 8.5], 'The most common large animal of the plain.', 'triceratops'),
      k('edmonto', 'Duck-billed dinosaur', 1, 'iguanodon', ['l', 10], 'It lived in herds and had a mill of a thousand teeth.'),
      k('small', 'Small mammals', 1, 'mouse', ['l', 0.12], 'They eat seeds and insects, sleep in burrows and can go hungry for a while.', 'mammals'),
      k('trex', 'Tyrannosaurus', 3, 'tyrant', ['t', 4], 'Large when old, quick when young, and so it filled two trades.', 'tyrannosaurus'),
    ],
    bites: [['tri', 'ferns', 0.35, 1.1], ['edmonto', 'ferns', 0.35, 1.1], ['small', 'ferns', 0.02, 0.15], ['trex', 'tri', 0.3, 0.55], ['trex', 'edmonto', 0.35, 0.55]], helps: [['tri', 'small', -0.2], ['edmonto', 'small', -0.2]],
    changes: [
      { id: 'dark', n: 'The Sun goes out', t: 'Dust and soot from the impact shut out the light for months or years. Plants stop, and then everything that needs them, step by step.', push: { ferns: -1.6, tri: -0.5, edmonto: -0.5, trex: -0.4 } },
    ],
    seen: [{ gone: 'ferns', t: 'In the rock, a layer of iridium is followed by a layer with hardly anything but spores of ferns. No animal on land that was heavier than about 25 kilos came through. What lived in rivers, in the ground, or on seeds and dead matter had the best chance.', src: 'P. Schulte and others, Science 2010' }],
  },
];

/* ── the model ── */
export interface Model { ids: string[]; /** effect of j on the growth of i */ a: number[][]; r: number[] }
/** Everything stands at 1 when it is left alone: the growth of each kind is set so that all pushes cancel out there. */
export function modelOf(w: Web): Model {
  const ids = w.kinds.map(q => q.id), at = new Map(ids.map((id, i) => [id, i])), n = ids.length, a = ids.map(() => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) a[i][i] = -1; // too many of one kind get in each other's way
  for (const [eater, eaten, press, feed] of w.bites) { const e = at.get(eater)!, f = at.get(eaten)!; a[f][e] -= press; a[e][f] += feed; }
  for (const [from, to, much] of w.helps ?? []) a[at.get(to)!][at.get(from)!] += much;
  return { ids, a, r: a.map(row => -row.reduce((s, x) => s + x, 0)) };
}
export interface Forces { gone?: ReadonlySet<string>; push?: Readonly<Record<string, number>> }
export const TOP = 3.2;
/** below this a kind is as good as gone from the place */
export const RARE = 0.04;
/** One step in time. A kind that eats and has nothing left to eat cannot grow, whatever else is well with it. */
export function step(m: Model, x: readonly number[], f: Forces, dt: number): number[] {
  return x.map((v, i) => { const id = m.ids[i]; if (f.gone?.has(id)) return Math.max(0, v - v * dt * 3); const g = m.r[i] + (f.push?.[id] ?? 0) + m.a[i].reduce((s, q, j) => s + q * x[j], 0); return Math.min(TOP, Math.max(0, v + v * g * dt + (v < 1e-3 && g > 0 ? 2e-4 * dt : 0))); });
}
/** Something is let in again, or the pressure is off: whatever may live here and is as good as gone comes back as a small band, not out of thin air one by one
    (from nothing the numbers grow so slowly at first that the page took them for settled, and nobody ever came back). */
export const BAND = 0.14;
export const welcome = (m: Model, x: readonly number[], gone: ReadonlySet<string>): number[] => x.map((v, i) => (gone.has(m.ids[i]) ? v : Math.max(v, BAND)));
/** Where it all comes to rest. */
export function settle(w: Web, f: Forces, time = 90, dt = 0.05): Record<string, number> { const m = modelOf(w); let x = m.ids.map(() => 1); for (let t = 0; t < time; t += dt) x = step(m, x, f, dt); return Object.fromEntries(m.ids.map((id, i) => [id, x[i]])); }
export const pushOf = (w: Web, on: ReadonlySet<string>): Record<string, number> => { const out: Record<string, number> = {}; for (const c of w.changes) if (on.has(c.id)) for (const [id, v] of Object.entries(c.push)) out[id] = (out[id] ?? 0) + v; return out; };
/** in words, beside how it was */
export const amount = (v: number): string => (v < RARE ? 'gone' : v < 0.35 ? 'rare' : v < 0.85 ? 'fewer' : v <= 1.18 ? 'as before' : v < 1.8 ? 'more' : 'far more');
export const whoEats = (w: Web, id: string): string[] => w.bites.filter(b => b[1] === id).map(b => b[0]);
export const eatenBy = (w: Web, id: string): string[] => w.bites.filter(b => b[0] === id).map(b => b[1]);
