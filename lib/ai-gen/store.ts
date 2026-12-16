import { createHash } from 'node:crypto';
import type { CanonicalPair } from './pair';
import type { GeneratedItemDraft, ItemRow } from './types';

/* Postgres access for the ai_gen schema. Written against a minimal port so the same code runs on
   node-postgres in production and on PGlite in tests. Server-only: the service-role key never reaches the browser. */

export interface SqlPort {
  query<T = Record<string, unknown>>(text: string, params?: readonly unknown[]): Promise<{ rows: T[]; rowCount: number }>;
  transaction<T>(fn: (tx: SqlPort) => Promise<T>): Promise<T>;
}

export interface CommitResult {
  itemId: string;
  /** true when this call inserted the recipe; false when another request had already stored it. */
  created: boolean;
  /** the recipe's item that ended up stored (may differ from itemId if a race was lost). */
  resultItemId: string;
}

export interface GenStore {
  findRecipe(pair: CanonicalPair): Promise<string | null>;
  findReadyItem(id: string): Promise<ItemRow | null>;
  /** Marks jobs whose lease has passed as failed, then tries to claim the pair. Returns the job id, or null if another live job holds it. */
  claimJob(pair: CanonicalPair, leaseSeconds: number): Promise<string | null>;
  finishJob(jobId: string, status: 'succeeded' | 'failed', errorCode: string | null, resultItemId: string | null): Promise<void>;
  commitGenerated(jobId: string, pair: CanonicalPair, itemId: string, draft: GeneratedItemDraft): Promise<CommitResult>;
}

/** Stable id for an AI item, derived from its pair. Same pair, same id: no duplicate items from one recipe. */
export function aiItemId(pair: CanonicalPair): string {
  return 'ai-' + createHash('sha256').update(pair.key).digest('hex').slice(0, 16);
}

export function createGenStore(sql: SqlPort): GenStore {
  return {
    async findRecipe(pair) {
      const r = await sql.query<{ result_item_id: string }>(
        'SELECT result_item_id FROM ai_gen.recipes WHERE item_a = $1 AND item_b = $2 AND action = $3',
        [pair.itemA, pair.itemB, pair.action]);
      return r.rows[0]?.result_item_id ?? null;
    },

    async findReadyItem(id) {
      const r = await sql.query<{ id: string; name: string; family_id: string; color_hex: string; svg_2d: string | null; status: ItemRow['status'] }>(
        "SELECT id, name, family_id, color_hex, svg_2d, status FROM ai_gen.items WHERE id = $1 AND status = 'ready'", [id]);
      const row = r.rows[0];
      return row ? { id: row.id, name: row.name, familyId: row.family_id, colorHex: row.color_hex, svg2d: row.svg_2d, status: row.status } : null;
    },

    async claimJob(pair, leaseSeconds) {
      // A job whose lease ran out (its server died) must not block the pair forever.
      await sql.query(
        `UPDATE ai_gen.jobs SET status = 'failed', error_code = 'lease_expired', updated_at = now()
           WHERE item_a = $1 AND item_b = $2 AND action = $3
             AND status IN ('queued', 'running') AND locked_until < now()`,
        [pair.itemA, pair.itemB, pair.action]);
      const r = await sql.query<{ id: string }>(
        `INSERT INTO ai_gen.jobs (item_a, item_b, action, status, attempts, locked_until)
         VALUES ($1, $2, $3, 'running', 1, now() + make_interval(secs => $4))
         ON CONFLICT (item_a, item_b, action) WHERE status IN ('queued', 'running') DO NOTHING
         RETURNING id`,
        [pair.itemA, pair.itemB, pair.action, leaseSeconds]);
      return r.rows[0]?.id ?? null;
    },

    async finishJob(jobId, status, errorCode, resultItemId) {
      await sql.query(
        'UPDATE ai_gen.jobs SET status = $2, error_code = $3, result_item_id = $4, locked_until = NULL, updated_at = now() WHERE id = $1',
        [jobId, status, errorCode, resultItemId]);
    },

    async commitGenerated(jobId, pair, itemId, draft) {
      return sql.transaction(async tx => {
        await tx.query(
          `INSERT INTO ai_gen.items (id, name, family_id, color_hex, svg_2d, status, provider)
           VALUES ($1, $2, $3, $4, $5, 'ready', 'mock')
           ON CONFLICT (id) DO NOTHING`,
          [itemId, draft.name, draft.familyId, draft.colorHex, draft.svg2d]);
        const rec = await tx.query<{ result_item_id: string }>(
          `INSERT INTO ai_gen.recipes (item_a, item_b, action, result_item_id)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (item_a, item_b, action) DO NOTHING
           RETURNING result_item_id`,
          [pair.itemA, pair.itemB, pair.action, itemId]);
        if (rec.rowCount === 1) {
          await tx.query("UPDATE ai_gen.jobs SET result_item_id = $2, updated_at = now() WHERE id = $1", [jobId, itemId]);
          return { itemId, created: true, resultItemId: itemId };
        }
        // Another request stored this recipe first: keep theirs, roll back our item insert.
        throw new RecipeAlreadyStored();
      }).catch(async err => {
        if (!(err instanceof RecipeAlreadyStored)) throw err;
        const existing = await findRecipeWith(sql, pair);
        return { itemId: existing ?? itemId, created: false, resultItemId: existing ?? itemId };
      });
    },
  };
}

class RecipeAlreadyStored extends Error {
  constructor() { super('recipe already stored'); this.name = 'RecipeAlreadyStored'; }
}

async function findRecipeWith(sql: SqlPort, pair: CanonicalPair): Promise<string | null> {
  const r = await sql.query<{ result_item_id: string }>(
    'SELECT result_item_id FROM ai_gen.recipes WHERE item_a = $1 AND item_b = $2 AND action = $3',
    [pair.itemA, pair.itemB, pair.action]);
  return r.rows[0]?.result_item_id ?? null;
}

/** True when a Postgres error is a unique-violation on the given constraint (or any, if none is given). */
export function isUniqueViolation(err: unknown, constraint?: string): boolean {
  const e = err as { code?: string; constraint?: string; message?: string };
  const isUnique = e?.code === '23505' || /duplicate key value violates unique constraint/i.test(e?.message ?? '');
  if (!isUnique) return false;
  if (!constraint) return true;
  return e?.constraint === constraint || (e?.message ?? '').includes(constraint);
}
