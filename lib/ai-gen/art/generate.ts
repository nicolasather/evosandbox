import { familyInfo } from '@/lib/families/classify';
import { validateArtMarkup } from '@/lib/families/art';
import { KERNELS } from './kernels';
import { paletteFor } from './palette';
import { rngFrom, seedOf } from './rng';

/* M3: procedural 2D art for a generated item. No image-generation service is used.
   Inputs are untrusted metadata; everything is checked before a drawing leaves this file. */

export const FAMILY_IDS = Object.keys(KERNELS).sort();
export const MAX_ART_CHARS = 20_000;
const FORBIDDEN = /<\s*(script|foreignobject|image|use|a|style)\b|\son[a-z]+\s*=|javascript:|href\s*=|url\(/i;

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

/** Checks a full stored SVG document before it is saved or sent. Returns a reason, or null when it is safe. */
export function validateSvgDocument(svg: string): string | null {
  if (typeof svg !== 'string' || svg.length === 0) return 'empty';
  if (svg.length > MAX_ART_CHARS) return 'too large';
  const open = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100" data-family="(0[1-9]|[1-3][0-9]|40)">/;
  if (!open.test(svg) || !svg.endsWith('</svg>')) return 'bad root element';
  if (FORBIDDEN.test(svg)) return 'forbidden content';
  const inner = svg.replace(open, '').slice(0, -'</svg>'.length);
  return validateArtMarkup(inner);
}
