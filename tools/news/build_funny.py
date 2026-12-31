"""Puts tools/news/breaking.txt and tools/news/funny.txt into data/news/funny.json, after the lines that stand there by hand (they are the ones without "f": 1)."""
import json, pathlib, sys
root = pathlib.Path(__file__).resolve().parents[2]; out = root / 'data/news/funny.json'; doc = json.loads(out.read_text()); own = [l for l in doc['lines'] if not l.get('f')]; seen = {l['t'] for l in own}; new, a, z = [], 0, 0
for i, l in enumerate((root / 'tools/news/funny.txt').read_text().splitlines(), 1):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[0] == '@': a, z = map(int, l[1:].split()); assert a < z, i; continue
    c, t = (q.strip() for q in l.split('|')); assert c and t[-1] in '.?!")', f'line {i}: {t}'; assert len(t) < 170, f'line {i} has {len(t)} letters'; assert t not in seen, f'line {i} is there twice'; assert '—' not in t; seen.add(t); new.append({'a': a, 'z': z, 'c': c, 't': t, 'f': 1})
# the little alarms: those that stand in the json by hand, and tools/news/breaking.txt
KINDS = 'eruption lava impact quake wave flood freeze storm drought fire field herd sky just'.split(); mine = [q for q in doc['small'] if not q.get('f')]; heads = {q['n'] for q in mine}; more = []
for i, l in enumerate((root / 'tools/news/breaking.txt').read_text().splitlines(), 1):
    l = l.strip()
    if not l or l[0] == '#': continue
    if l[0] == '@': a, z = map(int, l[1:].split()); assert a < z, i; continue
    k, n, at, t = (q.strip() for q in l.split('|')); assert k in KINDS, f'line {i}: {k}'; assert n not in heads, f'line {i} is there twice'; assert t[-1] in '.?!' and '—' not in l and len(t) < 230, f'line {i}: {len(t)}'; heads.add(n); more.append({'a': a, 'z': z, 'k': k, 'n': n, 'at': at, 't': t, 'f': 1})
doc['small'] = mine + more; print(len(mine), '+', len(more), 'little alarms')
doc['lines'] = own + new; s = json.dumps({k: v for k, v in doc.items() if k not in ('lines', 'small')}, ensure_ascii=False, indent=1)
out.write_text(s[:-2].rstrip() + ',\n "small": [\n  ' + ',\n  '.join(json.dumps(l, ensure_ascii=False) for l in doc['small']) + '\n ],\n "lines": [\n  ' + ',\n  '.join(json.dumps(l, ensure_ascii=False) for l in doc['lines']) + '\n ]\n}\n'); print(len(own), '+', len(new), '=', len(doc['lines']))
