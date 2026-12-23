# The road of time: how to add to it

Three lists make the Timeline. Add a line to any of them and the road grows by itself; no other code has to change.

| What | Where | One line needs |
|---|---|---|
| A great find of humanity | `data/timeline/vital.json` | `id` of an existing item, `year` (negative = BCE), `basis`: the event that year rests on |
| A background | `components/timeline3d/periods.ts` | first year, what one sees, ground, road, light, how thickly people lived |
| A thing beside the road | `components/timeline3d/scenery.ts` | first and last year, zone (house, tall, tree, open, verge, drive, sky, mark) and a small shape |

- `vital.json` is the only list of what stands beside the road. An item that is not in it has no place there, however many the player finds; it is in the Graph and the Archive.
- Take only what everybody knows and what changed how people live: Fire, Bread, Wheel, Printing, Telephone. No parts, variants, brands or terms of a trade.
- An item with a sourced date stands at that date. `year` counts only for items whose own date is still a placeholder.
- A hidden item appears once it is found; until then the road does not hint at it.
- `components/__tests__/TimelineView.test.tsx` checks the order, the years and that every shape can be built.
- Shapes are built twice, plainly for the distance and finely for close by; a new shape needs nothing for that. What it is made of comes from its colour (`MADE` in `shapes.ts`) or from `.as('metal')`. `M.clear` is glass one can see through.
