# The road of time: how to add to it

Three lists make the Timeline. Add a line to any of them and the road grows by itself; no other code has to change.
After today it also grows without any of them (see "Times to come").

| What | Where | One line needs |
|---|---|---|
| A great find of humanity | `data/timeline/vital.json` | `id` of an existing item, `year` (negative = BCE), `basis`: the event that year rests on |
| A background | `components/timeline3d/periods.ts` | first year, what one sees, ground, road, light, how thickly people lived |
| A thing beside the road | `components/timeline3d/scenery.ts` | first and last year, zone (house, tall, tree, open, verge, drive, sky, mark) and a small shape |

- Up to today `vital.json` is the only list of what stands beside the road. An item that is not in it has no place there, however many the player finds; it is in the Graph and the Archive.
- Take only what everybody knows and what changed how people live: Fire, Bread, Wheel, Printing, Telephone. No parts, variants, brands or terms of a trade.
- An item with a sourced date stands at that date. `year` counts only for items whose own date is still a placeholder.
- A hidden item appears once it is found; until then the road does not hint at it.
- `components/__tests__/TimelineView.test.tsx` checks the order, the years and that every shape can be built.
- Shapes are built twice, plainly for the distance and finely for close by; a new shape needs nothing for that. What it is made of comes from its colour (`MADE` in `shapes.ts`) or from `.as('metal')`. `M.clear` is glass one can see through.

## Times to come (2027 to Type III, now 765118)

- The road ends in `roadEnd` in `data/kardashev/rules.json`: the year of Type III. Move that year and the road moves with it.
- **Places**: in 2378 the road climbs off the ground, through the clouds and into space, and from then on it follows where people live: a wheel town, Mars, the inside of a turning cylinder, the clouds of Venus, the Moon, a ring without a roof, between the mirrors of the Sun and the shells of a thinking machine, worlds of other stars, a black hole, outside the galaxy, and home at the end. `place` in a line of `periods.ts` says where; a thing in `scenery.ts` says with `on` in which places it stands (without it: only on the Earth). Where there is no air the traveller wears a suit.
- **A new place** needs one entry in `PLACES` (air, deck or ground, `lift` = how many metres the road climbs, `like` = the older place whose houses and ships also fit), its sky in `SKY_FRAG` (`materials.ts`, with its switch set in `scene.ts`) and a line in `PERIODS`. The slopes lay themselves (`slopes` in `model.ts`).
- **Signs**: every line of `data/news/humanity.json` and every event of `tools/earth/events.txt` that lies after 2026 stands beside the road at its year, as on the Earth tab. "A guess" is said on the sign itself. Write new lines there, not here.
- **Items**: where `vital.json` leaves more than about 55 years empty, one item of the catalogue stands in the gap (`fillsOf` in `components/timeline3d/model.ts`); after Type II (5118) a gap is 13 per cent of the year, so that 760,000 years do not make an endless road: the rarest one, then the one most is made from. New items with later dates turn up by themselves; to choose one by hand, put it into `vital.json`.

## What each thing looks like

- A find stands on its plinth as a solid thing, made from its own drawing (`components/timeline3d/shows.ts`). What it is made of comes from its name (`KIND`), else from its age (`byAge`). A new item needs nothing for that.
- A find not made yet stands under a cloth.
- The river (`water.ts`) keeps clear of towns and famous buildings by itself; `water` in a line of `periods.ts` says how broad it is. Zones `bank` and `boat` in `scenery.ts` are for what stands beside it and goes on it.
- Trees: `trees.ts`. People and the traveller's clothes (`WARDROBE`): `folk.ts`. The camera's shots on foot: `SHOTS` in `camera.ts`.
