# The road of time: how to add to it

Three lists make the Timeline. Add a line to any of them and the road grows by itself; no other code has to change.

| What | Where | One line needs |
|---|---|---|
| A vital find of humanity | `data/timeline/vital.json` | `id` of an existing item, `year` (negative = BCE), `basis`: the event that year rests on |
| A background | `components/timeline3d/periods.ts` | first year, what one sees, ground, road, light, how thickly people lived |
| A thing beside the road | `components/timeline3d/scenery.ts` | first and last year, zone (house, tall, tree, open, verge, drive, sky, mark) and a small shape |

- The major world inventions of `data/majors.json` are always vital; do not repeat them here.
- An item with a sourced date stands at that date. `year` in `vital.json` counts only for items whose own date is still a placeholder.
- Items without a sure date and outside both lists are not on the road. They would stand in the wrong century.
- `components/__tests__/TimelineView.test.tsx` checks the order, the years and that every shape can be built.
