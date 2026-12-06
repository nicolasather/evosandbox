# Evolution Sandbox — Complete Visual Redesign & Generated Asset Bundle (v3 — Fixed & Reconciled)

## Contents of This ZIP
1. `Evolution_Sandbox_Unified_Visual_Redesign_WITH_IMAGES.docx` — Full visual specification with all 62 reference plates re-embedded in exact alignment with their filenames and family descriptions.
2. `Evolution_Sandbox_Claude_Implementation_Script_WITH_IMAGES.docx` — Step-by-step Claude implementation script with asset manifest, slicing coordinates, and integration rules.
3. `Evolution_Sandbox_40_Visual_Families.csv` — Machine-readable 40-family routing table.
4. `Evolution_Sandbox_Exact_Interface_Reference.png` & `Merge_Tab_Interface_Reference.png` — Authoritative UI & art-direction screenshots (recovered from misaligned bundle slots and embedded reference).
5. `visual-reference/merge-40-families/` — 40 × 2×2 technical ivory line-art contact sheets on `#0C0D0E` charcoal (`family-01-raw-stone.png` .. `family-40-games-simulation.png`), shifted back by 2 slots to match exact content.
6. `visual-reference/merge-supplemental-packs/` — 8 × supplemental Merge discovery, reaction technique, milestone, and savannah blueprint backdrop sheets (`merge-supp-07` and `merge-supp-08` are marked `[PLACEHOLDER]` pending regeneration).
7. `visual-reference/civilisation-mode/` — 14 × 3D painterly diorama scenery, Era 1–4 buildings, seasonal weather, resource depletion, NPC portraits, and 4-direction villager animation sheets (`civ-06` is marked `[PLACEHOLDER]` pending regeneration).
8. `_rejected_or_extra/` — 2 rejected plates removed from active slots (`REJECTED_photoreal_civ-01-diorama-settlement-overview.png` and `REJECTED_style_mismatch_family-01-raw-stone.png`) preserved for audit traceability.

## Important Notes for Claude Before Integrating
- **3 Placeholder Sheets Pending Regeneration:**
  1. `visual-reference/civilisation-mode/civ-06-human-villager-actions-roles.png` (Specialist villager roles & sheep/goats)
  2. `visual-reference/merge-supplemental-packs/merge-supp-07-hunting-fishing-tools-pack.png` (Hunting, trapping & fishing tools)
  3. `visual-reference/merge-supplemental-packs/merge-supp-08-agriculture-milling-tools-pack.png` (Agriculture, milling & harvesting tools)
  Do NOT slice sprites or fallbacks from those 3 placeholder images until regenerated; fall back to `civ-05` / `civ-09` for villagers and the 40 family sheets for tools in the meantime.
- **Preserve All Data:** Never alter item IDs, names, recipes, discovery graphs, or valid individual SVGs in `data/art.json`.
- **Merge Item Rendering:** Apply the 40-family material palette and hand-drawn ivory contour styling (`#E9E5DD` lines + subtle material tint + `#C4642C` ochre accents on `#0C0D0E` charcoal) to the item inspector/Plate3D pipeline, using the 2×2 family sheets as style references and missing-SVG fallbacks (TL=Raw, TR=Worked, BL=Mature, BR=Detail).
- **Civilisation Mode Rendering:** Replace the flat pixel grid with the elevated 35–45° isometric painterly 3D diorama style, slicing villager animations (`civ-05`, `civ-09`, `civ-12`), buildings (`civ-03`, `civ-07`, `civ-14`), scenery/VFX (`civ-02`, `civ-04`, `civ-08`, `civ-11`, `civ-13`), and Ivo's dark translucent tutorial portrait (`civ-10`).
