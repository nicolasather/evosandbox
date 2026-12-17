import { familyInfo } from '@/lib/families/classify';
import { validateArtMarkup } from '@/lib/families/art';
import { KERNELS } from './kernels';
import { paletteFor } from './palette';
import { rngFrom, seedOf } from './rng';
import { validateSvgDocument } from './validateSvg';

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
