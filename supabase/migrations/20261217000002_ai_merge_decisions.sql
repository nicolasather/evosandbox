-- Universal Merge Engine: one row per decided pair, for audit and for the negative cache.
-- Additive only: no existing table is changed. The canonical RECIPE stays in ai_gen.recipes (primary key = one result per pair).
-- Writes come only from the server. No policy = no access for anon/authenticated.

BEGIN;

CREATE TABLE IF NOT EXISTS ai_gen.merge_decisions (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scope_id       text NOT NULL DEFAULT 'global',
  item_a         text NOT NULL,
  item_b         text NOT NULL,
  action         text NOT NULL DEFAULT '' CHECK (action ~ '^[a-z0-9_]{0,64}$'),
  engine_version text NOT NULL,
  revision_a     integer NOT NULL DEFAULT 1 CHECK (revision_a >= 1),
  revision_b     integer NOT NULL DEFAULT 1 CHECK (revision_b >= 1),
  outcome        text NOT NULL CHECK (outcome IN ('existing_item', 'new_concept', 'no_valid_merge')),
  result_item_id text,            -- the item the pair resolved to (null for no_valid_merge and for a static match)
  selected       jsonb,           -- chosen concept: name, definition, mode, quality
  trace          jsonb NOT NULL,  -- structured trace: lenses, candidates, gate failures, scores (never model chain-of-thought)
  expires_at     timestamptz,     -- negative cache only: after this the pair may be judged again
  created_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT merge_decisions_sorted CHECK (item_a COLLATE "C" <= item_b COLLATE "C"),
  CONSTRAINT merge_decisions_expiry CHECK (outcome = 'no_valid_merge' OR expires_at IS NULL)
);
-- One decision per pair, scope and engine version. A new engine version judges again and does NOT overwrite the old row or any recipe.
CREATE UNIQUE INDEX IF NOT EXISTS merge_decisions_pair_key
  ON ai_gen.merge_decisions (scope_id, item_a, item_b, action, engine_version, revision_a, revision_b);

ALTER TABLE ai_gen.merge_decisions ENABLE ROW LEVEL SECURITY;

COMMIT;
