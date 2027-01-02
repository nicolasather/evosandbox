# Evolution Sandbox

**Play it: https://evosandbox.vercel.app**

A game about how we got here. You start with four raw materials (stone, wood,
bone, fibre), drag them together, and everything you make can be combined
again. There are more than 300,000 things to make and more than 1.2 million
recipes. The road starts with the first stone, runs through history to today,
and goes on into ages that have not happened yet.

It is a game, not a textbook. Everything after today is imagination; the
[notice page](https://evosandbox.vercel.app/notice) says what is fact and what
is play.

## What is in the game

A new player sees only the bench. The other tabs and buttons open as you make
your first finds.

| Tab | What you do there |
|---|---|
| **Workspace** | Drag two or more things together to combine them. Press I on a piece to read about it, right click to put it away. |
| **Graph** | See how your finds lead to one another. |
| **Archive** | Everything you have made, a page at a time. **Your history** is a calendar of your finds (open to the end of 2029 and on), with a circle showing on which days you did the most and a chart of how they added up. |
| **Timeline** | A road through time with your great finds beside it. It opens where you left it. |
| **Earth** | Your own planet and its place on the Kardashev scale. **Explore** (a button of its own, from 40 finds) leads to the animals, life on Earth, languages, the planets through time, the galaxy, the smallest and the largest things, homes in space, why the sky is so quiet, and the heat map of where people live. |
| **Online** | Race other people to the same item. Opens at 50 finds, or at once after opening the site with `?online=1`. |

Around them: a news line, three small companions, a world map of where the great
inventions began (an era opens when the required inventions of the one before it
are found), Milestones, a Journal, and **Settings** (colours, save a copy of your
game or open one, start over).

There is no account. Progress is saved in your own browser; see the
[privacy page](https://evosandbox.vercel.app/privacy).

---

> **17/12/2026: Merging-only.** The site opens straight into Merging. The other game modes live in https://github.com/nicolasather/other9modes (see `CLAUDE.md`).

> ### ĐÓNG BĂNG: Gemini và Supabase cho item mới (23/12/2026, chủ dự án quyết định)
> **Session sau: không bật, không cấu hình, không sửa, không nhắc lại phần này, trừ khi chủ dự án yêu cầu trực tiếp.**
>
> - **Lý do:** web chủ yếu dành cho người dưới 18 tuổi. Điều khoản Gemini API không cho dùng ở website hướng tới người dưới 18 tuổi (https://ai.google.dev/gemini-api/terms).
> - **Phạm vi:** `lib/ai-gen/` phần gọi Gemini và lưu kho (`gemini.ts`, `providerFactory.ts`, `server.ts`), `app/api/ai-gen/`, `supabase/migrations/`, `docs/GEMINI_ACTIVATION.md`. Giữ nguyên code, không xóa.
> - **Không thuộc phạm vi:** hình 2D (`lib/ai-gen/art/`) và 2.5D (`lib/plate3d.ts`, `lib/form3d.ts`) không gọi AI, vẫn sửa bình thường.
> - **Vercel, dự án `evosandbox`:** đã có 4 biến `AI_GEN_ENABLED=true`, `NEXT_PUBLIC_AI_GEN_ENABLED=true`, `AI_GEN_PROVIDER=gemini`, `AI_GEN_GEMINI_ENABLED=true`. Chủ dự án chọn để nguyên. Cố ý KHÔNG có `AI_GEN_GEMINI_API_KEY`, `AI_GEN_GEMINI_MODEL`, `AI_GEN_DATABASE_URL`: không được thêm, vì thêm vào là Gemini chạy thật và có thể mất tiền.
> - **Không phải lỗi:** `/api/ai-gen/catalog` và `/api/ai-gen/combine` trả 503 (`store_error` hoặc `unavailable`). Game vẫn chạy đủ bằng dữ liệu có sẵn.
> - **Muốn mở lại:** chủ dự án quyết định, xem lại điều kiện độ tuổi trước, rồi mới theo `docs/GEMINI_ACTIVATION.md`.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript, strict |
| Styling | Tailwind CSS v4 and the shared design system (see [Styling](#styling)) |
| 3D | three.js and hand-written WebGL, with flat fallbacks in several views |
| Motion | framer-motion |
| Components | a few from Vengeance UI, copied into `components/vengeance/` |
| Fonts | `next/font/local`, served from the site itself |
| Tests and lint | Jest, ESLint 9 |
| Online race | a Supabase edge function behind `/api/online` |
| Hosting | Vercel, with Vercel Web Analytics and Speed Insights |

## Getting started

Needs Node.js 20.9 or newer, and Python 3 for the data tools.

```bash
npm install
npm run dev              # packs the game data, then http://localhost:3000
```

```bash
npm run build            # packs the game data, then the production build
npm start
npm test                 # jest
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
npm run data:validate    # checks the base catalogue and the retention data
npm run data:play        # packs the game data again after a change, while `npm run dev` runs
```

The Python tools run through `node tools/py.mjs`, which finds `python3`,
`python` or the Windows `py` launcher.

### Deploying

The live site is built by Vercel from `main`. Set `NEXT_PUBLIC_SITE_URL` to the
site's public origin (see `.env.example`). It feeds canonical and Open Graph
URLs, `robots.txt` and `sitemap.xml`. On Vercel the production domain is picked
up automatically when it is unset; anywhere else an unset value falls back to
`http://localhost:3000`.

---

## Architecture

```
app/                    the game (/sandbox), the method, FAQ, notice, privacy, terms and 404 pages, API routes
components/             view layer, one folder per larger part (kardashev, galaxy, graph3d, timeline3d, scale, online, world, ...)
lib/
  engine.ts             the rules of the game: combining, hints, routes, tiers, era locks, and a tiny store
  recipe-index.ts       every recipe as numbers, shared by all that ask what something makes or is used in
  processing/           the layer over the base catalogue: states, extra recipes of 2 to 5 pieces
  expansion/            puts the added items and recipes together with the base catalogue
  play/                 the data the browser opens, packed at build time (lib/play/README.md)
  ages/, era-rule/      the ages after today, and the rule that a recipe may not use things from its future
  kardashev/            what the player holds, turned into a number on the scale
  world/                major inventions on Earth: era lock, camera, reveal
  online/               the race: ladder, referee, shortest paths
  save/                 saving, loading, the save as a file
data/
  db.json               the base catalogue, built; do not edit by hand
  nodes/                the authored base entries
  expansion/            the added items and recipes
  sources.json          the citation registry
tools/                  builders and checks for data, pictures and models
supabase/               the online referee (functions/online) and SQL
public/                 pictures, models, sky data; public/play-data is built, not committed
```

**The engine has no React in it and no DOM beyond a `localStorage` guard.** It is
a plain class that doubles as an external store: every change bumps a version
and notifies subscribers, and `useSandbox` reads it through
`useSyncExternalStore`. Saved progress is restored after hydration, so the
server's HTML and the browser's first render match.

**How the game data is put together.** `data/db.json` (2,998 base entries) is
never edited at load time. `lib/expansion` adds the other items and
`lib/processing` adds states and recipes, giving `playDb`. At build time
`tools/play-data/build.ts` packs that into `public/play-data/<version>/`, which
is what the browser downloads. Details: `lib/play/README.md`. The tests in
`lib/expansion/__tests__/` count the items.

**Where progress is kept** (`lib/save/store.ts`): `localStorage` under `evo.sandbox.v1`; a save past 4,000,000 characters moves to
IndexedDB (`evo-saves`), with the last `localStorage` save kept as `backup`. A save that cannot be written or read shows a message
in Vietnamese with the cause and the fix. Tests: `npx jest lib/save`.

### The processing layer (states, multi-item recipes)

The player only brings things together. The game makes its engine with `hands: false`
(`lib/useSandbox.ts`): routes made by a hand technique are left out, and every item stays reachable by recipes.
The engine itself still knows the techniques, for the data and the tests.

`data/processing.json` is applied over the base catalogue at load by `applyProcessing`. It adds *states*
(held, never counted), single-resource routes, extra recipes of 3 to 5 pieces, unlock rules and renames.
`combineMany(ids)` answers a cluster; `assess(ids)` explains a failure by kind without naming a recipe;
`probe(ids)` says whether pieces are about to work.

### The bench

`components/Workbench.tsx` is an open ground: pieces are dragged together and the engine is asked what they make.
`lib/craft` holds what it uses: `world.ts` (light circle physics), `materials.ts` (weight, bounce, sound, colour),
`motionPlan.ts`, `specs.ts` (how big a moment a merge is), `fx.ts` and `audio.ts` (synthesised sounds),
`benchMemory.ts` (what lies where, and undo). `Engine.combine` is the only authority on what a pair makes.

### The world layer (major inventions, the era lock, the globe)

A **major invention** is an ordinary discovery that also has a place on Earth. `data/majors.json` lists
111 of them (99 full-cinematic, 12 shorter), joined by `id` to the nodes of `db.json`, so a name, era or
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
  year; the base catalogue is not changed. Every great find there is required to open the next age and is marked as a guess in the data.
- There is one beginning, the first stone. For one day (29/12/2026) a game could also begin in 2026, 2371 or 5118; such saves stay in the browser under `evo.sandbox.v1@now`,
  `@planet` and `@star` and go into "Save to a file" with the rest (`lib/save/file.ts`), but nothing plays them any more. The code is in the history before the commit "One beginning again".
- Where people live, as a heat map: `lib/earth/crowd.ts` (pure), `components/kardashev/Crowd.tsx`, `tools/earth/build_crowd.py`. The colours (green, yellow, red) are in `earthShader.ts` and once more in the legend of `Crowd.module.css`.
- The Earth behind the title: `lib/intro/limb.ts`, `components/cinematic/TitleEarth.tsx`. The hand of the bench: `components/fx/hand.ts`. The place in the world of the warm-up: op `pace` in `lib/online/server.ts`, `supabase/online/0003_pace.sql`.
- The journey through all sizes: `lib/scale/things.ts` (things, sizes, facts, where each stands), `components/scale`: `kit.ts` (surfaces and bodies the models are made of), `small.ts` and `large.ts` (the models), `packs.ts` (what is downloaded, with its size; kept in the browser's Cache), `journey.ts` (the picture), `Scale.tsx` (loading page, card, rail). A new thing needs an entry in `things.ts` in the order of size and a model under the same id.
- Homes in space: `lib/galaxy/homes.ts` (words, sizes), `lib/galaxy/outlines.ts` (Hanoi, Vietnam, France in km, from Natural Earth, the largest piece of land only), `components/kardashev/homes` (`models.ts`, `hall.ts` for one at a time, `Sizes.tsx` for all at one scale).
- The silent sky: `lib/kardashev/quiet.ts`, `components/kardashev/Quiet.tsx`, `quietsky/` (the galaxy that plays each answer).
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
- Everyday news, made up and marked as a guess in the data, for the times when all finds have been told: words in `tools/news/make_daily.py`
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
  game that are off for now (Museum, Trade, Scenarios, Visitors, Minimum Path, the corner Questions).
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

### Drawings

`lib/glyphs.ts` finds the drawing of an item: the art added by the processing layer first, then `data/art.json`,
then the drawings packed at build time, and a shape chosen by category when there is none. Added items are drawn
from their name and description: see [tools/art-system/README.md](tools/art-system/README.md),
[tools/item-text](tools/item-text/README.md) and [tools/item-recipes](tools/item-recipes/README.md).

### Styling

Two layers, one palette:

- The game screens use the shared design system (`app/_design-system.css`), imported into Tailwind's
  `components` layer, so a Tailwind utility wins when both apply.
- The plain pages and small parts use Tailwind utilities on the same tokens (`ink-*`, `bone-*`, `line*`,
  `ochre`, declared in `app/globals.css`).

Long lists (Archive, Inventory, history) are shown one page at a time, and a button cannot be pressed again for a quarter of a second.

Buttons answer the pointer: a mark slides along rows of choices (top bar tabs, race length, number of players, Archive sections, colour list), the main button has a running light, quieter ones fill from below, race-length cards lift and top bar pictures move (`app/_motion.css`, `lib/glide.ts`).

Colours are chosen under Settings (the gear in the top bar): follow the system, or one of ten themes (light, dark, neon,
ember, verdant, glacier, bronze, dusk, pixel, cartoon). See `lib/theme.ts` and `app/_theme-*.css`.

---

## Data and sources

The base entries are in `data/nodes/`. `npm run data:validate` checks them: duplicate ids, recipes naming
things that do not exist, two results for one pair, things that cannot be reached from the four raw materials,
missing fields and unknown sources. It does not check the added items; their checks are in `lib/expansion/__tests__/`.

Every source in `data/sources.json` has a **scope**: `topic` (a page about the entry's subject or field) or
`general` (a homepage, portal or index: background, never evidence for a claim). As of 01/01/2027 there are
387 sources (375 topic, 12 general), and 2,604 of the 2,998 base entries are still marked **source required**.

`npm run data:check` and `npm run data:sync` compare with, and copy from, the older single-file build in a
sibling folder `../evolution-sandbox`, which is not part of this repository; without that folder they stop with
an error. `data:sync` overwrites data, tools and the stylesheet here with that folder's.

## Licence and credits

Code belongs to the repository owner, except `components/vengeance/`, which is MIT-licensed by its author (see
the LICENSE file there). Cited sources belong to the institutions that hold them and are linked, not reproduced.
Third-party models and data (for example BodyParts3D, Glottolog, ASJP) are credited on the
[method page](https://evosandbox.vercel.app/method).

Secrets: never commit real keys. Copy `.env.example` to `.env.local` and set values there (`.env*` is gitignored).

## Báo tiến độ cho người chơi (01/01/2027)

- Màn Craft có dòng "còn N lần ghép nữa thì mở ..." (`components/NextDoor.tsx`, mốc lấy từ `lib/unlocks/registry.ts` qua `lib/unlocks/next.ts`). Không nhận cú bấm, không che bàn ghép.
- Đủ 40 món thì sau màn công bố, game tự đưa người chơi sang Earth và mở Explore.
- Journal có: số finds (tách món mới và món đã gia công), số cách làm đã tìm (kể cả cách thứ hai), số kỷ nguyên, số lần ghép không ra, mốc mở tiếp theo, 7 ngày gần nhất, món mới nhất.
- Mỗi bản sao nhân vật dùng mã che (clipPath) riêng; dùng chung mã thì mí mắt hiện thành đĩa tròn trên người.

## Giữ cho game mượt (01/01/2027)

Đo với bản lưu đủ hơn 315.000 món. Khi sửa giao diện, giữ các điều sau, mỗi điều từng làm game khựng:

- Không dùng `:has()` trong CSS cho thứ nhìn vào class hay thuộc tính đổi lúc chơi (`.on`, `.open`): mỗi lần đổi, trình duyệt tính lại kiểu của cả trang, khoảng 0,1 giây. Gắn class lên `<html>` hoặc thuộc tính lên đúng phần tử.
- Không ghi biến CSS lên `<html>` hay `#app`; ghi lên đúng lớp dùng nó.
- Tranh nền đứng yên, chỉ dịch cả bức theo chuột. Đừng đặt animation vào bên trong SVG của `#scene`.
- Không tính thứ gì trên toàn bộ món đang có mỗi lần vẽ lại (xem `shortList` trong `components/InventoryRail.tsx`, bộ đệm trong `lib/kardashev/live.ts`).
- Nhân vật đứng yên được vẽ 30 lần một giây (`IDLE_STEP` trong `lib/characters/physics.ts`).
- Bản lưu lớn chỉ được ghi khi chuột đã nghỉ 1,5 giây, chậm nhất sau 10 giây (`lib/save/store.ts`). Đóng hoặc ẩn trang thì ghi ngay.

## Tab Online (đua 2 người hoặc từ 3 người, đang thử)

- **Mở:** tab Online tự mở khi người chơi có 50 món (số ở `lib/unlocks/registry.ts`, dòng `online`; Help ghi theo số đó). `/sandbox?online=1` mở ngay để thử, `?online=0` bỏ lối tắt đó. Nút Explore ở tab Earth mở riêng khi có 40 món (dòng `explore`).
- **Màn đầu (01/01/2027):** ba bậc III, II, I của danh xưng người chơi, hai nút ‹ › xem danh xưng khác ("5 y/o" đứng một mình); điểm thắng, hòa, thua phân biệt bằng màu, kèm chữ "points"; trên mặt đồng hồ là ví dụ những món mà độ dài đang chọn có thể giao (`components/online/Lobby.tsx`; ví dụ lấy từ bảng đường ngắn nhất, nên bảng được tải khi mở tab). Trang đua chỉ được dựng khi mở tab lần đầu.
- **Luật:** cùng đồ lúc đầu, cùng một món đích; máy chủ nhận bằng chứng ghép hợp lệ của ai trước thì người đó thắng (tính lúc gửi, không tính lúc kiểm xong).
- **Hết giờ:** ai còn ít bước hơn thì thắng, bằng nhau thì hòa. Trình duyệt gửi các bước còn lại (`op: final`), trọng tài kiểm từng cách ghép; sau 6 giây ai chưa gửi thì coi như thua.
- **Độ dài trận (31/12/2026, chủ dự án yêu cầu bỏ hạng, cho người chơi chọn):** `lib/online/ladder.ts`. 3 phút: món cần 3 tới 9 lần ghép, thắng 1 điểm. 5 phút: 10 tới 19, 2 điểm. 8 phút: 20 tới 59, 4 điểm. 10 phút: từ 60, 6 điểm. Hòa được nửa số điểm, thua 0, đối thủ bỏ đi được 1.
- **Món đích:** ngẫu nhiên trong mọi món cần từ 3 lần ghép trở lên, theo độ dài đã chọn. Món chưa có đường ghép từ 4 món đầu, hoặc không có bộ đồ phát sẵn vừa với kho 20 món, thì không giao.
- **Đồ phát sẵn:** món cần từ 15 lần ghép thì cả hai được phát cùng một bộ đồ (tối đa 14 món), để trận 10 phút còn tối đa 20 bước (chủ dự án chọn 31/12), 8 phút 16, 5 phút 14.
- **Kho 20 món (chủ dự án yêu cầu):** ghép ra món thứ 21 thì món ít hữu dụng nhất tự bỏ (`PathFinder.spare`): trước hết là món mà đường còn lại không cần; 4 món đầu, món đích và món vừa làm thì không bỏ. Trọng tài cũng kiểm giới hạn này.
- **Ghép người (chủ dự án yêu cầu):** cùng độ dài trận, gần nhau về tỷ lệ thắng, hòa, thua (`online_rate`); người mới đứng ở giữa. Chờ càng lâu thì khoảng cách cho phép càng rộng, sau 20 giây thì ai cũng được.
- **Số ở giữa phía trên:** số lần ghép ít nhất còn phải làm, tính từ đồ người đó đang có (`lib/online/path.ts`). Ghép đúng thì giảm 1; ghép món không cần thì giữ nguyên. Đối thủ thấy số của nhau, và hai chấm chạy trên vạch dưới thanh cho biết ai đang gần đích hơn.
- **Gợi ý (chủ dự án đổi 31/12):** mỗi người xin được 1 phút một lần (lần đầu sau 1 phút); một người xin thì cả hai cùng có, nên trận 10 phút mỗi người xin tối đa 9 lần, nhận tối đa 18. Mỗi người một cách ghép hợp với đồ mình đang có: bước kế tiếp của đường ngắn nhất tính lại sau mỗi lần ghép, bước ghép được ngay đứng trước; món gợi ý không còn trên đường thì được thay. Lần nào cũng chỉ một bước, dù đang thua xa (chủ dự án bỏ luật hai bước 31/12). Bước cuối cùng chỉ hiện một món trước, lần xin sau mới hiện đủ.
- **Cho dễ nghĩ (31/12/2026, chủ dự án bỏ thùng đồ và ném bụi, chỉ chỉnh thời gian và hình ảnh):** ghép xong trong 0,36 giây (chơi đơn tới 2,2 giây); bấm hai món thì chúng tự ghép như chơi đơn; bấm gợi ý thì hai món tự ghép; kho là một tờ 7 hàng thấy đủ 20 món, món nào nằm yên chỗ đó, món mới nằm vào chỗ món vừa bỏ; món của gợi ý được gạch chân trong kho; thẻ báo món mới nói luôn có gần đích hơn không; gợi ý hiện dưới thanh trên nên không đẩy bàn; trận có bộ đồ khởi đầu được xem đồ 10 giây; đồng hồ chỉ nháy 10 giây cuối; cảnh nền lùi lại trong lúc đua.
- **Mặt cười:** 5 khuôn mặt gửi cho đối thủ, không có chữ.
- **Đổi món:** trong 30 giây đầu, cả hai cùng bấm thì đổi sang món khác cùng độ dài, một lần mỗi trận.
- **Sau trận:** điểm cộng hoặc trừ, tỷ số của hai người, và một đường ghép mẫu. Món thắng được hiện ở mục "Won by you".
- **Điểm (chủ dự án, 01/01/2027):** thua/hòa/thắng theo độ dài trận: 3 phút -1/1/2, 5 phút -1/2/3, 8 phút -2/3/5, 10 phút -2/4/6 (`lib/online/ladder.ts`). Bỏ cuộc tính là thua; đối thủ bỏ thì người ở lại được 1 điểm. Điểm không xuống dưới 0.
- **Bậc:** Gatherer, Toolmaker, Farmer, Smith, Engineer, Star sailor, mỗi bậc III, II, I (III lên II 5 điểm, II lên I 10, I lên III của bậc sau 15); trên cùng là "5 y/o" từ 180 điểm, không chia. Huy hiệu (`components/online/Badge.tsx`) hiện khi vào trận, tính từ điểm mà hai bên vốn đã gửi cho nhau.
- **Từ 3 người (31/12/2026, chủ dự án yêu cầu):** cùng luật với trận 2 người, thêm:
  - Người lạ: vào chung trận cùng độ dài, tối đa 8 người, bắt đầu 15 giây sau khi có người thứ 3 (đủ 8 thì chạy ngay). Bạn bè, lớp học: phòng bằng mã, tối đa 30 người, người mở phòng bấm bắt đầu khi có từ 3 người; người đó đi thì số nhỏ kế tiếp được bấm.
  - Xếp hạng: ai làm ra món thì có hạng ngay, người khác đua tiếp tới hết giờ. Hết giờ thì xếp theo số bước còn lại (trọng tài kiểm), bằng nhau thì chung hạng.
  - W/D/L: nhất là thắng, bét là thua, ở giữa hoặc chung hạng là hòa, bỏ cuộc là thua. Điểm theo đó, cùng bảng với trận 2 người (`lib/online/crowd.ts`).
  - Gợi ý: một người xin thì cả phòng cùng có. Người khác xin tiếp được sau 30 giây, người vừa xin thì chờ đủ 1 phút; trận 10 phút mỗi người cũng xin tối đa 9, nhận tối đa 18. Đổi món: hơn một nửa bấm trong 30 giây đầu.
  - Mất mạng quá 30 giây thì coi như đã rời. Chơi lại: tự chạy khi mọi người đua tới cùng đã quay lại.
  - Mỗi người chỉ là một con số; không có mặt cười. Trình duyệt hỏi máy chủ 0,9 tới 3 giây một lần, càng đông càng thưa; cùng lúc tối đa 300 chỗ ngồi. Máy chủ: `supabase/online/0007_crowd.sql` (bảng `online_crowds`, `online_crowd_seats`, hàm `online_crowd_*`, `online_enter`).
- **Bàn chơi:** dùng chính Workbench và Inventory của tab Merge (`components/online/RaceBoard.tsx`), chạy trên engine riêng với toàn bộ món (`lib/online/engine.ts`), không ghi vào tiến độ chơi đơn. Khác một điểm: chuột trái vào món thì hiện thêm một món giống vậy.
- **W/D/L, điểm, món đã thắng:** lưu trong trình duyệt của người chơi (`evo.online.record`), nên người chơi xóa hoặc sửa được; W/D/L, điểm và thang Kardashev được gửi cho đối thủ xem trong trận.
- **Không có gì chen vào (chủ dự án yêu cầu 31/12 và 01/01/2027):** cả tab Online không có thanh World news. Nhân vật không đi lại trên cả tab Online, vì hay đứng đè lên nút. Sang tab khác thì cả hai trở lại. Tin vẫn được ghi. Công tắc nhân vật: `lib/online/stage.ts` (`OnlineView` bật, `Game` đọc).
- **Đồng bộ:** mỗi trình duyệt hỏi `/api/online` khoảng 0,9 giây một lần; giờ xuất phát tính theo đồng hồ máy chủ. `/api/online` chuyển tiếp tới Supabase edge function (đổi địa chỉ bằng biến `ONLINE_URL`).
- **Bảng đường ngắn nhất:** `data/online/paths.bin.gz`, cách tính ở `tools/online/paths/README.md`. Lúc build, bảng được khớp với danh sách món hôm đó rồi ghi vào `public/play-data/<phiên bản>/`: `paths` cho người chơi, `referee` cho trọng tài. Edge function tự tải `referee` từ web (đổi địa chỉ bằng biến `ONLINE_SITE`), nên thêm món mới không phải triển khai lại function. Hai người khác phiên bản thì không ghép với nhau.
- **Dữ liệu lưu:** một dòng cho mỗi trận (mã phòng, món đích, số món, số bước còn lại, giờ, khóa ngẫu nhiên của trận, W/D/L và thang Kardashev của hai bên). Không tên, email, IP. Dòng cũ hơn 2 giờ bị xóa khi có trận mới được mở.
- **Bảng xếp hạng và "% người chơi có nhiều hơn" (01/01/2027, đang BẬT):** công tắc `BOARD_ON` trong `lib/online/flag.ts`. Code: `components/online/Board.tsx`, `lib/online/board.ts`, bảng `supabase/online/0009_board.sql`. Chữ trên /privacy và /terms chủ dự án đã duyệt; đổi dữ liệu gửi đi thì phải duyệt lại. Tắt: đặt `BOARD_ON = false`. Không gửi gì trước khi người chơi bấm tham gia; số do trình duyệt gửi, không kiểm chứng.
- **Đổi luật ở máy chủ:** sửa `lib/online/server.ts`, chạy `npx tsx tools/online/build.ts`, triển khai `supabase/functions/online/index.js` (tắt verify JWT). Đổi bảng: thêm file vào `supabase/online/`.
- **Chạy thử trên máy:** `npx tsx tools/online/dev-server.ts`, cửa sổ khác: `ONLINE_URL=http://127.0.0.1:8787/ npm run dev`.
- **Test:** `npx jest lib/online` và `NODE_OPTIONS=--experimental-vm-modules npx jest -c jest.db.config.js lib/online`.
- **Gỡ bỏ:** bỏ nhánh `online` trong `components/Sandbox.tsx`, `components/TopBar.tsx`, `next.config.ts`; trên Supabase xóa function `online`, bảng `online_matches`, `online_crowds`, `online_crowd_seats` và các hàm `online_*`.
- **Chưa mở công khai:** chờ xác định giấy phép theo Nghị định 147/2024/NĐ-CP.

## Cốt truyện (từ 02/01/2027, đang làm theo từng đợt)

Kip, Vex và Orra lần lượt nhờ người chơi tìm đường về nhà, tới món 10.000 thì gặp Creator. Chặng nào chưa xong trọn thì ẩn, người chơi không thấy.

- **Dữ liệu:** `data/story/` (nhịp, lời thoại, manh mối, mốc). **Code:** `lib/story/`, hình ở `components/story/`.
- **Đợt 0 (đã có):** ba nhân vật tới sớm (Kip món 2, Vex món 20, Orra món 60; `lib/characters/registry.ts`). Easter egg bật từ món 10 (`lib/unlocks/registry.ts`), còn 42 cái. 52 món đồ đá đã về đúng hai thời đại đầu (`back` trong `data/era/dates.json`). Controlled Fire nay thuộc thời đại Fire: save đã qua Fire mà chưa có món này vẫn giữ mọi thời đại đã mở (`MAJORS_MOVED` trong `lib/engine.ts`).
- **Đợt 3 (đã có):** bỏ xu. Mỗi achievement là một hình (avatar): chưa đạt thì chỉ có bóng, đạt rồi thì chọn được làm hình của mình ở tab Online. 150 đồ trang trí thành miễn phí (tab Looks). Hình vẽ: `npx tsx tools/story/avatars.ts` (`lib/retention/art/avatars.generated.ts`); danh sách: `data/retention/achievements.json` (52 cái có từ trước) và `data/story/achievements.json` (41 cái của truyện và mini game).
- **Đợt 4-8:** ba chặng, ba thế giới (`components/story/space/`), 60 manh mối (`Sights`, `Traces`, `SHOWS`), 14 trò nhỏ (`lib/story/games/`, nút ở góc mỗi màn: `lib/story/doors.ts`), Daily (`lib/online/daily.ts`, `supabase/online/0010_daily.sql`), cảnh cuối (`Creator.tsx`).
- **Chơi không cần món:** bản thử Vercel, `/sandbox?story=free`. Chạy trên save truyện riêng (`evo.story.free.v1`), không chạy trên web thật (`lib/story/free.ts`).
- **Chữ:** tất cả ở `data/story/*.json`, tiếng Anh, dịch một lượt sau. `data/story/script.json` dựng bằng `python3 tools/story/build.py` từ gói cốt truyện.
- **Ẩn hoặc mở truyện trên web:** `STORY_SHOWN` ở `lib/story/worlds.ts`. Daily: `DAILY_ON` ở `lib/online/flag.ts`.
- **Easter egg của chủ game:** bảng còn trống, chờ điền.
- **Kiểm:** `npx jest lib/era-rule lib/unlocks lib/characters lib/retention lib/world lib/story`
