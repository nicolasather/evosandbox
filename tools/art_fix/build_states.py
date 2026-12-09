"""Build data/art_states.json: one drawing for every worked state / by-product that had none."""
from __future__ import annotations
import glob, importlib, json, re, sys
from pathlib import Path
from lib import ROOT, REG
from check import lint, neighbours

for f in sorted(glob.glob(str(Path(__file__).parent / "batch_[a-e].py"))):
    importlib.import_module(Path(f).stem)

# the authoritative list: every state the game can hold that has no drawing in art.json / EXTRA_ART
art = json.load(open(ROOT / "data/art.json"))
src = (ROOT / "lib/processing/art.ts").read_text()
literal = set(a or b for a, b in re.findall(r"^\s{2}([a-z0-9_]+):\s*$|^\s{2}([a-z0-9_]+):\s*'", src, re.M))
r = json.load(open(ROOT / "data/crew/reactions.json")); v = json.load(open(ROOT / "data/crew/versatile.json")); p = json.load(open(ROOT / "data/processing.json"))
need = [x[2] for x in r["rows"]] + [x[1] for x in r["generic"]] + [s["id"] for s in v["states"]] + [s["id"] for s in p["states"]]
need = [i for i in need if i not in art and i not in literal]
missing = [i for i in need if i not in REG]
extra = [i for i in REG if i not in need]
print("states needing art:", len(need), "| drawn:", len(REG), "| missing:", missing, "| not needed:", extra)

new = {i: REG[i]().markup() for i in need if i in REG}
bad = {i: lint(m) for i, m in new.items() if lint(m)}
print("lint failures:", bad)
nb = neighbours(new, art)
close = sorted(((s, i, o) for i, (o, s) in nb.items() if s >= 0.80), reverse=True)
print("closest pairs (>=0.80):", len(close))
for s, i, o in close[:25]:
    print(f"  {s:.3f} {i} ~ {o}")
if "--write" in sys.argv:
    assert not missing and not bad
    json.dump(new, open(ROOT / "data/art_states.json", "w"), indent=0, ensure_ascii=False)
    print("wrote data/art_states.json", len(new))
