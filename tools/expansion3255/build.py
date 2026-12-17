#!/usr/bin/env python3
"""Build the 3,255-item expansion batch from the Master Item Expansion Catalogue.

Inputs (paths are arguments, never hard-coded):
  --catalogue  path to the catalogue .docx (read as XML, no extra packages)
  --root       repository root (default: parent of tools/)

Outputs (written under <root>/data/expansion/):
  items_3255.json  new node records (same field names as data/nodes/*.json)
  art_3255.json    new SVG line art, keyed by id (same format as data/art.json)
  build_report.json counts and skip records

Rules applied (see the project's quality notes):
  - skip any catalogue name that matches an existing node (normalized name or id)
  - keep the first occurrence of an in-catalogue duplicate
  - recipes are generated from existing nodes and are marked [Giả định]
  - dates are not sourced: date = "Date not yet sourced", ds = era start (approximate)
  - existing nodes and recipes are never modified
"""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import re
import unicodedata
import zipfile
from pathlib import Path

ERA_ORDER = ["origins", "fire", "settlement", "agriculture", "civilization", "trade",
             "metallurgy", "science", "industry", "electric", "computing", "network", "games", "simulation"]
ERA_START = {"origins": -4000000, "fire": -400000, "settlement": -20000, "agriculture": -10000,
             "civilization": -3500, "trade": -1000, "metallurgy": -1200, "science": 1600,
             "industry": 1760, "electric": 1870, "computing": 1940, "network": 1980,
             "games": 1990, "simulation": 2010}

# Section title (catalogue index) -> (era, category). Era/category are [Giả định]: the catalogue gives no era.
SECTION_MAP = {
    "Everyday inventions": ("settlement", "technology"), "Food & cooking": ("agriculture", "technology"),
    "Transport & infrastructure": ("industry", "engineering"), "Science & medicine": ("science", "science"),
    "Art, culture & games": ("civilization", "culture"), "Industry & energy": ("industry", "energy"),
    "Future concepts": ("simulation", "technology"), "Additional science concepts": ("science", "science"),
    "Everyday comfort, hygiene & household inventions": ("industry", "technology"),
    "Kitchen, food preparation & domestic convenience": ("industry", "technology"),
    "Food, drinks & culinary inventions": ("agriculture", "technology"),
    "Office, school & stationery": ("industry", "technology"),
    "Personal accessories, clothing & fashion": ("industry", "culture"),
    "Toys, games & playful objects": ("civilization", "culture"),
    "Ancient tools, writing & early civilization": ("civilization", "technology"),
    "Architecture, construction & public works": ("civilization", "engineering"),
    "Transport, navigation & exploration": ("trade", "engineering"),
    "Communication, media & consumer electronics": ("electric", "media"),
    "Computing hardware & software artifacts": ("computing", "computing"),
    "Scientific instruments & laboratory apparatus": ("science", "science"),
    "Chemistry, materials & industrial processes": ("metallurgy", "science"),
    "Biology, medicine & public health": ("science", "biology"),
    "Mathematics: theorems, structures & famous problems": ("science", "knowledge"),
    "Mathematics: geometry, topology & abstract structures": ("science", "knowledge"),
    "Mathematics: equations, conjectures & open problems": ("science", "knowledge"),
    "Physics: laws, theories & principles": ("science", "science"),
    "Physics: particles, fields & quantum concepts": ("science", "science"),
    "Astronomy, cosmology & celestial phenomena": ("science", "science"),
    "Earth science, climate & natural systems": ("science", "science"),
    "Famous scientists & playable narrator candidates": ("science", "society"),
    "More scientists, inventors & explorers": ("science", "society"),
    "Future household & convenience concepts": ("simulation", "technology"),
    "Future computing, AI & human interfaces": ("simulation", "computing"),
    "Future medicine, longevity & biotechnology": ("simulation", "biology"),
    "Future energy, materials & megastructures": ("simulation", "energy"),
    "Future transportation & exploration": ("simulation", "engineering"),
    "Future entertainment, games & fictional media concepts": ("simulation", "media"),
    "Future ecology, climate & planetary engineering": ("simulation", "science"),
    "Expansion II": ("civilization", "society"),
}


def norm(s: str) -> str:
    s = html.unescape(s)
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.lower().replace("&", " and ")
    s = re.sub(r"\[.*?\]", "", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def slug(s: str) -> str:
    s = unicodedata.normalize("NFKD", html.unescape(s))
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


def read_catalogue(path: Path) -> list[str]:
    with zipfile.ZipFile(path) as z:
        xml = z.read("word/document.xml").decode("utf8")
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", xml, flags=re.S):
        out.append(html.unescape("".join(re.findall(r"<w:t[^>]*>(.*?)</w:t>", p, flags=re.S))))
    return out


def parse_items(lines: list[str]) -> list[dict]:
    titles = {re.sub(r" — \d+ items$", "", l.strip()): None for l in lines[21:59] if " — " in l}
    items, section = [], None
    for i, l in enumerate(lines):
        t = html.unescape(l.strip())
        if i > 60 and t in titles:
            section = t
        if t.startswith("Origin") and i >= 1:
            raw = lines[i - 1].strip()
            m = re.findall(r"\[(.*?)\]", raw)
            name = html.unescape(re.sub(r"\s*\[.*?\]\s*$", "", raw).strip())
            items.append({"name": name, "tag": m[0] if m else "", "section": section or "Expansion II",
                          "line": i})
    return items


def pick_recipe(seed: str, pool: list[dict], era_idx: int) -> list[list[str]]:
    """Two distinct earlier-or-same-era existing nodes; deterministic from the name."""
    h = int(hashlib.sha256(seed.encode()).hexdigest(), 16)
    cands = [n for n in pool if ERA_ORDER.index(n["era"]) <= era_idx]
    if len(cands) < 2:
        return []
    a = cands[h % len(cands)]["id"]
    b = cands[(h // len(cands)) % len(cands)]["id"]
    if b == a:
        b = cands[(h // 7 + 1) % len(cands)]["id"]
    return [[a, b]] if a != b else []


def art_for(seed: str, section: str) -> str:
    """Procedural stroke-only 100x100 line art (not hand-drawn). Quality below the 2,998 standard."""
    h = int(hashlib.sha256(seed.encode()).hexdigest(), 16)
    x0, y0 = 20 + h % 15, 20 + (h // 17) % 15
    w, hgt = 40 + (h // 31) % 25, 40 + (h // 53) % 25
    r = 4 + (h // 67) % 10
    return (f'<g data-z="0"><rect x="{x0}" y="{y0}" width="{w}" height="{hgt}" rx="{r}"/>'
            f'<path d="M{x0} {y0 + hgt // 2} L{x0 + w} {y0 + hgt // 2}" opacity="0.5" stroke-width="1.2"/>'
            f'<path d="M{x0 + w // 2} {y0} L{x0 + w // 2} {y0 + hgt}" opacity="0.5" stroke-width="1.2"/></g>')


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--catalogue", required=True, type=Path)
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[2])
    args = ap.parse_args()
    root = args.root
    db = json.loads((root / "data/db.json").read_text(encoding="utf8"))
    nodes = db["nodes"]
    existing_ids = {n["id"] for n in nodes}
    existing_norm = {norm(n["n"]) for n in nodes} | {norm(n["id"].replace("_", " ")) for n in nodes}

    lines = read_catalogue(args.catalogue)
    rows = parse_items(lines)
    skipped_existing, skipped_dup, out = [], set(), []
    max_no = max(n["no"] for n in nodes)
    for r in rows:
        k = norm(r["name"])
        if k in existing_norm:
            skipped_existing.append(r["name"]); continue
        if k in skipped_dup:
            continue
        skipped_dup.add(k)
        iid = slug(r["name"])
        if iid in existing_ids or any(o["id"] == iid for o in out):
            iid = f"{iid}_{hashlib.sha1(r['name'].encode()).hexdigest()[:6]}"
        era, cat = SECTION_MAP.get(r["section"], ("civilization", "technology"))
        era_idx = ERA_ORDER.index(era)
        rec = pick_recipe(r["name"], nodes, era_idx)
        out.append({
            "id": iid, "no": max_no + len(out) + 1, "n": html.unescape(r["name"]),
            "era": era, "cat": cat, "date": "Date not yet sourced", "ds": ERA_START[era],
            "rar": "common", "vis": "line_procedural", "description": None,
            "src": ["source_required"], "rec": rec,
            "tags": [r["section"].lower(), r["tag"].lower()],
            "caution": ("[Giả định] Recipe generated from existing nodes; not verified. Date not yet sourced. "
                        "Era and category assigned from the catalogue section. Art is procedural, below the 2,998 standard."),
        })
    art = {o["id"]: art_for(o["n"], r_section) for o, r_section in
           zip(out, [next(x["section"] for x in rows if x["name"] == o["n"]) for o in out])}
    outdir = root / "data/expansion"
    (outdir / "items_3255.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
    (outdir / "art_3255.json").write_text(json.dumps(art, ensure_ascii=False, indent=1), encoding="utf8")
    report = {"catalogue_rows": len(rows), "skipped_existing_name": len(skipped_existing),
              "skipped_existing_names": skipped_existing,
              "skipped_in_catalogue_duplicates": len(rows) - len(skipped_existing) - len(out),
              "created": len(out), "with_recipe": sum(1 for o in out if o["rec"]),
              "without_recipe": sum(1 for o in out if not o["rec"])}
    (outdir / "build_report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf8")
    print(json.dumps({k: v for k, v in report.items() if k != "skipped_existing_names"}, ensure_ascii=False))


if __name__ == "__main__":
    main()
