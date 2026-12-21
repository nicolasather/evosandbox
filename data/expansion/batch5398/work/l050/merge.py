import json, sys, importlib.util, os
D = os.path.dirname(os.path.abspath(__file__))
W = os.path.dirname(D)
items = {}
for n in range(1, 11):
    spec = importlib.util.spec_from_file_location(f"g{n:02d}", os.path.join(D, f"g{n:02d}.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    for iid, rec, emb in m.ITEMS:
        if iid in items: print("TRÙNG ID", iid); sys.exit(1)
        items[iid] = {"rec": rec, "svg": m.BASE + emb + m.DET}
print("số item:", len(items))
json.dump({"items": items}, open(os.path.join(W, "out", "out_lot_050.json"), "w", encoding="utf-8"), ensure_ascii=False)
