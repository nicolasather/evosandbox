# Civilization progression, Index, News and item classes

Pre-Gemini sprint, 17/12/2026. Everything here is **read-only on the game**: no recipe, save, engine rule or screen of the existing game was changed. Code: `lib/classification/`, `lib/civprog/`, `lib/news/`. Tests: `npx jest lib/classification lib/civprog lib/news components/earth`.

## 1. Item classes
| Class | Meaning | Who gets it |
|---|---|---|
| `real_world` | exists or existed in human history | default for static items |
| `future` | plausible technology that does not exist yet (dated after 2026, or tag `future`) | none in the static data today |
| `speculative` | fiction, never built, unproven | static: items of type "unbuilt computing design"; AI items by default |
| `non_civilization` | nature nobody made: primitives, category `biology` | static: raw materials and animal parts |

- Rules: `lib/classification/index.ts` (`classifyNode`). Owner overrides win: `data/classification/overrides.json` (id → class). Empty today.
- Static result (playDb, 3.192 items incl. worked states) [Sự thật, đo bằng test]: real_world 3.094, future 0, speculative 1, non_civilization 97.
- AI items: the provider may return `itemClass`; missing means `speculative` (D12). An invalid class is rejected (`invalid_output`), nothing stored. Stored in `ai_gen.items.item_class` (migration `20261217000001_ai_item_class.sql`, additive, default `speculative`). Carried in the API payload, the browser mirror and the Earth page.
- Effect: only `real_world` items move the historical era. `future` and `speculative` items are collectable and shown as "frontier", never scored. `non_civilization` items are excluded from the Index.

## 2. Civilization progression, "model C"  [Giả định]
**The owner's brief says "model C" but no document, chat message or code defines it.** The coordinator confirmed the same. This is an implementation of `docs/civilization-overhaul/MASTER_DESIGN.md` section 9 (capability-based, prerequisites from the discovery data, alternate paths allowed). If "model C" meant something else, replace `lib/civprog/modelC.ts` only; the graph, Index and News do not depend on its rules.

- **Technology prerequisites** (`graph.ts`): an item needs ANY one of its recipes, and a recipe needs ALL its ingredients. Taken from `playDb` (static recipes of 2–5 ingredients). Nothing invented. Status: `unlocked`, `researchable` (a recipe is fully met), `near` (one ingredient missing), `locked`. Worked states are free (the game hands them out).
- **Eras** (`modelC.ts`): anchors = the existing "required majors" of each era (`data/majors.json`, 83 in 14 eras). An era is **open** when the previous era's anchors reach 60% (`OPEN_THRESHOLD`, a tuning knob), or when the player already holds a real-world item of that era (alternate path). **Complete** only at 100%. Today's game closes an era until 100% of the earlier one; model C is looser on purpose and is not wired into the engine, so the live gate is unchanged.
- API: `progressionState(data, unlocked)`, `techView`, `researchable`, `prerequisiteChain`, `staticProgressionData()`.

## 3. Civilization Index (0–100)
`civilizationIndex(data, unlocked, eraReached, aiItems?)`, weights in `INDEX_WEIGHTS` [Giả định, chỉnh được]:
| Part | Weight | Meaning |
|---|---|---|
| breadth | 40% | share of real-world items unlocked |
| depth | 20% | deepest tech reached / deepest tech |
| era | 20% | era reached / last era |
| balance | 20% | weakest sector ÷ strongest sector, over six sectors (crafts, engineering, knowledge, society, energy, information); 0 while any sector is untouched |
Future, speculative and AI items are counted per class (`byClass`, `frontier`) but never change the score, so it stays comparable. Measured: only the four raw resources = 0.0; every static item = above 90; every even-numbered item = 66.3 (arbitrary sample, only to show the scale).

## 4. World News / Event engine
- `diffNews(prev, next, ctx, seed, seq)`: turns what changed between two snapshots into events: era opened/completed, discovery (by class), first frontier item, AI item, Index milestone every 10 points. Max 5 discovery lines per diff, then one summary line.
- `worldEvent(...)`: background narrative events (drought, fair, outage) allowed by era (`minEra`). Narrative only: **no gameplay effect**.
- Deterministic: same seed and inputs, same words. Wording in `data/news/templates.json` (owner-editable). No model call; `source` is `template` (`ai` is reserved, nothing produces it).
- Feed (`feed.ts`): de-duplicated by id, capped at 200, own save key `evo.news.v1`; a damaged value is dropped, never repaired.
- Places: a discovery that is a major carries its lat/lon from `data/majors.json`.
- What is wired: only the page `/earth` (it builds its own read-only engine from the save and reports what changed **since the last visit**, keys `evo.news.v1`, `evo.news.seen.v1`). The in-game ticker is NOT added: that needs a change to `useSandbox`, which the brief says to preserve. One-line integration point: call `advanceNews` from the hook after each discovery. Owner decision.
