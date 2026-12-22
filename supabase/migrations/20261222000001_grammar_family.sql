-- 1580 grammar families (gNNN) in addition to the 40 legacy families (01..40). See docs/VISUAL_GRAMMAR.md.
ALTER TABLE ai_gen.items DROP CONSTRAINT IF EXISTS items_family_id_check;
ALTER TABLE ai_gen.items ADD CONSTRAINT items_family_id_check
  CHECK (family_id ~ '^(0[1-9]|[1-3][0-9]|40|g(00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}|1[0-4][0-9]{2}|15[0-6][0-9]|157[0-9]|1580))$');
