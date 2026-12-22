import { validateArtMarkup } from '@/lib/families/art';

/* Checks a stored AI item SVG document. Kept apart from generate.ts (which needs node:crypto for its seed)
   so the browser can run the same check before it shows an item it received from the API or from its local mirror. */

export const MAX_ART_CHARS = 20_000;
export const SVG_ROOT_RE = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 100 100" data-family="(0[1-9]|[1-3][0-9]|40|g(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}|1[0-4][0-9]{2}|15[0-6][0-9]|157[0-9]|1580))">/;
const FORBIDDEN = /<\s*(script|foreignobject|image|use|a|style)\b|[\s\"'/]on[a-z]+\s*=|javascript:|href\s*=|url\(/i;

/** Returns a reason, or null when the document is safe. */
export function validateSvgDocument(svg: string): string | null {
  if (typeof svg !== 'string' || svg.length === 0) return 'empty';
  if (svg.length > MAX_ART_CHARS) return 'too large';
  if (!SVG_ROOT_RE.test(svg) || !svg.endsWith('</svg>')) return 'bad root element';
  if (FORBIDDEN.test(svg)) return 'forbidden content';
  return validateArtMarkup(innerOf(svg));
}

/** The children of a checked document (what the game's glyph wrapper draws inside its own <svg>). */
export function innerOf(svg: string): string {
  return svg.replace(SVG_ROOT_RE, '').slice(0, -'</svg>'.length);
}
