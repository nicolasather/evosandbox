#!/usr/bin/env python3
"""Takes the pictures out of the packed models: public/animals/<id>.glb keeps the shape, <id>-0.webp, <id>-1.webp ... are its skins.
The page's security policy lets the game load files of its own site, but not pictures unpacked in memory (blob:), and it stays as it is.
Run after pack.mjs:  python3 -I tools/animals/split.py public/animals     A model that is already split is left alone."""
import json, struct, sys
from pathlib import Path

def split(path: Path) -> str:
    raw = path.read_bytes(); n = struct.unpack_from('<I', raw, 12)[0]; doc = json.loads(raw[20:20 + n]); body = raw[20 + n + 8:]
    pics = {im['bufferView']: im for im in doc.get('images', []) if 'bufferView' in im}
    if not pics: return f'{path.name}: already split'
    ext = {'image/webp': 'webp', 'image/png': 'png', 'image/jpeg': 'jpg'}; views, new, out = [], {}, bytearray()
    for i, v in enumerate(doc['bufferViews']):
        if i in pics:
            im = pics[i]; k = doc['images'].index(im); a = v.get('byteOffset', 0); name = f"{path.stem}-{k}.{ext[im['mimeType']]}"
            (path.parent / name).write_bytes(body[a:a + v['byteLength']]); del im['bufferView'], im['mimeType']; im['uri'] = name; continue
        src = v.get('extensions', {}).get('EXT_meshopt_compression', v)     # a packed view: its real bytes are named in the extension
        if src['buffer'] == 0:
            while len(out) % 16: out.append(0)
            a = src.get('byteOffset', 0); src['byteOffset'] = len(out); out += body[a:a + src['byteLength']]
        new[i] = len(views); views.append(v)
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'bufferView' and isinstance(v, int): o[k] = new[v]
                else: walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(doc.get('accessors', [])); walk(doc.get('meshes', [])); doc['bufferViews'] = views; doc['buffers'][0]['byteLength'] = len(out)
    while len(out) % 4: out.append(0)
    j = json.dumps(doc, separators=(',', ':'), ensure_ascii=False).encode(); j += b' ' * (-len(j) % 4)
    path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(out)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(out), 0x004E4942) + bytes(out))
    return f'{path.name}: {len(pics)} skins, {path.stat().st_size // 1024} KB left in the model'

for p in sorted(Path(sys.argv[1]).glob('*.glb')): print(split(p))
