import { familyOf } from '@/lib/families/classify';

/* WHAT SOLID AN ITEM IS, from its name, then its first description line, then its visual family.
   One rule for every item, authored or made while playing: lib/plate3d.ts turns the answer into depth.
     round  turned about its upright axis: fruit, balls, planets, pots, bottles
     box    deep: houses, machines, vehicles, furniture
     flat   thin: paper, cloth, coins, blades, charts
     solid  everything else: a medium thickness */

export type Form = 'round' | 'box' | 'flat' | 'solid';
export interface FormItem { id: string; n?: string; l1?: string; cat?: string; tags?: readonly string[] }

const list = (s: string) => s.trim().split(/\s+/);
const WORDS: Record<Form, string[]> = {
  /* known not to be any of the others, whatever their description or family says */
  solid: list(`tree plant flower bush grass forest person man woman child king queen animal bird fish dog cat horse cow pig sheep duck goose chicken elephant whale shark insect spider snake star starfish
    mountain volcano river lake island hill game sword axe hammer spear bow arrow wheel gear wood timber log rod stick pole rope cord bone antler horn tooth hand foot`),
  round: list(`apple orange lemon lime grape cherry peach plum pear apricot mango papaya avocado coconut melon watermelon pumpkin gourd squash tomato potato onion garlic
    turnip radish beet cabbage lettuce egg eggplant fig olive berry blueberry cranberry strawberry persimmon pomegranate kiwi nut walnut hazelnut almond acorn chestnut peanut seed grain bean pea peppercorn truffle tuber
    ball basketball football baseball marble bead pearl bubble droplet sphere globe orb planet moon sun mercury venus mars jupiter saturn uranus neptune pluto earth asteroid meteorite deimos phobos dwarf giant
    pot jar vase urn amphora bottle flask beaker cup mug goblet chalice bowl barrel bucket cauldron kettle teapot teacup pitcher jug vessel crucible tankard crock tun vat canteen decanter
    bulb bell candle can tin silo column pillar mushroom dumpling bun bread cupcake muffin pill capsule cell atom proton neutron nucleus spore
    rocket missile torpedo bullet grenade bomb balloon hourglass lantern spool drum helmet skull dome snowman pellet droid meatball onigiri cork stopper buoy thimble cocoon nest beehive`),
  box: list(`box house building temple church cathedral mosque pagoda palace castle fortress fort tower skyscraper hut cabin longhouse granary barn stable warehouse storehouse factory mill school hospital bank market shop store
    library museum theatre theater stadium hotel prison station airport office farm coop greenhouse laboratory workshop lighthouse chest cabinet drawer bookshelf shelf wardrobe closet safe container crate coffin sarcophagus suitcase
    oven stove furnace kiln forge refrigerator freezer dishwasher microwave toaster machine computer mainframe supercomputer server console radio television tv camera printer projector typewriter telephone phone smartphone battery engine motor turbine generator reactor boiler transformer
    car automobile taxi truck bus van tram train locomotive wagon cart carriage tractor bulldozer tank ambulance ship boat submarine ferry barge canoe sailboat galley raft plane airplane aircraft spaceship spacecraft satellite rover
    bed table desk chair sofa bench stool throne piano organ harpsichord altar podium brick block ingot dice cube adobe concrete slab dam bridge viaduct aqueduct wall gate arch portal pyramid ziggurat stairs staircase elevator escalator
    robot android robotics lathe press loom crane forklift pump lock well cistern pier wharf shipyard capacitor module unit rack processor router switchgear habitat colony city village town`),
  flat: list(`paper card postcard banknote money bill coin medal token ticket stamp letter envelope page leaf map chart diagram poster painting portrait print photograph photo certificate diploma passport contract treaty receipt newspaper scroll parchment papyrus tablet
    cloth fabric textile linen silk flag banner sail curtain carpet rug blanket mat towel tapestry ribbon lace web net mesh sheet foil film membrane skin hide pelt leather sticker label
    knife blade dagger razor scalpel saw scissors key comb feather wafer die chip panel screen display mirror pane tile plate disc disk record cd dvd gasket washer
    symbol theorem equation theory law principle algorithm curve triangle circle square graph fractal spiral pattern maze tarot playing calendar alphabet inscription logo website browser software interface code language
    pancake pizza tortilla cookie biscuit cracker waffle`),
};
const KIND = new Map<string, Form>();
for (const f of ['solid', 'flat', 'box', 'round'] as const) for (const w of WORDS[f]) KIND.set(w, f);

const FAMILY_FORM: Record<string, Form> = {
  '06': 'flat', '07': 'flat', '24': 'flat', '25': 'flat', '30': 'flat', '35': 'flat', '37': 'flat', '39': 'flat',
  '10': 'round', '11': 'box', '12': 'box', '13': 'box', '14': 'box', '16': 'box', '17': 'box', '31': 'box', '34': 'box',
};

const PREP = new Set(['of', 'for', 'with', 'from', 'to', 'in', 'on', 'at', 'by', 'that', 'which', 'who', 'whose', 'used', 'made', 'and', 'or', 'where']);
const toks = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]s\b/g, '').split(/[^a-z]+/).filter(Boolean);
const look = (w: string): Form | undefined => KIND.get(w) ?? KIND.get(w.replace(/ies$/, 'y')) ?? KIND.get(w.replace(/(ch|sh|x|s|o)es$/, '$1')) ?? KIND.get(w.replace(/s$/, ''));

/** The last known word of the head phrase decides: "Clay Storage Jar" is a jar, "Bottle Cap" is not a bottle. */
function headForm(text: string): Form | undefined {
  const all = toks(text).filter(t => !/^(i{1,3}|iv|v|vi{0,3}|ix|x)$/.test(t));
  const cut = all.findIndex((t, i) => i > 0 && PREP.has(t)), t = cut > 0 ? all.slice(0, cut) : all;
  return t.length ? look(t[t.length - 1]) : undefined;
}

export function formOf(item: FormItem): Form {
  // a person's or a place's name says nothing about a shape; the description of a person never names a solid either
  const l1 = (item.l1 ?? '').split(/[,.;:(]/)[0].replace(/^(a|an|the)\s+/i, '');
  return headForm(item.n ?? '') ?? headForm(l1) ?? (item.n ? FAMILY_FORM[familyOf(item)] : undefined) ?? 'solid';
}
