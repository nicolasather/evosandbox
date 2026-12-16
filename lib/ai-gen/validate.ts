import { z } from 'zod';
import type { GeneratedItemDraft } from './types';

/* Provider output is untrusted text. This is the only place it becomes data. */

const FAMILY_IDS = Array.from({ length: 40 }, (_, i) => String(i + 1).padStart(2, '0'));

const forbiddenSvg = /<\s*script|<\s*foreignObject|\son[a-z]+\s*=|javascript:|<\s*iframe|<\s*image|href\s*=\s*["']?(?!#)/i;

export const MAX_SVG_CHARS = 200_000;

const draftSchema = z.object({
  name: z.string().trim().min(1).max(80).regex(/^[\p{L}\p{N} '\-]+$/u, 'name has unsupported characters'),
  familyId: z.string().refine(v => FAMILY_IDS.includes(v), 'familyId must be 01..40'),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'colorHex must be #RRGGBB'),
  svg2d: z.string().min(20).max(MAX_SVG_CHARS).refine(s => s.trimStart().startsWith('<svg'), 'svg2d must start with <svg')
    .refine(s => !forbiddenSvg.test(s), 'svg2d contains forbidden content'),
});

export type ValidationResult =
  | { ok: true; draft: GeneratedItemDraft }
  | { ok: false; code: 'invalid_output'; message: string };

export function validateDraft(raw: unknown): ValidationResult {
  const parsed = draftSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, code: 'invalid_output', message: parsed.error.issues[0]?.message ?? 'invalid' };
  }
  return { ok: true, draft: parsed.data };
}
