import { z } from 'zod';
import { ITEM_CLASSES, DEFAULT_AI_ITEM_CLASS, type ItemClass } from '@/lib/classification';

/* Provider output is untrusted text. This is the only place its metadata becomes data.
   The provider returns METADATA ONLY (name, colour, a family hint). The artwork is made by the server
   (lib/ai-gen/art/generate.ts), so no SVG or markup can come from a provider. Unknown keys are refused. */

export interface ProviderDraft {
  name: string;
  familyId: string;  // hint only: the server re-derives the family from the name (see chooseFamily)
  /** real-world colour, or null when the item has no identifiable real-world colour (M4) */
  colorHex: string | null;
  /** real_world | future | speculative | non_civilization. Missing from the provider => speculative. */
  itemClass: ItemClass;
  /** optional plain-text description (D3); used by the formula of the grammar art */
  description?: string;
}

const draftSchema = z.object({
  name: z.string().trim().min(1).max(80).regex(/^[\p{L}\p{N} '\-]+$/u, 'name has unsupported characters'),
  familyId: z.string().regex(/^(0[1-9]|[1-3][0-9]|40|g(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}|1[0-4][0-9]{2}|15[0-6][0-9]|157[0-9]|1580))$/, 'familyId must be 01..40 or g001..g1580'),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'colorHex must be #RRGGBB').nullable(),
  itemClass: z.enum(ITEM_CLASSES).optional(),
  // Optional description (D3). Plain text only: no markup, at most 400 characters.
  description: z.string().trim().max(400).regex(/^[^<>]*$/, 'description has markup').optional(),
}).strict();

export type ValidationResult =
  | { ok: true; draft: ProviderDraft }
  | { ok: false; code: 'invalid_output'; message: string };

export function validateDraft(raw: unknown): ValidationResult {
  const parsed = draftSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, code: 'invalid_output', message: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  return { ok: true, draft: { ...parsed.data, itemClass: parsed.data.itemClass ?? DEFAULT_AI_ITEM_CLASS } };
}
