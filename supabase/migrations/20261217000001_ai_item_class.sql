-- AI item classification (pre-Gemini sprint). Additive only: one column, nothing dropped or rewritten.
-- Existing rows read as 'speculative' (a made-up combination has no history behind it).
BEGIN;

ALTER TABLE ai_gen.items
  ADD COLUMN IF NOT EXISTS item_class text NOT NULL DEFAULT 'speculative'
  CHECK (item_class IN ('real_world', 'future', 'speculative', 'non_civilization'));

COMMIT;
