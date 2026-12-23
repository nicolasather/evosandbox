import 'server-only';
import { createResolver, type Resolver } from './resolver';
import { createGenStore, type GenStore, type SqlPort } from './store';
import { createTtlCache } from './cache';
import { buildMultisetSet, buildReservedNames, buildStaticIndex, type StaticNode } from './staticIndex';
import { chooseProvider } from './providerFactory';
import { chooseArtist } from './art/system/geminiArtist';
import { corpusOf } from './art/system/compose';
import staticArt from '@/data/art.json';
import { playDb } from '@/lib/processing';
import { staticClassTable } from '@/lib/classification/static';
import { chooseMergeProvider, createMergeHook } from '@/lib/merge-engine/factory';
import { createCatalogIndex } from '@/lib/merge-engine/match';
import { profileFromStatic, type StaticProfileNode } from '@/lib/merge-engine/profile';

/* Server wiring. Reads env on each cold start; nothing here is imported by the browser.
   AI_GEN_ENABLED        'true' turns generation on. Default off: unknown pairs answer not_found.
   AI_GEN_PROVIDER       'mock' (default) or 'gemini'. Gemini also needs AI_GEN_GEMINI_ENABLED=true, AI_GEN_GEMINI_API_KEY and
                         AI_GEN_GEMINI_MODEL (see providerFactory.ts); otherwise it refuses to start and the route answers 503.
   AI_GEN_MERGE_ENGINE   'true' puts the Universal Merge Engine in front of item generation (see lib/merge-engine/factory.ts). Default off.
   AI_GEN_ARTIST_ENABLED 'true' lets Gemini draw objects the library does not know (see art/system/geminiArtist.ts). Default off.
   AI_GEN_DATABASE_URL   Postgres URL for the ai_gen schema (server only). Absent => static data only.
   The service-role key is never read here: the connection string is the only credential. */

let cached: { resolver: Resolver; store: GenStore } | null = null;

function storeFrom(sql: SqlPort | null): GenStore {
  if (sql) return createGenStore(sql);
  const down = async (): Promise<never> => { throw new Error('AI_GEN_DATABASE_URL is not set'); };
  return {
    findRecipe: down, findReadyItem: down, claimJob: down,
    finishJob: down, commitGenerated: down, listCatalog: down,
    findReadyItemByName: down, linkRecipe: down, hasNegativeDecision: down, saveDecision: down,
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
  // Throws ConfigError (message in Vietnamese with the fix) when Gemini is chosen but not fully configured: the route answers 503.
  const choice = chooseProvider(process.env);
  const { provider } = choice;
  const mergeProvider = chooseMergeProvider(process.env, choice);   // ConfigError when asked for with Gemini: the route answers 503
  const url = process.env.AI_GEN_DATABASE_URL;
  const sql = url ? await pgSql(url) : null;
  // D11 (M5 fix): the static side is the game AS PLAYED (lib/processing playDb = data/db.json + processing overlay +
  // approved/early/state/era/versatile routes, retired recipes removed), not data/db.json alone. Worked states are
  // valid ingredients and reserved names too.
  const nodes = playDb.nodes as unknown as StaticNode[];
  const everything = [...playDb.nodes, ...(playDb.states ?? [])];
  const staticIds = new Set(everything.map(n => n.id));
  const byIdAll = new Map(everything.map(n => [n.id, n]));
  const store = storeFrom(sql);
  const resolver = createResolver({
    staticIndex: buildStaticIndex(nodes),
    staticMultisets: buildMultisetSet(nodes),
    reservedNames: buildReservedNames(everything),
    isKnownItem: id => staticIds.has(id),
    store,
    cache: createTtlCache({ ttlMs: 10 * 60_000, maxEntries: 5000 }),
    provider,
    describeItem: id => { const n = byIdAll.get(id); return n ? { name: n.n ?? id, itemClass: staticClassTable().get(id) } : undefined; },
    merge: mergeProvider ? createMergeHook(
      mergeProvider,
      createCatalogIndex(everything.map(n => ({ id: n.id, name: n.n ?? n.id, origin: 'static' as const }))),
      id => { const n = byIdAll.get(id); return n ? profileFromStatic(n as unknown as StaticProfileNode, staticClassTable().get(id)) : undefined; },
      process.env,
    ) : undefined,
    art: { artist: chooseArtist(process.env, choice.mode), corpus: corpusOf(playDb.nodes, staticArt as Record<string, string>) },
    providerTimeoutMs: Number(process.env.AI_GEN_PROVIDER_TIMEOUT_MS ?? 12_000),
    leaseSeconds: 90,
    onError: (where, err) => console.error('[ai-gen]', where, (err as Error)?.message ?? 'error'),
  });
  cached = { resolver, store };
  return resolver;
}

/** READY AI items and their recipes, for a browser restoring after reload (M5). Throws when the store is down. */
export async function getCatalog(limit: number, ids?: readonly string[]) {
  await getResolver();
  return cached!.store.listCatalog(limit, ids);
}
