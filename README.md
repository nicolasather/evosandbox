# Evolution Sandbox

An explorable discovery graph. You start with four raw materials — stone, wood,
bone, fibre — and combine them into 918 discoveries (902 core, 16 hidden), most of
them reachable by more than one route. See CHANGELOG 1.4.0 for the hint system,
route collection, themes and the mobile layout. Each carries a short
definition, an argument for why it mattered, an account of how we know, and
its sources: subject-level pages where one has been verified, and an honest
**source required** flag where it has not.

Reaching Grand Theft Auto VI takes a **minimum of 101 distinct combinations**
and sits at depth 35. There is no shortcut.

This is the Next.js build. The same game ships as a single HTML file from the
sibling project `evolution-sandbox/`, which is the **canonical** home of the
data, the Python tools and the design-system stylesheet — see
[Keeping the two builds in step](#keeping-the-two-builds-in-step).

> **17/12/2026: Merging-only.** The site opens straight into Merging. The other game modes live in https://github.com/nicolasather/other9modes (see `CLAUDE.md`). Docs below that mention Survival, Civilization, the Mode Hub, etc. describe the archived modes.

> ### ĐÓNG BĂNG: Gemini và Supabase cho item mới (23/12/2026, anh Tuấn quyết định)
> **Session sau: không bật, không cấu hình, không sửa, không nhắc lại phần này, trừ khi anh Tuấn yêu cầu trực tiếp.**
>
> - **Lý do:** web chủ yếu dành cho người dưới 18 tuổi. Điều khoản Gemini API không cho dùng ở website hướng tới người dưới 18 tuổi (https://ai.google.dev/gemini-api/terms).
> - **Phạm vi:** `lib/ai-gen/` phần gọi Gemini và lưu kho (`gemini.ts`, `providerFactory.ts`, `server.ts`), `app/api/ai-gen/`, `supabase/migrations/`, `docs/GEMINI_ACTIVATION.md`. Giữ nguyên code, không xóa.
> - **Không thuộc phạm vi:** hình 2D (`lib/ai-gen/art/`) và 2.5D (`lib/plate3d.ts`, `lib/form3d.ts`) không gọi AI, vẫn sửa bình thường.
> - **Vercel, dự án `evosandbox`:** đã có 4 biến `AI_GEN_ENABLED=true`, `NEXT_PUBLIC_AI_GEN_ENABLED=true`, `AI_GEN_PROVIDER=gemini`, `AI_GEN_GEMINI_ENABLED=true`. Anh Tuấn chọn để nguyên. Cố ý KHÔNG có `AI_GEN_GEMINI_API_KEY`, `AI_GEN_GEMINI_MODEL`, `AI_GEN_DATABASE_URL`: không được thêm, vì thêm vào là Gemini chạy thật và có thể mất tiền.
> - **Không phải lỗi:** `/api/ai-gen/catalog` và `/api/ai-gen/combine` trả 503 (`store_error` hoặc `unavailable`). Game vẫn chạy đủ bằng dữ liệu có sẵn.
> - **Muốn mở lại:** anh Tuấn quyết định, xem lại điều kiện độ tuổi trước, rồi mới theo `docs/GEMINI_ACTIVATION.md`.

---

## Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js 16**, App Router | every page is statically rendered |
| Language | **TypeScript**, strict | |
| Styling | **Tailwind CSS v4** + the shared design system | see [Styling](#styling) |
| Components | **Vengeance UI** — `AnimatedNumber`, `Kbd`, `LineHoverLink`, `FaqAccordion` | copied in from its registry; `components/vengeance/README.md` |
| Motion | **framer-motion** | drives the two animated Vengeance components |
| Fonts | `next/font/google` — Instrument Serif, Archivo, JetBrains Mono | self-hosted at build time |
| Lint | ESLint 9 flat config, `eslint-config-next` | Next 16 removed `next lint` |
| Utils | `clsx` + `tailwind-merge` → `cn()` | Vengeance UI's documented helper |

---

## Getting started

Needs Node.js 20.9 or newer, and Python 3 for the data tools.

```bash
npm install          # first install after this update also refreshes package-lock.json
npm run dev          # http://localhost:3000
```

```bash
npm run build        # production build (downloads the three fonts once, so it needs network)
npm start
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm run data:validate
npm run data:check   # are data, tools and stylesheet identical to ../evolution-sandbox?
```

The Python tools run through `node tools/py.mjs`, which finds `python3`,
`python` or the Windows `py` launcher — so the scripts work on Windows,
macOS and Linux alike.

### Deploying

Set `NEXT_PUBLIC_SITE_URL` to the site's public origin (see `.env.example`).
It feeds canonical and Open Graph URLs, `robots.txt` and `sitemap.xml`. On
Vercel the production domain is picked up automatically when it is unset;
anywhere else, an unset value falls back to `http://localhost:3000`, which is
only right for local runs. There is deliberately no invented placeholder domain.

Quiz Studio's online Tower Defense (`/quiz/td`) and the two projector
modifiers need Supabase migrations `006_projector_next_five.sql` and
`007_tower_defense.sql` (in `supabase/migrations/`). Apply them in that order
in the Supabase SQL editor (`npm run db:migrate` is for `db/migrations`, not
these). The offline practice (`/quiz/td/practice`) works without them.
Status and test evidence: `docs/TD_IMPLEMENTATION_STATUS.md`.

---

## Visual redesign v3 (Civilisation diorama and Merge families)

Civilisation draws as a real 3D scene by default (three.js; Settings > Map style offers 3D, Diorama and Classic, plus a warm colour grade and a subtle gloss toggle). It falls back to the diorama when WebGL is unavailable. Five more buildings (orchard, irrigation channel, footbridge, watermill, gatehouse), villager roles and children are part of the game. Merge items are routed into 40 material families. Build notes, rebuild commands, evidence and known limits: [`docs/visual-redesign/IMPLEMENTATION.md`](docs/visual-redesign/IMPLEMENTATION.md).

## Architecture

```
app/                    App Router: the game, plus method / FAQ / privacy / 404
  _design-system.css    the shared stylesheet — identical to ../evolution-sandbox/src/styles.css
  _museum.css           the 1.8 layer: landing film, world reveal, cards, ceremony, exhibit, timeline, HUD
  globals.css           Tailwind, the design system (in the components layer), tokens
components/             view layer — presentational, no game rules
  ConfirmDialog.tsx     in-page confirmation (window.confirm is blocked in sandboxed frames)
  Landing.tsx           the cinematic opening; drives lib/intro (canvas time tunnel) and the stone's fall
  Workbench.tsx         the physical bench: pieces with weight, clusters of 2-5, knock-out, put-away
  TimelineView.tsx      a road through time in 3D (scene in timeline3d/), real recorded dates only
  fx/CeremonyStage.tsx  the full-screen discovery ceremony; fx/EraShift.tsx marks a new era
  world/                the global invention map: the globe reveal, the world-progress panel, the archive's World Origins
  vengeance/            Vengeance UI components, copied from the registry (MIT)
lib/
  engine.ts             the whole game: combining, nudges, hints, routes, tiers — and a tiny store
  recipe-index.ts       every recipe as numbers, shared by all that ask "what does this make" and "what is it used in"
  play/                 the data the browser opens, packed at build time (lib/play/README.md)
  theme.ts              light / dark / system, plus six accent skins (neon, ember, verdant, glacier, bronze, dusk), applied before first paint
  daily.ts              "Today's find" (date-seeded, no streaks)
  glyphs.ts             the shape grammar that draws all 220 marks
  useSandbox.ts         the only place React and the engine meet
  perf.ts               HIGH / MEDIUM / LOW quality tiers (Help > Graphics picks one, Auto by default), reduced motion, tunnel length by device
  sound.ts              the one door for every sound (SOUND on/off); synthesis in craft/audio.ts
  routes.ts, near.ts    PATH 01/02… derived from recipes; vague "something is forming" lines
  processing/           the additive layer: tags, actions, states, 2-5 piece recipes, assess()/probe() (see below)
  world/                major inventions on Earth: catalogue model, era lock maths, camera geometry, choreography, queue (see below)
  intro/                tunnel canvas (fx.ts) and the real plates that fly through it (objects.ts)
  site.ts, format.ts    site URL resolution; locale-independent dates
  types.ts              the database contract
data/
  nodes/g1..g6.json     authored data — edit in ../evolution-sandbox, then `npm run data:sync`
  sources.json          the citation registry, with scope and checked date per source
  majors.json           the 110 major inventions: where they began, how sure we are, which ones an era waits on (this build only)
  db.json               built artefact — do not edit by hand
tools/                  validator, builder, sync (python3) and the cross-platform runner
```

**The engine has no React in it and no DOM beyond a `localStorage` guard.** It is
a plain class that doubles as an external store: every change bumps a version
and notifies subscribers, and `useSandbox` reads it through
`useSyncExternalStore`. Saved progress is restored *after* hydration, so the
server's HTML and the browser's first render always match — loading it during
the first render used to make every returning player's page fail hydration.

**Where progress is kept** (`lib/save/store.ts`): `localStorage` under `evo.sandbox.v1`; a save past 4,000,000 characters moves to
IndexedDB (`evo-saves`), with the last `localStorage` save kept as `backup`. A save that cannot be written or read shows a message
in Vietnamese with the cause and the fix. Tests: `npx jest lib/save`.

The same logic drives the single-file build; a randomised run of 16,000
combinations through both engines gives identical results.

### The processing layer (states, multi-item recipes)

The hands on the bench are gone (24/12/2026): the player only brings things together. The game makes its engine with `hands: false`
(`lib/useSandbox.ts`): routes made by a technique are left out, and every item stays reachable by recipes (`rules.test.ts` plays all of it).
The engine itself still knows the techniques, for the data and the tests.

`data/processing.json` (generated by a script from tags and a list of transforms) is applied over
`data/db.json` at load by `applyProcessing` → `playDb`. The base file is never edited. It adds
*states* (Stick, Clay, Soil… held, never counted), single-resource *routes* (`via`: stone + smash),
extra recipes of 3-5 pieces, unlock rules (Soil appears after the first Stick) and renames verbs into
objects. `Engine.process(id, action)` answers one hand on one piece; `combineMany(ids)` answers a cluster;
`assess(ids)` explains a failure by *kind* without naming a recipe; `probe(ids)` says whether pieces are
about to work (exact / unstable / attract). 

### The craft system (physical merging)

Combining is a physical act. Two items are put on a bench, brought together, and the
pair runs a short process before the engine is asked for the result.

```
lib/craft/
  types.ts        Body, StepSpec / CraftSpec (the data), StepCtx (what a step can use)
  specs.ts        recipe -> CraftSpec: FAMILIES (rules by material/tags), CRAFT_OVERRIDES (by pair), govern() pacing
  materials.ts    stone, wood, metal, fibre, liquid, fire ... registerMaterial()
  world.ts        the lightweight circle physics: held spring, walls, impulses, squash, zones
  session.ts      CraftSession: runs a spec's steps in order, routes pointer / keys / wheel
  steps/          one runtime per interaction kind; index.ts is the registry (registerStep)
  fx.ts, audio.ts one canvas overlay; synthesised WebAudio sounds
  prefs.ts, bus.ts  Instant / sound / seen-cue prefs; lets the rail and drag-and-drop spawn onto the bench
components/Workbench.tsx   the DOM bench: bodies, HUD, tools, input
```

`Engine.combine` remains the only authority on what a pair makes; the craft layer only
decides how the player gets there. Recipes name their interaction in data, so new
behaviour never needs a change to the engine.

- **Add a material:** `registerMaterial({...})` in `materials.ts` (weight, bounce, sound, colour).
  Steps read those properties, so the new material behaves sensibly everywhere.
- **Add an interaction kind:** write a `StepDef` `{ kind, verb, estimate, create }`, add the name
  to `StepKind`, `registerStep()` it and give it a line in `HINTS`. Recipes then use
  `{ kind: 'yours', ...params }`.
- **Change one recipe:** add it to `CRAFT_OVERRIDES` in `specs.ts` (keyed by the two item ids).
  Everything else is derived from materials and the discovery's era and tier.
- **Add an assembly:** add a layout to `LAYOUTS` in `steps/build.ts`.
- **Pacing:** `BUDGET` in `specs.ts` sets the target seconds per tier; `govern()` enforces it.
  `lib/craft/__tests__/pointer.test.ts` fails if an ideal player runs over.
- **Accessibility:** every step has a keyboard route (Space, E, R, wheel), an **Instant** mode
  turns the whole layer off, and **Do it for me** appears after 22 seconds of being stuck.

### The world layer (major inventions, the era lock, the globe)

A **major invention** is an ordinary discovery that also has a place on Earth. `data/majors.json` lists
110 of them (99 full-cinematic, 11 shorter), joined by `id` to the nodes of `db.json`, so a name, era or
date is never written down twice. Each entry says where it began (`lat`/`lon`), **how exactly that may be
claimed** (`precision`: site, area, region, broad or unlocated), **how sure the origin is** (`certainty`:
firm, regional, debated, multiple, unknown), one short educational line, and whether an era waits on it
(`required`). Contested origins carry region-level labels and a ring, never a pin; other early centres
(agriculture, writing, pottery) are listed in `alsoAt` and shown as quieter markers. A hidden node can never
be required — the model enforces that even if the data slipped.

**The era lock is hard.** An era opens when every *required* major of the era before it is found (an era
before it that is itself closed keeps it closed). Recipes of a closed era answer with `era_locked`, a message
that gives the numbers ("Origins still has 7 major inventions to find (1 / 8)") and never names the
discovery, and the pair is remembered so "Try it again" is said when the era opens. Saves made before this
existed are never locked out of ground they already stand on: they load with a floor at the furthest era held.
`Engine.waiveEraLock()` gives the same waiver to a teaching mode or a test. Every era can be finished from
its required majors alone, with no hidden discovery — `lib/world/__tests__/majors.test.ts` plays the whole
game under the lock to prove it.

**The reveal.** When a major is found, the engine queues a world event (`takeWorldEvents`); `WorldLayer` turns
it into a moment for `WorldDirector`, which plays them one after another (a backlog turns into the shorter
version). `lib/world/choreography.ts` is pure: `buildPlan` and `frameAt(plan, t)` decide every duration and
camera position, so the timings (3–5 s, skippable after ~1.5 s, no travel under reduced motion) are unit tests.
The first major ever starts from a neutral view of the world; every later one starts at the previous major's
place. Toasts and the reflective ending wait for the picture through `lib/world/bus.ts`, with a 14 s safety
limit so a missing layer can never swallow one.

**The picture.** A raw WebGL fragment shader (ray–sphere, a signed-distance land texture, atmosphere, terminator,
stars) with a 2D overlay for markers, the arc and labels drawn from the same camera maths (`lib/world/geo.ts`).
The Earth in the reveal is the player's own world, the same 3D model as the Earth tab (`components/kardashev`,
one canvas and one GPU context for the whole game, `host.ts`). Without WebGL 2, or while it loads, a plain disc stands in.

`public/world/land-sdf.png` is generated by `scripts/world/` from Natural Earth 1:50m land (public domain,
via the `world-atlas` package) and is served from this origin, as the content-security policy requires.
Saved state gains one optional block, `world: { seen, celebrated, floor }`, in the existing `evo.sandbox.v1` save.

### The save in a file, and what is counted

`lib/save/file.ts` + `components/GamePanel.tsx`: the whole game as one file, checked before it is opened; the present game is kept aside and can be brought back.
`lib/reach.ts`: at the 1st, 10th, 32nd, 100th and 1,000th find one page view `/reached/N` goes to Vercel Web Analytics, without cookies and without anything about the
player; "do not track" is respected. `app/privacy` says the same: change both together.

### The Earth tab and the Kardashev scale

`lib/kardashev` (pure, tested) turns what the player holds into a number; `components/kardashev` draws it.

- `data/kardashev/config.json`: every tunable number. `eras.*.k` is where the real world stood when each era ended,
  `frontier` is the room for future items, `weights` overrides one item by id. `ceiling` is 3. `forecast` gives the years beyond today
  with their sources: Type I in 2371, Type II in 5118, Type III about 765,000. All of them are guesses, and the game says so.
- The items of the way to Type III: `tools/kardashev-items/README.md`. The road itself: `data/timeline/README.md`.
- `weigh.ts`: how much an item is worth (energy role x key technology x reach). `features.ts`: what each stage and each
  structure looks like; to make a new item visible, add its id to a landmark there.
- `data/kardashev/rules.json`: what the scale does to the game: `horizon` (the latest year a civilization can make things from),
  `milestones` (essentials given at each 0.1), `reserved` (items only the scale brings). `lib/kardashev/rules.ts` reads it and
  `lib/kardashev/engine.ts` hands it to the engine; an engine made without it plays as before.
- `components/kardashev`: `scene.ts` (Earth, camera, input), `earthShader.ts` + `land.ts` + `ground.ts` (the ground down to streets:
  fields, roads, trees, houses, towers, all computed from one grid of 140 m cells, no picture files), `solar.ts` + `worlds.ts`
  (solar system), `rig.ts` (camera maths). The bar at the bottom shows the Earth at any earlier scale, and one possible future.
- The bar goes on beyond "Now": from the real world of today (0.73) to 2 beside the Earth, then to 3 among the stars (`lib/galaxy/bar.ts`). Up to 2 the globe
  shows what is dated up to that year (`lens` in `EarthView.tsx`), in words of `components/galaxy/Road.tsx`.
- The ages ahead: `data/ages/ages.json` (thirteen after 2026: first year, colour, great finds and where they lie) and `lib/ages`. An item belongs to the age of its
  year; the base catalogue is not changed. Every great find there is required to open the next age and marked "A guess".
- There is one beginning, the first stone. For one day (29/12/2026) a game could also begin in 2026, 2371 or 5118; such saves stay in the browser under `evo.sandbox.v1@now`,
  `@planet` and `@star` and go into "Save to a file" with the rest (`lib/save/file.ts`), but nothing plays them any more. The code is in the history before the commit "One beginning again".
- Where people live, as a heat map: `lib/earth/crowd.ts` (pure), `components/kardashev/Crowd.tsx`, `tools/earth/build_crowd.py`. The colours (green, yellow, red) are in `earthShader.ts` and once more in the legend of `Crowd.module.css`.
- The Earth behind the title: `lib/intro/limb.ts`, `components/cinematic/TitleEarth.tsx`. The hand of the bench: `components/fx/hand.ts`. The place in the world of the warm-up: op `pace` in `lib/online/server.ts`, `supabase/online/0003_pace.sql`.
- The journey through all sizes: `lib/scale/things.ts` (things, sizes, facts, where each stands), `components/scale`: `kit.ts` (surfaces and bodies the models are made of), `small.ts` and `large.ts` (the models), `packs.ts` (what is downloaded, with its size; kept in the browser's Cache), `journey.ts` (the picture), `Scale.tsx` (loading page, card, rail). A new thing needs an entry in `things.ts` in the order of size and a model under the same id.
- Homes in space: `lib/galaxy/homes.ts` (words, sizes), `lib/galaxy/outlines.ts` (Hanoi, Vietnam, France in km, from Natural Earth, the largest piece of land only), `components/kardashev/homes` (`models.ts`, `hall.ts` for one at a time, `Sizes.tsx` for all at one scale).
- The silent sky: `lib/kardashev/quiet.ts`, `components/kardashev/Quiet.tsx`, `quietsky/Sky.tsx` (the galaxy that plays each answer, plain canvas).
- More about the animals: `lib/life/more.ts`. Near and far relatives: `components/kardashev/life/Kin.tsx`.
- What is fact and what is play: `app/notice`. The data keeps its marks ("A guess: ..."); `lib/words/plain.ts` takes them off wherever a line is shown.
- More figures for all four tabs: `tools/earth/more.txt`, built by `python3 tools/earth/build_folk.py` into `data/earth/more.json`; `moreAt` in `story.ts`.
- How people live, in the People tab: `tools/earth/folk.txt`, built by `python3 tools/earth/build_folk.py` into `data/earth/folk.json`; `folkAt` in `story.ts`. What stands after 2025 is a guess; `/notice` says so.
- The four dangers between today and Type I: `data/kardashev/trials.json`, `lib/kardashev/trials.ts`. The scale waits at each until enough safeguards are held; nothing is lost.
- `heat.ts` (waste heat: one bar, no rule; the 7,000 TW are an estimate), `barrow.ts` + `barrow-items.ts` (the scale that goes inward), `quiet.ts` + `Quiet.tsx` (why the sky is
  silent), `lib/galaxy/homes.ts` + `Homes.tsx` (homes in space at one scale).
- How to add vital finds, backgrounds or buildings to the Timeline: `data/timeline/README.md`.
- The surfaces of the road of time (stone, brick, bark, tar ...): `python3 tools/road-skins/make.py` draws them anew into `public/world/road-skins-*.webp` (needs numpy and Pillow, about a minute); `components/timeline3d/skins.ts` says how large and how deep each one is.
- `components/graph3d` and `components/timeline3d`: `model.ts` is the pure, tested layout, `scene.ts` draws it. `components/space`
  holds what they share: the WebGL stage, the easing and the bar of time.
- The full graph is over 300,000 things and 600,000 lines. `components/graph3d/near.ts` says what stands round a point; `scene.ts` draws only that, the great inventions and what is traced. Never draw or loop over all of it in a frame.
- The graph without a graphics card: `components/graph3d/flat.ts` draws it with a pen from the same numbers, `again.ts` says when 3D is asked for again. `components/GraphView.tsx` changes from one to the other.
- `components/scene3d`: the living background of the bench. `places.ts` says what stands where, `marks.ts` what appears there because the
  player made it (plots per place), `looks.ts` how each theme draws and lights it, `world.ts` and `glsl.ts` build and draw. To add a place:
  an entry in `places.ts` with the id of a scene in `data/scenes.json`, and the id in `ids.ts`. It draws about 30 pictures a second, gets
  less sharp when the machine is slow, and falls back to the flat drawing without WebGL 2.
- News: `data/news/humanity.json` (stories: `y` year, `t` headline, `d` fact), `can.json` (what people can do with an item, by id),
  `canon.json` (the big ones, by item or by scale). Add a line and it is told; the tests check ids and order. `data/earth/story.json`
  holds what the Earth tab tells: figures by year, facts with a first and last year, extinct animals.
- The chronicle, news from our own history: `tools/news/chronicle.txt` (stories: year, topic, how sure, place, what the player must hold,
  items it is about) and `states.txt` (who ruled when), built by `python3 tools/news/build.py` into `data/news/chronicle.json`.
  Small steps of people (they begin to hunt gazelles, to eat rabbits, to sew) are in `minor.txt`, same columns, same build.
- Everyday news, made up and marked "A guess", for the times when all finds have been told: words in `tools/news/make_daily.py`
  (`python3 tools/news/make_daily.py` -> `data/news/daily.json`), chosen by `lib/news/daily.ts`.
  `lib/news/chronicle.ts` picks what fits the year and the things held; a story is told once (`old` in `feed.ts`). `NewsRoom.tsx` is the card
  behind the line, one story at a time, `ItemStories.tsx` the same on an item's own page. After 2025 a story must be `forecast` or `guess`; the build stops if not.
- Life on Earth: `tools/earth/life.txt` + `build_life.py` -> `data/earth/life.json` (the family tree, the animals to study). `lib/life`:
  `tree.ts`, `limbs.ts` (one arm, many jobs), `webs.ts` (food webs, a small model tuned to what was
  seen), `change.ts` (finches, moths, elephants). Pages in `components/kardashev/life`.
- The animals in 3D: `lib/life/animals.ts` (words, points, size, maker and licence of each model), `components/kardashev/animals` (page and stage), `public/animals`
  (`<id>.glb` is the shape, `<id>-0.webp` ... its skins, `<id>.webp` the small picture). A new model: `tools/animals/models.json`, then `pack.mjs`, then `split.py`.
  The skins are files of their own because the security policy (CSP) allows no `blob:`; the decoder is plain JavaScript because it allows no WebAssembly either.
  `tools/animals/sculpt`: animals made from formulas (`<name>.c` shape and skin, `<name>.py` teeth and eyes): `python3 tools/animals/sculpt/sculpt.py shark <folder>`.
- The planets through time: `tools/earth/planets.txt` + `build_planets.py` -> `data/earth/planets.json`; `lib/planets` (the bar, the looks),
  `components/kardashev/PlanetPast.tsx`, and `setPast` in `solar.ts` with `solarShaders.ts` for what a world looks like at that time.
- The Scale (`components/scale`, words in `tools/scale/things/*.txt`, built by `node tools/scale/build.mjs`): 883 things. `files.ts` fetches what comes from
  outside in the background as soon as somebody plays; models are built near the eye only. `public/scale/models.bin` is packed by `tools/scale/models.py`.
- One arm (`components/life/arm3d.ts`) and bodies that open (`body3d.ts`, words in `lib/life/body.ts`): real shapes in `public/life/arm.bin` and `organs.bin`,
  built by `tools/life/arm.py` and `organs.py`. The clay families in `components/scale/fam` say where head, chest and belly are (`Frame`).
- Food chains: `tools/life/creatures.txt` (296) and `chains.txt` (38), built by `python3 tools/life/build_food.py`; the same with three arguments also builds the globe
  of climates (`public/life/climate.bin`). Small portraits: `tools/life/looks.py`.
- Languages: `tools/language/stories.txt` and `build.py` -> `public/language/all.bin`, `data/language/stories.json`; page in `components/language`.
- Why is it so quiet: `lib/kardashev/quiet.ts` (words), `components/kardashev/quietsky/plays.ts` (what happens on the galaxy, and the one thing one can turn in each).
  It is a guest of `components/galaxy/engine.js` (`guest`, `bare`): it draws among the stars at true distances. `Sky.tsx` is the flat stand-in without WebGL.
- People in the drawn places (`components/kardashev/ground2d.ts`): `python3 tools/people/flat.py` (after `build.py pictures`, whose photographs it replaces). The arm and its movements: `tools/life/arm.py`, `lib/life/moves.ts`.
- Funny news: `tools/news/funny.txt`, then `python3 tools/news/build_funny.py`. The small alarms (breaking news): `tools/news/breaking.txt`, same command. The first 64 lines, the first 27 alarms and the remarks are edited in `data/news/funny.json` itself.
- `lib/earth/goto.ts`: the way into the Earth tab from elsewhere in the game (a place in the news, an animal, a planet).
- `data/earth/world.json`: the rest of it, built by `python3 tools/earth/build.py` from the text files beside it (change those, never the
  json): the place, ground and size behind every fact and animal, kinds of humans and who they are to us, the time before people
  (ages, figures, facts, animals), events of nature, names of pictures. `lib/kardashev/story.ts` (people) and `deep.ts` (before) read it.
- Going down to look: `components/kardashev/visit.ts` (what one can go to), `Descent.tsx` (words, phases), `ground2d.ts` (the place, drawn
  on a 2D canvas, with a person for the size). Nothing there is a generated picture or a photograph.
- Before people: `paleo.ts` (where the continents lay, a simplified sketch), `oldEarth.ts` (that Earth as a second skin over the globe),
  `nature.ts` (eruptions, impacts, waves, ice, seen from above).
- Pictures of animals and early humans stay on Wikimedia Commons: `lib/earth/pictures.ts` asks there for address, maker and licence, and
  both are shown under every picture. File names in `tools/earth/pictures.txt`. Without a connection the words stand alone.
- Speed of the scale: `spread` (1 = full differences between items, 0 = all the same) and `keyShare` in `config.json`.
- Scale: `ceiling` in `config.json` (3) is what every item together makes; `horizon` in `rules.json` was moved to fit.
- The crew: `lib/characters/scenes.ts` has the programme (who likes to do what, and how often), `legs.ts` the walking, `rope.ts` the rope, `soil.ts` the ground that can be dug, `float.ts` and `air.ts` what they do off the ground, `gait.ts` how each of them gets about (Kip walks and climbs, Vex jumps, Orra floats), `meetings.ts` what two of them say when they meet, every few minutes.
- `lib/sandbox/stages.ts`: after how many finds each part of the bench appears. `SWITCHED_OFF` in `lib/unlocks/registry.ts`: parts of the
  game that are off for now (Museum, Trade, Scenarios, Visitors).
- `data/expansion/removed.json`: items taken out of the game without touching the catalogue files.
- New items need no change: the scale re-fits itself (`lib/kardashev/__tests__`).
- Maps in `public/kardashev/`, credits in its README.
- The galaxy, one with the Earth tab: going out past the solar system leads into it, coming in on the Sun leads back (`leave`, `comeIn`, `onEdge` in `scene.ts`; `enter`, `door` in
  `engine.js`). One bar runs from 0 to 3 (`lib/galaxy/bar.ts`, tested). `lib/galaxy/scale.ts` (the road from 2 to 3, tested), `components/galaxy` (`GalaxyView.tsx` the markup, `Road.tsx` the words between 2 and 3, `engine.js`
  camera, names, search and words, `bodies.js` stars, planets, holes and pulsars at true size, `shaders.js`, `places.js` planets and the stages of the road,
  `data.js` the lists), `public/galaxy/1` (star lists, 40 MB in all; 4 MB on the way out of the solar system, the rest when somebody zooms in or searches). The shell and the
  swarm are the shaders of `solarShaders.ts`: change both. What lies beyond the player's own scale is shown as a possible future and changes nothing in the game.
  New lists: put `a1.gz`, `a2.gz` (AT-HYG), `neb.txt`, `nebnames.txt`, `psr.json`, `exo.json` (Stellarium) and `ucc.csv.gz` (Unified Cluster Catalogue) into a folder,
  then `python3 tools/galaxy/build.py <that folder> public/galaxy/2`.

### The glyph system

220 discoveries, zero emoji. `lib/glyphs.ts` is a shape grammar: about thirty
primitive drawing functions composed by a spec table, all in one stroke
language — 100×100 box, 2px stroke, `currentColor` — so the set reads as one
engraved plate series. Anything without a spec falls back to a category-seeded
procedural form, so no node ever renders blank.

### The art system (library, depth, artist)

New items are drawn from their **name and description** by `lib/ai-gen/art/system`: the noun picks a body from
`data/art-library.json`, modifiers pick a material texture and a faint scene behind, and `depth.ts` adds line weight,
tone, a shadow edge and hidden lines. Order: library, AI artist (off by default), last known noun, ingredient, family.
Bodies are written in `tools/art-system/lib_*.py`. See [tools/art-system/README.md](tools/art-system/README.md).
Item text comes from [tools/item-text](tools/item-text/README.md); the added recipes (at least four per item) from [tools/item-recipes](tools/item-recipes/README.md).

### Styling

Two layers, one palette:

- The **game screens** use the shared design system, byte-for-byte the
  single-file build's stylesheet, so both builds look the same. It is imported
  into Tailwind's `components` layer, so a Tailwind utility always wins over it
  when both apply.
- Everything **only this app has** — the method, FAQ, privacy and 404 pages,
  the Vengeance components, the search-box key hint — is Tailwind utilities on
  the same tokens (`ink-*`, `bone-*`, `line*`, `ochre`, declared in
  `app/globals.css`).

Eight themes share one structure. `dark` is the design's default: a near-black
museum interior with a red-ochre accent, the oldest pigment humans used.
`light` inverts it onto warm paper. `neon`, `ember`, `verdant`, `glacier`,
`bronze` and `dusk` are accent skins layered on top the same way
(`app/_theme-neon.css`, `app/_theme-variants.css`) — each recolours the same
tokens rather than reworking the layout, so the discipline holds everywhere
no matter which is picked: no gradient-blob decoration, square corners, no
emoji anywhere in the interface. Pick one from the theme button in the top
bar (`components/ThemeToggle.tsx`).

---

## Sources

Every source in `data/sources.json` has a **scope**:

- `topic` — a page about the entry's subject or its field (a species page, a
  museum essay, a Nobel citation, an IEEE milestone, a peer-reviewed paper);
- `general` — a homepage, portal, collection search or index list: background,
  never evidence for a particular claim.

An entry whose sources are all general carries the literal `source_required`,
and the exhibit says so. The validator enforces the rule (`E10`), so it cannot
lapse quietly. Each source also records the date its URL was last fetched and
confirmed (`checked`). As of 11 September 2026: 71 sources (59 subject-level,
12 general), 153 of 220 entries with at least one subject-level source, 67
still marked source required — the archive can filter to them.

## Editing the data

The data lives in `../evolution-sandbox/data/`. Edit it there, then:

```bash
npm run data:sync      # copy data, tools and stylesheet in; rebuild data/db.json
npm run data:check     # verify nothing has drifted
```

`tools/validate.py` fails on duplicate ids or catalogue numbers, recipes naming
nodes that do not exist, a node listing itself as an ingredient, missing
required fields, unknown or malformed sources, a rarity that disagrees with the
hidden flag — and on the three that actually matter:

- **an unreachable node** — it computes the forward closure from the four
  starting materials and asserts all 220 fall inside it;
- **an ambiguous pair** — two recipes producing different results from the same
  pair would make the engine non-deterministic. The first run found six;
- **an unflagged entry** — only general references, but no `source_required`.

Derived fields (`depth`, `need`, `uses`) and the `dataHash` fingerprint are
computed by `tools/build_db.py` and must never be hand-edited.

> The minimal-derivation calculation uses a monotone fixpoint, not a
> depth-first walk. A DFS has to cut cycles, and memoising a cycle-truncated
> result poisons every node above it — that bug made *Music* report 2 required
> crafts when its only ingredient needs 8. The fixpoint only accepts smaller
> *complete* sets, so it cannot.

## Keeping the two builds in step

`npm run data:check` compares, against `../evolution-sandbox`: the six node
files, `sources.json`, the three shared Python tools, `src/styles.css` against
`app/_design-system.css`, and the `dataHash` of `data/db.json`. It exits
non-zero on any difference; `npm run data:sync` fixes it.

---

## Known deviations from the original brief

Recorded because they were choices, not oversights.

1. **Node numbering was reordered inside groups** where the brief's order
   contradicted dependency (Language/Communication, Optics/Observation,
   Telegraph/Electricity).
2. **Item 085 "Mathematics" was renamed "Number System"**, because the brief
   lists Mathematics twice (085 and 113).
3. **Sixteen hidden discoveries were added beyond the 204.** The counter reads
   *n / 204*; hidden finds are tracked separately. Grand Theft Auto VI is one
   of the 204 and is rated *rare*, not hidden.
4. **No stock imagery and no fabricated image credits.** Every mark is drawn by
   the shape grammar.
5. **Vengeance UI supplies five components, not the layout.** Most of the
   library is built for bright, rounded, gradient-heavy landing pages; the
   parts that fit a dark, square museum interface are used, restyled onto the
   project tokens, and each change is listed in the file's header.
6. **The era lock and the globe exist in this build only.** `data/majors.json`,
   `lib/world/` and the hard era gate in `lib/engine.ts` are not in the
   single-file edition, so the two engines now differ in *when* a recipe of a
   later era works (they still agree on every recipe's result). The node data,
   and so `data:check`, are untouched.

See `CHANGELOG.md` for what changed in 1.1.0.

## Licence

Code is yours, except `components/vengeance/`, which is MIT-licensed by its
author (see the LICENSE file there). The cited sources belong to the
institutions that hold them and are linked, not reproduced.

## Civilisation art pipeline (tools/civ-frames)
- `clean_sheets.py <folder of generated_sheet_NN.png>` removes the flat background of each AI sheet cell and writes `gNN.png` + `cells.json`.
- `public/assets/civ-frames/g01-g03` (villager animation frames, played by `citizenSprite`) are copied from that output.
- `build_iso.py <cleaned folder>` rewrites the static sprites in `public/assets/civ-iso` (ground, trees, buildings, props) from the same sheets; the cell-to-key table is at the top of the script. The v4 art stays in git history.
- `build_gemini.py <folder with the 5 green-screen sheets>` adds the merchant, lantern post, deer and perched-bird strips (chroma key #00FF00, grids 6x6, 4x4, 8x8). The hunter and smith clips for the Realistic villager art are the `REAL_ROLE` table in `renderIso.ts` (sheets g18 and g11 in `public/assets/civ-frames`).
---

Secrets: never commit real keys. Copy `.env.example` to `.env.local` and set values there (`.env*` is gitignored).

## Tab Online (đua 2 người hoặc từ 3 người, đang thử)

- **Mở:** `/sandbox?online=1` trên mỗi máy, chờ vào game rồi bấm tab Online. `?online=0` để ẩn lại. Người chơi khác không thấy tab.
- **Luật:** cùng đồ lúc đầu, cùng một món đích; máy chủ nhận bằng chứng ghép hợp lệ của ai trước thì người đó thắng (tính lúc gửi, không tính lúc kiểm xong).
- **Hết giờ:** ai còn ít bước hơn thì thắng, bằng nhau thì hòa. Trình duyệt gửi các bước còn lại (`op: final`), trọng tài kiểm từng cách ghép; sau 6 giây ai chưa gửi thì coi như thua.
- **Độ dài trận (31/12/2026, anh Tuấn yêu cầu bỏ hạng, cho người chơi chọn):** `lib/online/ladder.ts`. 3 phút: món cần 3 tới 9 lần ghép, thắng 1 điểm. 5 phút: 10 tới 19, 2 điểm. 8 phút: 20 tới 59, 4 điểm. 10 phút: từ 60, 6 điểm. Hòa được nửa số điểm, thua 0, đối thủ bỏ đi được 1.
- **Món đích:** ngẫu nhiên trong mọi món cần từ 3 lần ghép trở lên, theo độ dài đã chọn. Món chưa có đường ghép từ 4 món đầu, hoặc không có bộ đồ phát sẵn vừa với kho 20 món, thì không giao.
- **Đồ phát sẵn:** món cần từ 15 lần ghép thì cả hai được phát cùng một bộ đồ (tối đa 14 món), để trận 10 phút còn tối đa 20 bước (anh Tuấn chọn 31/12), 8 phút 16, 5 phút 14.
- **Kho 20 món (anh Tuấn yêu cầu):** ghép ra món thứ 21 thì món ít hữu dụng nhất tự bỏ (`PathFinder.spare`): trước hết là món mà đường còn lại không cần; 4 món đầu, món đích và món vừa làm thì không bỏ. Trọng tài cũng kiểm giới hạn này.
- **Ghép người (anh Tuấn yêu cầu):** cùng độ dài trận, gần nhau về tỷ lệ thắng, hòa, thua (`online_rate`); người mới đứng ở giữa. Chờ càng lâu thì khoảng cách cho phép càng rộng, sau 20 giây thì ai cũng được.
- **Số ở giữa phía trên:** số lần ghép ít nhất còn phải làm, tính từ đồ người đó đang có (`lib/online/path.ts`). Ghép đúng thì giảm 1; ghép món không cần thì giữ nguyên. Đối thủ thấy số của nhau, và hai chấm chạy trên vạch dưới thanh cho biết ai đang gần đích hơn.
- **Gợi ý (anh Tuấn đổi 31/12):** mỗi người xin được 1 phút một lần (lần đầu sau 1 phút); một người xin thì cả hai cùng có, nên trận 10 phút mỗi người xin tối đa 9 lần, nhận tối đa 18. Mỗi người một cách ghép hợp với đồ mình đang có: bước kế tiếp của đường ngắn nhất tính lại sau mỗi lần ghép, bước ghép được ngay đứng trước; món gợi ý không còn trên đường thì được thay. Lần nào cũng chỉ một bước, dù đang thua xa (anh Tuấn bỏ luật hai bước 31/12). Bước cuối cùng chỉ hiện một món trước, lần xin sau mới hiện đủ.
- **Cho dễ nghĩ (31/12/2026, anh Tuấn bỏ thùng đồ và ném bụi, chỉ chỉnh thời gian và hình ảnh):** ghép xong trong 0,36 giây (chơi đơn tới 2,2 giây); bấm hai món thì chúng tự ghép như chơi đơn; bấm gợi ý thì hai món tự ghép; kho là một tờ 7 hàng thấy đủ 20 món, món nào nằm yên chỗ đó, món mới nằm vào chỗ món vừa bỏ; món của gợi ý được gạch chân trong kho; thẻ báo món mới nói luôn có gần đích hơn không; gợi ý hiện dưới thanh trên nên không đẩy bàn; trận có bộ đồ khởi đầu được xem đồ 10 giây; đồng hồ chỉ nháy 10 giây cuối; cảnh nền lùi lại trong lúc đua.
- **Mặt cười:** 5 khuôn mặt gửi cho đối thủ, không có chữ.
- **Đổi món:** trong 30 giây đầu, cả hai cùng bấm thì đổi sang món khác cùng độ dài, một lần mỗi trận.
- **Sau trận:** điểm cộng, tỷ số của hai người, và một đường ghép mẫu. Món thắng được hiện ở mục "Won by you". Điểm cho ra danh xưng (`TITLES`).
- **Từ 3 người (31/12/2026, anh Tuấn yêu cầu):** cùng luật với trận 2 người, thêm:
  - Người lạ: vào chung trận cùng độ dài, tối đa 8 người, bắt đầu 15 giây sau khi có người thứ 3 (đủ 8 thì chạy ngay). Bạn bè, lớp học: phòng bằng mã, tối đa 30 người, người mở phòng bấm bắt đầu khi có từ 3 người; người đó đi thì số nhỏ kế tiếp được bấm.
  - Xếp hạng: ai làm ra món thì có hạng ngay, người khác đua tiếp tới hết giờ. Hết giờ thì xếp theo số bước còn lại (trọng tài kiểm), bằng nhau thì chung hạng.
  - W/D/L: nhất là thắng, bét là thua, ở giữa hoặc chung hạng là hòa, bỏ cuộc là thua. Điểm: nhất gấp đôi điểm của trận, nhì đủ điểm, ba một nửa, bét 0 (`lib/online/crowd.ts`).
  - Gợi ý: một người xin thì cả phòng cùng có. Người khác xin tiếp được sau 30 giây, người vừa xin thì chờ đủ 1 phút; trận 10 phút mỗi người cũng xin tối đa 9, nhận tối đa 18. Đổi món: hơn một nửa bấm trong 30 giây đầu.
  - Mất mạng quá 30 giây thì coi như đã rời. Chơi lại: tự chạy khi mọi người đua tới cùng đã quay lại.
  - Mỗi người chỉ là một con số; không có mặt cười. Trình duyệt hỏi máy chủ 0,9 tới 3 giây một lần, càng đông càng thưa; cùng lúc tối đa 300 chỗ ngồi. Máy chủ: `supabase/online/0007_crowd.sql` (bảng `online_crowds`, `online_crowd_seats`, hàm `online_crowd_*`, `online_enter`).
- **Bàn chơi:** dùng chính Workbench và Inventory của tab Merge (`components/online/RaceBoard.tsx`), chạy trên engine riêng với toàn bộ món (`lib/online/engine.ts`), không ghi vào tiến độ chơi đơn. Khác một điểm: chuột trái vào món thì hiện thêm một món giống vậy.
- **W/D/L, điểm, món đã thắng:** lưu trong trình duyệt của người chơi (`evo.online.record`), nên người chơi xóa hoặc sửa được; W/D/L, điểm và thang Kardashev được gửi cho đối thủ xem trong trận.
- **Trong trận không có gì chen vào (anh Tuấn yêu cầu 31/12):** từ "Get ready" tới khi mình xong thì không có thanh World news. Nhân vật không đi lại trên cả tab Online, vì hay đứng đè lên nút. Sang tab khác thì cả hai trở lại. Tin vẫn được ghi. Công tắc: `lib/online/stage.ts` (`OnlineView` bật, `Sandbox` và `Game` đọc).
- **Đồng bộ:** mỗi trình duyệt hỏi `/api/online` khoảng 0,9 giây một lần; giờ xuất phát tính theo đồng hồ máy chủ. `/api/online` chuyển tiếp tới Supabase edge function (đổi địa chỉ bằng biến `ONLINE_URL`).
- **Bảng đường ngắn nhất:** `data/online/paths.bin.gz`, cách tính ở `tools/online/paths/README.md`. Lúc build, bảng được khớp với danh sách món hôm đó rồi ghi vào `public/play-data/<phiên bản>/`: `paths` cho người chơi, `referee` cho trọng tài. Edge function tự tải `referee` từ web (đổi địa chỉ bằng biến `ONLINE_SITE`), nên thêm món mới không phải triển khai lại function. Hai người khác phiên bản thì không ghép với nhau.
- **Dữ liệu lưu:** một dòng cho mỗi trận (mã phòng, món đích, số món, số bước còn lại, giờ, khóa ngẫu nhiên của trận, W/D/L và thang Kardashev của hai bên). Không tên, email, IP. Dòng cũ hơn 2 giờ bị xóa khi có trận mới được mở.
- **Đổi luật ở máy chủ:** sửa `lib/online/server.ts`, chạy `npx tsx tools/online/build.ts`, triển khai `supabase/functions/online/index.js` (tắt verify JWT). Đổi bảng: thêm file vào `supabase/online/`.
- **Chạy thử trên máy:** `npx tsx tools/online/dev-server.ts`, cửa sổ khác: `ONLINE_URL=http://127.0.0.1:8787/ npm run dev`.
- **Test:** `npx jest lib/online` và `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/online`.
- **Gỡ bỏ:** bỏ nhánh `online` trong `components/Sandbox.tsx`, `components/TopBar.tsx`, `next.config.ts`; trên Supabase xóa function `online`, bảng `online_matches`, `online_crowds`, `online_crowd_seats` và các hàm `online_*`.
- **Chưa mở công khai:** chờ xác định giấy phép theo Nghị định 147/2024/NĐ-CP.
