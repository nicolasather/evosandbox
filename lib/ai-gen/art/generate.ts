import { familyInfo } from '@/lib/families/classify';
import { validateArtMarkup } from '@/lib/families/art';
import { KERNELS } from './kernels';
import { paletteFor } from './palette';
import { rngFrom, seedOf } from './rng';
import { validateSvgDocument } from './validateSvg';
import { drawParts, partsFor, MONO, type Part } from './grammar';

/* M3: procedural 2D art for a generated item. No image-generation service is used.
   Inputs are untrusted metadata; everything is checked before a drawing leaves this file. */

export const FAMILY_IDS = Object.keys(KERNELS).sort();
export { MAX_ART_CHARS, validateSvgDocument } from './validateSvg';

export type ArtResult =
  | { ok: true; svg: string; familyId: string; colorHex: string }
  | { ok: false; code: 'bad_family' | 'bad_colour' | 'bad_markup'; message: string };

export function generateItemArt(input: { familyId: string; colorHex: string; seed: string }): ArtResult {
  if (!FAMILY_IDS.includes(input.familyId)) return { ok: false, code: 'bad_family', message: 'familyId must be one of 01..40' };
  const info = familyInfo(input.familyId);
  if (!info) return { ok: false, code: 'bad_family', message: 'family not in visual-families.json' };
  if (!/^#[0-9A-Fa-f]{6}$/.test(input.colorHex)) return { ok: false, code: 'bad_colour', message: 'colour must be #RRGGBB' };

  const palette = paletteFor(input.colorHex, info.palette.map(p => p.hex));
  const rng = rngFrom(seedOf(`${input.seed}|${input.familyId}`));
  const inner = KERNELS[input.familyId](rng, palette).join('');

  const problem = validateArtMarkup(inner);
  if (problem) return { ok: false, code: 'bad_markup', message: problem };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="${input.familyId}">${inner}</svg>`;
  const check = validateSvgDocument(svg);
  if (check) return { ok: false, code: 'bad_markup', message: check };
  return { ok: true, svg, familyId: input.familyId, colorHex: input.colorHex.toUpperCase() };
}

/** RETIRED 23/12/2026: the resolver now uses art/system/paint.ts. Kept for its tests and for tools/expansion5398/regrammar.ts.
    Grammar art (300 families): the item's parts come from its name and ingredient names (partsFor). */
export function generateGrammarArt(input: { name: string; ingredients: readonly string[]; description?: string; colorHex: string; seed: string }): ArtResult & { parts?: Part[] } {
  if (!/^#[0-9A-Fa-f]{6}$/.test(input.colorHex)) return { ok: false, code: 'bad_colour', message: 'colour must be #RRGGBB' };
  const parts = partsFor(input.name, input.ingredients, input.description ?? '');
  const inner = drawParts(parts, MONO);
  const problem = validateArtMarkup(inner);
  if (problem) return { ok: false, code: 'bad_markup', message: problem };
  const primary = `g${String(parts[0].f).padStart(3, '0')}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="${primary}">${inner}</svg>`;
  const check = validateSvgDocument(svg);
  if (check) return { ok: false, code: 'bad_markup', message: check };
  return { ok: true, svg, familyId: primary, colorHex: input.colorHex.toUpperCase(), parts };
}
