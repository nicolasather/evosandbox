import type { KClass } from './index';

/* HOW MUCH AN ITEM IS WORTH, before its era's slice is shared out. The scale measures ENERGY, so the question is always the same:
   what does this item do to the energy a civilization commands?

     weight  =  role  x  key technology  x  reach

     role    what it does with energy: a source counts most, then machines that run on it, then food (muscle is energy too), then
             tools and materials, then knowledge, then culture. A future item is judged by the size of what it runs on instead:
             a home, a city, a planet, a solar system, a star, a galaxy.
     key     the world's major inventions (data/majors.json) count several times more.
     reach   an item that many others are built on counts more, on a slow (log) curve.

   Everything is read from the item itself, so new items are judged without any change here. data/kardashev/config.json `weights`
   overrides one item by id. */

export type Role = 'source' | 'machine' | 'food' | 'tool' | 'idea' | 'culture' | 'nature' | 'home' | 'city' | 'planet' | 'system' | 'star' | 'galaxy';

export const ROLES: Readonly<Record<Role, { weight: number; says: string }>> = {
  source: { weight: 8, says: 'an energy source' },
  machine: { weight: 4, says: 'runs on energy at scale' },
  food: { weight: 3, says: 'feeds more people' },
  tool: { weight: 2, says: 'a tool or material' },
  idea: { weight: 1, says: 'knowledge' },
  culture: { weight: 0.6, says: 'culture' },
  nature: { weight: 0.4, says: 'from the living world' },
  home: { weight: 1, says: 'changes a home' },
  city: { weight: 3, says: 'changes a city' },
  planet: { weight: 9, says: 'works at the size of a planet' },
  system: { weight: 14, says: 'works across the solar system' },
  star: { weight: 28, says: 'draws on a whole star' },
  galaxy: { weight: 40, says: 'reaches between the stars' },
};

const NOT_ENERGY = /\b(game|search|physics|recommendation|inference|difference|analytical|soundtrack|simulation|rendering) engine|\bfire (insurance|extinguisher|alarm|hose|brigade|safety)|fireworks?|transformer (architecture|model)|\bcard game|\btoy\b|pigment|wind screen|\bmodel (train|ship|car)|space invaders|rocket league/;
const SOURCE = /^(controlled )?fire$|\b(campfire|hearth|kindling|charcoal|coal|peat|firewood|bonfire|wind ?mill|water ?mill|water ?wheel|tide mill|(wind|water|steam|tidal|solar|geothermal|nuclear|hydro(electric)?) (power|energy)|(wind|water|steam|gas|hydroelectric|tidal) turbine|steam engine|hydroelectric|geothermal|solar (panel|cell|farm|thermal)|photovoltaics?|nuclear (reactor|fission|fusion)|fission|fusion (reactor|core)|tokamak|reactor|power (plant|station)|(electrical?|power) generat(or|ion)|dynamo|alternator|oil (well|rig|field|refinery|drilling)|petroleum|crude oil|natural gas|gas well|kerosene|gasoline|petrol|biofuel|biogas|voltaic pile|electricity|internal combustion engine)\b/;
const MACHINE = /\b(engine|motors?|furnace|kiln|forge|smelt(ing|er|ery)?|foundry|boiler|locomotive|railway|railroad|train|tram|steam ?(ship|boat|hammer|shovel)|automobile|car|truck|lorry|tractor|aircraft|air ?plane|aeroplane|airliner|flight|helicopter|rocket|space (shuttle|station)|ship|submarine|factory|mass production|assembly line|machine tools?|power (grid|line|tool)|electric(al)? (grid|light|furnace|arc|car)|electrification|transformer|substation|refrigerat(or|ion)|air condition(er|ing)|data cent(er|re)s?|steel ?(mill|works)|blast|compressor|excavator|bulldozer|fertili[sz]er|haber|cement|desalination|elevator|supercomputer)\b/;
const FOOD = /\b(agriculture|farm(ing)?|irrigation|herding|domesticat\w*|plou?gh|crops?|granary|livestock|cattle|ox|oxen|horse collar|yoke|seed drill|harvest(er)?|reaper|fishing|cooking|bread|rice|wheat|maize|barley|gristmill|terracing|canning|spear|bow)\b/;

/** a whole set of finds from after Type II: they reach past one star, whatever the rest of the name says */
const BEYOND = /^post type ii\b/;
const GALAXY = /\b(galactic|galaxy|intergalactic|interstellar|wormhole|warp|alcubierre|generation (ship|ark)|world ship|seed ship|starship|sleeper ship|kardashev type iii)\b/;
const STAR = /\b(dyson|matrioshka|stellar|star ?lifting|shkadov|nicoll|ringworld|alderson|birch (planet|world)|topopolis|black hole|penrose|kardashev type ii|jupiter brain|artificial star|shellworld|discworld)\b/;
const SYSTEM = /\b(mars|martian|lunar|moon|asteroid|venus|titan|europa|jovian|saturn|comet|interplanetary|solar system|mercury|ceres|callisto|enceladus|kuiper|oort|phobos|deimos|helium 3|terraform\w*|von neumann|o neill|stanford torus|bishop ring|exoplanet|lagrange|artificial planet|space colony|regolith|docking collar|gravity ring|beacon buoy|sail deployment|refueling depot|ice extractor|micrometeoroid|mass driver|hibernation pod|habitat dome|bussard|biosignature)\b/;
const PLANET = /\b(planet(ary)?|global|orbital|space|fusion|antimatter|climate|atmospher(e|ic)|ocean|superconductor|power beam(er|ing)|rectenna|solar (power|shade|sail)|desert greening|skyhook|launch|ecosystem|biodiversity|glacier|sea ice|reactor|universal constructor|replicat(or|ing)|world|ecumenopolis|magnet coil|tether)\b/;
const CITY = /\b(city|urban|public|street|road|freight|maglev|factory|grid|neighbou?rhood|network|flood|pipeline|tunnel|taxi|transport|airship|fleet|swarm|hypersonic|capsule|energy|hydrogen|carbon|thruster|heat exchanger|radiator fin|containment|breeding blanket|divertor|laser pellet|thermal battery|flywheel|shield generator|data cent(er|re)|supercomput\w*)\b/;

const CATEGORY: Readonly<Record<string, Role>> = {
  energy: 'machine', engineering: 'tool', technology: 'tool', material: 'tool', technique: 'tool',
  science: 'idea', knowledge: 'idea', computing: 'idea', culture: 'culture', society: 'culture', economy: 'culture', media: 'culture', biology: 'nature',
};

export interface Weighable { id: string; name: string; cat: string; itemClass: KClass; /** MAJOR_WEIGHT of the item, 1 when ordinary */ key: number; /** how many other items are made from it */ opens: number }
export interface Weighed { weight: number; role: Role; key: boolean; opens: number }

const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function roleOf(x: Pick<Weighable, 'name' | 'cat' | 'itemClass'>): Role {
  const n = plain(x.name);
  if (x.itemClass === 'non_civilization') return 'nature';
  if (x.itemClass === 'future' || x.itemClass === 'speculative') {
    return BEYOND.test(n) || GALAXY.test(n) ? 'galaxy' : STAR.test(n) ? 'star' : SYSTEM.test(n) ? 'system' : PLANET.test(n) ? 'planet' : CITY.test(n) ? 'city' : 'home';
  }
  if (!NOT_ENERGY.test(n)) {
    if (SOURCE.test(n)) return 'source';
    if (MACHINE.test(n)) return 'machine';
    if (FOOD.test(n)) return 'food';
  }
  const r = CATEGORY[x.cat] ?? 'tool';
  return r === 'machine' ? 'tool' : r; // filed under energy but nothing in its name says so
}

/** 10 -> x6, 6 -> x4, 4 -> x3, ordinary -> x1 */
const keyFactor = (w: number) => (w >= 10 ? 6 : w >= 6 ? 4 : w >= 4 ? 3 : 1);

export function weigh(x: Weighable, overrides: Readonly<Record<string, unknown>> = {}): Weighed {
  const role = roleOf(x);
  const o = overrides[x.id];
  const auto = ROLES[role].weight * keyFactor(x.key) * (1 + Math.log10(1 + Math.max(0, x.opens)));
  return { weight: typeof o === 'number' && o > 0 ? o : auto, role, key: x.key > 1, opens: x.opens };
}

/** One plain line: why this item moved the scale by as much as it did. */
export function reason(w: Weighed): string {
  const parts = [ROLES[w.role].says];
  if (w.key) parts.push('a major invention');
  if (w.opens > 0) parts.push(`opens ${w.opens.toLocaleString('en-US')} ${w.opens === 1 ? 'item' : 'items'}`);
  const s = parts.join(', ');
  return s.charAt(0).toUpperCase() + s.slice(1);
}
