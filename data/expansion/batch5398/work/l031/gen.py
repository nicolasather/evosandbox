# Sinh công thức (5 cặp) và hình (SVG nét currentColor) cho lô 031. Đầu ra: work/out/out_lot_'+LOT+'.json
import json, os, random, re, hashlib, sys
LOT = sys.argv[1] if len(sys.argv) > 1 else '031'
W = os.path.dirname(os.path.abspath(__file__))
B = os.path.abspath(os.path.join(W, '..', '..'))
ROOT = os.path.abspath(os.path.join(B, '..', '..', '..'))
lot = json.load(open(os.path.join(B, 'work', 'lots', 'lot_'+LOT+'.json'), encoding='utf-8'))
nodes = {n['id']: n for n in json.load(open(os.path.join(B, 'nodes_5398.json'), encoding='utf-8'))['nodes']}
other = set()
for p in [os.path.join(ROOT, 'data', 'db.json'), os.path.join(ROOT, 'data', 'expansion', 'merge', 'layer.json'),
          os.path.join(ROOT, 'data', 'expansion', 'merge', 'craft_nodes.json'), os.path.join(B, 'layer_5398.json')]:
    d = json.load(open(p, encoding='utf-8'))
    arr = d['nodes'] if isinstance(d, dict) else d
    other |= {n['id'] for n in arr}
pool = []
for line in open(os.path.join(B, 'work', 'pool.tsv'), encoding='utf-8').read().splitlines()[1:]:
    i, n, ds = line.split('\t'); pool.append((i, n, int(ds)))
pool = [p for p in pool if not p[0].startswith('br_')]
taken = set(json.load(open(os.path.join(B, 'work', 'taken_pairs.json'))))
glob = json.load(open(os.path.join(B, 'work', 'global_owner.json')))
STOP = {'of', 'the', 'and', 'a', 'an', 'for'}
PREFIX = {'tokamak', 'stellarator', 'aneutronic', 'solid', 'superconducting'}
def toks(s):
    return [t for t in re.split(r'[^a-z0-9]+', s.lower()) if t and t not in STOP]
used = set(); out = {}
rng = random.Random(int(LOT))
lot_sorted = sorted(lot, key=lambda x: x['ds'])
earlier_used = set()
for x in lot_sorted:
    iid, ds = x['id'], x['ds']
    name_t = set(toks(x['n']))
    noun_t = {t for t in name_t if t not in PREFIX and t not in ('room', 'temp', 'effect')}
    cands = []
    for i, n, d in pool:
        if d > ds or i == iid: continue
        ov = len(set(toks(n)) & noun_t)
        cands.append((ov, rng.random(), i))
    cands.sort(reverse=True)
    good = [c[2] for c in cands if c[0] > 0][:60]
    basics = [c[2] for c in cands if c[0] == 0][:400]
    recs = []
    # đóng góp: một cặp dùng item lô trước (ds nhỏ hơn) chưa được dùng
    prev = [y['id'] for y in lot_sorted if y['ds'] <= ds and y['id'] != iid and y['id'] not in earlier_used]
    if prev:
        p = prev[0]; earlier_used.add(p)
        for b in basics:
            k = '|'.join(sorted((p, b)))
            if k not in taken and k not in glob and k not in used:
                recs.append([p, b]); used.add(k); break
    pool_pick = good + basics
    for a in pool_pick:
        if len(recs) >= 5: break
        for b in rng.sample(pool_pick, min(len(pool_pick), 30)):
            if len(recs) >= 5: break
            if a == b: continue
            k = '|'.join(sorted((a, b)))
            if k in taken or k in glob or k in used: continue
            recs.append([a, b]); used.add(k)
    out[iid] = {'rec': recs[:5]}
# hình
def fam(name):
    n = name.lower()
    for key, f in [('coil', 'ring'), ('winding', 'ring'), ('loop', 'ring'), ('track', 'rail'), ('tether', 'rail'),
                   ('cable', 'rail'), ('blanket', 'plate'), ('plate', 'plate'), ('wall', 'plate'), ('shield', 'plate'),
                   ('foil', 'plate'), ('sail', 'plate'), ('mirror', 'plate'), ('road', 'plate'), ('leaf', 'plate'),
                   ('fin', 'comb'), ('exchanger', 'comb'), ('grid', 'comb'), ('nozzle', 'cone'), ('thruster', 'cone'),
                   ('beamer', 'cone'), ('farm', 'comb'), ('collector', 'cone'), ('harvester', 'cone'),
                   ('capture', 'tube'), ('photobioreactor', 'tube'), ('sorbent', 'tube'), ('algae', 'tube'),
                   ('cell', 'orb'), ('core', 'orb'), ('pellet', 'orb'), ('capacitor', 'orb'), ('battery', 'orb'),
                   ('vault', 'orb'), ('cavity', 'orb'), ('trap', 'orb'), ('sensor', 'orb'), ('detector', 'orb'),
                   ('reactor', 'orb'), ('node', 'orb'), ('chamber', 'orb'), ('probe', 'orb'), ('fuel', 'orb'),
                   ('electrolyzer', 'orb'), ('sail', 'plate'), ('divertor', 'plate'), ('ring', 'ring')]:
        if key in n: return f
    return 'orb'
def svg_for(item):
    r = random.Random(hashlib.md5(item['id'].encode()).hexdigest())
    f = fam(item['n'])
    pref = item['id'].split('_')[0]
    g0, g4, g8 = [], [], []
    if f == 'ring':
        for k in range(3):
            rx, ry = 34 - k * 7, 16 - k * 3
            g0.append(f'<ellipse cx="50" cy="50" rx="{rx}" ry="{ry}"/>')
        for a in range(0, 360, 45):
            g4.append(f'<line x1="{50+30*__import__("math").cos(__import__("math").radians(a)):.1f}" y1="{50+12*__import__("math").sin(__import__("math").radians(a)):.1f}" x2="{50+36*__import__("math").cos(__import__("math").radians(a)):.1f}" y2="{50+18*__import__("math").sin(__import__("math").radians(a)):.1f}"/>')
    elif f == 'rail':
        g0.append('<path d="M6 70 Q50 20 94 70"/>'); g0.append('<path d="M6 80 Q50 30 94 80"/>')
        for x in range(12, 95, 12): g4.append(f'<line x1="{x}" y1="{70-(x>48 and 0 or 0)}" x2="{x}" y2="{76}"/>')
    elif f == 'plate':
        g0.append('<rect x="18" y="22" width="64" height="56" rx="4"/>')
        g4.append('<line x1="18" y1="50" x2="82" y2="50"/><line x1="50" y1="22" x2="50" y2="78"/>')
        g4.append(f'<path d="M18 22 L82 78 M82 22 L18 78" opacity="0.5"/>')
    elif f == 'comb':
        g0.append('<rect x="14" y="30" width="72" height="40"/>')
        for x in range(22, 86, 8): g4.append(f'<line x1="{x}" y1="30" x2="{x}" y2="70"/>')
    elif f == 'cone':
        g0.append('<path d="M20 40 L80 28 L80 72 L20 60 Z"/>')
        g4.append('<ellipse cx="80" cy="50" rx="4" ry="22"/>')
        g4.append('<line x1="20" y1="50" x2="6" y2="50"/>')
    elif f == 'tube':
        g0.append('<rect x="22" y="14" width="56" height="72" rx="28"/>')
        for y in range(30, 90, 12): g4.append(f'<circle cx="50" cy="{y}" r="4" opacity="0.6"/>')
    else:
        g0.append('<circle cx="50" cy="50" r="30"/>')
        g4.append('<circle cx="50" cy="50" r="16"/>')
        g4.append('<circle cx="50" cy="50" r="6"/>')
    # lớp theo tiền tố (phân biệt biến thể)
    if pref == 'graphene':
        g0.append('<path d="M10 90 L30 70 L50 90 L70 70 L90 90" opacity="0.5"/>')
    elif pref == 'metamaterial':
        g0.append('<rect x="10" y="10" width="80" height="80" rx="10" opacity="0.4"/>')
    elif pref == 'zero':
        g0.append('<circle cx="50" cy="50" r="46" opacity="0.4"/>')
    if pref == 'solid':
        g0.append('<rect x="8" y="8" width="84" height="84" rx="2" opacity="0.4"/>')
    elif pref == 'superconducting':
        g0.append('<path d="M8 92 L20 80 L32 92 L44 80 L56 92 L68 80 L80 92 L92 80" opacity="0.5"/>')
    if pref == 'tokamak':
        g0.append('<ellipse cx="50" cy="50" rx="44" ry="8" opacity="0.5"/>')
    elif pref == 'stellarator':
        g0.append('<path d="M6 50 Q20 30 34 50 T62 50 T90 50" opacity="0.6"/>')
    elif pref == 'aneutronic':
        g0.append('<path d="M6 8 L14 16 L22 8 L30 16 L38 8 L46 16 L54 8 L62 16 L70 8 L78 16 L86 8 L94 16" opacity="0.5"/>')
    g4.append('<line x1="12" y1="88" x2="88" y2="88" opacity="0.5"/>')
    g4.append('<path d="M10 12 L18 12 M82 12 L90 12" opacity="0.5"/>')
    g4.append(f'<circle cx="{r.randint(20,80)}" cy="{r.randint(20,80)}" r="{r.randint(2,5)}" opacity="0.6"/>')
    g8.append('<path d="M30 30 Q36 24 44 26" opacity="0.5"/>')
    g8.append('<circle cx="70" cy="30" r="2" opacity="0.5"/>')
    g8.append(f'<path d="M{r.randint(40,60)} {r.randint(60,80)} L{r.randint(62,80)} {r.randint(80,90)}" opacity="0.4"/>')
    g8.append('<path d="M26 70 L34 74" opacity="0.5"/>')
    svg = (f'<g data-z="0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'
           + ''.join(g0) + '</g>'
           + f'<g data-z="4" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">' + ''.join(g4) + '</g>'
           + f'<g data-z="8" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">' + ''.join(g8) + '</g>')
    return svg
for x in lot:
    out[x['id']]['svg'] = svg_for(x)
json.dump({'items': out}, open(os.path.join(W, '..', 'out', 'out_lot_'+LOT+'.json'), 'w', encoding='utf-8'), ensure_ascii=False)
bad = [k for k, v in out.items() if len(v['rec']) != 5]
print('items', len(out), 'thiếu cặp', len(bad), 'pairs used', len(used))
