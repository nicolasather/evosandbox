import { createHash } from 'node:crypto';
import type { CanonicalPair } from './pair';

/* A provider turns a combination into a raw draft. Its output is untrusted: validate.ts checks it.
   MockProvider is deterministic and needs no API key. A Gemini provider can replace it later
   without changing the resolver (decision D2). */

export interface ItemProvider {
  readonly name: string;
  generate(pair: CanonicalPair): Promise<unknown>;
}

const ADJ = ['Ashen', 'Coarse', 'Dun', 'Pale', 'Red', 'Smooth', 'Hollow', 'Woven', 'Gritty', 'Bright', 'Dry', 'Wet'];
const NOUN = ['Flint', 'Cord', 'Clay', 'Shell', 'Resin', 'Hide', 'Ember', 'Bark', 'Pebble', 'Sinew', 'Reed', 'Kernel'];
const COLORS = ['#B8673A', '#7C8B5A', '#9AA3A8', '#D8B26A', '#6E5A8C', '#A44A3F', '#4F7F7A', '#C9A27E'];

const hash = (s: string) => createHash('sha256').update(s).digest();

export class MockProvider implements ItemProvider {
  readonly name = 'mock';
  async generate(pair: CanonicalPair): Promise<unknown> {
    const h = hash(pair.key);
    const adj = ADJ[h[0] % ADJ.length];
    const noun = NOUN[h[1] % NOUN.length];
    const tag = h.subarray(2, 4).toString('hex');
    const familyId = String((h[4] % 40) + 1).padStart(2, '0');
    const colorHex = COLORS[h[5] % COLORS.length];
    // Placeholder art only. The real procedural SVG generator arrives in M3 and replaces this.
    const svg2d = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" data-placeholder="mock"><circle cx="50" cy="50" r="36" fill="${colorHex}" stroke="#271f2c" stroke-width="3"/></svg>`;
    return { name: `${adj} ${noun} ${tag}`, familyId, colorHex, svg2d };
  }
}
