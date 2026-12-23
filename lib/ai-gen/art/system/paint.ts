import { validateArtMarkup } from '@/lib/families/art';
import { validateSvgDocument } from '../validateSvg';
import { commission, type Artist } from './artist';
import { drawFromLibrary, everyday, findNoun, finish, hash, type Look, LIBRARY_NOUNS, tokensOf, type Corpus } from './compose';
import { isModifier, readModifiers } from './context';
import { motifOf, motifWord } from './motif';

/* IMAGE OF A NEW ITEM, from its name and description. Order:
     1. library   the name is a known noun, or known modifiers + a known noun ("Superconducting Magnet Coil");
                  the game's own drawings of simple things ("Tree", "Lamp") count as known nouns too
     2. artist    an AI draws the body and a blind check must recognise it (only when one is configured)
     3. head      the last noun we do know, even when another word is unknown ("Quorvex Kiln" -> kiln)
     4. genus     what the description says it is ("A narrow boat with..." -> boat)
     5. parent    the body of an ingredient
     6. family    the plain object of the visual family the game's classifier chose
   There is no random step: the same name and description always give the same drawing, except step 2. */

export type Source = 'library' | 'artist' | 'head' | 'genus' | 'parent' | 'family';
export interface PaintInput { name: string; description?: string; ingredients?: readonly string[]; familyId: string; colorHex: string }
export type PaintResult =
  | { ok: true; svg: string; familyId: string; colorHex: string; source: Source; body: string }
  | { ok: false; code: 'bad_family' | 'bad_colour' | 'bad_markup'; message: string };

/** One recognisable object per visual family (data/visual-families.json, 01..40). */
export const FAMILY_NOUN: Record<string, string> = {
  '01': 'stone', '02': 'flint knife', '03': 'bone needle', '04': 'timber', '05': 'rope', '06': 'cloth', '07': 'hide', '08': 'seed', '09': 'bread', '10': 'jar',
  '11': 'brick', '12': 'column', '13': 'roof', '14': 'granary', '15': 'canal', '16': 'sailboat', '17': 'road', '18': 'sheep', '19': 'hearth', '20': 'ingot',
  '21': 'anvil', '22': 'gear', '23': 'lens', '24': 'tablet', '25': 'camera', '26': 'balance', '27': 'compass', '28': 'scalpel', '29': 'flask', '30': 'compass drafting tool',
  '31': 'steam engine', '32': 'coil', '33': 'radio telescope', '34': 'chip', '35': 'window', '36': 'mortar', '37': 'scroll', '38': 'drum', '39': 'coin', '40': 'maze',
};

/** Common words that would conjure a scene nobody asked for ("narrow" is not a gorge). */
const VAGUE = new Set('narrow hot wet port field date star stars light large small public royal civic king flood seed dried'.split(' '));
/** Adjectives that are best shown by an object. */
const SHOWN_AS: Record<string, string> = {
  mechanical: 'gear', clockwork: 'gear', automatic: 'gear', automated: 'gear', electric: 'lightning', electrical: 'lightning', electronic: 'chip', solar: 'sun', magnetic: 'magnet', poison: 'skull', poisonous: 'skull', deadly: 'skull',
  royal: 'crown', imperial: 'crown', winged: 'feather', flying: 'feather', flaming: 'flame', burning: 'flame', explosive: 'bomb', atomic: 'atomic clock', musical: 'drum', medical: 'pill', medicinal: 'pill', lunar: 'moon', nuclear: 'reactor',
  floral: 'flower', herbal: 'leaf', watery: 'droplet', windy: 'wind', stormy: 'storm', marine: 'fish', underwater: 'fish', frozen: 'ice', snowy: 'snow', starry: 'star', digital: 'computer', smart: 'chip', robotic: 'robot', genetic: 'dna',
};
/** Words of the description only fill what the name leaves open: one material and one scene. */
function hints(name: string, description: string): string[] {
  const have = readModifiers(tokensOf(name)), out: string[] = [];
  let material = have.material !== 'plain', scene = !!have.scene;
  for (const t of tokensOf(description)) {
    if (VAGUE.has(t)) continue;
    const r = readModifiers([t]);
    if ((!material && r.material !== 'plain') || (!scene && r.scene)) { out.push(t); material ||= r.material !== 'plain'; scene ||= !!r.scene; }
    if (material && scene) break;
  }
  return out;
}

const STOP = new Set('that which who with for used made to in on at by from whose where when and or is are it its worn carved built driven pushed pulled played powered filled'.split(' '));
/** The kind of thing a description names first: "A kind of narrow boat with a cover" -> "narrow boat". */
export function genusOf(description: string): string {
  const t = tokensOf(description.split(/[,.;:()]/)[0]);
  while (t.length && /^(a|an|the|any|some|one|small|large|simple)$/.test(t[0])) t.shift();
  if (/^(kind|type|sort|form|piece|set|pair|variety|style|model|version|example)$/.test(t[0] ?? '') && t[1] === 'of') t.splice(0, 2);
  while (t.length && /^(a|an|the)$/.test(t[0])) t.shift();
  const end = t.findIndex((w, i) => i > 0 && (STOP.has(w) || w === 'of'));
  return (end > 0 ? t.slice(0, end) : t.slice(0, 5)).join(' ');
}

function wrap(markup: string, input: PaintInput, source: Source, body: string): PaintResult {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="${input.familyId}">${markup}</svg>`;
  const bad = validateArtMarkup(markup) ?? validateSvgDocument(svg);
  return bad ? { ok: false, code: 'bad_markup', message: bad } : { ok: true, svg, familyId: input.familyId, colorHex: input.colorHex.toUpperCase(), source, body };
}

export interface PaintDeps { artist?: Artist | null; /** the game's own drawings, by noun */ corpus?: Corpus | null; onError?: (err: unknown) => void }

export async function paintItem(input: PaintInput, { artist, corpus: own, onError }: PaintDeps = {}): Promise<PaintResult> {
  if (!FAMILY_NOUN[input.familyId]) return { ok: false, code: 'bad_family', message: 'familyId must be one of 01..40' };
  if (!/^#[0-9A-Fa-f]{6}$/.test(input.colorHex)) return { ok: false, code: 'bad_colour', message: 'colour must be #RRGGBB' };
  const corpus = everyday(own), { name } = input, description = input.description ?? '', ingredients = input.ingredients ?? [];
  const extra = hints(name, description), seed = hash(name.toLowerCase()), hit = findNoun(name, corpus);
  const words = tokensOf(name), rest = hit ? hit.modifiers : words;
  // a word that names another thing ("Wind Harp") is drawn small and faint behind; "Beekeeper" finds the ingredient "Bee"
  const thing = (word: string): string | null => {
    const w = SHOWN_AS[word] ?? word;
    if (w === word && isModifier(w) || w === word && motifOf([w])) return null;
    const g = ingredients.map(x => tokensOf(x).join(' ')).find(x => x.length > 2 && w.startsWith(x)), m = findNoun(w, corpus) ?? (g ? findNoun(g, corpus) : null);
    return m?.exact ? drawFromLibrary(m.noun, 0, [], m.noun, corpus)!.markup : null;
  };
  const companion = rest.map(thing).find(Boolean) ?? null;
  const look: Look = { motifWord: motifWord(words) || motifWord(tokensOf(description)), motif: motifOf(words) ?? motifOf(tokensOf(description).slice(0, 14)), companion };
  const told = !!look.motif || !!companion || !!readModifiers(words).scene;
  const variant = told || !rest.length ? 0 : seed % 4;   // copies behind the object only when nothing else tells siblings apart
  const from = (noun: string, source: Source, v: number, more = extra): PaintResult | null => {
    const d = drawFromLibrary(noun, v, more, name, corpus, look);
    return d && wrap(d.markup, input, source, d.key);
  };

  if (hit && (hit.exact || hit.modifiers.every(w => isModifier(w) || !!motifOf([w]) || !!thing(w)))) { const r = from(name, 'library', variant); if (r?.ok) return r; }

  if (artist) {
    try {
      const decoys = Array.from({ length: 5 }, (_, i) => LIBRARY_NOUNS[(seed + i * 7919) % LIBRARY_NOUNS.length]);
      const mods = [...tokensOf(name), ...extra];
      const body = await commission(artist, { name, description, ingredients }, decoys, b => finish(b, name, mods, 0, false, look).markup);
      if (body) { const r = wrap(finish(body, name, mods, 0, false, look).markup, input, 'artist', 'artist'); if (r.ok) return r; }
    } catch (err) { onError?.(err); }   // the artist is optional: a failure falls through to the steps below
  }

  if (hit) { const r = from(name, 'head', variant); if (r?.ok) return r; }
  const mine = [...tokensOf(name).filter(isModifier), ...extra];
  const genus = genusOf(description), kind = genus ? findNoun(genus, corpus) : null;
  if (kind) { const r = from(kind.noun, 'genus', variant, mine); if (r?.ok) return r; }
  for (const g of ingredients) { const p = findNoun(g, corpus); if (!p) continue; const r = from(p.noun, 'parent', variant, mine); if (r?.ok) return r; }
  return from(FAMILY_NOUN[input.familyId], 'family', variant, mine) ?? { ok: false, code: 'bad_markup', message: 'family noun missing from the library' };
}
