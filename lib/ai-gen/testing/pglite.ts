import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { SqlPort } from '../store';

/** Every ai_gen migration, in file-name order (the same order Supabase applies them). */
export const MIGRATION_SQL = readdirSync(join(process.cwd(), 'supabase/migrations'))
  .filter(f => /^2026121\d+_ai_.*\.sql$/.test(f) || /^20261222\d+_grammar_family\.sql$/.test(f)).sort()
  .map(f => readFileSync(join(process.cwd(), 'supabase/migrations', f), 'utf8')).join('\n');

const open: PGlite[] = [];

/** Closes every database opened by freshDb (call from afterAll, so Jest can exit cleanly). */
export async function closeAllDbs(): Promise<void> {
  await Promise.all(open.splice(0).map(db => db.close()));
}

export async function freshDb(): Promise<PGlite> {
  const db = new PGlite();
  open.push(db);
  await db.exec('CREATE ROLE anon NOLOGIN');
  await db.exec(MIGRATION_SQL);
  return db;
}

/** Adapts PGlite to the SqlPort the store uses. `failing.on` lets a test simulate Supabase being down. */
export function sqlPortFor(db: PGlite, failing = { on: false }): SqlPort {
  const guard = () => { if (failing.on) throw new Error('simulated: connection refused'); };
  const port = (q: { query: PGlite['query']; transaction: PGlite['transaction'] }): SqlPort => ({
    async query<T>(text: string, params: readonly unknown[] = []) {
      guard();
      const r = await q.query<T>(text, params as unknown[]);
      return { rows: r.rows as T[], rowCount: r.affectedRows ?? r.rows.length };
    },
    async transaction<T>(fn: (tx: SqlPort) => Promise<T>) {
      guard();
      return q.transaction(async tx => fn(port(tx as unknown as typeof q)));
    },
  });
  return port(db as unknown as Parameters<typeof port>[0]);
}
