#!/usr/bin/env python3
"""portraits of the creatures: PNGs of our own 3D models (460 px, clear ground) -> public/life/look/N.webp sheets + data/life/looks.json
usage: python3 tools/life/looks.py FOLDER   (FOLDER/<id>.png, drawn with the family models of components/scale/fam)"""
import json, sys
from pathlib import Path
from PIL import Image
root = Path(__file__).parent.parent.parent; src = Path(sys.argv[1]); C = json.loads((root / 'data/life/food.json').read_text())['creatures']; S, COLS = 168, 8; out = root / 'public/life/look'; out.mkdir(parents=True, exist_ok=True)
for f in out.glob('*.webp'): f.unlink()
at, sheets = {}, []; PER = COLS * COLS
for i, c in enumerate(C):
    im = Image.open(src / f"{c['id']}.png").convert('RGBA'); box = im.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox(); im = im.crop(box); k = min((S - 6) / im.width, (S - 6) / im.height); im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    if i % PER == 0: sheets.append(Image.new('RGBA', (S * COLS, S * COLS), (0, 0, 0, 0)))
    q = i % PER; sheets[-1].paste(im, (q % COLS * S + (S - im.width) // 2, q // COLS * S + (S - im.height) // 2)); at[c['id']] = i
size = 0
for n, s in enumerate(sheets): p = out / f'{n}.webp'; s.save(p, quality=84, method=6); size += p.stat().st_size
(root / 'data/life/looks.json').write_text(json.dumps(dict(cell=S, cols=COLS, at=at), separators=(',', ':'))); print(len(C), 'portraits', len(sheets), 'sheets', size)
