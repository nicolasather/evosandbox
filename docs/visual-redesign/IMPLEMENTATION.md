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

## 5. Round 3 (06/12/2026): real 3D, new buildings, roles, gloss
- **Real 3D view** (new default, Settings > Map style > 3D). three.js orthographic scene, same 2:1 camera angle, real soft shadows, day/night and season light, procedural walk/work animation, analytic picking. Falls back to the diorama if WebGL is missing or lost; prefs are not touched. Code: `components/civworld/gl/`.
- **Warm colour grade** (Settings, 3D only) tuned to the reference image statistics.
- **Five new buildings** now part of the simulation (unlocked by discoveries, see `lib/civ/data/discoveryMap.ts`): Orchard (food, regrows, doubles with a channel), Irrigation channel (regrowth x2 within 4 tiles), Footbridge (crosses water), Watermill (+2 food/day while a field or orchard stands, beside the river), Gatehouse. Tests: `lib/civ/__tests__/newbuildings.test.ts`.
- **Roles** (`lib/civ/roles.ts`): hunter, toolmaker, builder, gatherer, elder; shown in the villager inspector; hunter/toolmaker sprites in the diorama, spear/hammer in 3D.
- **Children** from `state.children` are drawn playing around the fire (3D and diorama) and grow with age.
- **Subtle gloss** (Settings > Subtle gloss, default on): 3D sky reflection and lower roughness, glossier water; diorama sprites get a cached soft top-left light. Not applied in the Classic view.
- **Merge tint** now also reaches the item SVG / Plate3D glow (`--plate-line`, `--plate-spark`).

## 6. Known limits (honest list)
- Three bundle sheets stay unused placeholders: civ-06, supp-07, supp-08 (the bundle README says to wait for regeneration).
- Not tested: real touch devices, Safari, Firefox, long sessions on weak machines. Only Chrome (headless, software WebGL, localhost, dark) at 1715x917 and 390x844. Firefox/WebKit browsers could not be downloaded in the build sandbox.
- Performance of the 3D view was measured only on a software rasteriser (about 11 fps at 390x844 @2x; CPU draw about 1.5-1.9 ms/frame). Real GPU numbers: [dang xac minh]. Settings > Visual quality lowers pixel ratio and shadow size.
- A pixel-exact match to the reference screenshot is not possible: colour statistics match through the warm grade, painterly texture does not.
- Villager animation in 3D is procedural (walk, chop, crouch, hammer, sow, eat, rest, hungry, tired, carry). The diorama and Classic views still use 1-2 frames per pose (the sheets hold one pose per direction).
- Faint baked ground shadows remain in some diorama sprites; the 3D view has real shadows.
- Classic view has no gloss; new buildings there use tinted placeholder blocks.
- Villager portrait in the inspector is still the old pixel art.
