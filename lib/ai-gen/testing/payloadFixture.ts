import { createHash } from 'node:crypto';
import { generateItemArt } from '../art/generate';
import { buildModel25d } from '../model25d';
import type { AiItemPayload } from '../types';

/** A valid AI item payload exactly as the server would build it (M3 art + M4 model), for tests. */
export function makePayload(seed: string, name: string, familyId = '10', tint: string | null = '#8A4F2C', itemClass: AiItemPayload['itemClass'] = 'real_world'): AiItemPayload {
  const id = 'ai-' + createHash('sha256').update(seed).digest('hex').slice(0, 16);
  const art = generateItemArt({ familyId, colorHex: tint ?? '#A95F43', seed });
  const model = buildModel25d({ itemId: id, familyId, tint });
  if (!art.ok || !model.ok) throw new Error('helper: could not build payload');
  return { id, name, familyId, colorHex: art.colorHex, svg2d: art.svg, model25d: model.model, itemClass };
}
