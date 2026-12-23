import library from '@/data/art-library.json';
import { boxOf, parseMarkup, r1 } from './geom';
import { readModifiers, sceneBehind } from './context';
import thesaurus from '@/data/art-thesaurus.json';
import { withDepth, type Material } from './depth';
import { motifMarkup, type Motif } from './motif';

/* NAME -> DRAWING. The noun decides the body, looked up by meaning in data/art-library.json (never by hash).
   Modifiers decide the material texture and the scene behind. Depth is applied last. */

interface Entry { nouns: string[]; svg: string }
const DATA = library as unknown as { entries: Record<string, Entry>; alias: Record<string, string> };
const LIB = DATA.entries;
export const LIBRARY_KEYS = Object.keys(LIB);

export const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const tokensOf = (s: string): string[] => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]s\b/g, '').replace(/[^a-z0-9-]+/g, ' ').trim().split(' ').filter(Boolean);
/** Nouns are stored the way names are read: no accents, no possessive, no punctuation. */
const NOUNS = new Map<string, string>();
for (const [key, e] of Object.entries(LIB)) if (!key.startsWith('base_')) for (const n of e.nouns) { const k = tokensOf(n).join(' '); if (k && !NOUNS.has(k)) NOUNS.set(k, key); }
/** Everyday words ("tree", "lamp", "machine"). Kept apart: too general to decide between the names of existing items. */
const BASE = new Map<string, string>(Object.entries(DATA.alias).map(([n, k]) => [n, LIB[k].svg]));
for (const [key, e] of Object.entries(LIB)) if (key.startsWith('base_')) for (const n of e.nouns) if (!BASE.has(n)) BASE.set(n, e.svg);
/** ~20,000 more words mapped to the nearest known kind of thing (kayak -> canoe), from WordNet: tools/art-system/build_thesaurus.py. */
const KIND = new Map<string, string>();
for (const [key, words] of Object.entries((thesaurus as { nouns: Record<string, string> }).nouns)) if (LIB[key]) for (const w of words.split('|')) KIND.set(tokensOf(w).join(' '), LIB[key].svg);
/** What a NEW item may look like besides the library: everyday words, then the game's own drawings, then the nearest kind. */
export const everyday = (corpus?: Corpus | null): Corpus => ({ has: k => BASE.has(k) || !!corpus?.has(k) || KIND.has(k), get: k => BASE.get(k) ?? corpus?.get(k) ?? KIND.get(k) });
export const LIBRARY_NOUNS = [...NOUNS.keys()];
const PREP = new Set(['of', 'for', 'with', 'from', 'to', 'in', 'on', 'at', 'by', 'without', 'under', 'over']);
const singular = (w: string) => (/(ss|us|is)$/.test(w) ? w : w.replace(/ies$/, 'y').replace(/(ch|sh|x|s)es$/, '$1').replace(/s$/, ''));

/** Drawings of the game's own items, by noun (see corpusOf). Keys found here come back as "@noun". */
export type Corpus = Pick<ReadonlyMap<string, string>, 'has' | 'get'>;
/** The hand-drawn plates of items with short names ("Tree", "Oil Lamp") serve as bodies too. */
export function corpusOf(items: Iterable<{ id: string; n?: string }>, art: Readonly<Record<string, string>>): ReadonlyMap<string, string> {
  const out = new Map<string, string>();
  for (const { id, n } of items) {
    const t = tokensOf(n ?? ''), k = t.join(' ');
    if (t.length && t.length <= 3 && k.length > 2 && art[id] && !out.has(k)) out.set(k, art[id]);
  }
  return out;
}

export interface Match { key: string; noun: string; modifiers: string[]; score: number; /** the whole name is a known noun */ exact: boolean }

/** The longest known noun that ends the head phrase ("Bronze Ingots For Trade" -> head "bronze ingots"). */
export function findNoun(name: string, corpus?: Corpus | null): Match | null {
  const NAMES = { get: (k: string) => NOUNS.get(k) ?? (corpus?.has(k) ? `@${k}` : undefined) };
  const whole = tokensOf(name).join(' '), wholeKey = NAMES.get(whole);
  if (wholeKey) return { key: wholeKey, noun: whole, modifiers: [], score: 1000, exact: true };
  const all = tokensOf(name).filter(t => !/^(ii|iii|iv|v|vi|vii|viii|ix|x)$/.test(t));
  const cut = all.findIndex((t, i) => i > 0 && PREP.has(t));
  const tries: [string[], number][] = [[all, 0], ...(cut > 0 ? [[all.slice(0, cut), 0] as [string[], number]] : [])];
  let best: Match | null = null;
  for (const [t] of tries) {
    for (let end = t.length; end > 0; end--) {
      for (let start = Math.max(0, end - 5); start < end; start++) {
        const raw = t.slice(start, end), a = raw.join(' '), b = [...raw.slice(0, -1), singular(raw[raw.length - 1])].join(' ');
        const key = NAMES.get(a) ?? NAMES.get(b);
        if (!key) continue;
        const score = (end - start) * 10 - (t.length - end) * 12;   // specific nouns win, but the word that ends the phrase matters most
        if (!best || score > best.score) best = { key, noun: b, modifiers: all.filter(x => !raw.includes(x)), score, exact: false };
      }
    }
  }
  return best && best.score > 0 ? best : null;
}

/** Scales a drawing about its own centre so that it fills the plate, keeping `pad` free. */
export function fit(markup: string, pad = 8, maxScale = 1.6, stretch = 0): string {
  const s = parseMarkup(markup);
  if (!s.length) return markup;
  const b = boxOf(s), w = Math.max(1, b[2] - b[0]), h = Math.max(1, b[3] - b[1]), k = Math.min(maxScale, (100 - 2 * pad) / w, (100 - 2 * pad) / h);
  const sx = Math.min((100 - 2 * pad) / w, k * (1 + stretch)), sy = Math.min((100 - 2 * pad) / h, k * (1 - stretch));
  if (Math.abs(sx - 1) < 0.02 && Math.abs(sy - 1) < 0.02 && Math.abs((b[0] + b[2]) / 2 - 50) < 1.5) return markup;
  const g = (n: number) => String(Math.round(n * 1000) / 1000);
  return `<g transform="translate(50 50) scale(${g(sx)} ${g(sy)}) translate(${r1(-(b[0] + b[2]) / 2)} ${r1(-(b[1] + b[3]) / 2)})">${markup}</g>`;
}

export interface Drawing { markup: string; key: string; noun: string; material: Material; scene: string | null }

/** Bodies that carry letters, digits or a clock face: never mirrored. */
const FACES = /^(q_|p_|g_|u_translate|u_compost|h_digiclock|h_keycard|y_midas|y_time|clock|sundial|dial|ledger|tablet|inscription|coin|book|map)/;

/** Names that share a body, a texture and a scene still get their own composition: 1 with a twin behind, 2 mirrored, 3 both, 4 with a small one in front, 5+ tilted. */
function arrange(body: string, variant: number, mirrorOk: boolean): string {
  const inner = body.replace(/ data-z="[^"]*"/g, ''), v = variant % 8;
  const flip = (v === 2 || v === 3 || v === 6) && mirrorOk;
  let b = flip ? `<g transform="translate(100 0) scale(-1 1)">${body}</g>` : body;
  const twin = (z: number, t: string) => `<g data-z="${z}" transform="${t}">${inner}</g>`;
  if (v === 1 || v === 3 || v === 5) b = twin(-7, v === 3 ? 'translate(-15 -8) scale(0.84)' : 'translate(24 -8) scale(0.84)') + `<g transform="translate(0 12) scale(0.88)">${b}</g>`;
  if (v === 4 || v === 6 || (v === 2 && !mirrorOk)) b = `<g transform="translate(${v === 6 ? 22 : 0} 0) scale(0.78)">${b}</g>` + twin(7, v === 6 ? 'translate(0 60) scale(0.4)' : 'translate(62 60) scale(0.4)');
  if (v === 5 || v === 7) b = `<g transform="rotate(${v === 5 ? 7 : -9} 50 50)">${b}</g>`;
  return b;
}

const SUB: Record<string, number> = { bronze: 0, brass: 0, iron: 1, steel: 1, copper: 2, tin: 2, gold: 0, golden: 0, silver: 1 };
/** Extras for new items: the material as a visible motif, and a second object named in the item, faint behind it. */
export interface Look { motif?: Motif | null; motifWord?: string; companion?: string | null }

/** Finishes a body (any drawing in the game's grammar): fit, scene behind, depth. */
export function finish(body: string, name: string, modifiers: readonly string[] = tokensOf(name), variant = 0, mirrorOk = false, look: Look = {}): { markup: string; material: Material; scene: string | null } {
  const seed = hash(name.toLowerCase()), m = readModifiers(modifiers);
  const stretch = (((seed >>> 4) % 9) - 4) / 100;
  let b = fit(variant ? arrange(body, variant, mirrorOk) : body, m.scene ? 11 : 7, 1.6, stretch);
  if (modifiers.includes('self-replicating')) b = `<g data-z="-5" transform="translate(13 -9) scale(0.86)">${body.replace(/ data-z="[^"]*"/g, '')}</g>${b}`;
  if (look.companion) b = `<g data-z="-6" transform="translate(48 0) scale(0.52)">${fit(look.companion.replace(/ data-z="[^"]*"/g, ''), 3, 3)}</g><g transform="translate(-1 17) scale(0.83)">${b}</g>`;
  const motif = look.motif ? motifMarkup(b, look.motif, seed, SUB[look.motifWord ?? ''] ?? hash(look.motifWord ?? '')) : '';
  const scene = m.scene && !look.companion ? sceneBehind(m.scene, b) : '';
  return { markup: withDepth(scene + b, { material: m.material, seed, occlude: true }) + motif, material: m.material, scene: scene ? m.scene : null };
}

/** null when no body is known for this name: the caller then asks the AI artist, never a random shape.
    `variant` is how many items already use this body with the same texture and scene; `extra` are further modifiers
    (from the description); `seedName` is the item's own name when `name` is only the noun to look up. */
export function drawFromLibrary(name: string, variant = 0, extra: readonly string[] = [], seedName = name, corpus?: Corpus | null, look?: Look): Drawing | null {
  const hit = findNoun(name, corpus);
  if (!hit) return null;
  const own = hit.key.startsWith('@') ? corpus!.get(hit.noun) ?? corpus!.get(hit.key.slice(1)) : undefined;
  const f = finish(own ?? LIB[hit.key].svg, seedName, [...hit.modifiers, ...extra], variant, !own && !FACES.test(hit.key), look);
  return { ...f, key: hit.key, noun: hit.noun };
}
