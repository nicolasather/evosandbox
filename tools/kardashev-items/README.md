# The items of the road to Type III

121 items and 484 ways to make them, written from the owner's report on the three levels of the Kardashev scale (28/12/2026),
with 29 corrected texts of older items and new ways for older ones that used the Dyson sphere long before its time.

| File | What it holds |
|---|---|
| `items.txt` | The items: name, year, category, F / H / I, two lines, at least four ways |
| `extra_ways.txt` | Ways for items that were in the game before |
| `texts.txt` | New words for items that were in the game before |
| `still_used.txt` | Things people still use in the far future |
| `draw.py` | One drawing for each item, made of the parts of `tools/art-system/craft` |
| `build.py` | Checks all of it and writes it into the game |

**F** is known. **H** is a prediction or a hypothesis that somebody has published. **I** is imagined: the second line then opens with "Imagined:".
Years from 2027 on are guesses, set by the scale (`forecast` in `data/kardashev/config.json`).

## Change or add an item

1. Make the list of what is in the game (about a minute):
   `NEXT_PUBLIC_EXPANSION_3255=on NEXT_PUBLIC_ERA_RULE=on node --max-old-space-size=8000 --import ./tools/era-rule/reg.mjs tools/era-rule/dump.mjs`
2. Change `items.txt`. A new item also needs a function in `draw.py` under `@it('Its Name')`.
3. `python3 tools/kardashev-items/build.py` only checks. With `--write` it writes the files it names at its top.
4. `python3 tools/earth/build.py` when words of the Earth tab have changed too.

The reason after a way (`A + B : why`) is for whoever reads the list, and is left out where it is plain. The game does not show it.
`build.py` keeps the layout of the big JSON files, so a change stays small in git.

## Errors

| Code | What it means | What to do |
|---|---|---|
| KD-01 | A line does not have its six columns | Count the `\|` in that line |
| KD-02 | An item that a line names is not in the game | Write its name exactly as in the game, or make the list of step 1 again |
| KD-03 | The name is taken | Choose another |
| KD-04 | Not F, H or I | Put one of the three |
| KD-05 | A line of text is too long | First line at most 110 characters, second 170 |
| KD-06 | A way is not two different other items | Write `A + B` |
| KD-07 | A piece is newer than the item | Take one that is there already |
| KD-08 | Only old things in a way | One piece has to be of the item's own time (`tools/recipe-cards/README.md`) |
| KD-09 | The pair already makes something else | Take another pair |
| KD-10 | One old thing stands in too many ways of an item | At most two |
| KD-11 | Fewer than four good ways | Write more |
| KD-12 | The item cannot be reached from the first materials | One of its ways needs pieces that can be |
