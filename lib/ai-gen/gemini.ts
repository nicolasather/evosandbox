import { FAMILIES } from '@/lib/families/classify';
import { ITEM_CLASSES } from '@/lib/classification';
import type { CanonicalPair } from './pair';
import type { ItemProvider, ProviderContext } from './provider';

/* GEMINI PROVIDER (prepared, INACTIVE by default; see providerFactory.ts for the switches).
   It asks Gemini for METADATA ONLY: a name, a family hint, a real-world colour and an item class. Never SVG, never a mesh, never an image.
   Whatever comes back is untrusted text: validateDraft (strict) is the only door into the game, so an odd answer becomes
   `invalid_output` and nothing is stored. The API key travels in a header, never in a URL, and is never logged.

   Request shape follows https://ai.google.dev/gemini-api/docs (generateContent). NOT verified against a live call: no key existed when this
   was written. The default mode asks for JSON in the prompt and parses tolerantly; `jsonMode: 'schema'` additionally sends the documented
   structured-output field (generationConfig.responseFormat.text) once the owner has confirmed it works with the chosen model. */

export interface GeminiConfig {
  apiKey: string;
  /** model id as published by Google, e.g. the one the owner picks from the pricing page. No default: the owner chooses (cost). */
  model: string;
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  jsonMode?: 'prompt' | 'schema';
  maxOutputTokens?: number;
  temperature?: number;
}

export class GeminiError extends Error {
  constructor(readonly code: 'http' | 'empty' | 'blocked' | 'not_json', message: string) { super(message); this.name = 'GeminiError'; }
}

const FAMILY_LINES = FAMILIES.map(f => `${f.id} ${f.name}`).join('; ');

export const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    familyId: { type: 'string' },
    colorHex: { type: 'string', nullable: true },
    itemClass: { type: 'string', enum: [...ITEM_CLASSES] },
    description: { type: 'string' },
  },
  required: ['name', 'familyId', 'colorHex', 'itemClass'],
} as const;

/** The prompt. Contains only the two ingredient names and fixed rules: nothing about the player. */
export function buildPrompt(pair: CanonicalPair, ctx?: ProviderContext): string {
  const a = ctx?.describe(pair.itemA);
  const b = ctx?.describe(pair.itemB);
  const label = (id: string, d?: { name: string; itemClass?: string }) => (d ? `"${d.name}"${d.itemClass ? ` (${d.itemClass})` : ''}` : `"${id}"`);
  return [
    'You name the result of combining two items in a technology-history discovery game.',
    `Ingredient 1: ${label(pair.itemA, a)}`,
    `Ingredient 2: ${label(pair.itemB, b)}`,
    pair.action ? `Action: ${pair.action}` : '',
    'Reply with ONE JSON object and nothing else, with exactly these keys:',
    '"name": a short English noun phrase for the result, 1 to 80 characters, letters, digits, spaces, apostrophes and hyphens only. It must not equal either ingredient name.',
    `"familyId": the best matching visual family, one of: ${FAMILY_LINES}. Use the two-digit id as a string.`,
    '"colorHex": the typical real-world colour of the result as #RRGGBB, or null if it has no identifiable colour.',
    `"itemClass": one of ${ITEM_CLASSES.join(', ')}. real_world = it exists or existed in history. future = plausible technology that does not exist yet. speculative = fiction or unproven. non_civilization = a natural thing nobody made.`,
    ctx?.concept ? `The concept is already decided: it is "${ctx.concept.name}". Use exactly that as "name". Choose only the family, colour and class for it.` : '',
    '"description": one plain English sentence of at most 25 words. Start with what KIND of everyday object it is, in common words, then its material or where it is used. Example: "A narrow boat with a folding frame and a skin cover." No markup.',
    'Prefer a real-world answer when one is reasonable. No extra keys.',
  ].filter(Boolean).join('\n');
}

/** Pulls the JSON object out of the model text (handles a ```json fence). Throws GeminiError('not_json'). */
export function parseModelJson(text: string): Record<string, unknown> {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start < 0 || end <= start) throw new GeminiError('not_json', 'no JSON object in the answer');
  try {
    const v = JSON.parse(t.slice(start, end + 1));
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object');
    return v as Record<string, unknown>;
  } catch { throw new GeminiError('not_json', 'the answer is not valid JSON'); }
}

export class GeminiProvider implements ItemProvider {
  readonly name = 'gemini';
  constructor(private readonly cfg: GeminiConfig) {
    if (!cfg.apiKey) throw new Error('GeminiProvider needs an apiKey');
    if (!/^[a-z0-9][a-z0-9._-]{1,80}$/i.test(cfg.model)) throw new Error('GeminiProvider needs a valid model id');
  }

  async generate(pair: CanonicalPair, ctx?: ProviderContext): Promise<unknown> {
    const c = this.cfg;
    const doFetch = c.fetchImpl ?? ((...a: Parameters<typeof fetch>) => fetch(...a));
    const base = (c.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
    const generationConfig: Record<string, unknown> = { temperature: c.temperature ?? 0.7, maxOutputTokens: c.maxOutputTokens ?? 300 };
    if (c.jsonMode === 'schema') generationConfig.responseFormat = { text: { mimeType: 'application/json', schema: RESPONSE_SCHEMA } };
    const res = await doFetch(`${base}/models/${encodeURIComponent(c.model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: buildPrompt(pair, ctx) }] }], generationConfig }),
    });
    if (!res.ok) throw new GeminiError('http', `Gemini answered HTTP ${res.status}`); // body never copied: it can echo the request
    const body = await res.json().catch(() => null) as { candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[]; promptFeedback?: { blockReason?: string } } | null;
    if (body?.promptFeedback?.blockReason) throw new GeminiError('blocked', 'the request was blocked by the safety filter');
    const cand = body?.candidates?.[0];
    const text = (cand?.content?.parts ?? []).map(p => p.text ?? '').join('');
    if (!text.trim()) throw new GeminiError(cand?.finishReason === 'SAFETY' ? 'blocked' : 'empty', 'Gemini returned no text');
    const o = parseModelJson(text);
    // keep only the known keys: an extra key from the model must not turn a good answer into a rejected one
    // the description only steers the drawing: an unusable one is dropped, never a reason to refuse the item
    const about = typeof o.description === 'string' ? o.description.replace(/[<>]/g, '').trim().slice(0, 400) : '';
    return { name: o.name, familyId: o.familyId, colorHex: o.colorHex ?? null, ...(o.itemClass !== undefined ? { itemClass: o.itemClass } : {}), ...(about ? { description: about } : {}) };
  }
}
