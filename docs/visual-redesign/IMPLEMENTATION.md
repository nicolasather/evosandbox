# Visual redesign v3: what was built, how to check it, known limits

Source: `Evolution_Sandbox_Visual_Assets_Bundle_v3.zip` (spec docx, implementation script, 40 family sheets, 13 civilisation sheets, 6 supplemental sheets, `visual-families.csv`).
Scope kept as briefed: item ids, recipes, gameplay, saves and discovery data are untouched (`npm run data:validate` and the full jest run pass).

## 1. Civilisation: warm painterly isometric diorama (new default)
| Piece | File |
|---|---|
| 2:1 isometric projection, picking, camera clamp and zoom (pure, unit-tested) | `lib/civ/iso.ts`, `lib/civ/__tests__/iso.test.ts` |
| Sprite loader with null-safe fallback | `components/civworld/isoAssets.ts` |
| Diorama renderer (cached ground slab, depth-sorted sprites, hit regions, ghost, fog, night/weather) | `components/civworld/renderIso.ts` |
| Wiring (camera, pan, zoom, pick, placement, keyboard) and Settings switch | `components/civworld/CivWorldPane.tsx`, `lib/civ/uiPrefs.ts`, `components/civworld/panels2.tsx` |
| Sprite pipeline: cuts the v3 sheets into 104 transparent PNGs + `manifest.json` | `tools/civ-iso/slice.py`, `tools/civ-iso/build.py` -> `public/assets/civ-iso/` |

- The simulation still runs on the 32 px grid; only the view is projected, so placement, pathing and saves behave exactly as before.
- Settings > "Map style": **Diorama** (default) or **Classic** (the previous flat pixel view, unchanged). The choice is per device (`evo.civworld.ui.v1`).
- Rebuild sprites: `python3 tools/civ-iso/build.py` (needs Pillow, numpy, scipy).
- Every sprite has a procedural stand-in, so a missing file never breaks the scene.

## 2. Merge: 40-family material system
| Piece | File |
|---|---|
| The 40 families (names, palettes, shape rules, sheet path) | `data/visual-families.csv` (source), `data/visual-families.json` (generated from it) |
| Deterministic one-family-per-item scoring | `lib/families/rules.ts`, `lib/families/classify.ts` |
| Art safety net (validates each SVG; family-sheet quadrant only if missing/invalid) | `lib/families/art.ts` |
| Exhibit panel: family label, palette swatches, blueprint backdrop | `components/FamilyBadge.tsx`, `components/ExhibitPanel.tsx`, `app/_museum.css` |
| Audit report | `docs/visual-redesign/family-report.md` (regenerate: `FAMILY_REPORT=1 npx jest lib/families`) |

- Each item keeps its own unique SVG. The family sheets (`public/assets/visual-reference/families/`) are used only as a fallback.
- Routing rule: score = tag weights + name-keyword weights + category weight; ties go to the family listed first in `TIE_ORDER`; no signal falls back to a per-category default. Result today: 2,959 items, 40 families all used, 1 item on a default.

## 3. Acceptance criteria and evidence
| # | Criterion | Evidence |
|---|---|---|
| 1 | Civilisation renders as isometric diorama inside the dark UI (#0C0D0E/#111315/#191B1D/#C4642C) | Playwright screenshots at 1715x917 and 390x844 on localhost |
| 2 | Clicking a villager/building/tree selects it; placement ghost follows the cursor and places | scripted run: villager "Ayo" selected; shelter placed at 14,8 |
| 3 | Classic style still works | style switch + `data-style` attribute; classic code path unchanged |
| 4 | Every item has exactly one family; all 40 used | `lib/families/__tests__/classify.test.ts` |
| 5 | Every shipped SVG is valid; fallback is stable | same test file (art safety net) |
| 6 | No change to ids, recipes, saves, discovery data | `npm run data:validate`, full `jest` (219 suites, 1,945 tests) |
| 7 | typecheck and lint clean | `tsc --noEmit`, `npm run lint` |

## 4. Round 2 (06/12/2026): items closed after checking the spec line by line
| Spec item | Done |
|---|---|
| Ivo's portrait in a dark translucent tutorial card (Phase C.7) | `bust_ivo` sliced from civ-10; `TutorialTip` + `.cw-tip` restyled |
| Villager status states from civ-12 (hungry, tired, alert, celebrate) | sliced to `v_hungry`, `v_tired`, `v_alert`, `v_celebrate`; hungry/tired are drawn when idle (hunger >= 70 / energy <= 25); sowing pose on unfinished farms |
| Building stages 0-33 % / 34-99 % / 100 % | `buildingSprite` thresholds changed from 50 % to 34 % |
| Seasonal foliage (civ-11) | broadleaf trees gold in autumn, snow cap on every tree in winter (cached tinted canvases); ground tints already existed |
| Weather | legacy tiled pixel overlay replaced by procedural snow, rain (flood) and fireflies (night) |
| World colour tokens (Phase D) | ground now uses #687448 / #8B6A49 / #526D73 / #A7835B |
| Stock props | woodpile / stonepile sprites appear beside a finished storage when wood / stone > 5 |
| Savannah blueprint backdrop (supp-04) | cropped copy `public/assets/merge-backdrop-savannah.png`, shown at low contrast behind the Merge workspace and lower inventory, dark theme only |

## 5. Known limits (honest list)
- Three bundle sheets are placeholders and not used: civ-06, supp-07, supp-08 (the bundle README says to wait for regeneration).
- Not used in the game because the game has no such object: `gatehouse`, `watermill`, `orchard`, `prop_bridge`, `prop_channel`, `npc_child`, `npc_hunter`, `npc_toolmaker` (sprites are cut and ready in `public/assets/civ-iso`).
- Sprites are 2D painted art projected into a 3D-looking scene; there is no real 3D geometry or dynamic lighting.
- A few sprites carry a faint baked ground shadow from the source sheets.
- Villager animation is a 2-frame walk and a 2-frame work swing built from single poses, not a 6-10 FPS multi-frame cycle (the source sheets hold one pose per direction).
- Farm sprites: only plowed / grow / ripe / bare are used (the strip split of `farm_furrow` is imperfect).
- The legacy villager portrait in the inspector is still the old pixel art.
- Merge: the family palette tints the exhibit backdrop and badge; the item's own SVG / Plate3D is not recoloured (to keep every unique drawing intact).
- Verified only in Chrome (headless, localhost, dark scheme) at 1715x917 and 390x844. Not verified: real touch gestures, Safari / Firefox, long sessions on weak phones, pixel-diff against the reference screenshot.
- Explore and Note on the dock arm a map tool (existing behaviour): the next click on the map is consumed by that tool, so the villager cannot be picked until Cancel.
