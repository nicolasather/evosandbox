/* Shared types for the item-generation resolver (M2) and the runtime integration (M5). */
import type { Model25D } from './model25d';
import type { ItemClass } from '@/lib/classification';

export type RecipeSource = 'static' | 'ai';

/** What a combination resolved to. Every outcome is explicit: callers never infer one from another. */
export type Resolution =
  | { kind: 'found'; itemId: string; source: RecipeSource }
  | { kind: 'generated'; itemId: string }
  /** Another request is already generating this exact combination. Client should poll later. */
  | { kind: 'pending' }
  /** No recipe anywhere and generation is switched off (or not allowed). Not an error. */
  | { kind: 'not_found' }
  /** The store or provider failed. NOT a "not found": nothing is generated in this case. */
  | { kind: 'unavailable'; reason: UnavailableReason };

export type UnavailableReason = 'store_error' | 'provider_error' | 'invalid_output' | 'timeout' | 'name_taken';


/** Output of the AI provider, before validation. Anything from a provider is untrusted. */
/** What the server stores for a new item: provider metadata + server-made 2D art (M3) and 2.5D model (M4). */
export interface GeneratedItemDraft {
  name: string;
  familyId: string;   // '01'..'40'
  colorHex: string;   // '#RRGGBB' body colour: the real-world colour, or the family palette colour when there is none
  svg2d: string;
  model25d: Model25D;
  itemClass: ItemClass;
  /** which provider made it (stored for audit; never shown to players) */
  provider: 'mock' | 'gemini';
}

/** The public shape of a READY AI item (API responses, the browser's mirror). Description is never present (D3). */
export interface AiItemPayload {
  id: string;
  name: string;
  familyId: string;
  colorHex: string;
  svg2d: string;
  model25d: Model25D;
  /** Item classification. Older stored items without one read as speculative. */
  itemClass: ItemClass;
}

/** A stored AI recipe as the browser needs it: two ingredients (sorted) and the result. */
export interface AiRecipePayload { a: string; b: string; result: string }

export interface RecipeRow {
  itemA: string;
  itemB: string;
  action: string;
  resultItemId: string;
}

export interface ItemRow {
  id: string;
  name: string;
  familyId: string;
  colorHex: string;
  svg2d: string | null;
  model25d: unknown;
  itemClass?: string;
  status: 'pending' | 'ready' | 'rejected';
}
