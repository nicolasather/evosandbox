"""Bù công thức: mọi item (trừ 4 nguyên liệu gốc) có >= 4 cách ghép. Xem README.md.
Chạy: python3 gen.py <items.json> <vec.json> [--write]"""
import collections, itertools, json, os, re, sys, unicodedata
import numpy as np
from numba import njit
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..'); WANT = 4
items = json.load(open(sys.argv[1])); V = json.load(open(sys.argv[2])); WRITE = '--write' in sys.argv
ids = [x['id'] for x in items]; ix = {i: k for k, i in enumerate(ids)}; n = len(items); name = [x['n'] for x in items]
load = lambda p: {q['id'] for q in json.load(open(os.path.join(ROOT, 'data/expansion', p)))['nodes']}
CAT, CRAFT, B5 = load('merge/layer.json'), load('merge/craft_nodes.json'), load('batch5398/layer_5398.json')
grp = np.array([1 if i in CAT else 2 if i in CRAFT else 3 if i in B5 else 0 for i in ids])   # 0 = gốc
ds = np.array([float(x['ds']) for x in items]); fut = np.array([bool(x.get('future')) or x['ds'] > 2026 for x in items])
PRIM = {'stone', 'wood', 'bone', 'fiber'}
STOP = set('a an the of and or in on to for with by from that is was are were be as it its at into this than used which who one he she his her their your you first made very not can has have most more many some such only also all no any without when where what how about over under between through after before other another each new called often usually well known'.split())

def words(s):
    s = unicodedata.normalize('NFD', s.replace('đ', 'd').replace('Đ', 'D'))
    return [w for w in re.findall(r'[a-z]+', ''.join(c for c in s if not unicodedata.combining(c)).lower()) if w not in STOP]
def stem(w):
    for a, b in (('ies', 'y'), ('sses', 'ss'), ('ing', ''), ('ed', ''), ('es', ''), ('s', ''), ('e', '')):
        if w.endswith(a) and len(w) - len(a) >= 3 and not (a == 's' and w.endswith('ss')): return w[:len(w) - len(a)] + b
    return w
def vec(ws):
    s = np.zeros(100)
    for w in ws:
        if w in V: s += np.array(V[w][:100]) * (V[w][100] / (V[w][100] + 1500))
    return s
unit = lambda M: M / np.maximum(np.linalg.norm(M, axis=-1, keepdims=True), 1e-9)
nw = [words(x['n']) for x in items]; dw = [words(x['l1']) for x in items]
Nv, Dv = unit(np.array([vec(w) for w in nw])), unit(np.array([vec(w) for w in dw]))
mean = unit((Nv + Dv).mean(0)[None])[0]
def center(M): return unit(M - (M @ mean)[:, None] * mean)
Nv, Dv = center(Nv), center(Dv)
T = unit(Nv + .8 * Dv); I = unit(Nv + .3 * Dv)                      # item khi là đích / khi là nguyên liệu
ns = [frozenset(map(stem, w)) for w in nw]; dd = [frozenset(map(stem, w)) for w in dw]
df = collections.Counter(s for q in ns for s in q)
byname = collections.defaultdict(list)
for k, q in enumerate(ns):
    if q: byname[min(q, key=lambda s: df[s])].append(k)

# --- công thức hiện có, và item nào tới được từ nguyên liệu gốc
rec = [{tuple(sorted(r)) for r in x['rec']} for x in items]; have = [len(r) for r in rec]
taken = {r for q in rec for r in q}
def founded():
    ok = np.array([i in PRIM for i in ids]); ch = True
    while ch:
        ch = False
        for k in range(n):
            if not ok[k] and any(all(j not in ix or ok[ix[j]] for j in r) for r in rec[k]): ok[k] = True; ch = True
    return ok
PERSON = re.compile(r'\b(who|whose|anatomist|primatologist|dictator|soldier|woman|man|doctor|physician|author|novelist|sculptor|actor|activist|president|minister|monk|pharaoh|conqueror|strategist|ruler|sultan|botanist|geneticist|geologist|virologist|psychologist|businessman|entrepreneur|admiral|navigator|songwriter|pilot|astronaut|physicist|chemist|painter|emperor|king|queen|composer|philosopher|mathematician|inventor|writer|poet|general|leader|scientist|astronomer|engineer|explorer|singer|naturalist|biologist|economist|founder|pharaoh|architect|surgeon|statesman|politician|playwright|sculptor)\b')
person = np.array([bool(PERSON.search(x['l1'][:110])) and len(re.findall(r'(?:^|[\s\-])[A-ZÀ-Ỹ]', x['n'])) == len(x['n'].replace('-', ' ').split()) >= 1 and (len(x['n'].split()) > 1 or x['cat'] == 'society' or bool(re.search(r'\b(18|19|1[0-7])\d\d-', x['l1']))) and "'s" not in x['n'] for x in items])
plen = np.array([len(w) for w in nw]); base_pen = np.maximum(plen - 2, 0) * .05 + (grp == 3) * .12 + (plen == 0) * 1. + fut * .05
JUNK = re.compile(r'\b(Context|Area|Fragment|Chunk|Piece|Feature|Layer|Blank|Stock|Group|Wash|Slice)$')
base_pen = base_pen + np.array([.3 * bool(JUNK.search(x['n'])) for x in items])
use = np.zeros(n)

ERAS = ['origins', 'fire', 'settlement', 'agriculture', 'civilization', 'trade', 'metallurgy', 'science', 'industry', 'electric', 'computing', 'network', 'games', 'simulation']
era = np.array([ERAS.index(x['era']) if x['era'] in ERAS else 13 for x in items])
depth = np.array([x.get('depth') or 0 for x in items])
def deep(t, key):
    """item gốc: công thức mới không được làm item nông hơn (test routes.crew giữ độ sâu của game gốc)"""
    return grp[t] != 0 or max(depth[ix[i]] for i in key) + 1 >= depth[t]
def allowed(t):
    a = np.ones(n, bool); a[t] = False
    if grp[t] == 0: a &= grp == 0                                    # item gốc chỉ dùng nguyên liệu gốc (bật/tắt expansion vẫn như nhau)
    a &= (grp == 2) | (ds <= (max(ds[t], 1900) if grp[t] == 2 else ds[t]))   # không lấy đồ ra đời sau; ngày của nhóm craft là ngày giả nên bỏ qua
    if grp[t] == 0: a &= era <= era[t]
    slack = 0 if grp[t] == 0 else 1500 if ds[t] < 1000 else 150      # từ khóa viết tay được lệch ngày (ngày của nhiều item là ước tính)
    for k in manual.get(t, []): a[k] = grp[k] == 2 or (era[k] <= era[t] and ds[k] <= max(ds[t], 0) if grp[t] == 0 else ds[k] <= ds[t] + slack or grp[t] == 2)
    if grp[t] == 0: a &= grp == 0
    if not fut[t]: a &= ~fut
    if t in manual: person_ok = [k for k in manual[t] if person[k] and a[k] and (grp[t] != 0 or grp[k] == 0)]
    else: person_ok = []
    a &= ~person                                                      # nhân vật chỉ làm nguyên liệu khi đích nhắc đúng họ của người đó
    if not person[t]:
        for w in ns[t] | dd[t]:
            for k in byname.get(w, ()):
                if person[k] and k != t and ds[k] <= ds[t]: a[k] = True
    a[person_ok] = True; a[t] = False
    if grp[t] == 0: a &= grp == 0
    return a
def pairs(t, ok, need, final=True):
    s = I @ T[t] - base_pen - np.minimum(use * .002, .12)
    lex = np.zeros(n); txt = ns[t] | dd[t]
    for w in txt:
        for k in byname.get(w, ()):
            if ns[k] <= ns[t]: lex[k] = .30
            elif ns[k] <= txt: lex[k] = max(lex[k], .16)
    for k in manual.get(t, []): lex[k] = .5
    s = s + lex; s[~ok] = -9
    c = np.argpartition(-s, 90)[:90]
    if grp[t] == 0: c = np.union1d(c, np.argpartition(-np.where(depth + 1 >= depth[t], s, -9), 60)[:60])   # luôn có vài món đủ sâu
    c = c[s[c] > -5]
    S = I[c] @ T[t]; G = I[c] @ I[c].T
    P = (S[:, None] + S[None]) / np.sqrt(2 + 2 * np.clip(G, -.9, 1)) + .5 * (s[c][:, None] - S[:, None] + s[c][None] - S[None]) - np.maximum(G - .55, 0) * .9 - np.maximum(.38 - np.minimum(S[:, None], S[None]), 0)
    out, cnt = [], collections.Counter()
    mine = [set(r) for r in rec[t]]
    for q in np.argsort(-np.triu(P, 1) + np.tril(np.ones_like(P)) * 99, axis=None):
        a, b = divmod(int(q), len(c))
        if a >= b: break
        A, B = int(c[a]), int(c[b]); key = tuple(sorted((ids[A], ids[B])))
        if key in taken or not deep(t, key) or ns[A] == ns[B] or ns[A] == ns[t] and ns[B] == ns[t] or cnt[A] >= 2 or cnt[B] >= 2: continue
        out.append((key, float(P[a, b]))); cnt[A] += 1; cnt[B] += 1
        if len(out) == need: break
    return out
new = []
def add(t, ps):
    for key, sc in ps:
        rec[t].add(key); taken.add(key); new.append((ids[t], key, sc))
        for i in key: use[ix[i]] += 1

ok = founded(); todo = [k for k in range(n) if ids[k] not in PRIM and have[k] < WANT]
print('cần bù', len(todo), '| chưa tới được', int((~ok).sum()))
if '--probe' in sys.argv:
    import random; random.seed(int(sys.argv[sys.argv.index('--probe') + 1]))
    for t in random.sample(todo, 45): print(f"{name[t]}{' (tương lai)' if fut[t] else ''}: " + ' ; '.join(f"{name[ix[a]]} + {name[ix[b]]} {s:.2f}" for (a, b), s in pairs(t, allowed(t), WANT - have[t])))
    sys.exit()
# --- từ khóa viết tay cho item mà thuật toán ghép yếu: "Tên: A, B, C, D" (mọi cặp giữa các tên đó đều là ứng viên)
manual, byn = {}, collections.defaultdict(list)
for k, x in enumerate(name): byn[x.lower()].append(k)
def find(nm, t=None):
    q = [k for k in byn.get(nm.strip().lower(), []) if t is None or grp[t] != 0 or grp[k] == 0]
    return min(q, key=lambda k: (grp[k] == 3, grp[k] == 2, k)) if q else None
alias = dict(l.rstrip('\n').split(' = ') for l in open(os.path.join(HERE, 'aliases.txt'))) if os.path.exists(os.path.join(HERE, 'aliases.txt')) else {}
near, bad = {}, set()
def close(w, t):
    """từ khóa không phải tên item: aliases.txt trước, rồi item có nghĩa gần nhất (cos >= .62)"""
    b0 = grp[t] == 0; w = w.strip(); a = w + '*' if b0 and w + '*' in alias else w; k = find(alias[a], t) if a in alias else None
    if a in alias and (k is not None or alias[a] == '-'): return k
    if (w, b0) not in near:
        v = center(unit(vec(words(w)))[None])[0]; q = I @ v - base_pen - person * 1. - (grp == 3) * .1 - (b0 & (grp != 0)) * 9.
        k = int(np.argmax(q)); near[w, b0] = k if I[k] @ v >= .62 else None
    if a in alias: bad.add((w, alias[a]))
    return near[w, b0]
miss = []
F = os.path.join(HERE, 'keywords.txt')
for l in open(F) if os.path.exists(F) else []:
    if ':' not in l or l[0] == '#': continue
    a, b = l.rstrip('\n').rsplit(': ', 1); plus = a[0] == '+'; a = a.lstrip('+')
    for t in [k for k in byn.get(a.strip().lower(), []) if have[k] < WANT]:
        w = [(q, find(q, t)) for q in b.split(',')]; miss += [(a, q.strip(), int(grp[t] == 0)) for q, k in w if k is None]
        k2 = [k if k is not None else close(q, t) for q, k in w]
        manual[t] = list(dict.fromkeys(k for k in (manual.get(t, []) if plus else []) + k2 if k is not None and k != t))
def hand(t, ok, need):
    m = [k for k in manual.get(t, []) if ok[k]]; out = []
    for d in range(1, len(m)):                                        # cặp gần nhau trong danh sách trước
        for a in range(len(m) - d):
            key = tuple(sorted((ids[m[a]], ids[m[a + d]])))
            if key not in taken and deep(t, key) and key[0] != key[1] and key not in [o[0] for o in out]: out.append((key, 2.))
    return out[:need]
def triples(t, ok, need):
    """cặp đơn giản đã thuộc item khác thì ghép 3 thứ (game cho 2-5 nguyên liệu)"""
    m = [k for k in manual.get(t, []) if ok[k]]
    q = [tuple(sorted(ids[k] for k in c)) for c in itertools.combinations(m, 3)]
    return [(k, 1.9) for k in q if k not in taken and deep(t, k)][:need]
GOOD = .85
def best(t, ok, need):
    h = hand(t, ok, need)
    if len(h) < need:
        H = {q[0] for q in h}; p = [q for q in pairs(t, ok, need + len(h)) if q[0] not in H]
        h += [q for q in p if q[1] >= GOOD][:need - len(h)]
        h += triples(t, ok, need - len(h)) if len(h) < need else []
        h += [q for q in p if q[1] < GOOD][:need - len(h)]
    return h

# 1) mở đường: mỗi item chưa tới được có 1 công thức chỉ gồm item đã tới được, theo thứ tự thời gian
order = sorted((k for k in range(n) if not ok[k] and not rec[k]), key=lambda k: (fut[k], ds[k], ids[k]))
for t in order:
    if ok[t]: continue
    add(t, best(t, allowed(t) & ok, 1)); ok[t] = True
ok = founded(); print('sau bước mở đường, chưa tới được:', [name[k] for k in range(n) if not ok[k]])

# 2) item nào chỉ tới được NHỜ đích t thì không được làm nguyên liệu của t (công thức sẽ là vòng lặp vô nghĩa)
states = {j for r in rec for q in r for j in q if j not in ix}
rows = [([ix[j] for j in r if j in ix], k) for k in range(n) for r in rec[k]]
ptr = np.cumsum([0] + [len(a) for a, _ in rows]); flat = np.array([j for a, _ in rows for j in a]); tgt = np.array([k for _, k in rows])
o = np.argsort(flat, kind='stable'); up = np.repeat(np.arange(len(rows)), np.diff(ptr))[o]; ustart = np.searchsorted(flat[o], np.arange(n + 1))
size = np.diff(ptr)
@njit(cache=True)
def without(t, prim, size, tgt, up, us, n):
    left = size.copy(); ok = np.zeros(n, np.bool_); st = np.empty(n, np.int64); q = 0
    for p in prim: ok[p] = True; st[q] = p; q += 1
    for r in np.nonzero(size == 0)[0]:
        k = tgt[r]
        if k != t and not ok[k]: ok[k] = True; st[q] = k; q += 1
    while q:
        q -= 1; j = st[q]
        for e in range(us[j], us[j + 1]):
            r = up[e]; left[r] -= 1
            if left[r] == 0:
                k = tgt[r]
                if k != t and not ok[k]: ok[k] = True; st[q] = k; q += 1
    return ok
prim = np.array([ix[p] for p in PRIM])
weak = {}
for t in sorted(todo, key=lambda k: (grp[k] != 0, ds[k], ids[k])):
    need = WANT - len(rec[t])
    if need > 0: add(t, best(t, allowed(t) & without(t, prim, size, tgt, up, ustart, n), need))
sc = collections.defaultdict(list)
for i, key, s in new: sc[i].append(s)
print('công thức mới', len(new), '| item còn < 4:', [name[k] for k in range(n) if ids[k] not in PRIM and len(rec[k]) < WANT], '| từ khóa không thấy:', len(miss))
if '--near' in sys.argv: print('alias không thấy', sorted(bad)); print(' ; '.join(f"{w}{'*' if b else ''}>{name[k] if k is not None else '?'}" for (w, b), k in near.items()))
low = {i: min(v) for i, v in sc.items()}
print('item có cặp yếu <.6/.7/.75/.8:', [sum(v < q for v in low.values()) for q in (.6, .7, .75, .8)], '| hay dùng nhất', [(name[k], int(use[k])) for k in np.argsort(-use)[:12]])
if '--list' in sys.argv: json.dump([[i, list(k), round(s, 3)] for i, k, s in new], open(sys.argv[sys.argv.index('--list') + 1], 'w'))
if WRITE:
    base = {ids[k] for k in range(n) if grp[k] == 0}; note = '[Giả định] Công thức bù, sinh bởi tools/item-recipes/gen.py: ghép theo nghĩa của tên và mô tả, không có nguồn lịch sử.'
    out = lambda p, r: json.dump({'schemaVersion': 1, 'note': note, 'routes': r}, open(os.path.join(ROOT, p), 'w'), ensure_ascii=False, separators=(',', ':'))
    out('data/crew/routes.fill.json', [{'targetId': i, 'ingredientIds': list(k)} for i, k, _ in new if i in base])
    out('data/expansion/routes.fill.json', [{'targetId': i, 'ingredientIds': list(k)} for i, k, _ in new if i not in base])
