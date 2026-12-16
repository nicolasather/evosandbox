-- AI item generation, M1: new items, recipes and generation jobs.
-- Static items (data/db.json, 2.998) are NOT stored here. This schema only holds items created at runtime.
-- Writes come only from the server (service role). Anonymous clients may read READY rows.

BEGIN;

CREATE SCHEMA IF NOT EXISTS ai_gen;

-- Items created by the generator. id is a stable slug, never reused.
CREATE TABLE IF NOT EXISTS ai_gen.items (
  id           text PRIMARY KEY CHECK (id ~ '^ai-[a-z0-9-]{3,80}$'),
  name         text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  family_id    text NOT NULL CHECK (family_id ~ '^(0[1-9]|[1-3][0-9]|40)$'),
  color_hex    text NOT NULL CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  svg_2d       text CHECK (svg_2d IS NULL OR char_length(svg_2d) <= 200000),
  model_2_5d   jsonb,                       -- 2.5D description, filled in M4
  description  text,                        -- always NULL for new items (decision D3)
  status       text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'rejected')),
  provider     text NOT NULL DEFAULT 'mock' CHECK (provider IN ('mock', 'gemini')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_items_ready_needs_art CHECK (status <> 'ready' OR svg_2d IS NOT NULL)
);
-- Unique names among READY items only: a rejected draft must not block a name.
CREATE UNIQUE INDEX IF NOT EXISTS ai_items_ready_name_key ON ai_gen.items (lower(name)) WHERE status = 'ready';
CREATE INDEX IF NOT EXISTS ai_items_status_idx ON ai_gen.items (status);

-- One row per unordered pair of inputs (+ optional action). The pair is stored sorted,
-- so (A,B) and (B,A) cannot both exist.
CREATE TABLE IF NOT EXISTS ai_gen.recipes (
  item_a         text NOT NULL,
  item_b         text NOT NULL,
  action         text NOT NULL DEFAULT '' CHECK (action ~ '^[a-z0-9_]{0,64}$'),
  result_item_id text NOT NULL REFERENCES ai_gen.items (id) ON DELETE RESTRICT,
  created_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (item_a, item_b, action),
  CONSTRAINT ai_recipes_sorted CHECK (item_a COLLATE "C" <= item_b COLLATE "C")
);
CREATE INDEX IF NOT EXISTS ai_recipes_result_idx ON ai_gen.recipes (result_item_id);

-- Generation jobs. At most ONE active job per recipe: that is the duplicate guard for concurrent players.
CREATE TABLE IF NOT EXISTS ai_gen.jobs (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_a         text NOT NULL,
  item_b         text NOT NULL,
  action         text NOT NULL DEFAULT '' CHECK (action ~ '^[a-z0-9_]{0,64}$'),
  status         text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'succeeded', 'failed')),
  attempts       integer NOT NULL DEFAULT 0 CHECK (attempts >= 0 AND attempts <= 5),
  error_code     text,
  result_item_id text REFERENCES ai_gen.items (id) ON DELETE SET NULL,
  locked_until   timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ai_jobs_sorted CHECK (item_a COLLATE "C" <= item_b COLLATE "C")
);
CREATE UNIQUE INDEX IF NOT EXISTS ai_jobs_one_active_per_recipe
  ON ai_gen.jobs (item_a, item_b, action) WHERE status IN ('queued', 'running');

-- Row-level security: clients read READY items and their recipes; nothing else.
ALTER TABLE ai_gen.items   ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_gen.recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_gen.jobs    ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    GRANT USAGE ON SCHEMA ai_gen TO anon;
    GRANT SELECT ON ai_gen.items, ai_gen.recipes TO anon;
  END IF;
END $$;

DROP POLICY IF EXISTS ai_items_public_read ON ai_gen.items;
CREATE POLICY ai_items_public_read ON ai_gen.items FOR SELECT USING (status = 'ready');

DROP POLICY IF EXISTS ai_recipes_public_read ON ai_gen.recipes;
CREATE POLICY ai_recipes_public_read ON ai_gen.recipes FOR SELECT
  USING (EXISTS (SELECT 1 FROM ai_gen.items i WHERE i.id = result_item_id AND i.status = 'ready'));

-- jobs: no policy = no access for anon/authenticated.

COMMIT;
