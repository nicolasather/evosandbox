import { validateSvgDocument } from './art/validateSvg';
import { parseModel25d } from './model25d';
import { DEFAULT_AI_ITEM_CLASS, isItemClass } from '@/lib/classification';
import type { AiItemPayload, AiRecipePayload } from './types';

/* One strict check for an AI item, used on BOTH sides: by the server before it answers, and by the browser before
   it registers anything (from the API or from its local mirror). Anything malformed is dropped, never repaired, so a
   failure can never put an invalid item into the game. Client-safe: no node imports. */

export const AI_ID_RE = /^ai-[a-z0-9-]{3,80}$/;
const NAME_RE = /^[\p{L}\p{N} '\-]{1,80}$/u;
const FAMILY_RE = /^(0[1-9]|[1-3][0-9]|40|g(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}|1[0-4][0-9]{2}|15[0-6][0-9]|157[0-9]|1580))$/;
const HEX_RE = /^#[0-9A-Fa-f]{6}$/;
const ANY_ID_RE = /^[a-z0-9][a-z0-9_-]{0,80}$/;

export function toAiItemPayload(raw: unknown): AiItemPayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.id !== 'string' || !AI_ID_RE.test(o.id)) return null;
  if (typeof o.name !== 'string' || !NAME_RE.test(o.name) || !o.name.trim()) return null;
  if (typeof o.familyId !== 'string' || !FAMILY_RE.test(o.familyId)) return null;
  if (typeof o.colorHex !== 'string' || !HEX_RE.test(o.colorHex)) return null;
  if (typeof o.svg2d !== 'string' || validateSvgDocument(o.svg2d) !== null) return null;
  if (!o.svg2d.includes(`data-family="${o.familyId}"`)) return null;
  const model = parseModel25d(o.model25d, o.id);
  if (!model) return null;
  if (o.itemClass !== undefined && o.itemClass !== null && !isItemClass(o.itemClass)) return null;
  const itemClass = isItemClass(o.itemClass) ? o.itemClass : DEFAULT_AI_ITEM_CLASS;
  return { id: o.id, name: o.name, familyId: o.familyId, colorHex: o.colorHex.toUpperCase(), svg2d: o.svg2d, model25d: model, itemClass };
}

export function toAiRecipePayload(raw: unknown): AiRecipePayload | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.a !== 'string' || typeof o.b !== 'string' || typeof o.result !== 'string') return null;
  if (!ANY_ID_RE.test(o.a) || !ANY_ID_RE.test(o.b) || !AI_ID_RE.test(o.result)) return null;
  if (o.a === o.result || o.b === o.result) return null;
  const [a, b] = o.a <= o.b ? [o.a, o.b] : [o.b, o.a];
  return { a, b, result: o.result };
}
