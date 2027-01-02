## The way home: the story, fourteen small games, the item of the day (2027-01-02)
- Kip, Vex and Orra ask for help one after another: nineteen scenes, sixty clues in the game's own places, three worlds one can fly to and enter, and somebody at the other side of the table. Nothing has to be done: each way opens by itself after a while.
- Help comes in four steps and never says what a thing means. "Where?" in the Journal asks for the next step.
- Fourteen small games, on the workbench under Games and as square buttons in the views they belong to.
- Daily: the same item for everybody, the first try counts. Every five days the crew tells a story.
- All words of the story stand in `data/story/`, to be translated in one go.

## Pictures in place of coins (2027-01-02)
- There are no coins any more, nowhere. Every achievement is a picture: a shadow until it is earned, then it can stand for the player in the Online tab. What was earned before is a picture at once, told in one line.
- The Collection button is called Achievements. Goals are part of it. The 150 looks (icons, effects, skins, decorations, themes) are free, all of them, from the start.
- Eighteen goals that needed the Museum or the Visitors, both switched off, are not listed; the last secret goal asks for 42, as many as there are.

## The crew from early on (2027-01-02)
- Orra arrives at 60 discoveries instead of waiting for Civilization (somebody who is there already keeps her). Her third line counts what was made.
- Fifty-two things of the Stone Age, Controlled Fire, Cooked Meal and Campfire among them, had been sorted into the last age and were "too early" for thousands of finds. They are back in the first two (`back` in `data/era/dates.json`). Their ways, and the shortest paths of the online races, are the same.
- A save that had finished the age of Fire before Controlled Fire came back to it keeps every age it had opened.
- The secrets of the bench start at 10 discoveries, not at the age of Trade. Eight that could no longer be found are gone; 42 are left, and no goal asks for more than that.

## An arm that obeys, things side by side, breaking news from everywhere (2026-12-31, night)
- One arm: an order moves the joints. The message runs down the nerve, the muscles that do the work swell, glow and get a gold edge, everything else goes dark, and the eye turns to where it is seen best. Each of the seven limbs moves in its own way, or says why it cannot (`lib/life/moves.ts`). The muscles that open the hand had been left out of the model by mistake (a filter for "tensor" also caught "extensor"); they are there now.
- One goes missing: whoever is brought back comes back, with those that went with it. The numbers had grown so slowly from nothing that the page took them for settled and stopped.
- Scale: **Compare**. Two things side by side at one scale, up to four; put others beside them, take them away, drag them over one another, press a name to come near (`lib/scale/beside.ts`).
- Breaking news: 237 little alarms instead of 27, from every age and part of the world, with two new kinds, "In the sky" and "Just in" (`tools/news/breaking.txt`). They come about every two minutes when nothing else happens; when all of an age are told they begin again.
- The bar of the Earth tab shows the player's world and the real people of 2027 as two places.
- Heat map: once people live everywhere (from 1950 on) no land is grey. Scattered is green, crowded is red, and the words at the pointer say so. Open sea is called that.
- People in the drawn places are drawn too: plain colours, three steps of light, the light of the place on them, seen from behind as they look at what is there (`tools/people/flat.py`).
- Top bar: one button, Settings, for sound, full screen, colours, the copy of the game and starting over. Explore shows names only; five places tell what they are once, on the first visit (`components/kardashev/Once.tsx`).

## Fewer things at once in the Earth tab (2026-12-31, evening)
- Inside a body: the part one picks gets a gold edge and its name, the eye goes to it and the rest fades. The parts are behind one button (`components/kardashev/Fold.tsx`), as are the choices of One arm, Food chains and Homes.
- Relatives: branches open where they stand and spread out; what one came through stays in sight. Drag, scroll, + and - move the eye (`life/spread.ts`).
- Change: each case is one question, two things to do, one number before and after, and why. Life on Earth has no second menu above its pages.
- Compare: homes lie on a field, two at first, up to four, to be dragged over one another; animals are compared two at a time; worlds side by side are the ones one picks.
- Planets: a point on the bar tells only what happened there. Forty more events, past and ahead, and four facts of today for each world. Why is it so quiet: one panel, the rest on request. No icons in the Explore menu.

## Bodies that open, food chains of the world, languages, a galaxy one can touch (2026-12-31, fourth round)
- Scale: 883 things instead of 57. They are built as one comes near, on fewer triangles where the graphics card is small. Everything it needs from outside loads in the background from the first moment of play.
- People have real bodies and the clothes of their age, in every part of the game: timeline, Earth, homes in space, Scale, workbench art and small icons.
- Life on Earth begins with six doors. **Food chain** (was "Who eats whom"): the globe divided by climate, with countries and their time; 38 chains, 296 creatures, a card and a model for each. **Look inside a body**: whole, cut open, or seen through; every part can be pressed. **One arm** is a real one, with muscles, vessels and nerves, turned into seven limbs. In the hall of animals any part of an animal can be pressed.
- New: **Languages**. All 7,973 known ones on the globe, by family, alive or silent, and one word in all of them. 209 have a story, many of them extinct.
- Why is it so quiet: the fifteen answers are played on the real 3D galaxy. Press a place to begin one there, turn the one thing the answer hangs on, and read what came of it.
- News: 605 more funny lines, for every age from the first stone to the year 800,000. None is told twice in one sitting.
- Finds are counted one way everywhere: the bench, the top bar and what opens next.
- Buttons over the sky are round dark glass, with icons in the menu.
- Credits for models, languages and climates are on `/method`.
- Vietnam in Homes in space and in the Scale has its islands now, with Hoàng Sa and Trường Sa, at their true places. The smallest are drawn larger than they are.

## All sizes on one line, homes one can walk round, a fuller silent sky (2026-12-31, third round)
- New in the Earth tab, under Explore: **The smallest and the largest**, a journey through 57 things from the Planck length to other universes, all on one line and at their real sizes. Every one is a 3D model; 53 are built by code on the player's computer, four are the animals of the hall. A page first shows what is loaded (9.6 MB, kept for the next visit) and how far it is.
- Homes in space: fifteen homes as 3D models, cut open so that one sees where people would live, each with figures, life there and things worth telling. "All at one scale" lays them beside the real outlines of Hanoi and mainland Vietnam (Natural Earth, public domain), the Earth and the Sun.
- Why is it so quiet: open for everybody. Fifteen answers with what speaks for and against each, played with lights on a galaxy; Drake's equation with seven sliders; how far our own voice has got; fifteen real searches and alarms and what became of them.
- The animals: some 25 more facts for each of the eighteen, by subject, and all of them compared by weight, speed and age.
- Life on Earth begins with four questions. New: who is how near to you, from the chimpanzee to a bacterium, and what you still have in common. The tree, the food webs and the arm show fewer things at once.
- Earth and planets from near: the ringed discs on the sea and the squares in the deserts were "sea cities" and "solar fields" drawn by the ground shader; they are gone. Lights on settled planets are a soft glow, no longer cut off in blocks. Satellites are soft points and stay off the globe.
- Timeline: one turn of the wheel goes to the next board and stops where it can be read (`READ_FROM`, `Turns`). Dragging is slower, and a board never grows larger than the screen can show.
- The top bar goes as soon as the pointer leaves it. Before, every move of the mouse started its clock again.
- No more labels such as "A joke", "A guess" or "Prediction" on news, figures, items and places. One page, `/notice`, "What is fact and what is play", says it for the whole game; it is linked from the news, the Earth, Help, the FAQ and the foot of every static page.
- Hidden finds are ordinary rare things now, with their name from the beginning.

## An opening over the Earth, a quiet screen, switches that come back (2026-12-31)
- Opening screen: the title stands over the edge of the Earth before sunrise, seen from above Southeast Asia (`lib/intro/limb.ts`). The creatures sit in the letters and take the light of the dawn. The way through time runs from 2026 back to the beginning.
- The hand on the bench is drawn in the line of the things around it, with five fingers that bend one by one (`components/fx/hand.ts`). It stays closed as long as it carries something, and what it carries is no longer pale.
- Graph: far more room between things, and it opens near the middle, where things can be read. Long lines stay faint.
- Earth: each tab is a list of subjects with one open at a time, and at most five figures stand on the screen together. The heat map goes from green over yellow to red.
- Online warm-up: every thing stays inside its ring (its drawing was as large as the ring's box, and took on the ring's stroke). The bar shows the average time for one click and the place in the world, worked out from what the server has counted (`supabase/online/0003_pace.sql`). Without an answer from the server it shows a dash, never a made-up figure.
- News: the line keeps one pace. Every new headline used to restart a rush that never ended. It also goes on again after the paper has been shut.
- Archive: words are larger and brighter, the figures at the top run up from 0 each time the tab opens, and the filters are folded into Type and Era, one list open at a time.
- Switches that did not come back: sound after the volume was drawn down to nothing, the detail that was chosen before Low detail, the news line, a second movement in the animal hall. The crew's switch for wrong-answer pranks is gone, because nothing has listened to it since the quiz modes left.
- Timeline: no Walk button. No short instructions on any screen: Help has them for whoever asks. A new player sees the wood travel to the stone, without words.

## Creatures on the title, a tunnel of time, running news, a map of people (2026-12-30)
- Opening screen: no text in the lower corners, the small lines in the middle are larger and brighter. The unlocked creatures sit on GET HERE and turn their heads after the cursor. The way through time runs between walls that change from rock to stones, plates, circuits and stars, with the year on them (`lib/intro/warp.ts`).
- The names of the tabs are larger. Help lists every tab and what opens it. In the Workspace the cursor is a hand that points, opens and grabs.
- Online: a new page, a clock while one looks for an opponent, Cancel only after five seconds, a warm-up game and talk while one waits.
- World news runs along the bottom, with a joke now and then. When something happens on the Earth it blinks red and shows only that. No jokes about disasters that killed people.
- Earth: a heat map of where people live, from the first people to the far future (`lib/earth/crowd.ts`, `data/earth/crowd.json`, built by `python3 tools/earth/build_crowd.py`). Counted to 2025, a forecast of the United Nations to 2100, a guess after it.
- Earth: ninety more figures under Figures, People, Nature and Animals (`tools/earth/more.txt`, built by `python3 tools/earth/build_folk.py`). A figure whose count has ended keeps its last value until the first guess, and says of which year it is.
- Galaxy: only the search box is left, in the corner. A click into it offers well-known places and the sources. Fixed: the names of the stars vanished when the figures were hidden.
- Graph: things stand nearly twice as far apart, one can go much further out, and only what is near is drawn (`components/graph3d/near.ts`). A long story lights its nearest 220 finds and one thread all the way back, instead of tens of thousands.

## The road: no white dots, real sails, lamps that stand (2026-12-30)
- Walls no longer glitter under a low sun or in the lamplight: a rough grain spreads its light, and none flashes on its own.
- Drops flash on grass only, and the joints between flagstones no longer end in rows of dots: wet pavements mirror the houses more clearly.
- A windmill has sails with a frame, laths and cloth. The lamps at the rocket's pad stand on three legs. An engine house keeps its coal heap beside it, and no longer inside the house next door.

## No stop a few seconds into the game (2026-12-30)
- The 3D Earth, built ahead of time twelve seconds after one comes in, no longer holds up the page: it is built in small pieces with room between them (`components/kardashev/quiet.ts`), its maps are unpacked on another thread, and nothing waits for the graphics card. Whoever opens the Earth tab before it is ready gets the rest built in one go.
- The Earth's canvas gets its size once, and only when the Earth is on the page. Before, it was made 2560 x 2560 ahead of time for nobody, and again, four times over, when the tab was opened.
- The eras in the Archive say how many of their things are found, not how many there are.

## The Archive opens at once and stays smooth (2026-12-30)
- The Archive starts with the first 100 entries, oldest first. "Show 100 more" adds the next ones after them. A filter or an era still looks through everything.
- Each card shows its year, which is what the cards are ordered by, in place of the catalogue number, which jumped about and made the order look broken. The number is still in the exhibit.
- Only the rows near the screen are really on the page, so it stays as smooth after many "Show more" as at the start.
- The catalogue is put in order about twice as fast, "Routes left to find" asks only about what is found, and "Your history" shows 100 at a time too.
- Fixed: the number of discoveries at the top of the Archive stayed at 0.

## The graph always opens, and the crew has character (2026-12-29)
- The Graph is always there. When the browser gives no 3D for a moment (the driver was reset, too many pictures are open, hardware acceleration is off) the same graph is drawn by hand on a plain canvas, with the same places, names, clicks and traces, and the 3D picture comes back by itself where the player was looking. Before, one refusal meant an error message until the page was loaded again.
- Kip, the crab, is the sensible one: he walks, and climbs the walls on either side. Vex, the red one, is funny and full of energy, and jumps: along the ground, from piece to piece, off the walls. Orra, the blue one, is a nerd: she always floats, goes up to pieces and takes notes.
- Two of them meet now and then, every few minutes, and have a word. They no longer do things for two when they stand far apart.
- Fixed: Orra could get stuck in a movement that never ended. Creatures marched on the spot after they had arrived, walked through each other, and were thrown to another place when the window, the ground or the inventory changed.

## Everything on the road shines (2026-12-30)
- It has just stopped raining. Tar, setts, slabs and glass roads mirror the houses, trees, lamps and sky that really stand beside them; water runs together in hollows, gutters and between the stones, and the tops of the stones shine.
- What is mirrored is looked up in the last picture (`tPast`, `materials.ts`: THE GLOSS), so it costs one look for each point and no second picture of the scene.
- Cars have a clear coat, panes mirror the sky, roofs and stone are wet, leaves and grass are waxy, drops flash in the grass, clothes and coats have a soft edge of light. Where it snows, or where there is no rain, the ground stays dry.
- Name plates, buttons and the bar of time are polished.

## The road of time has depth (2026-12-30)
- The road is no longer a painted sheet. Ruts, puddles, setts, slabs, cracks and grains stand up and lie down, and light falls on them from the side. All of it is there on the lowest level of the picture too.
- Road and land lie at two heights: lanes run between banks, highways have a shoulder, a ditch and a bank, streets a kerb and a pavement. The edges throw shadows, grass hangs over them, and stones and fallen leaves lie about.
- 28 surfaces with a height of their own, drawn by `tools/road-skins/make.py`: earth, turf, stone, brick, tiles, thatch, planks, bark, fur, cloth, metal and more. Houses, trees, animals, clothes and things wear them (`components/timeline3d/skins.ts`, two pictures of 2.4 MB together, kept by the browser).
- Windows lie back in their walls, with a sill, a frame, and shadow on the glass. Cars were built anew, from the first motor car to the pods. Trees have many small leaves, light and dark.
- Tarred roads are worn: wheel tracks, cracks that run on, and holes with a broken edge, stones at the bottom and rain water in some.
- By day the sun stands beside the road instead of straight ahead.
- The sky is told in parts, one program for each kind of place, so the first opening no longer waits for the skies of far ages.
- The name plates, the bar of time and the buttons of the Timeline have thickness too, and a small bar shows how much of the road is filled.
- Leaves are drawn by a small program of their own, and one and the same programs serve every quality, so the road opens sooner.

## One beginning, life up to Type III, a road that shines (2026-12-29)
- A game begins at the first stone again. The world of times to come can still be looked at by everybody, on the bar of the Earth tab and on the road of time, which now runs to its end for every player. What cannot be made yet is not on the road at all; what can be made and is not found stands under a cloth. Games of the other three beginnings stay in the browser and go into "Save to a file".
- The Laboratory is gone.
- The square marks on the ground of the Earth, at the places where finds came from, are small lights now, seen from afar and gone near the ground.
- Life goes on after Type II: 42 animals and robots, 16 events, ages of people and animals, figures and powers up to the year 765,118, beside the galaxy too. All are guesses, and say so.
- The People tab tells of fourteen sides of life, at any time from the first humans to Type III: children, height, school, work, food, clothes, homes, evenings, groups, fields, poverty, languages, the internet, and what ends a life. Sources stand under the figures.
- Buttons beside the globe have a row of their own under the words.
- The road of time: Roman roads of fitted stones, cobbles with depth, broken stone, tar with grains, cracks, patches, lids and crossings, and roads of glass one looks into. Cars are lacquered, every mirror shows clouds and the line of roofs, the air is lit towards the sun, corners are darker, the turf is thicker, and fences, jars, casks, bollards, hydrants, bins, flowers and glowing posts stand along the way. Low and Medium leave the costly parts out.

- The road is lighter to draw: a corner is kept once, what is out of sight is left out, only one picture is under way at a time, and leaves and the unevenness of the ground come from two pictures made when the road opens. On an Intel UHD 730 the first opening takes 6 s instead of 32 s.
- Small graphics cards see shadows, grass and full trees near the road too.
- Beside the Earth the name and the tabs stay in sight while one reads on. "Your game" has clear buttons.

## Beginnings, and the ages ahead (2026-12-29)
- A game can begin at the first stone, today (2026), at Type I (2371) or at Type II (5118). Each has its own bag, scale and save; old games are where they were. In the later ones old things come out of a storehouse when they are needed.
- Thirteen ages after 2026, up to the whole galaxy, with 47 great finds made from items that were in the game. All are guesses, and say so.
- The Earth bar goes on from today: Type I, II and III have their marks, and "Play the road to 3" starts now. The mirrors round the Sun are a swarm, not a shell.
- Four dangers between today and Type I. The scale waits at each until three safeguards are found; nothing is lost.
- One sign for waste heat, one line for the Barrow scale, a page of homes in space at one scale beside Hanoi and Vietnam, and a page on why the sky is silent.
- On the road, clothes and vehicles change after the year 5000; in the end people travel as light, and come home on foot.
- The ages after today have their names on the road of time; at Type III the Earth tab no longer speaks of a scale 3.1.
- Ten items the report on the Kardashev scale named and the game did not have, with 45 ways.
- "Your game": save to a file, open a file, bring the last one back.
- How far people get is counted at five marks, without cookies or anything about the player; the privacy page says how.
- The total number of finds is no longer shown anywhere. Lines like "nothing else is made from it yet" are counted afresh, stone tools are in the right family, and made-up copper, bronze, silk and lead things from before their time have other names.
- Names on the globe stay clear of the words, the crew walks behind an open exhibit, and old news of a scale not reached yet is left out.

## Lighter and smoother (2026-12-29)
- The game data comes as packed numbers instead of 315,301 filled-in objects, and is worked out once when the site is built. Opening the game takes a fraction of the time and memory it did.
- A wrong guess, dragging a piece over another, a hint and a new find no longer read the whole catalogue: they ask an index of the recipes (`lib/recipe-index.ts`).
- The Graph and the Archive sort and place the catalogue once, not on every visit. The inventory works out what is used up only when the game changes.
- The 3D views draw every second picture on screens of 120 or 144 a second, and remember how sharp a picture this machine managed.
- The Graph and the Timeline judge a machine by its average over a second (`components/space/pace.ts`), so a graphics card that is far behind gets a simpler picture within a few seconds instead of never.
- Help has a Graphics choice: Auto, High, Medium, Low. The loading screen shows how much is still to come.
- No item, recipe, year, drawing or saved game changed.

## The road to Type III (2026-12-28)
- The player's scale goes to 3 (it ended at 2). Type I is in 2371, Type II in 5118, Type III about 765,000: forecasts, each with its source in `data/kardashev/config.json` and on the page about the method.
- The road of time goes on to 765,118. In 2378 it climbs off the ground, through the clouds into space, and then follows where people might live: a wheel town, the inside of a turning cylinder, a ring without a roof, shells of machines round the Sun, a world of a red star, a black hole, outside the galaxy, and home.
- 121 new items with 484 ways, each with a drawing of its own (`tools/kardashev-items`). Known things, hypotheses and imagined ones are told apart in their text.
- The Type III item is back. Like Type II it cannot be made by hand and comes by itself.
- On a slope the deck, its railings and the cars lean with the road.
- The Dyson sphere stands in 5118 instead of 2300, and 21 older items that used it before that time use a swarm that is still growing.
- Corrected or added: 29 texts of items, 6 lines of news, 28 new ones, 14 facts, 4 predictions and 3 events of the sky on the Earth tab.

## The Earth tab and the animals: bolder words, less at once (2026-12-28)
- Words and buttons are as strong as on the page of an item: bold, gold headings, a bar beside the sentence that matters, dark plates behind the buttons.
- One "Explore" button holds the five ways that stood over the globe (animals, life on Earth, planets, galaxy, the road to 3). The scale keeps two lines; the rest is under "More about this world".
- Beside the globe the figures, the people, nature and the animals each have a tab, and the figures begin with five of up to eighteen. Nothing was taken away.
- In the hall of the animals "Its family" holds both the words about its kin and the family tree. In the family tree a long line of ancestors is folded.

## The Earth and the galaxy are one (2026-12-28)
- Scroll out past the planets and the picture goes on to the stars and the whole galaxy; come in on the Sun and it is the solar system of the Earth tab again. No separate page any more.
- One bar from 0 to 3: left of "Now" the player's own past, right of it one possible future. It stays while one looks at a planet up close: past 2 the Sun has its shell, and the stars in the sky go dark red.
- "Play the road to 3" starts at the Sun and leads out. The player's own scale still ends at 2; nothing in the game changes.

## With everything unlocked (2026-12-28)
- Opening an exhibit no longer fails when the way back to the first materials is thousands of steps long (`lib/routes.ts` called itself too deep). At most 200 steps are drawn.
- When the graphics card is reset, the browser refuses 3D to the page for a few minutes. The Earth now asks again by itself, and the message says so.

## 1,637 names that were no thing (2026-12-28)
- "Medieval lob" is now "Medieval high throw": a new name, a line of text that holds in the item's own year, and the drawing of an existing item that is no later than it. `data/name-fix/renamed.json`, `lib/name-fix/renamed.ts`.
- Only what is shown changes: ids, ways, years and saved games stay. `NEXT_PUBLIC_RENAMED=off` gives the old ones back.

## Big saves (2026-12-28)
- A save past 4,000,000 characters (about 30,000 discoveries) moves from `localStorage` to IndexedDB (`lib/save/store.ts`). The last `localStorage` save is kept there as `backup`. Before this the game stopped saving at about 36,000 discoveries without saying so.
- If progress cannot be written or read, a message in Vietnamese says why and what to do. A big save that cannot be read is never written over.
- Loading a full save no longer freezes (the bag was rebuilt item by item in quadratic time).

## 353 new ingredients (2026-12-28)
- `data/recipe-cards/new_items.json`: 353 things of their own time (wells, looms, lenses, guild rolls...), each with a year, a line of text and four ways. Years are estimates, not sourced. 180 have no drawing of their own yet.
- 1,255 items that were short now have four ways. 3,053 items still have fewer than four, down from 4,489.
- 182 more items whose name is no thing ("Medieval lob") are out (`waiting.json`). About 1,590 stay because other items are made from them.

## The eight Span lists (2026-12-27)
- 109,806 things from the lists numbered 237130-357129 (`data/expansion/span120k`), four ways each, years no later than 1,000,000 CE. 315,008 things in all.
- Left out and listed in `left_out.json`: 1,746 repeated names, 8,448 dated before their kind could exist.
- Ways of older things are unchanged, and saved games keep what they hold.
- The scale's year curve past 1.13 now rises to 1,000,000 CE at 2 (`data/kardashev/rules.json`); without this nothing after about 3400 CE could ever open. The road on the Earth tab still ends at 5118 (`roadEnd`).
- All years are open from scale 1.98, so the last things do not stay shut when a few old things are still missing.

## Ways made by a formula, impossible things out (2026-12-27)
- `lib/recipe-cards`, `data/recipe-cards`: 155 hand-written cards and a formula that makes ways from the kind of a thing, its time and how close two things are in meaning. New items go through the same check: `tools/recipe-cards/README.md`.
- An old thing still in use (fire) may join a thing of the time. Each way holds something of its own time, and one old thing stands in two ways of an item at most.
- Taken out: 38,175 things dated before their kind could exist (`data/expansion/absurd.json`) and 8,476 that no way could reach (`waiting.json`). Lists, ids and descriptions are untouched. A saved game loses those things when it loads.
- 148 new things; 127 of them have no drawing of their own yet. 4,489 items still have fewer than four ways.
- Switches: `NEXT_PUBLIC_RECIPE_CARDS=off`, `NEXT_PUBLIC_ABSURD=on`, `NEXT_PUBLIC_WAITING=on`.

## The galaxy (2026-12-27)
- Earth tab, new button "The galaxy": the Milky Way at true size, from a planet to the whole disc. 2,495,421 measured stars, 7,306 planets, 12,206 nebulae, clusters, pulsars and black holes, each with its name when one comes near. A search box, a click on a star or a name flies there.
- It opens as the galaxy is now, with the player's own scale. Slide past 2, or press Play, for one possible future: Dyson shells (the game's own) round star after star, up to 3. This is a view: the player's scale still ends at 2.
- Star lists come in when they are needed: about 4 MB at first, 33 MB more when one zooms in or searches (a phone loads fewer). Sources and licences: `public/galaxy/README.md`.

## A slower scale and much more news (2026-12-27)
- Kardashev scale: 100 finds now make about 0.02 (before: 0.04 to 0.05), 1,000 about 0.10. New `spread` 0.8, `keyShare` 0.04 (was 0.15) in `data/kardashev/config.json`. All items together still make 2. Saved games keep everything they hold; their number goes down.
- Fixed: 187 things of birch wood counted as works at the size of a star, because of "Birch planet"; 19 of the 20 "Post-Type-II" items counted as household goods.
- News: 219 small stories of people with their year and how sure it is (`tools/news/minor.txt`), 94 of them from before 40,000 BCE. Written from general knowledge, not checked source by source.
- News: about 1,100 everyday lines (`tools/news/make_daily.py`) for the times when the finds are all told. They claim no real event and are marked "A guess" in the band and in the paper.

## Ways rewritten from closer pieces (2026-12-27)
- 3,768 items get their loose ways replaced by ways from an earlier thing of the same kind, the source of the name's first word, or a thing the description names: `data/rewrite/recipes.json`, applied last by `lib/rewrite`. No way jumps across time; every item keeps four. The base game (`data/db.json`), list items and the online race items (`data/online/arena.json`) are untouched.

## What list items still lacked (2026-12-26)
- 31,696 new things from anh Tuấn's filled list: the source of a list item's first word ("Edo artisans") and, where nothing of its kind was close enough in time, the thing as it stood then ("1850s abacus"): `data/expansion/era31k`, `lib/expansion/era31k`.
- About 195,400 list items now have four ways made of an earlier thing of their kind and the source of their word (`data/source-rule/sources.json`, `versions.json`).
- The new things' own ways were chosen by the computer from short descriptions; many are still loose. Dates are estimates; no source has been checked.

## 500 source things and repaired names (2026-12-26)
- 500 new things that list items are made from ("Edo castle town", "Hoi An old port" ...): `data/expansion/sources500`, `lib/expansion/sources500`. Their drawings are pairs of shared shapes; their dates are estimates and no source has been checked page by page.
- Names cut off in the source lists are written out ("anemom" is "anemometer") and stray last letters are gone ("lease k" is "lease"); a name already taken gets "II". About 13,500 list items. Ids, ways and saved games are unchanged. Table: `data/name-fix/words.json`; `NEXT_PUBLIC_NAME_FIX=off` gives the old names back.

## Online race on trial (26/12/2026)
- 27/12: played on the merge tab's own bench, by dragging. A left click on a piece brings out another like it. Draw after 10 minutes. Wins, draws, losses and Kardashev scale of both players are shown. Races do not touch solo progress, goals or coins.
- New tab Online, shown only after opening the site with `?online=1`. Two players, four starting pieces, one item (Clothing). First to make it wins.
- Random opponent, private room by code, countdown on the server clock, reload keeps the seat, 30 seconds of silence loses, race again.
- Solo save, data and recipes untouched. Code: `lib/online`, `components/online`, `supabase/online`, `supabase/functions/online`, `tools/online`.

## Ways of making list items start from real sources (2026-12-26)
- A list item such as "Clipper roast" is now made from an earlier roast and the clipper ship, not from two other items that only share one of its words. About 36,700 list items have four such ways, about 13,500 have one to three.
- The others keep their old ways: the thing their first word names is not in the game yet, or is too far from their year.
- Table of sources: `data/source-rule/sources.json`; rule: `lib/source-rule`. `NEXT_PUBLIC_SOURCE_RULE=off` gives the old ways back.

## News from history, life on Earth, and the planets through time (2026-12-25, sixth round)
World news
- 489 stories from our own history, each with its year, place, and how sure it is: states and wars, climate, disasters, animals, science, inventions. Only what lies before the player's year is told, some only once the player holds the thing it needs, and each once.
- One at a time: the line shows one headline and changes it every seven seconds. A click opens one card with one story, and Next turns to the next. "What about" narrows it to a topic, or to who ruled then (47 states). After 2025 everything is marked "Forecast" or "A guess".
- "See the place" goes there on the Earth; the item in the story opens its page. An item's page tells its stories and leads to its animals and planets.
- Sentences are not repeated within a dozen headlines.

Earth tab: The animals
- A place of their own: 18 animals in 3D, one fills the page. Turn it, come near, click a number and the camera flies to that part; one short answer at a time.
- Beside a person for the size. The rhinoceros runs, the monarch flies, the Tyrannosaurus runs and bites. From each a way to its family tree, and from the tree back ("See it in 3D").
- Models: 8 from Grab3D (CC0, drafted by AI and corrected by hand), 3 by LasquetiSpice (CC BY 4.0), 2 scans of real bones from the Smithsonian (CC0), 5 our own (shark, sea turtle, octopus, tree frog, crocodile; `tools/animals/sculpt`). The maker stands under every model. 1 to 3 MB each, fetched only when opened.

Earth tab: Life on Earth
- Family tree: 95 branches, 62 animals to study, any two side by side, and where their ways parted. A bar of time shows who lived when.
- One arm, many jobs: one arm turned into seven (hand, wing, paddle, hoof).
- Who eats whom: seven food webs. Take one out or change the weather, and the others follow.
- How they change: peppered moths, Darwin's finches, elephants without tusks, set against what was measured.

Earth tab: the planets through time
- Eight planets and the Moon from the birth of the Sun to its end, on one bar: ages, events, air, temperature, and the planet itself changes its looks (molten, wet, frozen, ringed, swallowed). All nine can be laid side by side.
- Each event is marked: well established, a hypothesis, or worked out for the future. Each planet ends with what nobody knows, and what people saw of it up to the player's year.

## The road of time goes on to the year 5118, with water, trees, people and things one could touch (2026-12-25, fifth round)
- The road ended at about 3330. It now runs as far as the scale of the Earth tab, 5118. 20 ages from the year 2412 on, 12 more famous places, 98 signs that say what the Earth tab foretells, each at its year. Lines added there, and new items with later dates, turn up on the road by themselves.
- From 2412 the road leaves the Earth: Mars with towns under glass, towns in the clouds of Venus, a deck high above the Earth, the Moon with the Earth in its sky, stations between the mirrors of the Sun, worlds of other stars with a ringed giant above them. It comes home six times in between. Where there is no air, everybody wears a suit.
- Water: a river beside the road that mirrors what stands behind it, with depth, foam, ice in the cold ages, reeds, willows, boats of each age. Wet streets mirror the lights.
- Light: clouds throw shadows, corners are darker, light shines through leaves; a Moon, and after 3379 the rings of mirrors round the Sun.
- Trees with single leaves (thirteen kinds). People with knees, feet and clothes of their age; the stride is as long as the way made.
- A traveller walks ahead of the camera in the clothes of the year. "Walk" (or W): on foot, by itself, with changing shots; scrolling, dragging or W stops it.
- Every find stands on a plinth as a solid thing made from its own drawing. What is not found yet stands under a cloth.
- "Low detail" now also draws the road without shadows and mirrors. Slow machines step down by themselves, as before.

## Comparison scenes on narrow screens (2026-12-25, fourth round)
- On screens up to 720 px wide the words no longer cover the person and the animal: the time bar steps aside during a visit, the card sits at the bottom, and the drawing is sized to the room above it.
- The ground is drawn again when the card grows (its picture arrives); its place is read from the layout, not from a running animation.
- The name of a human relative no longer touches "You"; the crater chart no longer lies over the person.

## The way from 0.73 to 2 (2026-12-25, third round)
- From today to the year 5118 the Earth tab was nearly empty. Now there are 142 robots and animals to come (35 before), 82 stories of humanity (12), 20 events of nature (none), 72 facts about times ahead, and nine figures that go on: warmth, sea, people away from the Earth, the tallest thing, the way to Mars, work, robots, wild land, and how far people have been.
- Names and marks on the bar of time beyond today; eleven lives to compare; a guess at who is strongest after 2075, which names no country of today.
- World news: a headline of its own at 1.1 to 1.4 and 1.6 to 1.9.
- What is known (comets, eclipses, transits) is said as a fact; everything else begins with "A guess" or stands under one.

## 7,000 more things, up to the year 3399 (2026-12-25)
- 7,000 new items (2020 to 3399), each with four ways of its own to make it, a drawing, and two lines to read. The game now holds 30,266.
- Road of time: 25 more great finds, two more ages of the land (2850, 3200). Ten of the finds have a globe card, marked as a guess.
- Kardashev scale: from today on, later years open step by step (3399 at about 1.3, the last at 2); milestones at 1.1, 1.2 and 1.3. Saved games keep everything.

## Animals in their true shape, times to come, and who was strongest (2026-12-25, second round)
- Earth, on the ground: no more photographs squeezed into a dashed box. A picture whose background is plain is cut free of it (`components/kardashev/cutout.ts`); every other animal, and things that were an empty box, are drawn in their own shape at their right size (`silhouettes.ts`, 160 animals).
- Earth, after 2030: "Perhaps about then", 35 robots and animals, each with a place one can go to. All are marked as a guess (`tools/earth/future.txt`).
- Earth: how long people, dogs, cats, horses, elephants and hens live, from today into the future. What is a guess has a question mark.
- Earth: the strongest power of each age since 3100 BCE, and shares of the world economy with bars from the year 1 to a forecast for 2050. The tallest thing built and the fastest at sums stand among the figures. 27 more facts, most of them about dates that lie ahead.
- Top bar: opens after half a second.
- Exhibit: tags, buttons and paths not walked yet are readable. Inventory: larger drawings with thicker lines, also of what is used up.
- Background: quieter behind the pieces in every theme, most of all in Neon, Pixel and Cartoon; the words at the foot stand on their own ground.

## Quicker top bar, readable lists, a background one can put away (2026-12-25)
- The top bar opens after the mouse has rested at the top edge for one second instead of two, and slides down in half the time.
- Inventory and Archive: stronger and larger letters in every theme. Entries not found yet keep a faint drawing, but their words are readable.
- Beside the scene picker: "Background on / off", and "Low detail" (flat, still background; Graph, Timeline and Earth drawn less sharply). Both are remembered in the browser.
- The question that popped up in the corner is switched off (`quiz` in `SWITCHED_OFF`, `lib/unlocks/registry.ts`). Saves keep everything.
- The keyboard shortcuts button is gone from the top bar. The shortcuts still work, and the ? key still shows the list.

## An Earth one can visit, time before people, and a quieter bench (2026-12-24, sixth round)
Earth tab
- Figures stand beside today: how much more or less, with two bars; more of them (temperature, children, reading, farmland, ice, fastest travel, news), as the years call for them.
- Kinds of humans: each with who it is to us. Homo sapiens is marked "This is us"; before that the panel says how long until we come.
- "Find out more" on every fact, "Find out" on every animal, "Meet them" on every human: the camera flies there and comes down through the clouds. A drawn place with its weather and a person for the size; then the eye steps back until all of it fits, beside things of known height. The clock turns to when an animal lived, the bar shows that stretch, and both go back afterwards.
- Pictures of 171 animals and early humans, from Wikimedia Commons, with maker and licence.
- "Before people": back to the birth of the Earth. The globe shows the continents where they lay (a sketch), snowball, molten rock. 66 more animals, 46 facts, air, temperature, oxygen, length of the day. 33 more animals for the age of people.
- 47 events of nature (the comet, Toba, Vesuvius, the wave of 2004 ...): marked on the bar, played on the globe when the bar stands on them, "Watch it" in the panel, and pointed out when they happened since the last look.
- The number counts up when the tab opens. The scale is longer: 26 finds make about 0.02 instead of 0.1, and all 23,266 items together make 2 (`ceiling`, `keyShare` in `data/kardashev/config.json`).
Graph: the lines draw themselves when the tab opens.
Exhibit: heavier and larger letters, names and headings in the accent colour (`app/_exhibit.css`). All properties of a thing are told at once.
Bench
- The hands are gone with everything that belonged to them; every item can still be found by bringing things together (checked by a test that plays the whole game). The toolmaker with its portrait and voice is gone too.
- Tips and lines of the guide close after three seconds, or at a right click. The card of a new discovery closes by itself and does not come back with the tab. "Your path" can be hidden. The top bar opens after the mouse has rested there for two seconds (a click opens it at once).
Crew
- Switched off, they walk to the corner, lie down and sleep; switched on, they wake up. The crab no longer stays away after that.
- They do something every 9 to 18 seconds, small things in between. Kip's digging: no dust over the pit, it looks out properly half way, the pit fills in.

## Notes for the player instead of working notes (2026-12-24, fifth round)
- "Careful here" on the added items showed the working note from the data files, in Vietnamese. It now reads "The date is an estimate.", or "This is a guess about the future." for things that do not exist yet (`visibleNote` in `lib/expansion/index.ts`). The notes on the 2,998 first items are as they were. A test keeps working notes and credits out of what the player reads.

## 1,944 drawings made anew (2026-12-24, fourth round)
- The 1,944 items of the batch of 20 December that were poorly drawn each have a drawing of their own now, in line and with depth: near things hide far ones, lines are thick and thin, edges in the shade are dark, materials have their texture. Ids, names, descriptions and recipes are as they were, and so are the other 242 drawings of `data/expansion/craft_art.json`.
- Where they come from: `tools/art-system/craft/` (one function per item; how to change one is in its `README.md`). The old drawings are kept in `old_craft_art.json`; `npx tsx tools/art-system/craft/apply_craft.ts --restore` puts them back.
- `craft_art.json` grows from 1.1 to 5.5 MB (0.2 to 1.3 MB compressed).

## Ground with depth, and a crew that sometimes floats with the pieces (2026-12-24, third round)
- Ground under the crew (`lib/characters/soil.ts`): a real height map. It has bumps, stones, tufts and shells; it can be dug, heaped and dented, loose earth slides, and after a while it settles again. Feet follow the bumps. In streets there is paving.
- Digging: rewritten on that ground. The pit gets deeper stroke by stroke, earth is thrown out and lies beside it, a ridge runs where the crab goes, the feeler looks out half way, the ground swells and bursts at the other end. Where the ground is paved it uses a manhole.
- Land of the background (`rough` in `components/scene3d/places.ts`, land branch in `glsl.ts`): swells, banks, hollows and loose stones close by, drawn with close lines of height and strokes in the shade. Water, paving and hills are as they were.
- Floating (`lib/characters/float.ts`, `air.ts`), about one performance in seven: the balloon (three gulps of air, drifts among the pieces and pushes them by their weight; a point bursts it and it jets about, falls flat and pops back; a flame makes it rise, water makes it sink, fibre clings, living things tickle, energy throws it off; the pointer is wind and a click is a pin), a ride in a soap bubble, slow hops from piece to piece, a swing on a string under a piece, and Orra swimming. Pieces are never pushed into one another or behind a card. Not on phones: no room.
- Pieces on the bench float a little more visibly (6 px instead of 4). They are drawn that way only; where they lie does not change.

## The land in ink and in depth, a crew that stands on it, news about people, an Earth that tells (2026-12-24, second round)
- Background: no more painted blocks. Every place is a line drawing in three dimensions: edges are soft strokes of the pen, surfaces keep the colour of the page, the sky is a star chart. Pixel theme no longer squares it (`components/scene3d/lines.ts`, `glsl.ts`, `looks.ts`).
- Crew, legs: a foot is put down on one spot and stays there until it is lifted; knees follow from that, also in a crouch (`lib/characters/legs.ts`). Footprints and a little dust show where. Nobody is mirrored to walk the other way: a crab goes sideways, the others turn their eyes.
- Crew, place: on the bench they live on the ground of the scenery, between the inventory and the hands, not on the edge of the window, the walls or the ceiling. They only push, carry or climb a piece that lies on the ground or within one jump of it.
- Crew, pace: one of them does one thing about once a minute (50 to 75 s), and what they do because of a find counts too (45 s of quiet before it). In between they blink and look about. A click is always answered. Off by default, not deleted (`LIVELY` in `CharacterStage.tsx`): patrols, hopping while one crafts, things thrown about, shoving pieces, running from the pointer.
- Crew, scenes (`lib/characters/scenes.ts`): the portal is a burrow now: it digs in, the earth rises where it runs, it looks out and climbs out. The rope is a rope (`rope.ts`): it hangs, lies on the ground, is thrown round a piece and pulls it when it is tight. New: a drawing in the sand, a pebble, stars, a nap, a close look, a high five, dust. The older tricks can still be asked for by name but are not on the programme.
- World news: more than half of it is about people: 152 stories of humanity with their year and the Kardashev scale of that moment, a line for every hundredth of the scale, and what people can do with the thing just made (218 written, the rest by kind). 27 more world events. Files: `data/news/humanity.json`, `can.json`, `templates.json`; code `lib/news/people.ts`.
- Major news in the middle of the screen: 43 great inventions and 13 lines of the scale (`data/news/canon.json`, `components/news/MajorNews.tsx`). It waits until nothing else has the screen, stays 11 s, stops while pointed at, closes at a click.
- Earth: coming closer opens a panel at the right with the world of that year: people, kinds of humans, life expectancy, power per person, largest city, air, sea, people ever born; a fact at a time (108, about daily life when close to the ground); 61 animals that were alive then and are gone; five that nearly are. It follows the bar of time. On phones it opens with a button. `data/earth/story.json`, `lib/kardashev/story.ts`, `components/kardashev/EarthStory.tsx`.

## A bench that starts empty, a land that grows with you, and a crew that says hello (2026-12-24)
- First minutes: the bench starts blank with one sentence to follow. Everything else comes in one at a time as things are found: the land (1), the crab (2), hands (3), reading about a piece (4), the title bar (5), news (6), reactions (7), the path (9), filters (11), and so on (`lib/sandbox/stages.ts`). The first two later stages open after 10 and 30 finds instead of 39 and 91 (`TIER_NEED_AT_MOST` in `lib/engine.ts`): most right ideas of a beginner used to be refused as "too early".
- Stuck: no hint button and no levels. After a while without progress the next step appears by itself above the middle: the pieces, or the piece and the technique, never the result (`lib/sandbox/nextStep.ts`, `components/sandbox/`).
- Crew: each of the three introduces itself once, large, with everything else dark, at least 90 s apart (`components/characters/CrewIntro.tsx`). Movement: feet stay where they are put down, the body rides on its own steps, arms swing, tail, feeler and tentacles trail, turns take their time (`physics.ts`). In the reading tabs they stay away except for that tab's own tricks. Tricks that take the whole screen wait until the player has been still for 25 s. They rest where there is nothing to press, and no longer fold the player's tools away, answer the player's questions or ask to play on the bench (that is a switch in their settings).
- News: one running band at the foot of the page.
- Background: eleven places in 3D, drawn in ink, in the manner and the light of every theme (`components/scene3d/`). Animals run off when touched. What the player makes stands there from then on: spears, a net, a shelter, a fire with people round it, a garden, a windmill (`marks.ts`). The `3D` button in the scene picker goes back to the flat drawing.
- Background, reflections: the electric city has a wet street that mirrors its signs and windows, the factory yard damp cobbles, the last city its towers in the canal (`mirror` in `components/scene3d/glsl.ts`, `wet` per place in `places.ts`). The programs of the background are compiled beside the game instead of in one long pause; the Earth is loaded 12 s after entry, not in the first seconds.
- Timeline: walls with real relief, windows set back in their frames, a colour for every house, wet streets with lamp light, far hills, walkers, herds, caravans.
- Laboratory: the stone is in the picture. It takes the heat that is set, glows, cracks or changes.
- Fewer interruptions: the full-screen reveal is kept for the first find and the great ones; other finds light up a card over the bench. No title card when a tab is opened. A question folds when the next step comes up. The narrator is silent until it is turned on in Help. The Whispers page (silhouettes of what could be made) is gone with the other hints.
- One voice at a time for newcomers: the card about new hands waits while the guide speaks of hands, on phones the guide is silent while the bench answers, rare and hidden finds are no longer announced twice, and "too early" says what to do. A tapped piece that got nowhere with the one thing on the ground is tried with the next tap.
- Phones: undo, clear and sound are no longer hidden under the open row of hands.
- Switched off: Museum, Trade, Scenarios, Visitors, and Minimum Path, which no button led to any more though it was announced and set as a daily goal (`SWITCHED_OFF` in `lib/unlocks/registry.ts`; take a name out to have it back). Goals, secrets and daily tasks that need them are off the lists too (`lib/retention/offered.ts`). Saves keep everything.
- Pixel theme: Jersey 10 for labels and numbers (narrower and clearer than Silkscreen, which stays on the title), so nothing is pushed off its button any more. The font is in `public/fonts` with its licence.
- Fixed: the background went blank after about 15 finds (every item model took a WebGL context and never gave it back; the browser then killed the oldest); a lost context now comes back. On phones a new game showed no pieces at all, the title bar ran over its edge and a question covered the bench. With the crew off, the Graph, Archive and Timeline could stay blank. The title bar ran off the screen in later eras. The Collection drawer jumped and lost its tabs.

## A longer road of time that matches its years, and a graph with every point of light (2026-12-23)
- Timeline: only the great finds everybody knows stand beside the road, found or not: 186 of them, chosen by hand in `data/timeline/vital.json`. Everything else is in the Graph and the Archive. What is not found yet is a veiled frame with a year and no name. The road is about 6 to 7 km long and grows with every line in that file. Signs further away are drawn larger.
- Timeline: new picture. Bevelled edges and rounder shapes close by, leaves on the trees, grass and flowers; physically based materials (brick, stone, tiles, wood, plaster, metal, car paint) with relief; rooms behind the windows; glass one can see through (cars, glass hall, domes); soft shadows of the sun; lamps that light what stands by them; seeds, leaves, fireflies, snow, smoke; bloom, sun shafts, depth of field and colour grading that follows the year (`materials.ts`, `film.ts`). It steps down by itself on slow machines and comes back when there is time.
- Timeline: 56 backgrounds and about 100 kinds of buildings, trees, lamps and vehicles, each with its own first and last year (`periods.ts`, `scenery.ts`). Climate, ground, road surface, light and smoke change with the year. The years after 2030 are guesses and say so.
- Graph: a button shows everything still to be found as nameless points, without lines. Every age has its own colour; finds are small lit solids on stems over a slowly turning disc of dust.
- Graph, Timeline, Earth: the headings make room when the top bar slides in.

## Earth down to the streets, a bar of time, Graph and Timeline in 3D (2026-12-23)
- Earth: zoom goes on to about 1.4 km above the ground. Forests, fields, rivers, roads, farms, towns and towers appear where the land allows and as the player's scale brings them. No people or animals are drawn.
- Earth: a bar at the bottom travels back through the player's own history (never forward) with the year in large letters and a list of what did not exist yet. Before electricity every lamp is out.
- Graph: a disc in space, oldest finds in the middle. From afar only the finds; crafting lines appear near the eye. A click traces what a find is made of (orange) and what it leads to (pale).
- Timeline: a road through time, from ice to fields, towns, lamps and towers. Finds stand beside it at their recorded date; unfound items are unnamed posts. Without WebGL the cards stand in order as a plain page.
- Removed: the old flat graph and rail with their styles, and the vertical ruler of the Earth tab.

## 2.5D: every round thing is round, fewer wrong kinds (2026-12-23)
- Kind of thing (`lib/form3d.ts`): a description only counts up to its first "about / running / between ...", an activity ("Keeping the best seed") has no solid of its own, and two-word names win over their last word (fuel cell, dust bowl, Archimedes screw). Stardew Valley is no longer a box, Alexander Graham Bell no longer a bell.
- Round things (`lib/plate3d.ts`): long bodies lying down turn about their long axis (torpedo, bacterium); each bead, can, cup or berry is turned on its own; ovals drawn as rims are level circles.
- 2D: seven drawings without a usable outline redrawn (`tools/art-system/tidy.ts`): Bacterium, Vibrio Cholerae, Scrambled Eggs, Vanilla bean, Carved Clay Vessel, Near-Earth object, Toilet Plunger. The library's pill lies level, so new pills turn round too.
- Measured on all 12,226 items in Chrome: 592 of 592 round things have a turned body (572 of 637 before), no model fails, all drawings valid and different.

## Crew: 53 screen tricks, and nothing out of thin air (2026-12-23)
- Tricks (`lib/characters/tricks.ts`, drawn by `stagecraft.ts`): 53 of them. 26 work on any tab (out at one side and in at the other, through the floor, zip line, skipping rope, bowling the others over, a corner of the screen peeled back), the rest belong to a tab or to the Inspect panel. They only draw: no craft is made, no button is pressed, no layout is changed. None starts behind a tab's title card. Off switch: Crew settings, "Screen tricks".
- Really stuck: in nine of them the creature stays stuck (floor, bubble, edge of the screen, a piece, a card, threads, stone, a painting, the Earth) until the player has clicked it free. After about 15 s it gets out by itself.
- Jumps: a jump out of a flight or a swing carries on with the speed it had, instead of stopping in the air to crouch. A creature that turns over turns about its middle. The jump into and out of the Inspect model follows the same rule, and it comes down where it is seen to land.
- Shakes and leans of the screen are swings that die away, without corners.
- Ropes, threads and the pocket hole come from the claw. Hazards (fire, water, spikes ...) are thrown on the floor by one of the crew; they used to appear in the middle of the page.
- Small, big and copied creatures stand with their feet on the ground. A shape changed for a trick is given back at its end. One that stops or walks in the air keeps itself up with its rotor, on the bench too. Speech goes over the head, no longer over the legs.

## Crew: one skeleton, real jumps, things from the shell, twelve new acts (2026-12-23)
- Faces: the two-eyed and red-lidded pictures laid over a one-eyed crab are gone. Kip and Vex have lids in their own eye, Orra her own eyes and mouth (`CharacterRig`, `_characters.css`). Painted hands and tools beside the body are gone too.
- Things in the claw come out from behind the shell and go back there (`lib/characters/hands.ts`), also when a clip is cut short. A creature that holds a real bench piece never holds a drawn one as well.
- Skeleton: head, arms and feeler hang from the body, so nothing is left behind in a squash or a lean. A blink is a lid. Each leg steps on its own, only as fast as the ground goes by. Somersaults are exactly 360° (Kip turned 414°, Vex 504°, and snapped back).
- Off the ground: one gravity for every jump and fall, with a crouch, a landing, dust and a shadow (`lib/characters/leap.ts`). No more sliding through the air or standing above an item. Flying needs the rotor on the feeler.
- New acts (`lib/characters/acts.ts`): bulldoze an item, carry it on the back, run into a button (it shakes, it is not pressed), fall off the ceiling, hide in the shell, end up belly up, bubbles, claw dance, pinch the pointer. Walking into a piece now shoves it aside, never into another piece (that would be a craft).
- Earth tab (branch `feature/kardashev-earth`): walk on the globe and get carried when the player turns it, drift among the planets, stomp over the land. It only reads that tab (`lib/characters/world/earth.ts`); without it these acts never run.

## 2.5D models with real volume (2026-12-23)
- One rule for every drawing, authored or made while playing (`lib/plate3d.ts`, `lib/form3d.ts`): every stroke has thickness, hairline drawings included; depth follows what the thing is (box, flat, round, other), read from its name, then its description, then its visual family; round things are turned about their axis, with hoops, meridians and their details on the surface; one-layer drawings have inner parts brought forward.
- Checked on all 12,226 items in Chrome: every model builds. No item is without thickness any more (1,112 before). 572 of 637 round things are fully round; the other 65 have no usable outline and get ordinary thickness. Median depth to width: round 0.73, box 0.36, other 0.22, flat 0.13 (0.15 for all before).
- 2D drawings were unchanged in this step.

## Fixes found by playing on localhost (2026-12-23)
- Totals count every item: progress and "N / total" said 2,982 / 2,998 and could reach 409%.
- Inventory: long lists (a filter, an era, Show all) are drawn 240 at a time, name matches first. With almost everything found, filtering "Engineering" drew thousands of tiles and the next click took 8.7 s; now 0.6 s.
- First-time guide and Help panels: readable on the light theme (they used two colour variables that do not exist).
- Title screen: no more white "?" painted over the G.
- Known: Timeline takes about 11 s to open when all 12,000 items are found.

## Every item: text, four ways to craft, art check (2026-12-23)
- Text: 11,383 items that had a template or "not yet sourced" sentence now have a written one (`tools/item-text`, output `data/expansion/item_text.json`). The 1,301 items that do not exist yet carry a line starting with "Prediction:". Written by Claude and from WordNet 3.1, not checked against official sources.
- Recipes: 17,351 added so that every item except the four starting resources (Stone, Wood, Bone, Fibre) has at least four ways in, and every item can be reached (3,090 could not before). Matched by meaning (`tools/item-recipes`), provisional. Existing recipes, ids and dates are unchanged; base items use base items only.
- Art: 33 craft portraits redrawn (11 pairs were identical), and drawings that ran past the frame fitted (`tools/art-system/tidy.ts`). All 12,226 drawings are different and valid, and all build a 2.5D model.
- Tests: three more checks in `lib/expansion/__tests__/expansion.test.ts` and `fillRoutes` in the sandbox fixture test.

## New art system: the noun decides the drawing, with depth (2026-12-23)
- 3,223 items that were not drawn individually are redrawn: 1,155 placeholder boxes, 300 word-hash drawings, 153 drawings overwritten on 22/12 (originals restored), 1,615 kit-assembled ones. Ids, recipes and texts unchanged. Undo: `tools/art-system/apply.ts --restore`.
- Items created while playing use the same system (`lib/ai-gen/art/system/paint.ts`) instead of the word-hash grammar, which is retired. An optional AI artist (`AI_GEN_ARTIST_ENABLED`) is off and has never run against the live API.
- New items: about 20,000 ordinary words are known through their nearest kind (`data/art-thesaurus.json`, from WordNet 3.1); a material in the name shows as a motif (masonry, icicles, rivets, paper ribs); another thing in the name appears small and faint behind; an unknown name is drawn as the kind of thing its description states. Gemini is now asked for that one-sentence description, used for the drawing only and not stored.
- Fix: `lib/plate3d.ts` dropped strokes from the 2.5D model when a drawing was enlarged by its transform.
- Fix: grammar ids g1000 to g1580 had no 2.5D archetype (`legacyFamilyOf`).
## The scale runs the game, and a whole solar system (2026-12-23)
- **Milestones**: at every 0.1 of the scale the game gives a few essentials the player does not hold yet (`data/kardashev/rules.json`; a step without a list chooses three by itself, so it never runs out).
- **Year lock**: a civilization cannot make things from too far ahead of it. At 0.1, nothing made after 2000 BCE. The refusal says when it opens; the pair is remembered. Checked with the real engine: 12,223 of 12,225 items can still be made, only the two reserved ones stay closed, and a player who goes straight for the major inventions is never stopped by the date.
- **Type II**: the Dyson sphere and the Type II civilization cannot be made by hand; they come by themselves at 2.0. With today's items the ceiling is 0.96. Nothing in the formula stops at 1 or 2: more future items raise it.
- The item "Kardashev Type III civilization" is removed (`data/expansion/removed.json`; the catalogue files are untouched, nothing was made from it). The game now has 12,225 items.
- K starts at 0 (was 0.1), and in each era the major inventions carry 70% of its slice, so the number follows the eras even for a player who skips most items.
- **Year**: every point of the scale has a year. Up to today it is read off history; past it, it is a forecast from energy use growing 0.95% a year (worked out from Zhang et al., Scientific Reports 13:11305, 2023): about 2700 for Type I, about 5100 for Type II. [Estimate]
- **Solar system** (`components/kardashev/solar.ts`, `worlds.ts`): the Sun with a moving corona, eight planets, Ceres and Pluto, 19 moons, Saturn's and Uranus' rings with their shadows, 4,800 rocks and 26,000 grains in two belts and Jupiter's Trojans, dust mist, a comet, the Milky Way. All of it turns and orbits. Sizes and distances are squeezed; order, tilts and directions are real. From 1 to 2 it fills with city lights, ships, a Dyson swarm, a shell built panel by panel and a ringworld.
- **Moving through it** (`rig.ts`): one smooth zoom from 40 km across to 26 billion, towards whatever is under the hand; a flick keeps turning; click a world to fly there, double-click or 0 to come home; click a mark on the Earth to open that item. The picture's resolution follows the graphics card's own clock, up to 4K.
- **The whole game is lighter**: the drifting backdrop wrote its position on `<html>` every frame, so the browser restyled every element on the page each time. It is now written on the two layers that use it (`lib/camera.ts`, `components/fx/Cursor.tsx`): 13.6 ms of style work per frame down to 1.0, same picture. The backdrop also stops while the Earth tab covers it.
- The ruler reaches Type II and can be held in both directions: the past as it was, the future as it may be. Names of things not yet found are never shown.
- Planet and Moon photographs: Solar System Scope, CC BY 4.0, credited in the tab, on the Method page and in `public/kardashev/README.md`.

## Earth tab: the Kardashev scale, and one Earth for the whole game (2026-12-23)
- New **Earth** tab (opens after 3 discoveries; the tab itself shows the number). The player's progress as a world and a number, with no buttons: drag to turn, scroll to zoom from the solar system to the ground (x0.0016 to x500), hold the ruler on the right to look back at earlier worlds. Drawn at 3840 px on the long side; a slow computer drops while the picture moves and is redrawn in 4K when it rests.
- The scale (`lib/kardashev`): K = (log10 P - 6) / 10. Each era owns the slice of the scale the real world climbed in it; inside an era the slice is shared by weight = energy role x key technology x reach (`weigh.ts`), so fire is worth about 290 times a pair of socks. All real-world items = 0.73. Future items go past it: 0.96 with today's 1,287, and the ceiling rises by itself as items are added. No code change is needed for new items; `data/kardashev/config.json` holds every number and per-item overrides. The era values are estimates (sources named in the file, exact figures still to be checked).
- The world follows the items: ice sheets, camp fires, farms, cities, night lights, air routes and satellites come from the eras; nine structures (space elevator, orbital ring, Dyson sphere...) appear when their item is made and are then built up by the scale (a Dyson sphere is finished at Type II).
- **The old globe is gone** (`lib/world/gl.ts`, `lib/world/soft.ts`). A major invention is now revealed on the player's own Earth, with what it added to the scale on its card. Timing, markers, the queue, skipping and the Full/Quick/Off setting are unchanged. Without WebGL a plain disc stands in.
- The Museum's dotted globe and the flat origin maps are not touched. `/earth` (the older asset framework) is not touched.
- Below about 10 km the ground is procedural: plausible, not real geography. Planet sizes and distances are compressed.

## Stuck hint on the bench (2026-12-08)
- Merging: after 15 s with nothing new, a line of text in the bench foot (no box, fades after 5 s) suggests pieces to put together ("How about trying Wood and Stone?"), from the era the player has reached (else the nearest earlier one). 36 phrasings, no immediate repeats; a new suggestion every 15 s while still stuck; gone at once on anything new. The result is never named.
- Silent during the first-time guide, panels, other views, a hidden browser tab and Civilization. Delay: `STUCK_HINT_MS` in `lib/sandbox/stuckHint.ts`.

## Crew plays with the screen; far fewer dead-end crafts (2026-12-07)
- Craft: a pair with no recipe now reacts by what the two pieces are made of (stone + wood gives Wood Shavings, fibre + fire gives Blaze…). The by-product is a held state, outside the archive and the counts, and feeds 2,344 new alternative routes (898 early-game merges, 1,446 from by-products). Recipes still win; depth and the 101-step path are unchanged; Civilization keeps the old behaviour (`reactions` engine option off). Measured on all 2,959 items: 54.8% of pairs now give something (was 5-10%); in the early game (tiers olduvai + middle + primitives) 74-82%.
- Crew: Kip, Vex and Orra wander up to bench pieces, marked buttons and hazards. 1,059 interactions (17 item classes, 8 hazards, 2 button kinds x 3 characters, 115 clip sequences): soft things get knocked or tossed, hard things patted or measured, hot things burn, wet things splash; a creature that touches fire runs off alight. Annoying moves may end in an apology line.
- Pieces are shoved with the Workbench's own physics (`BenchHandle.nudge`). Buttons are pressed only if marked `data-crew-press` (QuestionCard answers, the technique rail toggle), re-checked at press time, never reset/delete/buy (`ui.pressSafeButton` on the allowlist).
- Settings: "Play with the screen" and "Press harmless buttons". Off in Civilization (its tab, the legacy variant and `data-crew-skip`), off with reduced motion.
- Whole game, in time order: `tools/crew/gen-era-routes.ts` adds 5,023 more routes (origins -> simulation, 2,189 items): a relative of one ingredient (same category and a shared specific tag, never from a later era, never shallower or cheaper) or a reaction by-product. 3,172 reached the game; recipes 6,411 -> 9,583. Coverage unchanged at 54.8% of pairs because routes only claim pairs that already reacted.
- Versatile by-products: 87 generic held states (`data/crew/versatile.json`: Scrap, Bundle, Binding, Mix, Sheet…) that fill every material-class pair still empty, each limited to an era window so nothing appears before its time. `tools/crew/gen-versatile-routes.ts` adds 30,567 routes that use them as ingredients; era routes regenerated (23,051). Route JSON ~6.1 MB raw (~371 KB gzip). Pair coverage measured at 54.9% (45.1% give nothing; early game 74-95%, 2,959 nodes, no new nodes). Depth, the 101-step minimum path and one-pair-one-answer are unchanged (`routes.crew.test.ts`).
- Crew leaves hazards about (campfire, puddle, ice, spark, spikes, mud, wind, smoke: one at a time, fading after ~28 s) and visits them. Marked buttons added to Decipher and Alien Archaeology answer chips, Escape Room and Minimum Path hint buttons.
- New discoveries: Levallois Core (Handaxe + Stone, hammer) and Bone Point (Bone + Quarry, grind) published through the verified-content pipeline (2,961 nodes) with Wikipedia sources and a hand-drawn plate each. Facts were drafted from the cited pages and approved by the project owner on 08/12/2026 (no outside editor). A second batch added Red Ochre (Flake Tool + Stone, grind), Plant Resin (Handaxe + Wood, cut) and, from them, Ochre and Gum Adhesive (Plant Resin + Red Ochre, press): 2,964 nodes. Birch Bark and Birch Bark Tar stay unpublished: no edged tool + Wood pairing is left that no other recipe already uses.
- New discoveries, third batch: 106 drafts from Wikipedia pages were approved by the project owner on 08/12/2026 (no outside editor), but only 34 got a route that is both logical and valid and were published (2,998 route nodes in this batch's validation): Grape (Hoe + Plant, dig), Sandal (Cordage + Thatch, twist), Digging Stick, Quern-stone, Fishing Net, Basket, Flax Fibre, Linen, Granary, Dolmen, Stone Circle, Ishango Bone, Papyrus, Cylinder Seal, Sail, Malachite, Lapis Lazuli, Obsidian Mirror, Cairn, Tally Stick, Sewing Needle, Tent, Oar, Spoon, Salt, Comb, Road, Venus Figurine, Divje Babe Flute, Sundial, Mortar and Pestle, Spindle Whorl, Ard Plough, Boomerang. The other 72 stay blocked. The recipe grammar gained family-specific rules (`ALT_RULES` in tools/content/causal.py: crops, drinks, textiles) and `plant` is no longer review-only, but (the recipe grammar covers physical crafts only, and raw materials such as milk, water or grain are not in the game, so foods, drinks, crops, fabrics and writing have no logical route; three-ingredient routes were refused because they would sit inside another recipe). Their drawings are simple generated plates. Pair coverage 55.0%.
- Not done (earlier note, partly superseded above): more new discovery nodes. They need sourced evidence through the verified-content pipeline (tools/verified_content.py), which this change does not fake.

## Merchant, lantern posts, deer on the move, perched birds, hunter and smith (2026-12-07)
- Gemini green-screen sheets (merchant + donkey, lantern post, deer, bird on a twig) cut by `tools/civ-frames/build_gemini.py`. The old slice script used the wrong grids: the real ones are 6x6 (merchant), 4x4 (lantern), 8x8 (deer/bird). Sheet corners carry a Gemini watermark, so those frames are left out.
- Visiting trader now talks and offers wares beside his donkey (6-frame strip, all three views).
- Lantern posts at the front corner of finished market, well, assembly and gatehouse: calm by day, flickering lit lamp at dusk (all three views).
- Ambient deer cross the grass now and then: walk, stop and look up, then run (grass only, never in fog of war, not in winter). A bird on a twig hops and looks around on a few grass tiles. New test `components/civworld/__tests__/critters.test.ts`.
- Realistic villager art only: the hunter (g18: idle, walk, carrying game, drawing the bow) and the smith/toolmaker (g11: idle, walk, forging at the anvil) have their own clips.
- Gemini's layout JSON listed 8 columns for sheets that really have 10 (g10, g11) so its frame numbers were not used as given; clips were chosen by looking at each frame.
- Left out: fisher (g10, the game has no fishing), women sets (g13/g22/g24: their sheets duplicate each other and have no SE walk clip), Gemini sheets 06 and 08 (grid is uneven and the frames have captions burned in), torches (g25).

## Realistic villagers option and deer sprites (2026-12-07)
- Settings > "Villager art": Blocky (default, voxel villagers that match the concept picture) or Realistic (semi-realistic adult villagers from sheets g17/g21/g23 with the same clips, the elder from g14 and children from g16). Not mixed on purpose: one style at a time.
- Hunting game is now the animated grazing deer from the new sheet in all three views (3D keeps the deer still, in its first frame).
- Left out: trader with donkey (g15, the frames are split across cells), women (g13/g22/g24), hunter, smith and fisher sets (clip orders not verified), bird perch and torch frames, lantern post, deer walking and running frames.

## Rippling water, swaying trees and ambient animals (2026-12-07)
- Water and shore foam are 8-frame animations (repainted about 4 times a second) in 3D, diorama and classic.
- Trees, bushes, flowers and reeds have 8 sway frames from the sheets (each variant starts on a different frame); the 3D wind shader still sways them as well.
- New `critters.ts`: butterflies over the grass, birds crossing the sky, fish jumping in the river (day only for butterflies and birds, none of the first two in winter, nothing under fog of war). Pure function of the clock, drawn in all three views, off with reduced motion and on low quality.
- Not done: the lantern post (its sheet frames carry a grass plot that does not fit on roads) and the realistic character set (left out on purpose, one character style only).

## Animated buildings and night variants (2026-12-07)
- Sprites can now be frame strips (`anim_<key>.png`, listed under `anims` in the manifest): campfire (10 frames), market awning, watermill wheel, well bucket, pier boat, house and barn doors, gatehouse, ripe wheat, assembly banner and kiln fire. Frames follow the clock in all three views; reduced motion shows frame 0.
- Houses, hut, workshop, forge, market, well, barn, farm and mill switch to their lit night picture after dusk (brightened so the existing night tint does not darken them twice).
- Still not animated: ground water tiles (baked into the ground layer), tree and bush frames (the wind shader sways them), animals, lantern post.

## All Civilisation art replaced by the new AI sheets (2026-12-07)
- Ground (grass, dirt, sand, cobble, water, shore foam, cliff edges), trees (spruce, broadleaf, fruit, autumn, winter), bushes, flowers, reeds, rocks, fire and smoke, piles, stump, pier, bridge, channel, fence, rack, farm stages and every building (hut, house, barn, workshop, granary, forge, market, well, assembly, kiln, records hall, gatehouse, watermill, orchard) with its foundation / frame / finished stages now come from the new sheets, so all three views share the miniature-diorama look of the reference picture. Sprite keys are unchanged, so no renderer code changed.
- `tools/civ-frames/build_iso.py` rebuilds those sprites from the cleaned sheets: it squashes the AI ground tiles (steeper than the game's 2:1 grid) onto the grid, fixes tile anchors, removes pink fringes, snows the winter spruce, greys the smoke and lays the old foam shape over the new water.
- Not used yet: night-lit building variants, wind/door/boat/well-bucket animation frames, B-style characters (kept out on purpose so only one character style appears), animals.

## Animated villagers from the new AI sheets (2026-12-07)
- Villagers now play real frame animation from sheets g01-g03 (192 frames, `public/assets/civ-frames`, cut by `tools/civ-frames/clean_sheets.py`): idle, walk (driven by distance so feet do not slide), carry wood / stone / food, chop, mine, gather, sow, cook, build, eat, hungry, tired and sleep, with a front (se) and back (ne) view mirrored for the other sides. Works in 3D, diorama and classic; the painted v4 figures stay as a fallback while the sheets load.
- The sheets are palette-reduced (372 KB). Elders and other roles use the same villager for now.
- Not yet: tiles, trees, buildings and props from the other 37 sheets (the sheet numbers in the zip do not match its manifest, so each needs a visual mapping).

## Particles and wind in all three views (2026-12-07)
- New shared particle layer (`components/civworld/fx.ts`): falling leaves in autumn, petals in spring, a few green leaves in summer, campfire embers, dust (snow in winter) behind walking villagers, wood and stone chips while chopping, mining and building, glints on the river and drifting pollen. Everything is a pure function of the clock (nothing saved), off with reduced motion and capped by the quality setting.
- 3D view draws them as tumbling instanced quads (day-night tinted, additive embers and glints); diorama and classic draw the same particles on the canvas.
- 3D painted trees and bushes now sway in the wind (vertex shader, each tree on its own phase, foot planted).
- Not in this change: the 35 AI sheets (the zip held only the instructions and slicer, no images).

## Painted v4 art in 3D and classic views, one character style, stronger gloss (2026-12-07)
- 3D view: ground, water, trees, bushes, rocks, buildings, storage piles, fire, pier, villagers, children and trader now use the v4 sprites as lit billboards (day/night tint, shadows, fog of war, picking and seasons kept). Classic view paints the same ground and sprites. Settings > "Painted art" turns it off (low-poly and old pixel art return); the 3D models remain the per-object fallback while sprites load.
- Every adult villager now uses the painted character set (elder, hunter, toolmaker, Ivo), so no blocky voxel figures are mixed with painted ones in any view; work shows as bobbing.
- Gloss: stronger sprite highlights and colour boost, sheen on the painted ground, glossier water and ground materials in 3D.
- Contact shadows under villagers, children and the trader in 3D, so figures stand on the ground instead of floating.
- No change to simulation or saves.

## Civilisation sprites v4 (2026-12-07)
- Art: the 12 Civilisation sheets in `public/assets/visual-reference/civilisation/` are replaced by the v4 set (4096 px wide). `tools/civ-iso/build.py` was rewritten for the new layouts (cells and boxes are declared per sprite) and now cuts 177 sprites into `public/assets/civ-iso` (about 5 MB after 256-colour quantising); `--contact` writes a review sheet.
- Diorama view: real 3D-looking ground tiles (grass x5, dirt, sand, water, cobble, cliff edges on the map border, shore foam), flowers, reeds, snow piles, leaf piles and puddles, winter/autumn/fruit trees, house in 3 stages, pier, painted smoke, two-frame walk/chop/crouch/sow/harvest/cook/sleep animation, new portraits and NPCs, 8 cobble and 2 bridge and 2 channel variants.
- No change to simulation, saves or data. The default 3D (WebGL) view is untouched; the new art shows in Settings > Map style > Diorama.

## Visual redesign v3 round 3: real 3D, new buildings, roles, gloss (2026-12-06)
- Civilisation: real 3D map view (default) with shadows, day/night, seasons, procedural animation and picking; automatic fallback to the diorama. Settings: map style 3D, warm colour grade, subtle gloss.
- Game: orchard, irrigation channel, footbridge, watermill and gatehouse (unlocked by discoveries); villager roles (hunter, toolmaker, builder, gatherer, elder); children shown and growing. Saves stay compatible.
- Merge: family palette tints the item glow. Limits: `docs/visual-redesign/IMPLEMENTATION.md` section 6.

## Visual redesign v3: isometric diorama + 40 material families (2026-12-06)
- Civilisation: new default "Diorama" map style, a warm painterly isometric view (2:1 projection) of the same simulation, with sprites cut from the v3 bundle (`public/assets/civ-iso`, rebuilt by `tools/civ-iso/build.py`). Settings > Map style switches back to "Classic". Placement, pathing, saves and the 32 px grid are unchanged.
- Merge: every item is classified into exactly one of 40 visual families (`lib/families`); the exhibit panel shows the family, its palette and a blueprint backdrop. Items keep their own SVG; the family sheet is only a fallback for missing or invalid art.
- No change to item ids, recipes, saves or discovery data. Details, evidence and known limits: `docs/visual-redesign/IMPLEMENTATION.md`.

## Quiz Studio: Obstacle Survival + Swarm Survival fixes (2026-10-20)
- Added: Obstacle Survival (game 3) — server-authoritative co-op/relay obstacle course with 4 maps, 12 hazards, 5 roles, quiz barriers, perk shop, projector screen, practice mode, migration 009 (+ down). See `docs/obstacle-survival/`. Not yet applied to any hosted database.
- Fixed (Swarm Survival SW-01..04, SW-08, SW-09): worker secret must be ≥32 chars in production; Postgres TLS always verified (optional `SWARM_PG_CA_PEM`); `/metrics` closed in production unless a token is set; worker URL is an https origin; teacher preflight probes worker health and migration 008; seat-token storage fallback. Details in `docs/swarm-survival/DEPLOYMENT.md`.

## Quiz Studio: online Tower Defense + projector repairs (2026-10-20)
- Projector games (commit ae17247): preflight can no longer launch from a stale preview; question time follows the real question formats; modifiers are an explicit allow-list (Secret Wager and Steal on the four wallet games, everything else refused with a reason); committed answers are reconciled before any command; the seed no longer reaches the browser; team names are checked for blanks and duplicates; taglines rewritten as plain objectives; aria fixes. Needs migration 006.
- Tower Defense (commits 1c0a87a, 7950676 and later): an online game where each student plays on their own device. Co-op (1 squad, 1–5) or competitive (2–4 squads, max 20). Includes 6 towers × 3 levels with branches, 5 roles, 8 enemies, 3 maps with 3 bosses, synchronized or independent questions, and points as the only currency. Also a teacher console, a projector link, results with a learning review, and offline practice. The engine is deterministic and the server is authoritative (no timers, catch-up on request). Needs migration 007. Status and evidence: `docs/TD_IMPLEMENTATION_STATUS.md`.

## Quiz Studio Phase 2 stabilisation (2026-10-19)
- Fixed: guests/room players could not load uploaded media; CSP blocked uploaded media and YouTube/Vimeo embeds; uploads >4.5 MB impossible on Vercel and 25 MiB vs 20 MB mismatch; published-quiz media was scheduled for deletion; draft not reopened on reload; two flaky ModeHub tests; quiz lint errors.
- Added: migration 005, signed direct upload with server-side verification, Playwright suites, DB tests.

# Changelog

Shared by both editions: `evolution-sandbox/` (single file, canonical data and
tools) and `evolution-sandbox-next/` (Next.js).

## Quiz Studio 160 upgrade
- 6-step quiz wizard, new question scoring (multi-correct, partial credit, speed bonus), media, import/export, library, learning review, host tools, reports, collectibles, safety/privacy. See docs/QUIZ_STUDIO_160_LEDGER.md. Requires migration 004 for full features.

## 1.15.0 — 30 September 2026 (unreleased)

### 18 October 2026 — Quiz Studio redesign, scroll fix, no-email quiz creation
Quiz Studio only (`/quiz/**`); the game, museum and every other mode are untouched. Full ledger and the one optional Supabase setting: `docs/QUIZ-STUDIO-REDESIGN.md`.
- **Scroll bug fixed.** The game's design system locks `html`/`body` to the viewport (`overflow:hidden`); Quiz Studio is a normal document, so everything below the first screen was clipped. `app/quiz/quiz.css` now hands scrolling back to the document while a `.qz` tree is mounted (`html:has(.qz)`), and the game's lock returns on navigation.
- **Create a Quiz opens the editor immediately** — no sign-in, no email, no checkbox. Drafts are saved on the device (`lib/quiz/local-drafts.ts`) and, when the quiz service offers guest (anonymous) sessions, silently online too. Nothing is deleted without an explicit action; "Save Online" in My Quizzes migrates device drafts explicitly.
- New comic-arcade design system (scoped to `.qz`), self-hosted fonts, six original face-free SVG scenes (`public/quiz/art/`, generator in `tools/quiz-art/`), no slogans.
- New pages/components: Game Modes (`/quiz/modes`), question navigator + Preview in the editor (real player component and grader), Drafts/Published tabs, search + sort, skeletons, empty/error states.

### 15 October 2026 — Expansion items wired into the modes
Minimum Path (+144 missions, 1917-item atlas), Archaeology (588 templates), Survival (171 finds), Escape Room (40 generated rooms + picker); adapter policies opened for those modes; public item counts updated to 1,917. One command for future items: `python3 tools/expansion/sync_modes.py` (guarded by `modeCoverage.test.ts`).

### 15 October 2026 — Expansion 1,000 (branch `expansion-1000-beta`; drafts only, NOT shipped)
999 loader-ignored draft nodes (1 quarantined duplicate), a hand-drawn plate for each (`tools/expansion/art/**`, `data/expansion/art_exp26.json`), a preview-only overlay tool (`tools/expansion/preview_install.py`, refuses main/production) and regression tests (`tools/tests/test_expansion_exp26.py`). Nothing is approved, merged into `data/db.json`, or wired into a mode; the 918 shipped nodes are untouched. Counts: `docs/EXPANSION_1000_STATUS.md`.

### 14 October 2026 — Resource Visual Lab (development prototype; NOT shipped)
Local-only workbench that has a local Ollama `qwen3:14b` design JSON "plate specs" for 100 resources that are not in the catalogue, compiles them with a closed library of 38 procedural
components into the existing plate SVG grammar, and renders them through the real `Plate3D`. Dev-gated (`VISUAL_LAB` + `ENABLE_DEV_TOOLS`, never Vercel/production, loopback host); Ollama must be loopback;
model output is validated data, never executed. New: `lib/devlab/**`, `components/devlab/**`, `app/admin/visual-lab`, `app/api/dev/visual-lab`, `tools/devlab/**`, `dev-data/visual-lab/dataset.json`,
`.vercelignore`, `npm run lab:*` scripts, `docs/RESOURCE_VISUAL_SYSTEM_AUDIT.md`, `docs/RESOURCE_VISUAL_LAB*.md`. No change to recipes, unlock/chronology logic, existing art, catalogue data or renderers.
Model generation results come from the owner's local run (`npm run lab:generate`); until then `docs/RESOURCE_VISUAL_LAB_REPORT.md` reports zero generated.

### 14 October 2026 — Logic-First V3, Phase 2 (live discovery sidecar; everything OFF by default)
A server sidecar (`lib/server/creative/*`, `db/migrations/001–004`) that can ONLY propose an alternative route to an
already-verified item. Order of gates: release pin → canonical recipe first → deterministic impossibility filter →
bounded verified target pool → feature flags → negative cache → per-actor quota → global compute dedup → atomic budget
reservation (default cap 0 USD) → one model call → strict parse → judge → independent validator → PRIVATE proposal.
Nothing is live until the owner approves it, exports an immutable release (SHA-256 manifest) and activates it; rollback
is a pointer swap. New: asset pipeline (leases, GLB validation, human review, manifest), mode packets for 8 modes
(model supplies item ids from a server pool + flavour text only; server derives seeds and independent solvers certify 20
seeds; human publishes; the Humanity Museum is never AI-published), owner-only admin routes, kill switch, UTC-day budget
ledger, `docs/PHASE2_STATUS.md`, `docs/LIVE_DISCOVERY_RUNBOOK.md`, `docs/PHASE2_OWNER_STEPS_VI.md`.
Item onboarding: a new verified item is queued for a 3D draft and swept once for up to 3 alternative routes (private proposals; `/admin/recipes` panel, `/api/admin/creative/onboard`, optional cron `/api/internal/onboard/tick`); see docs/ITEM_ONBOARDING.md.
Real LLM / Neon / Blob / Meshy / staging proofs are BLOCKED until the owner provides credentials.

### 14 October 2026 — Phase 1 completion (integration)
- Exhibit panel shows a labelled stylised 3D reconstruction (`components/Reconstruction3D.tsx`) for items published by the pipeline only;
  WebGL when available (max 6 live contexts, only while on screen), flat silhouette otherwise. Workbench finish uses the MotionPlan for those items only.
- Mode adapters are consumed by Minimum Path and Reverse Evolution; Survival and Archaeologist recorded as excluded (no item entry point).
- Owner-only: `/admin/recipes` (review AI alternatives), `/admin/visual3d` (render preview), AI route rate limit + logging. All 404 unless the dev gate is open.
- Data fix (demonstrable drift, documented): `data/nodes/g1.json` lacked two 3-slot recipes (`shelter`, `spear`) that `data/db.json` already shipped; added so a rebuild reproduces db.json. Gameplay unchanged; only `dataHash` changed.

### 14 October 2026 — Logic-First V3, Phase 1 (verified-seed content pipeline)
New `tools/verified_content.py` (+ `tools/content/`): recipe-free verified seeds → one frozen, rule-checked anchor
recipe per item, or `anchor_blocked` with missing prerequisites; batch import split by era; all-or-nothing publish
with backup/rollback; optional alternative routes (0..N, never new items). `validate.py`, `build_db.py`,
`rework_recipes.py` now treat recipes as 2–5-slot multisets (output on the existing 918 is unchanged).
TypeScript: `lib/content/*` (recipe key v2, strict preflight, alternative validation), `lib/server/*` (owner gate,
provider adapter, default NONE), `app/api/admin/recipe-suggestions` (404 unless configured), `lib/visual3d/*`
(16 procedural families), `lib/craft/motionPlan.ts`, `lib/modeAdapters/*`; `lib/processing/index.ts` folds
approved alternatives (`data/verified/alt_routes.json`, shipped empty). No new game content is published; the
`fx_*` pilot items are fixtures. See docs/VERIFIED_CONTENT_PIPELINE.md.

### 13 October 2026 — everything now unlocks as you move through history
A new visitor sees the workbench and nothing else. Every other part of the game opens in the order
humanity reached it (`lib/unlocks/registry.ts` — the one place to tune it; the rules are derived from
real progress, so a "Start over" locks everything again by itself):
Archive (3 discoveries) → Graph (6) → the corner questions (8) → Journal (12) → Modes hub + Survival (20)
→ Timeline (Settlement) → Museum and World (Agriculture) → Archaeologist and Civilization (Civilisation)
→ Trade and Decipher (Trade & Currency) → Escape Room (Metal & Machine) → Laboratory and the daily/weekly
puzzles (Knowledge) → Reverse Evolution (Industry) → Minimum Path (Electrification) → Alien Archaeology
(Computing). Top-bar tabs, the corner buttons, the ROUTES / HIDDEN / search slots, the World chip, the mobile
tab bar, the keyboard shortcuts (G A T M), "Find in graph" and every Hub card respect it.
Something just unlocked announces itself once (`components/UnlockNotice.tsx`) and its button glows until it
is pressed for the first time; a Hub card that is new says NEW and its Enter button glows. A save loaded with
many unlocks at once is shown nothing (no flood of notices). Only the memory of "told / opened" is stored
(`evo.unlocks.v1`), never an unlock itself.
- New: `lib/unlocks/{registry,store,useUnlocks}.ts`, `components/UnlockNotice.tsx`, `app/_unlock.css`,
  `lib/unlocks/__tests__/registry.test.ts`, `components/__tests__/Unlocks.test.tsx`.
- Changed: `components/{Sandbox,TopBar,ModeHub}.tsx`, `app/globals.css`.
- The glow of the guide (`.guide-glow`) is now a breathing double ring; the guide line is a square plate with
  raised lettering. The first-time guide of each mode already existed (`lib/guide`) and is unchanged.
- The opening of every view and mode (title, lines, slides) is set in extruded 3D type that leans toward the
  pointer and catches a slow sheen (`app/_unlock.css`, section 5). Switched off for reduced motion.
- Crafting: pieces resting on the bench now float and drift on their own (a slow bob, sway, tilt and breath, a
  different phase for each piece). Drawing only: positions, hit-tests and physics are untouched, and it is off
  for reduced motion (`lib/craft/world.ts` `idleOffset`, `components/Workbench.tsx`).

### Stone Age raw materials and preparations: 500 more placeholder discoveries (918 total, 902 core)
`data/nodes/g10.json` adds 500 early-game items (animal parts, minerals, preparations, containers,
places, techniques, tool blanks). They were first committed straight into the repo-root
`data/db.json`, which the app does not read, so they never appeared on the site; they are now
real node files. Changes made on the way in: catalogue numbers 419-918 (the old 323-418 clashed
with the stone tools), categories re-derived from the item name (the source ones were arbitrary),
repeated names get a Roman numeral, recipes rewritten as ingredient pairs and joined to the
existing graph (every item has two recipes and is reachable), `ds` derived from the earliest
recipe instead of the placeholder ~3 million years ago, and rarity `very_rare`/`legendary`
folded into `rare`. Every entry is `source_required` with a "placeholder" caution; names, dates
and recipes have not been checked against any source. Plates are procedural, one per item.

### Stone Age toolkit: 96 new discoveries (418 total, 402 core)
`data/nodes/g9.json` adds 96 specialised stone tools (hammerstones, handaxes, blades,
microliths, axes, querns, lamps, sinkers and more). Every entry has its own recipe pairs
(no pair is shared with any other discovery), a valid `stone_age_tier`, an
honest `source_required` flag and the standard gameplay caution, and a plate in
`data/art.json`. `data/db.json` was rebuilt with `tools/build_db.py`, so `dataHash`, `counts`,
`depth`, `need` and `uses` are correct; the two hand-added three-ingredient recipes
(`shelter`, `spear`) that exist only in `db.json` were kept. Checked with
`tools/validate.py` (0 errors), `tools/chronology_audit.py` (no new findings) and the full
jest suite (739/739).

### The Museum, redesigned: a living museum of human civilisation
The Museum no longer displays the player's own crafted items. It is now one
building with three deliberately separate wings (see `lib/museum/README.md`):

- **The Humanity Museum** — humanity's real achievements, opened **only by the
  canonical timeline**, never by inventory. `lib/museum/history/timeline.ts`
  maps Main Evolution's era progression onto real years (`data/museum/calendar.json`),
  continuously and on a log scale, so exhibits appear a few at a time (≈1 per
  discovery on average, never more than a handful at once) instead of in
  per-era bursts. Crafting something out of order does not unlock future history.
- **Your Own History** — the player's personal discoveries, in their own order,
  with an optional, carefully worded comparison against the canonical exhibit
  ("earlier / around / later"; approximate by design).
- **Records** — the extra modes' outputs (expedition records, settlements,
  excavation reports, tablets, episode records, alien field reports, dependency
  maps), shelved in their own archive wing, never mixed with history.

**Curated database** (`data/museum/`): 324 exhibits across 18 galleries from
Sahelanthropus (c. 7 Ma) to the James Webb Space Telescope; 49 regions; a
52-chapter Human Story route. Every exhibit carries an approximate date or range
with precision and basis, plural regions with roles (independent origins are
explicit — 20+ multi-origin entries), culture where honest, categories, a
four-level importance (supporting · milestone · breakthrough · civilisation-
defining), a one-line change, context, significance, uncertainty, relations
(`enabledBy`; the inverse is derived), sources (existing verified ids only,
otherwise `source_required` — no URL is ever invented) and display
configuration. `lib/museum/__tests__/catalog.test.ts` validates all of it.

**Spatial, cinematic UI** (`components/museum/`): an atrium with three
doorways, a dome (world history), a floor path (the Human Story), a ledger, and
the building's own floor plan lit as far as history has reached. The Humanity
hall is a walkable corridor (wheel, drag, arrows, a gallery rail): rooms change
material and light with history (cave → stone → earth → mudbrick → bronze →
marble → timber → glass → iron → light → grid); displays stand in space as wall
cases, plinths, suspended objects and monumental bays sized by importance, and
draw themselves in as you approach; portals of sealed galleries stay shut, with
a seam of light as history nears them; beyond the "edge of history" line only
anonymous silhouettes remain. Focusing a display opens a layered plaque
(title, date, places, what changed, a small globe; then on request the full
account, what came before, what it made possible — with a count of later
developments "still ahead in history", never named — uncertainty, evidence,
"around the world at this time", and the player's own path) while curved lines
in the hall trace its ancestry and descendants. A globe room replays how the
world filled with achievements and connections; the Human Story tour glides
through the great turning points with letterboxed captions.

**Timeline synchronisation and reveals**: `evo.museum.v1` stores eligible,
revealed, visited and detail-opened separately. Newly opened galleries and newly
available civilisation-defining achievements get one slow, restrained cinematic
on entering the Museum (≤3 in a row, skippable); during play only a quiet mark
on the Museum tile and, for those major moments, a letterboxed line at the
bottom of the screen that never interrupts a discovery ceremony.

### Fixes
- **Test suite green again (739 / 739).** Eleven tests in three suites
  (`components/__tests__/World.test.tsx`, `lib/__tests__/museum.test.ts`,
  `lib/world/__tests__/choreography.test.ts`) still asserted the timings from
  before 1.14 stretched the globe ceremony ~2.2× and lengthened the intro film
  toward 30 s. The code was right; the expectations were brought up to the
  new numbers (ceremony 6.5–12 s, skip window 3.3 s, start beat 400/550 ms,
  film 15–30 s and never shorter on a stronger tier).
- **Phones: no more horizontal overflow.** `#app` is a one-column grid whose
  column sized itself to the rail's widest row, so `#views` was 434 px wide on
  a 390 px screen and the right edge of every view was cut off. The column is
  now `minmax(0,1fr)` (`app/_design-system.css`). The top bar's last button was
  also clipped by 5 px on narrow phones; the gaps tighten at ≤ 420 px
  (`app/_cinematic.css`).

## 1.14.0 — 28 September 2026 (unreleased)

### The shared cinematic motion language, and a "maximal" colour correction — first slice of a third, much larger visual brief
A third brief arrived asking for a full cinematic-presentation overhaul (a
global motion system, a camera director, a 30-second intro, a spoken
narrator, per-action physical animation, and much more — ninety P0 points
in total). Per its own instruction and this repo's standing practice for
briefs of this size, **not** implemented in one pass: audited against the
existing `docs/ROADMAP-IMMERSIVE.md` architecture, and only the lowest-risk,
highest-leverage foundation was built this session — see that document's
new "28 September 2026" section for the full accounting of what shipped,
what was deliberately deferred (everything touching `components/Workbench.tsx`
above all — still this repo's flagged highest-risk file, and this session
had no working local shell to verify changes against the running app), and
the proposed order for the rest. One correction from the person is recorded
there and applies to every future phase: the brief's own word "MINIMAL" was
wrong — the intended direction is **maximal**, rich and colourful, not
sparse.

- **`lib/motion.ts` (new)** — five shared animation tiers (`micro`,
  `interfaceReveal`, `importantReveal`, `majorEvent`, `eraTransition`) with
  cinematic easings, scaled by `lib/perf.ts`'s existing device-quality tier
  and floored under `prefers-reduced-motion`. Pure numbers, no DOM — nothing
  reads from it yet; that wiring is next-phase work, done one screen at a
  time with the app running.
- **`app/_cinematic-motion.css` (new)** — the same tokens in CSS, plus
  opt-in materialize/rise/dissolve/breathe utility keyframes (blur+transform,
  never a bare opacity fade) implementing the brief's P0.1 language.
- **`app/_era-palette.css` (new)** — a second, multi-colour ambient wash per
  era *group* (stone/earth/metal/iron/paper/circuit/glow) on the previously
  unused `#ground::before`, keyed off the `data-era-group` attribute
  `components/fx/EraShift.tsx` already sets — zero JS changes, kept well
  short of the brief's own "avoid an oversaturated cyberpunk look" warning
  for the two electric-era palettes.
- **`app/_narrator.css`**: the caption card's flat background became a soft
  gradient wash, its entrance now uses the new motion tokens (a slower
  blur+rise), and its line is one size up with a two-line clamp — the
  brief's P0.4 caption language, without moving the panel's position (kept
  clear of Workbench chrome this session could not see to verify against).

### Same brief, second pass: camera, ambience ducking, and the motion tokens actually put to use
Continuing the slice above in the same session, on the owner's explicit
instruction to implement the rest of the brief directly, voice excepted.
Still no working local shell to verify against a running app — see
`docs/ROADMAP-IMMERSIVE.md`'s new "28 September 2026 (continued)" section
for the full accounting, including a correction: round 1's note above and
in that document said sound design was entirely unstarted — wrong;
`lib/craft/audio.ts` already had a complete generative per-era ambience
system, just never opened during round 1.

- **`lib/camera.ts` + `<WorldCamera/>` + `app/_camera.css` (new)** — P0.2's
  simulated camera, scoped down to what a single session could build and
  reason about without a running app: a slow breathe, a small cursor-lean,
  and a focus-scale nudge on `lib/attention.ts`'s existing claim signal, so
  it leans in automatically whenever a ceremony, era shift, or the globe
  reveal is already claiming the screen. Mounted only on Main Evolution.
- **`lib/craft/audio.ts`**: the existing ambience bed now ducks (0.32×,
  eased) whenever anything claims attention, and un-ducks on release — one
  small addition that reaches all three of the app's attention-claiming
  cinematics for free.
- **`SceneFxEngine.hover()` wired up** (`Workbench.tsx` → `Bench.tsx`): the
  handler already existed and did nothing; one throttled call site later,
  bare pointer movement over scenery now reaches it.
- **`app/_rail.css`'s `.tech-reveal` and `app/_learn.css`'s `.qc`/`.qc-fold`**
  moved off their own one-off easings onto `--dur-interface-reveal` /
  `--ease-materialize`, both gaining a blur step so the technique-unlock
  chip and the quiz card start to feel like the same visual language.
- **Era-shift ceremony, `app/_museum.css` + `components/fx/EraShift.tsx`**:
  1.7 s → 7 s (2.4 s reduced motion) — the `--dur-major-event` tier, one
  notch below the brief's literal 12–25 s ask on purpose (see the roadmap
  entry: at the full length, with no new content added to fill it, a
  near-opaque full-viewport wash held that long, up to fourteen times a
  playthrough, risked reading as the screen sticking rather than a
  ceremony).

## 1.13.0 — 25 September 2026 (unreleased)

Built on top of 1.12.0 below (merged in after it had already landed on `main`).

### Five more accent themes, and a picker menu instead of a click-cycle (theme system, three → eight)
The theme button cycled System → Light → Dark → Neon one click at a time; asked
for more themes to build on, and a fifth click-through state would have made
that worse rather than better. Added five accent skins — `ember`, `verdant`,
`glacier`, `bronze`, `dusk` — the same way `neon` was originally added (a
`:root[data-theme="…"]` token block layered after the design system,
`app/_theme-variants.css`, kept out of `app/_design-system.css` on purpose so
`data:check` against the single-file build's stylesheet stays clean), each
recolouring the full token set (`--ink-*`, `--bone-*`, `--line-*`, `--ochre*`,
the rarity ramp, the glass/plate surfaces, `--plate-line/spark/glow`) rather
than only the accent colour, so every screen — workbench, exhibit plate,
graph, archive — looks intentional in all eight. Loosely tied to the game's
own materials (Ember → fire, Verdant → plants, Glacier → water, Bronze →
metal, Dusk → the "mystery" violet the design already reserved) so picking
one is a small nod to what a player has found, not just a colour swap.

- **`lib/theme.ts`**: `Theme`/`ThemePref` now derive from one `THEMES` array
  instead of a hand-written union repeated in three places (the type, the
  boot script's validity check, `readPref`'s guard) — adding a ninth theme
  later is a one-line change.
- **`components/ThemeToggle.tsx`**: replaced the four-state click-cycle with a
  small menu (`role="listbox"`, closes on outside click or Escape) listing
  all eight themes plus System, each with a colour dot; picking one behaves
  exactly like the old `savePref` cycle did — same button, same
  `applyTheme`/`savePref` plumbing, no new dependency.
- `app/_theme-variants.css` also carries the menu's own styling, reusing the
  search dropdown's visual language (`--ink-2` panel, hairline border)
  rather than inventing a second one.
- `Plate3D.tsx`'s canvas reads `--plate-line` / `--plate-spark` / `--plate-glow`
  generically already, so the exhibit plate picked up all five new themes
  with no code change there.

### A second, larger brief — the "living world" visual/interaction layer, taken slice by slice
A second brief arrived, asking for a much deeper visual/interaction pass:
a reactive opening scene, a shared cursor field, a "withheld colour" reveal,
material-specific response, a generalised camera director, an attention
manager, era-driven colour, and eventually a Workbench decluttering pass.
Per its own instruction, audited against the code first — `docs/ROADMAP-IMMERSIVE.md`
keeps that brief, the audit and a ten-phase build order in the repo, the same
way `ROADMAP.md` already does for the mechanics brief. Confirmed with the
person to extend the existing Canvas 2D + WebGL architecture rather than
rebuild the opening in Three.js. Phases below land in order; see that doc for
what's done, what's deliberately deferred, and why.

- **`lib/cursorField.ts` (new)** — one shared, ref-counted singleton for
  pointer position/velocity/"active" state (an eased position, a computed
  velocity and speed, an idle timeout), replacing `ReactiveField.tsx`'s
  private `pointermove` listener. `ReactiveField` now reads it every frame
  instead of tracking its own mouse state; nothing else changed about how it
  looks or feels. `Landing.tsx` was deliberately left alone here — it already
  gets pointer coordinates through its own `onPointerMove` prop and
  `IntroFx`'s `pointer()`/`attract()`/`release()`/`leave()` API, so it has no
  need of the new singleton.
- **Withheld-colour reveal (`Landing.tsx`, `app/_museum.css`)** — the title,
  the materials line and the falling stone sit in a muted, desaturated tone
  until the cursor comes near, then warm toward `--ochre` within a ~260px
  radius (`color-mix(in srgb, var(--ochre) calc(var(--reveal) * N%), …)`),
  and settle back on pointer-leave. `--reveal` is set as an inline custom
  property on each element's own container (the `<h1>`, the materials `<p>`,
  the existing stone ref) so ordinary CSS inheritance carries it to the
  children that actually use it in their `color`/`background-color` — the
  default (`--reveal:0`) has to live on that same parent, not the child,
  or a child's own stylesheet value would shadow the JS-set one and the
  effect would silently do nothing.
- **`lib/attention.ts` (new)** — a small shared "something is the visual
  centre of the screen right now" registry (`claimAttention(name)` → a
  release function, `isAttentionClaimed()`, `subscribeAttention()`). Wires
  together three things that were previously either unconnected or only
  loosely coordinated:
  - `ReactiveField.tsx`'s `setFieldQuiet`/`emitFieldPulse` were already
    exported but, it turned out, never actually called from anywhere —
    dormant hooks. The field's quiet mode now also follows
    `subscribeAttention` (OR'd with the still-working manual event), so
    wiring in real callers was purely additive.
  - `components/world/WorldLayer.tsx` claims `'globe'` for exactly the span
    a moment is on screen (its Director `onStart`/`onEnd` callbacks) —
    tighter than the existing `lib/world/bus.ts` "busy" signal, which also
    covers queued-but-not-yet-playing.
  - `components/fx/CeremonyStage.tsx` claims `'ceremony'` for its mounted
    lifetime; `components/fx/EraShift.tsx` claims `'era-shift'` while its own
    banner is up (new — nothing quieted the field for the era-shift banner
    before) and its "wait for a ceremony or the globe to close" check now
    reads `isAttentionClaimed()` instead of polling
    `document.querySelector('.cer, .wg[data-on="true"]')` on a 200ms timer.
  - `lib/world/director.ts` + `choreography.ts` were re-audited against the
    brief's "generalise the camera director" ask: `WorldDirector<P>` already
    queues both `major` and `era` moments through the one system (confirmed
    via the real production call site in `WorldLayer.tsx`, not just its
    tests) — more done than first assumed. Fully merging `CeremonyStage`/
    `EraShift` into that same queue would mean rewriting two separate,
    already-working timer/skip/keyboard state machines with no way to run
    the app this session to prove it didn't regress; deliberately deferred
    rather than forced. `docs/ROADMAP-IMMERSIVE.md` also corrects an earlier
    line in its own audit table that said `ogl` "wasn't found imported
    anywhere" — it is, in `ReactiveField.tsx`.
- **Scene material response: hover, alongside the existing click (`lib/scenefx/engine.ts`,
  `components/fx/SceneFx.tsx`)** — `SceneFxEngine.hover()` plays the same
  region-based reaction (splash/lift/dust) as a click, at `HOVER_STRENGTH`
  (0.4×: fewer parts, the click-only "grit" left out entirely, silent) and
  behind its own, coarser repeat guard (`HOVER_REPEAT_MS`/`HOVER_REPEAT_PX`)
  tuned for a slower gesture than a click. `click()` itself is untouched —
  `strength` defaults to `1` and reproduces the exact original formulas.
  `SceneFxHandle.hover()` exposes it the same way `click()` is exposed. Not
  yet wired to an actual `pointermove`: that caller lives in `Workbench.tsx`
  (81 KB), which this pass deliberately left alone — see
  `docs/ROADMAP-IMMERSIVE.md` phase 6/8. Also corrected that document's
  characterisation of material response as "only three families": a second,
  separate system (`SceneFx.tsx`'s `AMBIENT` table) already answers six more
  kinds of picture element by class name (fire/smoke/gear/star/light/drift)
  with no traced region needed, so click response already reaches most of
  the brief's material list in spirit.

### The next brief, checked against the code before anything was built (P0)
A new development brief arrived covering P0 through P9. Audited it against the
actual code and CHANGELOG first, per its own rule — most of P0–P3 turned out
to already exist. `docs/ROADMAP.md` keeps the brief and that status audit in
the repo (it was living only in chat before), so later rounds do not
re-investigate what an earlier round already checked.

- **Dead code from the merge, removed.** `components/{HintPanel,
  MultiRoutesPicker,DiscoveryReveal,OnboardingModal,TierProgressBar}.tsx` and
  `lib/{hints,multiRoutes,useSandbox-1}.ts` were unreferenced anywhere in the
  app — the 1.4.0 entry above already recorded them as removed ("did not
  compile"), but they were resurrected when this repo was merged from two
  histories. Verified unreferenced by grep before deleting; typecheck, lint
  and the full suite stay clean.

### Discoveries start reshaping the world, not just the era (P2.1)
Scenery was purely `era → background` (one of 11 fixed SVGs picked by the
furthest era reached, `components/SceneBackdrop.tsx`). A first slice of
`discovery → world state` was added on top, without touching that system:
`lib/scenefx/discoveryOverlays.ts` layers small extra marks onto whichever
scene is showing, gated on a specific discovery rather than an era.

- **Controlled Fire lights a campfire.** Once found, a small stone ring,
  crossed logs, a flame (the forge scene's own hearth flame shape, reused —
  only its anchor moves) and rising smoke appear, placed on whichever ground
  the current scene actually has (`lib/scenefx/regions.ts`'s traced 'dust'
  region — a scene with none, e.g. the fully abstract Digital Frontier, gets
  no mark rather than a guessed position). Because the gate is the discovery
  and not the era, the mark keeps appearing in every later scene too: reach
  the Ancient City and the fire lit in the Stone Age is still there — P2.5
  ("the world should remember") for free from the same mechanism.
- Deterministic and covered (`lib/scenefx/__tests__/discoveryOverlays.test.ts`):
  no mark before the discovery, none on a scene with no dry ground, the same
  inputs always produce the same markup, everything stays inside the picture.
- The rest of P2.1's list (Shelter, Cordage, Agriculture, Pottery, Roads…) is
  real future work, one discovery at a time, not stubbed out here — adding
  one only needs a discovery id and a small shape (see `OVERLAYS` in
  `discoveryOverlays.ts`).

### A technique can be discovered by doing it, not only by holding what it needs (P1.2)
Checked the architecture first, per the brief's own rule, and flagged it before building:
the brief's examples (rub a hard object against an abrasive material → Grind) describe two
bodies in contact, but neither existing input pathway fit as-is — single-body hand gestures
require a technique already selected from the rail (unknown ones aren't even selectable),
and two-body combining only starts once the engine has already validated the pair. Confirmed
a design with the user before touching `Workbench.tsx`'s pointer state machine.

- **`lib/craft/freeform.ts`** (`FreeformTrial`, pure, unit tested): while no technique is
  selected and the hand is on a single piece, it runs a real `Gesture` — the exact same
  class and tuning a known technique would use, not a second copy of the rules — for every
  not-yet-known technique the player already qualifies for by what they hold
  (`Engine.unknownReady()`, new). A light rub can complete an easy one (Scrape) before a
  harder one needing more of the same motion (Grind); a smash-kind candidate accumulates
  repeat presses exactly like the real hand does. 'hold'-kind techniques (heat/cool/dry/
  burn/press) are out of scope — they read as holding something near a source, not a
  motion, and freeform contact has no source to be near.
- **Why it can't be confused with just carrying the piece elsewhere**: the trial's target
  stays fixed at the piece's position when the hand first took hold of it (unlike the real
  gesture pathway, which re-centres on the piece every tick because there the piece is
  locked in place). Carrying it away moves the pointer out of the gesture's reach, so
  progress simply stops rather than firing wrongly — no extra bookkeeping needed for that
  distinction, it falls out of geometry `Gesture` already had.
- **A technique can be qualified-for without being about the piece in hand** — `holds()`
  is bag-wide, the way the rail's own unlock check already works. Completing the motion on
  the wrong piece still reveals the technique, but applying it (below) just runs into the
  existing "close / wrong action / impossible" failure feedback (P1.3), unchanged — no new
  rule needed for that case, it was already there.
- On a match: `Engine.discoverByBehaviour()` (new, mirrors the existing `teach()` used by
  the question system) reveals it through the same "NEW TECHNIQUE" banner as any other
  discovery, and the motion that found it also completes it immediately (`finishWork`,
  unchanged) — the point is "I performed a process," not "a button appeared, now do it
  properly through the rail."
- Deterministic throughout, per the brief ("never AI to guess basic physical actions"):
  when two candidates would complete on the very same tick, the one earlier in the
  technique catalogue wins, always, not at random.

## 1.12.0 — 25 September 2026 (unreleased)

### The Global Invention Map — a major progression system, with a 3D Earth
Some discoveries are milestones of the whole species, and they now play like it. Finding one of the
110 **major inventions** (fire, the handaxe, pottery, the wheel, agriculture, writing, bronze, iron,
the printing press, the steam engine, electricity, the telephone, the aeroplane, the computer, the
internet, the smartphone…) pauses the bench for half a second, brings up a dark Earth, carries the
camera from the *previous* major's place to the new one, and registers it on your world map — about
3–5 seconds, skippable after 1.5 s. Finishing every required major of an era is what opens the next.
Next.js build only; the single-file edition is untouched (see the README's deviations).

- **Catalogue** (`data/majors.json`, `lib/world/registry.ts`): 110 majors joined by `id` to `db.json`
  (99 full cinematic, 11 shorter). Each says where it began, **how exactly that may be claimed**
  (`site` / `area` / `region` / `broad` / `unlocated`), **how sure the origin is** (`firm` / `regional`
  / `debated` / `multiple` / `unknown`), and gives one short educational line; other early centres
  (agriculture, writing, pottery…) are `alsoAt` and drawn as quieter markers. Contested origins get
  region-level labels and a ring, never a pin — fire, controlled fire, copper smelting and the
  telescope are all region-level; language has no place at all and rests on the whole world.
- **Era hard lock**: an era opens when every *required* major of the one before it is found (83
  required over the 14 eras). Hidden discoveries (paper, compass, gunpowder, printing, lens, clock,
  vaccine…) are *optional*, never required — the model enforces it even if the data slipped. A closed
  era's recipes answer `era_locked` with the numbers and without naming the discovery; the pair is
  remembered and "Try it again" is said when the era opens. Saves from before this are never locked out
  of ground they already stand on (a floor at the furthest era held; what they already hold counts as
  seen and celebrated). Design consequence worth knowing: *Fire* belongs to the second era, so a new
  player's first "wood + wood" is turned away until the eight Origins majors are found.
- **The reveal** (`lib/world/choreography.ts`, `director.ts`, `components/world/GlobeSequence.tsx`):
  pause 0.2–0.5 s → the globe fades up at the previous major's place (the first ever: a neutral view of
  the whole world) → spin 0.65–1.6 s along the great circle, pulling back for a long journey, with a
  thin arc → zoom 0.7–1.1 s → the marker pulses → a card (name, region, period and culture, certainty
  note, one line of history, "n / N required", "Registered · k / 110") → back to the bench. Tier A is
  the full sequence, tier B two thirds of it, tier C (a repeat found by a new route) a quiet ping on the
  top-bar chip. A nearby place is a short regional shift, not a journey. Several early centres pull the
  camera back so they are all in the picture. Rapid finds are **queued** and played in order (a backlog
  turns into the shorter version). Toasts and the reflective ending wait for the picture (14 s safety
  limit). Skip: click or tap, Space or Enter (this one), Esc (this one and everything queued) — nothing
  is honoured for the first 1.2–1.5 s, and state was saved before the first frame, so skipping breaks
  nothing.
- **Era Complete**: the world lights up marker by marker in the era's own light, the era title and
  what has unlocked arrive, then it settles. `EraShift` waits for it.
- **The picture**: a raw WebGL fragment shader (ray–sphere, a signed-distance land texture,
  atmosphere, terminator, stars) plus a 2D overlay for markers, arc and labels. If WebGL is missing or
  its context is lost, a CPU version of the same globe draws instead (`lib/world/soft.ts`); with no
  canvas at all the card still lands. Adaptive resolution steps down on slow frames.
- **World Progress** (`components/world/WorldProgressPanel.tsx`; top-bar chip, key **M**): the era in
  focus as "6 / 9 required inventions" with a bar and % complete, the next era locked but visible with
  "Complete all major world inventions from this era to advance.", a flat dotted world map, regions
  represented, majors on the map, required overall, hidden majors remaining, progress by region and by
  era, and the reveal setting.
- **Integrations**: the Archive gains a **World origins** tab (every major by era; undiscovered ones
  stay closed, hidden ones show only that they exist; "Watch again" replays a reveal lighter, without
  the arc); the Timeline flags major inventions as world milestones and counts each era's required set;
  the Graph marks them with a small diamond; the Exhibit panel gains "Where it began", the lock message
  for a closed era and "Watch on the globe"; the ceremony stage gives way to the globe for a major.
- **Settings and access**: Full / Quick / Off (`evo.world.mode`); the OS reduced-motion setting always
  wins (the globe fades up already on the place, no spinning or zooming); with the globe off the map and
  counters still update. The card is announced through a polite live region.
- **Data**: land comes from Natural Earth 1:50m (public domain, via `world-atlas`), turned into
  `public/world/land-sdf.png` (4096×2048 signed distance field, ~0.9 MB, served from this origin as the
  content-security policy requires) by `scripts/world/`. Saved state gains one optional block,
  `world: { seen, celebrated, floor }`. New engine API: `eraGate`, `eraProgress`, `worldSummary`,
  `majorsFound`, `takeWorldEvents`, `markMajorSeen`, `waiveEraLock`.
- **Tests**: 367 in 45 suites, all passing (ten of the suites are new). They cover the catalogue's integrity, that the
  whole game plays through under the lock with no hidden discovery, the era gate, events, save/load
  including older saves, the camera maths, every timing rule of the choreography, the queue and skip
  rules, the toast deferral, and the panel, archive tab and globe components.
- **Verified**: `tsc` clean; eslint 0 errors; production build compiles (Google Fonts mocked where the
  sandbox had no network); the reveal watched in Chromium with and without WebGL, on desktop and phone
  widths, and with reduced motion.

## 1.11.0 — 25 September 2026 (unreleased)

### P1 game-feel gaps, filled without touching what already worked
Most of the P1 "game feel" roadmap (layered impact feedback, material-specific sound, drag inertia,
subtle camera, discovery presentation, near-discovery wobble, the technique-unlock "N materials may
react" line) was already built in 1.10.0. This round fills the two pieces that genuinely were not
there — object inspection and an unknown-property system — plus a small session-recap addition, and
adds the two client-only P3 items (shareable find, personal journal). Nothing here rewrites an
existing system; all of it reads data the engine already keeps.

- **Properties, revealed through play** (`lib/processing/reveal.ts`): the Exhibit panel's "What it's
  like" section shows a resource's physical properties (already computed by `physicsOf` for sound,
  drift and hints) as chips — the most obvious one free the moment it is held, the rest `???` until an
  Insight about that exact item has actually been noticed. Reuses `lib/processing/insights.ts`
  one-for-one; no new authored data.
- **Known / unknown reactions**: the same section states how many uses are already found, how many are
  not, and how many properties are still `???` — reusing the exhibit's existing route/use counts.
- **Journal** (`components/JournalPanel.tsx`, a `#journal-open` button in the top bar): first
  discovery, deepest reached, most-used technique, and percent discovered without an escalated hint —
  the last needs two small persisted counters (`Engine.discoveredCount` / a private `hintedCount`);
  everything else reads state the engine already had (`order`, `steps`, `stats().deepest`).
- **Share a find**: a "Share this find" button on a discovered Exhibit entry, using the Web Share API
  where the browser offers it and the clipboard otherwise. Best-effort, never load-bearing.
- **Returning-player recap**: "The world remembers" now also says how many held things still have a
  known, untried technique open on them (`Engine.openWork()`), so a returning player has somewhere to
  start.

### Brittle things take a lasting mark (P2.4)
Checked the rest of the P2 "world depth" list against the code first: most of it (environment states,
temperature/moisture visuals, wind, multiple routes to one result, the timeline and the graph's "???"
branches) turned out to already be built, in `lib/craft/world.ts` / `app/_physics.css` / the recipe
data itself. Durability was the one genuinely missing piece, so it's the one built this round —
cosmetic only, per the brief ("not every resource needs an HP bar. Use visual state instead").

- **`Body.wear`** (`lib/craft/world.ts`): a 0–1 value that only ever climbs, added to on a hard landing,
  wall hit or collision (`World.wearHit`) — and only for a body whose material `physicsOf` already
  calls `brittle` (glass, stone, bone…); anything else just squashes (`q`) and springs back, unchanged.
  Never a stat, never read by any recipe or gesture — purely a paint-time flag.
- **`data-damage="cracked"|"broken"` + `--wear`** (`app/_physics.css`): at 0.35 a hairline crack fades
  in over the piece's art; at 0.85, a second one, plus a touch more contrast and a duller saturation.
  Both are a still CSS filter + a masked overlay, not an animation, so `prefers-reduced-motion` needs no
  special case. Covered by `lib/craft/__tests__/damage.test.ts` (a brittle body cracks and eventually
  breaks under repeated hard drops; a non-brittle one never marks, however hard it lands).

Left for a dedicated round, deliberately: regional/independent-invention notes across the discovery
set (P2.8) — a large data-authoring pass, not a small addition, and risk exactly what the brief warns
against if folded into an already-large patch.

### Component assembly (P2.5) — and a false start worth recording
Investigated first, per the brief. The machinery for "bring 3–5 physical pieces together at once" was
already fully built and already shipping: `Engine.combineMany`/`multiKey` (2–5 ingredients, order-
independent), `Workbench.tsx`'s bench-side clustering (`clusters()` — union-find over touching bodies,
already generalised to groups of 2–5), and `lib/processing/assess.ts`'s partial-match detection all
predate this round. `data/processing.json` already exercises it 42 times, from Axe (`stone_flake +
stick + strands`) up to five-piece endgame items. What P2.5 actually needed was two more data
routes and a fix to a test that would not have caught a bad one.

- **A false start, reverted before delivery**: the brief's own example — Axe from `sharp_stone + wood +
  cordage`, added straight to `data/db.json` — looked reasonable and passed a quick check, but the full
  suite caught it: every one of that trio's three pairs already makes a *different* item (`wood+cordage`
  → Binding, `wood+sharp_stone` → Spear, `sharp_stone+cordage` → Bolas). Physically that means touching
  any two of the three pieces first — the ordinary way a player would drag things in one at a time —
  quietly turns them into the wrong object before the third can ever join, which is exactly what
  `lib/__tests__/processing.test.ts`'s existing invariant test ("never lets one recipe sit inside another
  that makes something else") exists to catch. Caught, reverted with `git checkout`, no trace left in
  this patch.
- **Two routes added instead, checked against the full recipe pool first** (`data/db.json`): every
  candidate was verified programmatically — no exact duplicate, and no 2-of-3 sub-pair colliding with a
  *different* item anywhere in the merged `db.json` + `processing.json` recipe pool — before being
  written.
  - **Spear**: `composite_tool + wood + bone` — a composite-bladed shaft reinforced with a bone point,
    assembled in one motion instead of two.
  - **Shelter**: `wood + binding + sewing` — poles, lashing and a sewn cover. Verified live in the
    browser bringing binding + sewing together *first* correctly does nothing (neither pair alone makes
    anything — it just "holds," trembling, on the bench) until wood completes the trio, which fires the
    genuine three-body cluster path (`age > 0.5`, not the two-body `CraftSession` minigame) and the
    "New Discovery — Shelter" ceremony.
- **`lib/__tests__/engine.test.ts`**: the recipe-collision validator destructured only the first two
  ingredients of every recipe (`pairKey(a, b)`), which would have silently ignored a 3rd+ ingredient —
  harmless while nothing but pairs existed in `db.json`, but it would not have caught a genuine 3-way
  collision once one did. Switched to the already-exported `multiKey(r)` over the full ingredient array.
- **Not touched**: `lib/craft/session.ts`'s `CraftSession` (the richer hands-on minigame) stays hard-
  coded to exactly two bodies, as before — N-body clusters already route through the simpler, still
  fully physical `beginResolve()` ceremony instead. Extending `CraftSession` itself to N bodies would be
  a genuine rewrite of a large, stable system and was left alone, per the brief.

## 1.10.0 — 24 September 2026 (unreleased)

### Twenty-five techniques, a guiding voice, and a question in the corner
Built around the existing data (`data/db.json` untouched, `data/processing.json` extended) and the
existing craft system; no parallel database, no separate mode.

- **Techniques.** The five hands became 25 (Smash, Hammer, Split, Chisel · Cut, Carve, Scrape, Saw · Brush, Dig,
  Grind, Mix, Shape, Press, Polish · Separate, Pull, Twist, Tie, Stretch · Burn, Heat, Dry, Cool, Pour). They map onto
  seven gesture kinds and five hand poses (`lib/craft/kinds.ts`), so the original five behave exactly as before.
  A technique **appears** the first time the player holds what it needs (`lib/processing/techniques.ts`), with a
  "NEW TECHNIQUE" reveal that says how many held materials may react differently, never which.
- **Action Rail** (`components/ActionRail.tsx`) at the edge of the workspace: a column on the right on a desktop, a strip
  along the bottom on a phone; grouped Impact / Edge / Material / Flexible / Thermal; collapsible; the middle of the
  screen stays for play. Unlearned techniques are only a row of "?" marks per family.
- **Multi-stage making.** ~30 new transforms and 8 new worked states (wet / shaped / dried clay, shavings, flour, polished
  stone, molten and poured copper): clay → pottery is five stages, copper casting four, twist → cordage → rope → net.
- **Physics classes.** Every resource derives `materialClass / shapeClass / properties / stateModifiers` from its tags
  (`lib/processing/physics.ts`). Fire warms and scorches what lies beside it, water wets clay and splashes, wind moves
  light things in the open eras — all CSS-driven and idle at rest.
- **Failure feedback** in three kinds: impossible, close (one step off), right material but wrong action — each with its own
  small animation and sound, none of them a recipe.
- **Hints.** Five rungs (vague → property → action → ghost gesture → direct), aware of what the player has already tried,
  with a varying riddle/behaviour form on rung 2 and a "coach" line when the player is stuck.
- **Micro-discoveries** (`lib/processing/insights.ts`): a short "NOTICED …" line the first time a material behaves in a
  telling way. **Discovery tiers** (`lib/discoveryTier.ts`): minor finds get a quick card, major finds (hidden, rare,
  first of an era, a gate opening) get the full reveal.
- **Questions** (`lib/learn/`, `components/QuestionCard.tsx`): a card top-right, first about a minute in, then every 60–120 s
  (never under 45 s). Not a modal; no score, XP or streak; a wrong answer fades and a different question follows; ignored,
  it folds to "?". A right answer may open a technique. 36 questions are asked: each was checked against a source page that could be read (`checked` date) and carries `source` ids
  from `data/sources.json`, a confidence level, and stated uncertainty where scholars disagree. 7 more are written but held
  back (`hold` reason) until their claim is checked; only `checked` questions without `hold` are ever shown.
- **Narrator** (`lib/narrator/`, `components/Narrator.tsx`): a voice per era with a self-drawn line-art portrait
  (Full / Minimal / Off). Priority era > major find > technique > stuck > minor, with cooldowns. Early voices are anonymous
  archetypes; the Observer, Experimenter and Logician are dramatised figures, labelled as such. No quotations anywhere.
- **The world through the ages.** The bench surface follows the era's material world; the graph draws "???" for things you
  could make right now (never for hidden finds).
- Tests: 34 suites, 182 tests, all passing.

## 1.9.0 — 24 September 2026 (unreleased)

### An experimentation world: hands, materials, several things at once
Discovery is no longer only "two things touch". The 322-entry database is untouched; a new
additive layer (`data/processing.json`, `lib/processing/`) sits on top of it and the old pair
routes keep working exactly as before.

- **Five hands.** Brush, Smash, Cut, Separate and Dig work **one** resource. The player performs
  the gesture (sweep, strike, draw a line, pull apart, scoop); a drawn white line-art hand follows the
  pointer, each with its own motion. What a hand can do follows the material's tags: stone smashes
  to a keen edge, wood needs an edge to cut, soil needs something to dig with. Refusals say why
  ("Fibre is one thing all through") and are never a recipe.
- **Tangible results.** Actions are gestures, not inventory. Discoveries that used to be a verb
  (Fishing, Cutting, Sewing, Cooking…) are now the thing they make (Fishing Rod, Stone Knife, Sewing Kit,
  Cooked Meal). Worked forms of a material (Stick, Clay, Soil, Bark…) are held like resources but never counted
  or drawn in the archive.
- **2–5 ingredient recipes.** `Recipe` is now `string[]`; the engine matches by multiset. Early routes stay
  pairs, mid-game routes take three, later four, the largest five. The validator's conflict rule extends to
  "no recipe may be a strict subset of a different result's recipe".
- **Informative failures.** Wrong processing, needs preparation, right idea but more components needed,
  an irrelevant piece, a wrong state: each has its own quiet line beside the things themselves (no boxed
  card). Nothing names a recipe.
- **Five-level hints** (idea → direction → kind of work with the matching hand pulsing → how many
  components → what roles they play), escalating with failures.
- **Physical bench.** Right click (or a long press on touch) puts a piece away: it flies back to its inventory
  entry, which pulses; nothing is deleted. A hard collision that carries a stone, metal or tool into the boundary
  sends it through the wall for a moment before it returns; fibre and liquids never do. Pieces near a
  complete route react, near-complete routes tremble, resources lean toward what they could become.
  Undo, and the bench is remembered for the session.
- **Layout.** The scenery is the workspace with a "work one thing" ground and a "put things together"
  ground (soft patches, not boxes); the hands are a single quiet line.
- **Life.** Every material has its own way of sitting still (stone glints, fibre sways, fire flickers, signals blink);
  clicking a flame, smoke, wheel, star, lamp or boat in the scenery makes it answer; a hairline volume control
  and a very quiet ambience per era (wind, hearth, murmur, forge, machines, mains hum, digital shimmer).
- **Dependencies** brought to the latest releases (Next 16.3.6, React 19.3, Tailwind 4.3.3, framer-motion 13,
  Sentry 11, Jest 30, Vercel Analytics/Speed Insights 2). Two are held one step back on purpose:
  TypeScript stays on 6.0 (typescript-eslint does not support 7 yet) and ESLint on 9.39 (eslint-plugin-react,
  bundled in eslint-config-next, does not run on ESLint 10). Sentry 11 moved `withSentryConfig` to
  `@sentry/nextjs/config` (`next.config.ts`).
- **Tests.** `lib/__tests__/processing.test.ts` (data invariants, actions, hints, failures, saves),
  `lib/craft/__tests__/{gesture,memory,knockout}.test.ts`.

## 1.8.0 — 24 September 2026

### A playable museum: the visual and interaction redesign
The game is the same game. Every route, hint, source and save is untouched
(`lib/engine.ts` was not edited); what changed is how it is staged.

- **Opening.** A cinematic landing ("How did we get here?") with dust that reacts to the cursor
  and a museum-label BEGIN. BEGIN collapses the screen into a point, opens a **time tunnel**
  (three depth layers, real plates of Stone, Spear, Fire, Pottery, Writing, Wheel, Telescope,
  Steam engine, Electric light, Telephone, Computer and Smartphone flying past), a flash, a
  moment of silence, then one rotating Stone: "Begin with almost nothing." The Stone falls onto
  the bench and the interface arrives layer by layer. Returning players get CONTINUE TIMELINE and
  Replay time journey; the film is skippable (click, Esc, Space) and short on phones.
- **Workbench.** Pieces are **artifact cards** with catalogue numbers. Carrying one near another
  draws the resting one toward it and makes both tremble; combining orbits the pair, the rest of
  the table dims, dust gathers, and the impact scales with the tier (about 0.5 s known route,
  about 1.1 s new discovery, about 2.4 s major).
- **Discovery ceremony.** The room darkens; the piece is lifted to the centre with "NEW
  DISCOVERY", its catalogue number counting up (`018 / 322`), name, era, date and an evidence
  line — "Verified evidence · N sources" or "Source needed", from the record, never invented.
  Rising dust, longer for rare finds. Hidden discoveries arrive as `?????????` and resolve
  letter by letter. Tap to fast-forward, tap again to close.
- **Era shift.** Reaching a later era is marked once (never on resume or reset) with the era's
  name and blurb. Seven material accent colours follow the era.
- **Exhibit.** Spotlight and pedestal, sections that read in order, **PATH 01/02…** for every
  recipe computed from the real data (walked routes first, "Trace it back" for the chain behind
  them), "Source unavailable" when a cited source cannot be loaded.
- **Graph.** Hover any find to light its ancestors and descendants and dim the rest; the route
  draws itself in.
- **Archive.** Catalogue cards, staggered in; hidden finds stay `?????????` and unnumbered
  until found; "Source needed" flag on found entries without a verified source.
- **Timeline (new view, key T).** One horizontal rail, era after era, real recorded dates only;
  unfound entries are unnamed ticks, hidden finds are absent until found.
- **Hints.** After a pair that makes nothing the game may say "Something is forming." or "This
  material has more uses than you think." (`lib/near.ts`) — never a name, never a count.
- **HUD and sound.** A small progress ring, animated counters (including routes walked), one
  Sound on/off button. All sound goes through `lib/sound.ts`; nothing plays before a gesture.
- **Keys.** W G A T switch view; `/` search; `?` help (now with an Effects quality switch).
- **Performance.** `lib/perf.ts` picks HIGH / MEDIUM / LOW from the device (or the player's
  choice) and scales every decorative particle count; transform/opacity/canvas only;
  `prefers-reduced-motion` skips the film and replaces motion with fades.
- **Voice.** Loading reads "Recovering timeline…"; failures read "The archive could not be
  recovered." and say that progress is safe on the device. Returning players are greeted with
  "The world remembers."
- Fixed: a hydration mismatch in `ViewVeil` under reduced motion.

## 1.7.0 — 24 September 2026

### Discoveries are made with the hands, not by clicking two things together
- The two craft slots are gone. Items now live on a **physical workbench** (`components/Workbench.tsx`):
  drag, throw and drop them and they carry weight, inertia and bounce. Tap an item in the
  inventory (or drag it in) to put it on the bench; tap **Stone** twice and the second one
  walks over to the first.
- Bringing two things together no longer resolves them. The pair starts a short **process**
  chosen by their materials and by how important the result is: hold, rub and grind, shake,
  stretch or separate, align and rotate into place, wrap, pour, trace a line, link matching
  ends, guide a piece along a channel, keep it inside a ring, hit the beat, strike, stack,
  and assemble a multi-part build with gentle snapping (the cart takes wheels, axle and frame).
- **Hidden difficulty tiers.** Quick finds take about a second, mid-game finds two to four
  steps, and the important milestones ask for five to fifteen seconds of work. A pacing
  governor (`govern()` in `lib/craft/specs.ts`) trims or pads any recipe to fit its tier.
- **Stations.** Fire and metalwork recipes are worked at a hearth, an anvil or a basin that
  lights up on the bench.
- **Never stuck.** Every step has a keyboard route (Space, E, R, mouse wheel, hold), failures
  quietly widen the windows for the next try, and a **Do it for me** button appears after
  22 seconds. An **Instant** switch on the bench restores the old one-touch combine.
- Restrained feedback: squash on impact, dust, sparks, a soft ring on success and a few
  synthesised sounds (mute with the Sound button). Reduced motion is respected.

### What did not change
- `lib/engine.ts` is untouched and still the only authority: the craft layer decides *how* the
  player reaches an answer, `Engine.combine` decides *what* it is. Discoveries, routes, tiers,
  hints and saved progress work exactly as before.
- `app/_design-system.css` is byte-identical to the single-file build; new styles are in
  `app/_craft.css`.

### Tests
- `lib/craft/__tests__`: every one of the 664 recipe pairs is completed by a keyboard-only bot
  and by an ideal-hands pointer bot with no failures, and the pointer bot's times are asserted
  against the tier targets.

## 1.6.0 — 23 September 2026

### Full screen, with the chrome out of the way
- On a desktop the game opens in **full screen** when you press Begin, and a new button in
  the top bar enters and leaves it.
- The **top bar tucks away**: it slides down when the pointer reaches the top edge of the
  screen (or keyboard focus enters it, e.g. with `/`) and hides again when you move away.
  A small handle at the top centre hints that it is there. Phones keep the fixed bar.

### Eleven scene backdrops behind the craft screen
- Engraved line-art landscapes in the same style as the plates (`data/scenes.json`):
  Open Savanna, Night Camp, River Village, First Fields, Ancient City, Trading Harbour,
  Forge Valley, Observatory Hill, Industrial Age, Electric City, Digital Frontier.
- The scene follows the furthest era reached, or pick one with the ‹ › control on the
  bench. Layers drift with the mouse (parallax); clouds drift, grass sways, fires flicker,
  smoke rises, water flows, lights blink. Faded under the centre and the side columns so
  text stays readable; loaded lazily in its own chunk (`components/SceneBackdrop.tsx`).

### Round, animated craft slots
- The two square slots are now **circles**: a tick ring, a counter-rotating dashed orbit, a
  sweeping accent arc and a breathing inner ring. They speed up and light up under a
  dragged item, the placed item floats, a flowing link joins the circles and the + turns as
  they fill. On a combine the circles pull into each other and the + flashes.

### Hover and press animation
- Inventory resources: a light sweep, the icon springs and tilts, the name nudges; pressing
  one sends a ghost of its icon flying in an arc to the circle it lands in.
- Buttons, chips, tabs and the path lift on hover and press in on click; every press
  answers with a ring-and-sparks burst (`lib/fx.ts`). All of it respects reduced motion.

## 1.5.0 — 23 September 2026

### Every discovery has its own drawing
- **322 hand-drawn plates** (`data/art.json`) replace the abstract glyph grammar. Each
  entry is a line illustration of the real thing — a hand axe is a knapped biface, a
  steam engine has boiler, cylinder and flywheel, abstract ideas become a recognisable
  emblem (Law → balance over a tablet, Language → two speakers). No two are alike; a
  test (`lib/__tests__/art.test.ts`) checks coverage, uniqueness and the stroke-only
  grammar. The old primitive grammar in `lib/glyphs.ts` stays only as a fallback.

### The exhibit plate is a 3D object
- **`components/Plate3D.tsx`**: the drawing floats as an extruded wireframe (front and
  back contours joined at the corners; `data-z` groups sit at different depths), bobs
  and sways, and sits in a cloud of drifting particles. Drag with the mouse to spin it
  freely (flick for inertia, double-click to spin, arrow keys on the keyboard, sideways
  swipe on touch). Used on the exhibit panel and the "New discovery" card.
- Canvas 2D with its own perspective projection — no WebGL, no new dependency. Pauses
  when off-screen or in a background tab; honours reduced motion; the flat SVG is the
  server render and the fallback.

### Neon blue theme
- The theme button now cycles **System → Light → Dark → Neon blue**. Neon is a deep
  navy ground with an electric-cyan accent and a restrained glow on the accent rules,
  the active tab and the 3D plate. It lives in `app/_theme-neon.css`, so
  `_design-system.css` stays in sync with the single-file build.

## 1.4.0 — 23 September 2026

A gameplay upgrade, built on the existing engine rather than a rewrite.

### Crafting that can be figured out
- **The graph was mostly unreachable.** 34 ingredient pairs were declared for two to
  five different results, and the engine kept only the last, so a player could reach
  50 of 322 entries. Every pair now yields exactly one result, the nine entries with no
  working recipe have one, and 311 entries have two or more routes
  (`tools/rework_recipes.py`). A test plays the whole graph from the four raw materials,
  tier gates included, on every run.
- **Stone Age tiers** open at 25% of the previous stage (was 50%) and are named as
  gameplay stages, not archaeological periods. A right pair tried too early now says so,
  shows the progress needed, and is offered again when its stage opens.
- **Failure feedback nudges without spoiling**: it says which of the two items still has
  something to give, or that both are used up — never what they make. Repeated pairs
  are recognised.
- **Progressive hints**: a direction, then the idea (the entry's own description with its
  name taken out), then one ingredient — never both. Each level opens only after two more
  tries. The bench offers a nudge by itself after four misses in a row. Hints can be aimed
  at any undiscovered entry that is within reach, from the archive or the graph.
- **Routes are collectable**: reaching something you already have by a new pair is a
  "New route", counted per entry and in the archive.

### Feedback, flow and mobile
- Discovery card with a short spring and ring, slot merge / shake, toasts only for rare,
  hidden, new-route, stage-opened and "you figured it out" moments. Feedback stays until
  the next pair — nothing is taken away on a timer.
- Tap-to-combine everywhere; "Use" puts a result straight back on the bench. Items with
  nothing left to make are struck through and can be hidden. A "within reach" count is
  always visible.
- Onboarding is one line on the bench (tap Stone twice), no modal.
- Phones get their own layout: bench on top, a grid of large tiles below, a bottom nav,
  a bottom-sheet exhibit that opens only when asked, 16px inputs, no horizontal overflow.

### Graph, archive, theme
- Graph: eras wrap into sub-columns, pinch-zoom, zoom buttons, animated camera, a pulse
  on new finds, and tracing of an entry's origins and descendants. Undiscovered entries
  are never named.
- Archive: stage progress, per-era counts, "within reach" and "routes left" filters,
  a personal discovery history, and a pressure-free "Today's find".
- Light, dark and system themes across every screen and the graph canvas, chosen before
  first paint and remembered.
- Search covers your own collection; undiscovered matches are counted, not named.

### Trust
- 85 Stone Age entries carried placeholder text, one false date ("~3 million years ago")
  and a non-existent source id. They now have original descriptions, hedged or
  "not yet sourced" dates, `source_required`, and a gameplay caution
  (`tools/rewrite_placeholders.py`). The validator reports 0 errors.
- Exhibits of undiscovered entries no longer show names, text or recipes; found entries
  show only the routes you have used.

### Removed
- Unwired components from an earlier attempt (HintPanel, MultiRoutesPicker,
  DiscoveryReveal, OnboardingModal, the old ThemeToggle, TierProgressBar,
  `theme-system.css`, `mobile-responsive.css`, `lib/hints.ts`, `lib/multiRoutes.ts`,
  `lib/useSandbox-1.ts`). The last commit that added them did not compile.

## 1.3.0 — 12 September 2026

A pass against a general-purpose 200-point website checklist, keeping only
what applies to a single-page, account-free, static-data game and does not
contradict this project's own stated design or privacy rules.

- **Security headers** (`next.config.ts`): `Content-Security-Policy` (self-only;
  the app never contacts a third-party origin at runtime), `X-Content-Type-Options`,
  `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and HSTS.
  These are headers, not certificates — they take effect once the app is
  deployed behind HTTPS; see "What deployment still has to provide" below.
- **Canonical URLs** on every route (`alternates.canonical` in each page's
  metadata) and two new JSON-LD blocks: `WebSite` in the root layout, `WebApplication`
  on the sandbox itself — in addition to the `FAQPage` schema the 1.1.0 audit
  already added.
- **New `/terms` page**: what the project is, that it carries no warranty, that
  external source links follow their own sites' terms, and the MIT attribution
  for the Vengeance UI components. Linked from the existing method/FAQ/privacy
  footer nav and added to `sitemap.ts`. No business identity, contact address or
  jurisdiction is asserted anywhere — there wasn't one on file to state truthfully.
- **Git**: the delivered tree had no repository. Initialized one so the project
  has version history from here on.

### Deliberately left alone

- **No analytics, tracking pixels, heatmap, or cookie banner.** `/privacy`
  already promises "No analytics, tracking pixels, or advertising identifiers"
  and "No cookies" — adding any of them would make that page false. If
  first-party analytics is wanted later, it should ship alongside a rewrite of
  that page, not as a silent addition to it.
- **The colour tokens in `app/globals.css`.** `--color-bone-4` (`#474441` on
  `#0a0a0b`) sits at roughly 2:1 contrast — well under the 4.5:1 WCAG AA
  minimum for normal text — and it is used for more than decoration: the
  eyebrow label above every page title, and the archive's table headers. It
  reads as a deliberate "quiet secondary label" choice from the audited 1.1.0
  design, not an oversight, so it wasn't changed without design sign-off; it's
  worth a conscious decision either way.
- **Contact / About Us page.** Nothing on file states who or what entity is
  behind this project, and inventing an address or email would violate the
  project's own no-invented-data rule. Add `/about` once there's a real answer
  to "who is publishing this."

### What deployment still has to provide

Not achievable by editing files in this repository — they need a live server,
domain, or third-party account: the SSL certificate itself, a CDN, HTTP/2 or
HTTP/3 (both are the hosting layer's job — Vercel provides all three by
default), actual Gzip/Brotli negotiation, a real TTFB measurement, uptime
monitoring, Google Search Console / Analytics enrollment, and A/B testing
infrastructure. The code changes above (headers, canonical tags, schema) are
already in place and will take effect the moment the site is live; they do
nothing while the project only exists as this source tree.

## 1.2.0 — 12 September 2026

Merged in a second Next.js export (a same-day re-port from the HTML artifact)
that had drifted from this 1.1.0 codebase: it carried four new, properly
sourced discoveries but had regressed the Vengeance UI integration, the FAQ
/ method / privacy pages, the split `data/nodes/*.json` + tooling, and the
CHANGELOG itself. This release keeps the 1.1.0 codebase as the base and
ports across only the genuine data additions, verified against it.

### Data

- **Four new discoveries**, era `trade` (new — inserted after `civilization`):
  **Standardized Weights & Measures** (#217), **Banking** (#218),
  **Double-Entry Bookkeeping** (#219), **Long-Distance Caravan Trade** (#220).
  Each cites at least one subject-level source (Penn Museum, Encyclopaedia
  Britannica, ICAEW, British Museum) fetched and checked on 12 September 2026;
  none needs `source_required`. Added as `data/nodes/g7.json`; nothing in
  `g1`–`g6` moved.
- **Four new sources** in `data/sources.json`: `penn_weights`, `brit_bank`,
  `icaew_pacioli`, `bm_silkroads`.
- **Three existing recipes gained an alternate path**: `cordage` (+ stone ×
  fibre), `fishing` (+ bone × fibre), `spear` (+ wood × bone) — extra ways to
  reach early tools, not new endpoints.
- Totals: 220 nodes (204 core, 16 hidden, still 67 `source_required`), 71
  sources (59 topic-level, 12 general). Grand Theft Auto VI is unaffected:
  still depth 35, still a 101-craft minimum — the new branch is additive and
  does not sit on its path.
- `tools/validate.py` and `tools/build_db.py` both learned the `trade` era;
  the three new leaf discoveries were added to validate.py's `ENDPOINTS` so
  the dead-end check (`W3`) does not fire on them, matching how the project
  already treats other legitimate terminal nodes (`gps`, `virtual_world`).
  `data/db.json` was regenerated from the tools — `dataHash`, `depth`, `need`
  and `uses` are all freshly derived, never hand-edited.
- All copy that quoted the discovery count (`README.md`, `app/layout.tsx`,
  `app/method`, `app/faq`, `app/not-found.tsx`, `package.json`,
  `lib/types.ts`) updated from 216/200 to 220/204.

### Not carried over from the drifted export

Everything else in that export was either an inferior mechanical re-port of
code this codebase already had in a more finished form (a `@ts-nocheck`
functional `engine.ts`/`glyphs.ts` vs. this codebase's typed, class-based,
`useSyncExternalStore` versions — see 1.1.0 above), or simply missing
(Vengeance UI, the FAQ/method/privacy pages, the Python data tooling, this
changelog). None of it was ported.

### Known follow-up

This merge only had the two Next.js exports to work from — not the sibling
single-file HTML edition (`../evolution-sandbox/`) that `data:sync` /
`data:check` normally keep in step with this one. The four new discoveries
and three new recipes above should be backported into that project's data
by hand (or regenerated there) the next time it's available, or the two
editions will disagree on what's discoverable.

## 1.1.0 — 11 September 2026

An audit of the 9 September build, then fixes for everything it found.

### Data and sources

- **Sources are now graded, and the honesty rule is enforced.** Each source has a
  `scope`: `topic` (a page about the subject or its field) or `general` (a
  homepage, portal, collection search or index). 88 entries had been citing only
  general pages — 91 counting three whose one specific citation was off-topic —
  while the interface said "Every claim carries its evidence and its source",
  and none used the `source_required` flag the project's own rule called for.
- **28 new subject-level sources**, each fetched and checked against the entry's
  claims on 11 September 2026 — among them UNESCO, WHO, NASA, GPS.gov, the Nobel
  Foundation, the Smithsonian's 1903 Wright Flyer record, IEEE milestones, the
  Corning Museum of Glass, the American Chemical Society, and two peer-reviewed
  papers (*Nature* 2009 on the Swabian Jura flutes; *Living Reviews in
  Relativity* 2003 on GPS relativity). They cover the 14 hidden finds that had
  none, and computer, integrated circuit, microprocessor, vacuum tube, radio,
  telegraph, telephone, flight, artificial intelligence and smartphone.
- **67 entries are now marked `source_required`** (91 − 24); the archive has a
  filter for them. Four citations that did not cover their entry were removed
  (cinema ← a computer-graphics timeline; photography ← electric lighting; data
  and virtual city ← urbanisation data).
- All 39 existing URLs re-checked. The Met's Uruk essay moved to its current
  address, same essay.
- **Grand Theft Auto VI** is rated *rare*: it is one of the 200 core entries but
  had the rarity *hidden*, so its exhibit said "Hidden find" while the counters
  treated it as core. Its release date (19 November 2026) was re-verified against
  Take-Two's fiscal Q1 2027 results of 7 August 2026, now cited.
- Three texts aligned with their sources: **music** (the flutes are more than
  35,000 years old; UNESCO places the region's finds at 43,000–33,000 years),
  **glass** (≈ 4,000 years ago, not 3,500), **compass** (navigational use in the
  12th century; the contested Han-dynasty claim dropped).

### Tools

- `validate.py`: new checks — rarity vs hidden flag (E9), general-only sources
  without `source_required` (E10), malformed registry entries (E11), duplicate
  flags (E12), flag alongside a real source (W4), uncited sources (W5). UTF-8
  output so the report prints on a Windows console.
- `build_db.py`: adds `dataHash` (fingerprint of the authored data),
  `sourcesChecked` and `counts.sourceRequired`; escapes `</` in `db.js` so data
  text can never close the inline script.
- `build_artifact.py`: the check for a stray `</script>` or `</style>` in the
  injected files was dead code; it now fails the build, and a missing
  `build/db.js` gives a clear message.
- `patch_recipes.py`: safe to re-run — already-applied patches are skipped.
- `test_artifact.js`: no hard-coded browser path; 12 scenarios instead of 9,
  covering every fix below.

### Single-file edition

- **Exhibits opened from the graph or the archive were invisible** — the panel
  lived inside the hidden workspace view. It is now a column beside the bench,
  a drawer over the graph and the archive (with a close button and focus
  handling), and a full-width sheet on a phone.
- **"Start over" works in sandboxed frames.** `window.confirm()` is silently
  blocked there (the Artifact host is one), which left the button dead; it now
  asks in the page, keyboard-accessible.
- **Search results are clickable in every view.** The top bar now sits above
  the views; its dropdown had been painted under the graph canvas.
- The graph repaints only when something changes, instead of 60 times a second.
- The phone menu button is hidden on desktop by the stylesheet rather than an
  inline style, and the sheet's grab handle is hidden on desktop too.
- The search box shows its `/` shortcut; the archive footnote shows the date the
  sources were last checked.

### Next.js edition

- **Hydration no longer fails for returning players.** Saved progress was read
  during the first render, so the browser's markup never matched the server's.
  The engine is now an external store read with `useSyncExternalStore`, and
  progress loads after hydration.
- **Vengeance UI is actually used**: `AnimatedNumber` (top-bar counter),
  `StatsCounter` (archive), `Kbd` (search hint), `LineHoverLink` (page links),
  `FaqAccordion` (FAQ) — copied from the registry under MIT, restyled onto the
  project's tokens, each change listed in its header. framer-motion, previously
  an unused dependency, now drives two of them, pinned to the major version
  upstream uses (12.x).
- **Tailwind carries this app's own pages**; the shared design system moved into
  Tailwind's `components` layer, where its `button { padding: 0 }`-style resets
  no longer override utilities.
- **FAQ structured data fixed** — every JSON-LD answer was the question repeated.
  The FAQ's lens/telescope sentence now matches the graph.
- **Linting works again**: Next.js 16 removed `next lint`; ESLint 9 with
  `eslint-config-next` in a flat config.
- **No placeholder domain.** The site URL comes from `NEXT_PUBLIC_SITE_URL`
  (see `.env.example`), then Vercel's production domain, then localhost.
- Fonts via `next/font`, self-hosted: visitors' browsers no longer contact Google.
- Parity with the single-file edition: the same exhibit drawer, in-page reset
  confirmation, `/` shortcut, desktop-hidden menu button, idle graph and
  non-passive wheel zoom; "See the whole path" filters and frames the graph;
  clearing the first slot slides the second across instead of duplicating it.
- `npm run data:sync` / `data:check` keep data, tools and stylesheet identical
  to the canonical project; the Python tools run through `tools/py.mjs`, and
  `data:build` no longer shells out to `cp`, so all scripts work on Windows.

### Not verified here

The Next.js app could not be installed or built in the environment where these
fixes were made (the package registry was unreachable). Its components were
exercised instead through a harness: server-rendered and hydrated by React 19 in
Chromium, with `next/link` and framer-motion replaced by minimal stand-ins and
Tailwind compiled by a local Tailwind 3 — 13 scenarios, including the
returning-player hydration case that fails on the 1.0 code. Run
`npm install && npm run typecheck && npm run lint && npm run build` once on a
machine with network access to confirm.

## 14/10/2026 (continued) — Logic-First V3 Phase 1, gap closure
- Added `lib/visual3d/lods.ts` (quality tiers, SVG fallback), `lib/craft/motionPrefs.ts` (reduced motion / audio), `lib/content/altScoring.ts` (hard_reject / needs_review / feasible; no confidence input), `lib/content/candidates.ts` (bounded pool), `lib/server/modelAudit.ts` (hash-only provenance, redaction).
- `Reconstruction3D` now chooses its tier from the device; `Workbench` applies `resolveMotion` for pipeline items only.
- Tests: lods, motionPrefs, triage/candidates, modelAudit, museum isolation (065), release certification (068, golden digest of all 1896 known recipes in `lib/content/__tests__/fixtures/known_recipes.golden.json`).
- `npm run release:certify` runs the gate.
