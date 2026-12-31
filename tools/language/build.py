#!/usr/bin/env python3
"""ALL THE LANGUAGES -> public/language/all.bin and data/language/stories.json
usage: python3 tools/language/build.py FOLDER     FOLDER holds languages.csv and values.csv of github.com/glottolog/glottolog-cldf (Glottolog 5.4, CC BY 4.0) and
forms.csv and asjp_languages.csv of github.com/lexibank/asjp (ASJP 21, CC BY 4.0). The stories are ours: stories.txt."""
import collections, csv, gzip, json, sys
from pathlib import Path
here = Path(__file__).parent; root = here.parent.parent; src = Path(sys.argv[1]); R = lambda f: csv.DictReader(open(src / f, encoding='utf8'))
G = {r['ID']: r for r in R('languages.csv')}; val = collections.defaultdict(dict)
for v in R('values.csv'):
    if v['Parameter_ID'] in ('aes', 'category'): val[v['Language_ID']][v['Parameter_ID']] = v['Value']
KEEP = {'Spoken_L1_Language', 'Sign_Language', 'Pidgin', 'Mixed_Language', 'Artificial_Language'}
story = {}
for l in (here / 'stories.txt').read_text().splitlines():
    if not l or l[0] == '#': continue
    r = l.split('|'); assert len(r) == 9, r; assert r[0] not in story, r[0]; story[r[0]] = dict(zip(['own', 'who', 'hello', 'say', 'three', 'water', 'voice', 't'], r[1:]))
iso = {r['ISO639P3code']: r for r in G.values() if r['ISO639P3code'] and r['Level'] != 'family'}
# ---- words, in the signs of ASJP, turned into letters one can read
WORD = {'1': 'I', '11': 'one', '12': 'two', '75': 'water', '82': 'fire', '72': 'sun', '40': 'eye', '48': 'hand', '21': 'dog', '100': 'name'}; W = list(WORD)
SAY = {'S': 'sh', 'Z': 'zh', 'C': 'ch', 'j': 'j', 'T': 'ty', '5': 'ny', 'N': 'ng', 'X': 'kh', 'x': 'kh', '7': "'", 'L': 'ly', 'E': 'e', '3': 'ə', '8': 'th', 'c': 'ts', 'G': 'gh', 'q': 'q', '!': '!', '"': "'"}
def plain(f):
    out = ''
    for ch in f.split(',')[0].strip():
        if ch in '%*~$ -': continue
        out += SAY.get(ch, ch)
    return out
lang = lambda g: (G[g]['Language_ID'] or g) if g in G else None
doc = {r['ID']: r for r in R('asjp_languages.csv')}; forms = collections.defaultdict(dict)
for f in R('forms.csv'):
    if f['Parameter_ID'] in WORD and f['Value'] and f['Parameter_ID'] not in forms[f['Language_ID']]: forms[f['Language_ID']][f['Parameter_ID']] = plain(f['Value'])
best = {}
for d, w in forms.items():
    r = doc.get(d);
    if not r or not r['Glottocode'] or 'PROTO' in d: continue
    g = lang(r['Glottocode']); own = r['Glottocode'] == g
    if g and (g not in best or (len(w), own) > (len(best[g][0]), best[g][1])): best[g] = (w, own, r)
out, fam, fams = [], {}, []
def family(r):
    k = r['Family_ID'] or r['ID']; n = G[k]['Name'] if r['Family_ID'] else ''
    if not n: return -1
    if k not in fam: fam[k] = len(fams); fams.append([n, 0])
    fams[fam[k]][1] += 1; return fam[k]
want = {iso[i]['ID'] for i in story}
def add(r, i=None):
    par = G[r['Language_ID']] if r['Level'] == 'dialect' and r['Language_ID'] else r; v = val[par['ID']]; w = best.get(par['ID'], ({}, 0, {}))[0]; st = int(v.get('aes') or 0); code = i or r['ISO639P3code'] or ''; last = (r['Last_Year_Of_Documentation'] or '').strip()
    la, lo = r['Latitude'] or par['Latitude'], r['Longitude'] or par['Longitude']
    if not la: return
    kind = {'Sign_Language': 1, 'Pidgin': 2, 'Artificial_Language': 3, 'Mixed_Language': 2}.get(v.get('category'), 0)
    out.append([r['Name'], round(float(la), 2), round(float(lo), 2), family(par), st, r['Countries'] or par['Countries'] or '', code if (code in story) else '', kind, last if st == 6 else '', '|'.join(w.get(k, '') for k in W) if len(w) > 3 else ''])
for r in G.values():
    if (r['Level'] == 'language' and val[r['ID']].get('category') in KEEP) or r['ID'] in want: add(r)
have = {o[6] for o in out}; print('stories without a place:', [i for i in story if i not in have])
place = {'epo': (52.2, 21.0)}
for i in story:
    if i not in have and i in iso and i in place: iso[i]['Latitude'], iso[i]['Longitude'] = map(str, place[i]); add(iso[i])
print(len(out), 'languages', len(fams), 'families', collections.Counter(o[4] for o in out), 'with words', sum(1 for o in out if o[9]), 'stories', sum(1 for o in out if o[6]))
cols = list(map(list, zip(*out))); raw = json.dumps(dict(words=[WORD[k] for k in W], families=fams, name=cols[0], lat=cols[1], lon=cols[2], fam=cols[3], state=cols[4], land=cols[5], story=cols[6], kind=cols[7], last=cols[8], say=cols[9]), ensure_ascii=False, separators=(',', ':')).encode()
(root / 'public/language').mkdir(exist_ok=True); p = root / 'public/language/all.bin'; p.write_bytes(gzip.compress(raw, 9, mtime=0)); print(len(raw), p.stat().st_size)
(root / 'data/language').mkdir(exist_ok=True); (root / 'data/language/stories.json').write_text(json.dumps(story, ensure_ascii=False, separators=(',', ':')))
print([f for f in sorted(fams, key=lambda f: -f[1])[:26]])
if len(sys.argv) > 2: # hold ours against the catalogue
    by = {o[6]: o for o in out if o[6]}
    for i, s in story.items():
        o = by.get(i)
        if o and o[9]: q = o[9].split('|'); print(i, '|', s['three'], '|', s['water'], '|| asjp', q[1], q[2], q[3])
