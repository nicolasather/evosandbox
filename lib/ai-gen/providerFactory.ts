import { GeminiProvider } from './gemini';
import { MockProvider, type ItemProvider } from './provider';

/* Chooses the provider from environment variables. Pure: pass `process.env` (or a test object). Gemini needs THREE things on
   purpose, so it cannot switch on by accident:
     AI_GEN_ENABLED=true            generation on at all (default off)
     AI_GEN_PROVIDER=gemini         default is mock
     AI_GEN_GEMINI_ENABLED=true     the second, separate switch for the paid provider
   plus AI_GEN_GEMINI_API_KEY and AI_GEN_GEMINI_MODEL. A missing piece throws a ConfigError whose message says (in Vietnamese)
   what is wrong and how to fix it. The caller treats a ConfigError as "AI unavailable": the game keeps working on static items. */

export class ConfigError extends Error { constructor(message: string) { super(message); this.name = 'ConfigError'; } }

export type Env = Readonly<Record<string, string | undefined>>;

export interface ProviderChoice { provider: ItemProvider | null; mode: 'off' | 'mock' | 'gemini' }

export function chooseProvider(env: Env, fetchImpl?: typeof fetch): ProviderChoice {
  if (env.AI_GEN_ENABLED !== 'true') return { provider: null, mode: 'off' };
  const name = (env.AI_GEN_PROVIDER ?? 'mock').trim();
  if (name === 'mock') return { provider: new MockProvider(), mode: 'mock' };
  if (name !== 'gemini') throw new ConfigError(`AI_GEN_PROVIDER="${name}" không hợp lệ. Cách sửa: đặt "mock" hoặc "gemini".`);
  if (env.AI_GEN_GEMINI_ENABLED !== 'true') {
    throw new ConfigError('Gemini đang TẮT (công tắc thứ hai). Cách sửa: đặt AI_GEN_GEMINI_ENABLED=true khi anh sẵn sàng tốn tiền thật, hoặc đặt AI_GEN_PROVIDER=mock.');
  }
  const apiKey = env.AI_GEN_GEMINI_API_KEY?.trim();
  if (!apiKey) throw new ConfigError('Thiếu AI_GEN_GEMINI_API_KEY. Cách sửa: tạo khóa trong Google AI Studio và đặt biến này trên server (Vercel, mục Environment Variables). Không đưa khóa vào mã nguồn.');
  const model = env.AI_GEN_GEMINI_MODEL?.trim();
  if (!model) throw new ConfigError('Thiếu AI_GEN_GEMINI_MODEL. Cách sửa: chọn model trên trang giá của Google rồi đặt tên model vào biến này. Em không chọn thay anh vì giá khác nhau nhiều.');
  const jsonMode = env.AI_GEN_GEMINI_JSON_MODE === 'schema' ? 'schema' : 'prompt';
  const provider = new GeminiProvider({ apiKey, model, jsonMode, fetchImpl });
  return { provider: withBudget(provider, Number(env.AI_GEN_GEMINI_MAX_CALLS_PER_HOUR ?? 200)), mode: 'gemini' };
}

/** Caps how many paid calls ONE server process makes per hour. It is a safety net, not an exact budget: each serverless instance
 *  counts for itself. The real ceiling is the spend cap the owner sets in Google AI Studio / Google Cloud. */
export function withBudget(inner: ItemProvider, maxPerHour: number, now: () => number = Date.now): ItemProvider {
  const limit = Number.isFinite(maxPerHour) && maxPerHour >= 0 ? Math.floor(maxPerHour) : 200;
  let windowStart = now();
  let used = 0;
  return {
    name: inner.name,
    async generate(pair, ctx) {
      const t = now();
      if (t - windowStart >= 3_600_000) { windowStart = t; used = 0; }
      if (used >= limit) throw new Error('budget: giới hạn số lần gọi mỗi giờ đã hết');
      used++;
      return inner.generate(pair, ctx);
    },
  };
}
