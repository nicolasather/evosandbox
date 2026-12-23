import { parseModelJson, GeminiError } from '../../gemini';
import type { Env } from '../../providerFactory';
import { drawPrompt, LINEGEOM_SCHEMA, type Artist, type DrawRequest } from './artist';

/* GEMINI AS THE ARTIST (OFF by default, NOT verified against a live call: no key existed when this was written).
   Server only. Switches, on top of the ones GeminiProvider needs:
     AI_GEN_ARTIST_ENABLED=true          default off: items are drawn from the library alone
     AI_GEN_ARTIST_MODEL                 optional; default = AI_GEN_GEMINI_MODEL. The model must accept images (the blind check sends one).
     AI_GEN_ARTIST_MAX_CALLS_PER_HOUR    default 120 per server process. One item costs 2 calls, at most 6. */

export interface GeminiArtistConfig {
  apiKey: string; model: string; baseUrl?: string; fetchImpl?: typeof fetch;
  /** SVG text -> PNG. Injected so tests need no image library. */
  render: (svg: string) => Promise<Uint8Array>;
  maxCallsPerHour?: number; now?: () => number; jsonMode?: 'prompt' | 'schema';
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

export function createGeminiArtist(cfg: GeminiArtistConfig): Artist {
  const now = cfg.now ?? Date.now, limit = Math.max(0, Math.floor(cfg.maxCallsPerHour ?? 120));
  let since = now(), used = 0;

  async function ask(parts: Part[], generationConfig: Record<string, unknown>): Promise<string> {
    if (now() - since >= 3_600_000) { since = now(); used = 0; }
    if (used >= limit) throw new Error('budget: giới hạn số lần vẽ mỗi giờ đã hết');
    used++;
    const base = (cfg.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
    const res = await (cfg.fetchImpl ?? fetch)(`${base}/models/${encodeURIComponent(cfg.model)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cfg.apiKey },
      body: JSON.stringify({ contents: [{ role: 'user', parts }], generationConfig }),
    });
    if (!res.ok) throw new GeminiError('http', `Gemini answered HTTP ${res.status}`);
    const body = await res.json().catch(() => null) as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null;
    const text = (body?.candidates?.[0]?.content?.parts ?? []).map(p => p.text ?? '').join('').trim();
    if (!text) throw new GeminiError('empty', 'Gemini returned no text');
    return text;
  }

  return {
    async draw(req: DrawRequest) {
      const g: Record<string, unknown> = { temperature: 0.6, maxOutputTokens: 4000 };
      if (cfg.jsonMode === 'schema') g.responseFormat = { text: { mimeType: 'application/json', schema: LINEGEOM_SCHEMA } };
      const text = await ask([{ text: drawPrompt(req) }], g);
      try { return parseModelJson(text); } catch { return null; }   // unreadable answer = a refused attempt, not a failure of the service
    },
    async recognise(markup, choices) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 108 108" width="512" height="512" fill="none" stroke="currentColor" color="#111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="-4" y="-4" width="108" height="108" fill="#fff" stroke="none"/>${markup}</svg>`;
      const data = Buffer.from(await cfg.render(svg)).toString('base64');
      const text = await ask([
        { inlineData: { mimeType: 'image/png', data } },
        { text: `Which ONE of these does the drawing show?\n${choices.map((c, i) => `${i + 1}. ${c}`).join('\n')}\nAnswer with the number only. Answer 0 if you cannot tell.` },
      ], { temperature: 0, maxOutputTokens: 10 });
      return choices[Number(/\d+/.exec(text)?.[0] ?? 0) - 1] ?? '';
    },
  };
}

/** null when the artist is off. Never throws for a missing switch: drawing from the library always works. */
export function chooseArtist(env: Env, mode: 'off' | 'mock' | 'gemini', fetchImpl?: typeof fetch): Artist | null {
  const apiKey = env.AI_GEN_GEMINI_API_KEY?.trim(), model = (env.AI_GEN_ARTIST_MODEL ?? env.AI_GEN_GEMINI_MODEL)?.trim();
  if (env.AI_GEN_ARTIST_ENABLED !== 'true' || mode !== 'gemini' || !apiKey || !model) return null;
  return createGeminiArtist({
    apiKey, model, fetchImpl, jsonMode: env.AI_GEN_GEMINI_JSON_MODE === 'schema' ? 'schema' : 'prompt',
    maxCallsPerHour: Number.isFinite(Number(env.AI_GEN_ARTIST_MAX_CALLS_PER_HOUR ?? 120)) ? Number(env.AI_GEN_ARTIST_MAX_CALLS_PER_HOUR ?? 120) : 120,
    render: async svg => { const { default: sharp } = await import('sharp'); return sharp(Buffer.from(svg)).png().toBuffer(); },
  });
}
