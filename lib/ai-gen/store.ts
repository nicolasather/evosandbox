import { createHash } from 'node:crypto';
import type { CanonicalPair } from './pair';
import type { AiRecipePayload, GeneratedItemDraft, ItemRow } from './types';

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

export interface DecisionRecord {
  scopeId: string;
  engineVersion: string;
  revisionA: number;
  revisionB: number;
  outcome: 'existing_item' | 'new_concept' | 'no_valid_merge';
  resultItemId: string | null;
  selected: unknown;
  trace: unknown;
  /** seconds a no_valid_merge stays cached; ignored for other outcomes */
  negativeTtlSeconds: number;
}

export interface GenStore {
  findRecipe(pair: CanonicalPair): Promise<string | null>;
  findReadyItem(id: string): Promise<ItemRow | null>;
  /** Marks jobs whose lease has passed as failed, then tries to claim the pair. Returns the job id, or null if another live job holds it. */
  claimJob(pair: CanonicalPair, leaseSeconds: number): Promise<string | null>;
  finishJob(jobId: string, status: 'succeeded' | 'failed', errorCode: string | null, resultItemId: string | null): Promise<void>;
  commitGenerated(jobId: string, pair: CanonicalPair, itemId: string, draft: GeneratedItemDraft): Promise<CommitResult>;
  /** READY item with this name (case-insensitive), or null. Used to reuse an item instead of colliding with its name (merge engine, spec 13). */
  findReadyItemByName(name: string): Promise<ItemRow | null>;
  /** Stores the recipe pair -> an item that ALREADY exists (no new item). Same race rules as commitGenerated. */
  linkRecipe(jobId: string, pair: CanonicalPair, itemId: string): Promise<CommitResult>;
  /** True when this pair was judged `no_valid_merge` by this engine version and the entry has not expired (spec 16.4). */
  hasNegativeDecision(pair: CanonicalPair, scopeId: string, engineVersion: string, revisionA: number, revisionB: number): Promise<boolean>;
  /** Records one merge decision (audit trace and negative cache). An existing row for the same pair + version is kept as is. */
  saveDecision(pair: CanonicalPair, d: DecisionRecord): Promise<void>;
  /** READY items and the recipes that make them (no action), newest first, at most `limit` items. For reload/restore. */
  listCatalog(limit: number, ids?: readonly string[]): Promise<{ items: ItemRow[]; recipes: AiRecipePayload[] }>;
}

type ItemDbRow = { id: string; name: string; family_id: string; color_hex: string; svg_2d: string | null; model_2_5d: unknown; item_class: string | null; status: ItemRow['status'] };
const toItem = (row: ItemDbRow): ItemRow => ({
  id: row.id, name: row.name, familyId: row.family_id, colorHex: row.color_hex, svg2d: row.svg_2d,
  model25d: typeof row.model_2_5d === 'string' ? safeJson(row.model_2_5d) : row.model_2_5d, itemClass: row.item_class ?? undefined, status: row.status,
});
const safeJson = (s: string): unknown => { try { return JSON.parse(s); } catch { return null; } };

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
      const r = await sql.query<ItemDbRow>(
        "SELECT id, name, family_id, color_hex, svg_2d, model_2_5d, item_class, status FROM ai_gen.items WHERE id = $1 AND status = 'ready'", [id]);
      const row = r.rows[0];
      return row ? toItem(row) : null;
    },

    async findReadyItemByName(name) {
      const r = await sql.query<ItemDbRow>(
        "SELECT id, name, family_id, color_hex, svg_2d, model_2_5d, item_class, status FROM ai_gen.items WHERE lower(name) = lower($1) AND status = 'ready' LIMIT 1", [name]);
      const row = r.rows[0];
      return row ? toItem(row) : null;
    },

    async linkRecipe(jobId, pair, itemId) {
      const rec = await sql.query<{ result_item_id: string }>(
        `INSERT INTO ai_gen.recipes (item_a, item_b, action, result_item_id)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (item_a, item_b, action) DO NOTHING
         RETURNING result_item_id`,
        [pair.itemA, pair.itemB, pair.action, itemId]);
      if (rec.rowCount === 1) {
        await sql.query('UPDATE ai_gen.jobs SET result_item_id = $2, updated_at = now() WHERE id = $1', [jobId, itemId]);
        return { itemId, created: true, resultItemId: itemId };
      }
      const existing = await findRecipeWith(sql, pair);
      return { itemId: existing ?? itemId, created: false, resultItemId: existing ?? itemId };
    },

    async hasNegativeDecision(pair, scopeId, engineVersion, revisionA, revisionB) {
      const r = await sql.query(
        `SELECT 1 FROM ai_gen.merge_decisions
          WHERE scope_id = $1 AND item_a = $2 AND item_b = $3 AND action = $4 AND engine_version = $5
            AND revision_a = $6 AND revision_b = $7 AND outcome = 'no_valid_merge' AND expires_at > now() LIMIT 1`,
        [scopeId, pair.itemA, pair.itemB, pair.action, engineVersion, revisionA, revisionB]);
      return r.rows.length > 0;
    },

    async saveDecision(pair, d) {
      // An expired negative row for the same version is replaced (the pair was judged again); every other existing row is kept.
      await sql.query(
        `DELETE FROM ai_gen.merge_decisions
          WHERE scope_id = $1 AND item_a = $2 AND item_b = $3 AND action = $4 AND engine_version = $5
            AND revision_a = $6 AND revision_b = $7 AND outcome = 'no_valid_merge' AND expires_at <= now()`,
        [d.scopeId, pair.itemA, pair.itemB, pair.action, d.engineVersion, d.revisionA, d.revisionB]);
      await sql.query(
        `INSERT INTO ai_gen.merge_decisions (scope_id, item_a, item_b, action, engine_version, revision_a, revision_b, outcome, result_item_id, selected, trace, expires_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11::jsonb,
                 CASE WHEN $8 = 'no_valid_merge' THEN now() + make_interval(secs => $12) ELSE NULL END)
         ON CONFLICT DO NOTHING`,
        [d.scopeId, pair.itemA, pair.itemB, pair.action, d.engineVersion, d.revisionA, d.revisionB, d.outcome, d.resultItemId,
          JSON.stringify(d.selected ?? null), JSON.stringify(d.trace), d.negativeTtlSeconds]);
    },

    async listCatalog(limit, ids) {
      const n = Math.max(1, Math.min(5000, Math.floor(limit)));
      const items = ids
        ? await sql.query<ItemDbRow>(
          "SELECT id, name, family_id, color_hex, svg_2d, model_2_5d, item_class, status FROM ai_gen.items WHERE status = 'ready' AND id = ANY($1::text[]) ORDER BY created_at DESC LIMIT $2",
          [[...ids], n])
        : await sql.query<ItemDbRow>(
          "SELECT id, name, family_id, color_hex, svg_2d, model_2_5d, item_class, status FROM ai_gen.items WHERE status = 'ready' ORDER BY created_at DESC LIMIT $1", [n]);
      const found = items.rows.map(r => r.id);
      const recipes = found.length
        ? await sql.query<{ item_a: string; item_b: string; result_item_id: string }>(
          "SELECT item_a, item_b, result_item_id FROM ai_gen.recipes WHERE action = '' AND result_item_id = ANY($1::text[]) ORDER BY created_at",
          [found])
        : { rows: [] };
      return { items: items.rows.map(toItem), recipes: recipes.rows.map(r => ({ a: r.item_a, b: r.item_b, result: r.result_item_id })) };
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
          `INSERT INTO ai_gen.items (id, name, family_id, color_hex, svg_2d, model_2_5d, item_class, status, provider)
           VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7, 'ready', $8)
           ON CONFLICT (id) DO NOTHING`,
          [itemId, draft.name, draft.familyId, draft.colorHex, draft.svg2d, JSON.stringify(draft.model25d), draft.itemClass, draft.provider]);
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
