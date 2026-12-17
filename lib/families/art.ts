import { familyInfo, type FamilyInfo } from './classify';
import fam from '@/data/visual-families.json';

/* Art safety net for the Merge tab. Every item keeps its own unique SVG; a family sheet is used ONLY when that SVG is missing or invalid.
   "Invalid" means: empty, no drawn shape, unbalanced tags, or anything outside the closed set of drawing elements (no script, no handlers, no links). */

const ALLOWED = new Set(['g', 'path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect', 'defs', 'clippath', 'lineargradient', 'radialgradient', 'stop', 'mask']);
const SHAPES = new Set(['path', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'rect']);

/** null when the markup is a usable drawing, otherwise a short reason (English, for the audit report). */
export function validateArtMarkup(markup: string | undefined | null): string | null {
  if (!markup || !markup.trim()) return 'empty';
  if (/<\s*(script|style|foreignobject|image|use|a)\b/i.test(markup) || /[\s\"'/]on[a-z]+\s*=/i.test(markup) || /javascript:/i.test(markup) || /href\s*=/i.test(markup)) return 'forbidden element or attribute';
  const stack: string[] = [];
  let shapes = 0;
  const re = /<\s*(\/)?\s*([a-zA-Z][a-zA-Z0-9]*)([^>]*?)(\/)?>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(markup))) {
    const [, close, rawName, , selfClose] = m;
    const name = rawName.toLowerCase();
    if (!ALLOWED.has(name)) return `unknown element <${name}>`;
    if (close) { if (stack.pop() !== name) return 'unbalanced tags'; continue; }
    if (SHAPES.has(name)) shapes++;
    if (!selfClose) stack.push(name);
  }
  if (stack.length) return 'unbalanced tags';
  if (/\bNaN\b|undefined|Infinity/.test(markup)) return 'invalid number in path';
  return shapes === 0 ? 'no drawn shape' : null;
}

export interface Fallback { sheet: string; qx: 0 | 1; qy: 0 | 1; family: FamilyInfo }

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/** The family sheet is a 2x2 board; an item always lands on the same quadrant of its family's sheet. */
export function fallbackFor(itemId: string, family: string): Fallback | null {
  const info = familyInfo(family);
  const sheet = (fam as { families: { id: string; sheet: string }[] }).families.find(f => f.id === family)?.sheet;
  if (!info || !sheet) return null;
  const h = hash(itemId) % 4;
  return { sheet, qx: (h & 1) as 0 | 1, qy: (h >> 1) as 0 | 1, family: info };
}
