"""Build the pending (not yet reviewed) seed file from the item drafts. Never sets approval fields."""
import importlib, json, glob, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
BATCH = "discoveries-100-2026-12"
ARCH = {"digging_tool": "hafted_tool", "beam": "wood_rod", "hide_covering": "woven_fibre"}
FAM = {"hide": "organic", "plant": "organic", "water": "liquid"}
CAT = {"food": "biology"}
EXCLUDE = {"fish_hook", "sling"}
ids, names = set(), set()
for f in glob.glob(os.path.join(ROOT, "data/nodes/*.json")):
    try: d = json.load(open(f))
    except Exception: continue
    for n in (d if isinstance(d, list) else d.get("nodes", [])):
        if isinstance(n, dict): ids.add(n.get("id")); names.add(str(n.get("name", "")).lower())
seeds, sources, seen, skipped = [], {}, set(), []
for m in "abcdefghij":
    for it in importlib.import_module("items_" + m).ITEMS:
        if it["id"] in ids or it["name"].lower() in names or it["id"] in seen or it["id"] in EXCLUDE:
            skipped.append(it["id"]); continue
        seen.add(it["id"])
        sid = "wiki_" + it["page"].split("(")[0].rstrip("_").lower()
        sources[sid] = {"checked": "2026-12-08", "org": "Wikipedia", "scope": "topic", "t": "B",
                        "title": it["page"].replace("_", " "), "type": "encyclopedia",
                        "url": "https://en.wikipedia.org/wiki/" + it["page"]}
        note = "Drafted from the cited encyclopedia page fetched 2026-12-08; no editor has reviewed it yet."
        seeds.append({
            "aliases": [], "canonicalName": it["name"], "category": CAT.get(it["cat"], it["cat"]),
            "chronology": {"era": it["era"], "rangeStart": it["lo"], "rangeEnd": it["hi"], "anchorYear": None,
                           "display": it["display"], "uncertainty": it["unc"]},
            "claims": [{"claimId": f"{it['id']}_l{i}", "layer": f"l{i}", "text": it[f"l{i}"], "sourceIds": [sid],
                        "checkNote": note} for i in (1, 2, 3)],
            "itemId": it["id"],
            "materialProperties": {"family": FAM.get(it["fam"], it["fam"]), "properties": it["props"]},
            "modeEligibility": ["main-evolution", "survival", "reverse-evolution", "minimum-path"],
            "rarity": it["rar"], "schemaVersion": 3, "tags": ["discovery"] + it["tags"],
            "truthStatus": "pending_evidence",
            "visualBrief": {"archetype": ARCH.get(it["arch"], it["arch"]), "factualShapeNote": note.replace("no editor has reviewed it yet", "not yet reviewed"),
                            "material": FAM.get(it["fam"], it["fam"]), "stylized": True},
            "evidenceLabel": "Draft from an encyclopedia page: awaiting editor review",
        })
out = {"batch": BATCH, "era": "mixed", "fixture": False, "schemaVersion": 3, "sources": sources, "seeds": seeds}
json.dump(out, open(os.path.join(ROOT, f"data/verified_seeds/{BATCH}.json"), "w"), ensure_ascii=False, indent=2)
print(len(seeds), "seeds;", len(sources), "sources; skipped:", skipped)
