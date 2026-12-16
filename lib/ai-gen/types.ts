/* Shared types for the item-generation resolver (M2). */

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
export interface GeneratedItemDraft {
  name: string;
  familyId: string;   // '01'..'40'
  colorHex: string;   // '#RRGGBB'
  svg2d: string;
}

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
  status: 'pending' | 'ready' | 'rejected';
}
