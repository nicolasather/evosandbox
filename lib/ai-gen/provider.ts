import { createHash } from 'node:crypto';
import type { CanonicalPair } from './pair';

/* A provider turns a combination into METADATA (name, colour, family hint). It never returns SVG.
   MockProvider is deterministic and needs no API key. A Gemini provider can replace it later
   without changing the resolver (decision D2). */

/** What a provider may ask about the two ingredients (names and classes only; never anything about the player). */
export interface ProviderContext {
  describe(id: string): { name: string; itemClass?: string } | undefined;
  /** Set when the merge engine already chose the concept: the item provider must name THIS concept (it may only add family/colour/class). */
  concept?: { name: string; identity: string };
}

export interface ItemProvider {
  readonly name: string;
  generate(pair: CanonicalPair, ctx?: ProviderContext): Promise<unknown>;
}

const ADJ = ['Ashen', 'Coarse', 'Dun', 'Pale', 'Red', 'Smooth', 'Hollow', 'Woven', 'Gritty', 'Bright', 'Dry', 'Wet'];
const NOUN = ['Flint', 'Cord', 'Clay', 'Shell', 'Resin', 'Hide', 'Ember', 'Bark', 'Pebble', 'Sinew', 'Reed', 'Kernel'];
const COLORS = ['#B8673A', '#7C8B5A', '#9AA3A8', '#D8B26A', '#6E5A8C', '#A44A3F', '#4F7F7A', '#C9A27E'];

/** Deterministic spread so tests meet every class: mostly real-world, some of each other class. */
const MOCK_CLASSES = ['real_world', 'real_world', 'real_world', 'real_world', 'future', 'speculative', 'speculative', 'non_civilization'] as const;

const hash = (s: string) => createHash('sha256').update(s).digest();

export class MockProvider implements ItemProvider {
  readonly name = 'mock';
  async generate(pair: CanonicalPair): Promise<unknown> {
    const h = hash(pair.key);
    const adj = ADJ[h[0] % ADJ.length];
    const noun = NOUN[h[1] % NOUN.length];
    const tag = h.subarray(2, 4).toString('hex');
    return {
      name: `${adj} ${noun} ${tag}`,
      familyId: String((h[4] % 40) + 1).padStart(2, '0'),
      // about one item in eight has no identifiable real-world colour: the family palette / material colour is used (M4)
      colorHex: h[6] % 8 === 0 ? null : COLORS[h[5] % COLORS.length],
      itemClass: MOCK_CLASSES[h[7] % MOCK_CLASSES.length],
    };
  }
}
