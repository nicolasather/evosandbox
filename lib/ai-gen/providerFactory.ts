import { MockProvider, type ItemProvider } from './provider';

/* Chooses the provider from environment variables. Pure: pass `process.env` (or a test object).
   AI_GEN_ENABLED=true   generation on at all (default off: unknown pairs answer not_found)
   AI_GEN_PROVIDER       only "mock" (default) exists. Decision of 19/12/2026: Gemini is NOT part of this code base; it will
                         contribute only once the game has players, and everything written into the web files is Claude's work.
   A wrong value throws a ConfigError whose message says (in Vietnamese) what is wrong and how to fix it. The caller treats a
   ConfigError as "AI unavailable": the game keeps working on static items. */

export class ConfigError extends Error { constructor(message: string) { super(message); this.name = 'ConfigError'; } }

export type Env = Readonly<Record<string, string | undefined>>;

export interface ProviderChoice { provider: ItemProvider | null; mode: 'off' | 'mock' }

export function chooseProvider(env: Env): ProviderChoice {
  if (env.AI_GEN_ENABLED !== 'true') return { provider: null, mode: 'off' };
  const name = (env.AI_GEN_PROVIDER ?? 'mock').trim();
  if (name === 'mock') return { provider: new MockProvider(), mode: 'mock' };
  throw new ConfigError(`AI_GEN_PROVIDER="${name}" không hợp lệ. Cách sửa: bỏ biến này hoặc đặt "mock".`);
}
