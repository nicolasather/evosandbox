import { ConfigError, type Env, type ProviderChoice } from '@/lib/ai-gen/providerFactory';
import { runMerge } from './engine';
import type { CatalogIndex } from './match';
import { MockMergeProvider } from './mock';
import type { MergeReasoningProvider } from './provider';
import type { MergeHook } from '@/lib/ai-gen/resolver';

/* Switch for the merge engine. OFF by default, so a deploy changes nothing until the owner turns it on:
     AI_GEN_MERGE_ENGINE=true     use the merge engine in front of item generation
   Today only the deterministic MOCK reasoning provider exists. It names made-up results, so it must never serve real players:
   it is allowed only together with the mock item provider. With Gemini selected the engine refuses to start (ConfigError, the
   route answers 503) until a real reasoning provider is written and checked. */

export function chooseMergeProvider(env: Env, item: ProviderChoice): MergeReasoningProvider | null {
  if (env.AI_GEN_MERGE_ENGINE !== 'true') return null;
  if (item.mode === 'off') return null;                 // generation is off: there is nothing to decide
  if (item.mode === 'mock') return new MockMergeProvider();
  throw new ConfigError('AI_GEN_MERGE_ENGINE=true nhưng chưa có merge reasoning provider thật cho Gemini (chỉ có bản Mock giả lập). Cách sửa: đặt AI_GEN_PROVIDER=mock để thử, hoặc tắt AI_GEN_MERGE_ENGINE cho đến khi có provider thật.');
}

export function createMergeHook(provider: MergeReasoningProvider, catalog: CatalogIndex, staticProfile: MergeHook['staticProfile'], env: Env): MergeHook {
  const ttl = Number(env.AI_GEN_MERGE_NEGATIVE_TTL_SECONDS);
  return {
    run: (a, b) => runMerge(a, b, { provider, catalog, timeoutMs: Number(env.AI_GEN_MERGE_TIMEOUT_MS) > 0 ? Number(env.AI_GEN_MERGE_TIMEOUT_MS) : undefined }),
    staticProfile,
    negativeTtlSeconds: Number.isFinite(ttl) && ttl > 0 ? Math.floor(ttl) : undefined,
  };
}
