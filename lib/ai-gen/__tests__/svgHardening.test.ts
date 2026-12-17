import { validateSvgDocument } from '../art/validateSvg';
import { validateArtMarkup } from '@/lib/families/art';
import { generateItemArt } from '../art/generate';
import art from '@/data/art.json';
import { FAMILIES } from '@/lib/families/classify';

/* Pre-Gemini audit: the HTML parser accepts "/" or a closing quote as the separator before an attribute, so
   <path/onclick=...> and <path d="x"onmouseover=...> carry a live handler although no whitespace precedes "on...".
   Both validators must refuse them. */
const wrap = (inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-family="10">${inner}</svg>`;
const BYPASS = [
  '<path/onclick="x()" d="M0 0L5 5"/>',
  '<path d="M0 0L5 5"onmouseover="x()"/>',
  "<circle r='3'onclick='x()'/>",
  '<g\nonmouseover = "x()"><circle r="3"/></g>',
  '<circle r="3" ONCLICK="x()"/>',
  '<path d="M0 0" xlink:href="javascript:x()"/>',
  '<animate attributeName="r" onbegin="x()"/><circle r="3"/>',
  '<circle r="3"/><foreignObject><div/></foreignObject>',
];

describe('SVG validators refuse event-handler bypasses', () => {
  it('an AI document may not use url() at all (static art may, for gradients)', () => {
    expect(validateSvgDocument(wrap('<circle r="3" style="fill:url(http://evil/x)"/>'))).not.toBeNull();
  });
  it.each(BYPASS)('%s', inner => {
    expect(validateArtMarkup(inner)).not.toBeNull();
    expect(validateSvgDocument(wrap(inner))).not.toBeNull();
  });
  it('still accepts the generated art of every family and every static drawing', () => {
    for (const f of FAMILIES) {
      const r = generateItemArt({ familyId: f.id, colorHex: f.palette[0].hex, seed: `audit-${f.id}` });
      expect(r.ok).toBe(true);
      if (r.ok) expect(validateSvgDocument(r.svg)).toBeNull();
    }
    const bad = Object.entries(art as Record<string, string>).filter(([, v]) => validateArtMarkup(v) !== null).map(([k]) => k);
    expect(bad).toEqual([]);
  });
});
