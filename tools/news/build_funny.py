"""Puts tools/news/funny.txt into data/news/funny.json, after the lines that stand there by hand (they are the ones without "f": 1)."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[2]; out = root / 'data/news/funny.json'; doc = json.loads(out.read_text()); own = [l for l in doc['lines'] if not l.get('f')]; seen = {l['t'] for l in own}; new, a, z = [], 0, 0
for i, l in enumerate((root / 'tools/news/funny.txt').read_text().splitlines(), 1):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[0] == '@': a, z = map(int, l[1:].split()); assert a < z, i; continue
    c, t = (q.strip() for q in l.split('|')); assert c and t[-1] in '.?!")', f'line {i}: {t}'; assert len(t) < 170, f'line {i} has {len(t)} letters'; assert t not in seen, f'line {i} is there twice'; assert '—' not in t; seen.add(t); new.append({'a': a, 'z': z, 'c': c, 't': t, 'f': 1})
doc['lines'] = own + new; s = json.dumps({k: v for k, v in doc.items() if k != 'lines'}, ensure_ascii=False, indent=1)
out.write_text(s[:-2].rstrip() + ',\n "lines": [\n  ' + ',\n  '.join(json.dumps(l, ensure_ascii=False) for l in doc['lines']) + '\n ]\n}\n'); print(len(own), '+', len(new), '=', len(doc['lines']))
