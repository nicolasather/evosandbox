import 'server-only';
import { createResolver, type Resolver } from './resolver';
import { createGenStore, type GenStore, type SqlPort } from './store';
import { createTtlCache } from './cache';
import { buildMultisetSet, buildReservedNames, buildStaticIndex, type StaticNode } from './staticIndex';
import { MockProvider, type ItemProvider } from './provider';
import staticNodesFile from '@/data/db.json';

/* Server wiring. Reads env on each cold start; nothing here is imported by the browser.
   AI_GEN_ENABLED        'true' turns generation on. Default off: unknown pairs answer not_found.
   AI_GEN_PROVIDER       'mock' (default). 'gemini' is reserved for M6 and refuses to start until implemented.
   AI_GEN_DATABASE_URL   Postgres URL for the ai_gen schema (server only). Absent => static data only.
   The service-role key is never read here: the connection string is the only credential. */

let cached: { resolver: Resolver } | null = null;

function storeFrom(sql: SqlPort | null): GenStore {
  if (sql) return createGenStore(sql);
  const down = async (): Promise<never> => { throw new Error('AI_GEN_DATABASE_URL is not set'); };
  return {
    findRecipe: down, findReadyItem: down, claimJob: down,
    finishJob: down, commitGenerated: down,
  } as unknown as GenStore;
}

async function pgSql(url: string): Promise<SqlPort> {
  const { Pool } = await import('pg');
  const { pgDb } = await import('@/lib/server/creative/db/sql');
  const db = pgDb(new Pool({ connectionString: url, max: 5 }));
  const nested: SqlPort['transaction'] = async () => { throw new Error('nested transaction is not supported'); };
  const port = (q: { query: SqlPort['query'] }): SqlPort => ({ query: q.query.bind(q), transaction: nested });
  return {
    query: db.query.bind(db),
    transaction: <T>(fn: (tx: SqlPort) => Promise<T>) => db.transaction(tx => fn(port(tx))),
  };
}

export async function getResolver(): Promise<Resolver> {
  if (cached) return cached.resolver;
  const enabled = process.env.AI_GEN_ENABLED === 'true';
  const providerName = process.env.AI_GEN_PROVIDER ?? 'mock';
  if (providerName !== 'mock') throw new Error(`AI_GEN_PROVIDER=${providerName} is not implemented yet`);
  const provider: ItemProvider | null = enabled ? new MockProvider() : null;
  const url = process.env.AI_GEN_DATABASE_URL;
  const sql = url ? await pgSql(url) : null;
  const nodes = (staticNodesFile as { nodes: StaticNode[] }).nodes;
  const resolver = createResolver({
    staticIndex: buildStaticIndex(nodes),
    staticMultisets: buildMultisetSet(nodes),
    reservedNames: buildReservedNames(nodes as { id: string; n?: string }[]),
    store: storeFrom(sql),
    cache: createTtlCache({ ttlMs: 10 * 60_000, maxEntries: 5000 }),
    provider,
    providerTimeoutMs: Number(process.env.AI_GEN_PROVIDER_TIMEOUT_MS ?? 12_000),
    leaseSeconds: 90,
    onError: (where, err) => console.error('[ai-gen]', where, (err as Error)?.message ?? 'error'),
  });
  cached = { resolver };
  return resolver;
}
