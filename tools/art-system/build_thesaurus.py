"""Dựng data/art-thesaurus.json: từ đồng nghĩa và loài -> chi (kayak -> canoe -> boat) để hầu hết danh từ chỉ vật đều tìm được thân hình.
Nguồn: WordNet 3.1 (Princeton University, giấy phép tự do kèm ghi nguồn). Chạy:
  npm i --prefix <thư mục tạm> wordnet-db
  python3 tools/art-system/build_thesaurus.py <thư mục tạm>/node_modules/wordnet-db/dict"""
import collections, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]
LEX = {5: 'animal', 6: 'artifact', 8: 'body', 13: 'food', 17: 'object', 19: 'phenomenon', 20: 'plant', 27: 'substance'}
# quá chung, hoặc nghĩa số 1 trong từ điển khác nghĩa của hình: không dùng làm mốc
NO = set('''fur hide sewing roof bulb salt mina platform chamber station armor|plate measuring|instrument plaything dressing pack|saddle bag case dish wheel|cart device mechanism machine apparatus gadget generator game light air gas sheet frame bar block energy art law world park shop plant works studio seat board net stock strip case ring measure weight step square
sign screen filter organ pipe button horn drum key bolt nail spring lock plate sensor detector scale scales balance cell pot stone rock hook belt cap building house home stitch paper letter document cord material mineral
foil weave padding ware slipping winding line cable wire rod inductor hub structure cover strap sole star terminal display channel drain wall base post tie course track pass passage way mark point knowledge thought mind memory love
liquid milk juice steam fog tile core shell iron knife blade edge clay layer pad bed row field surface center roll head body hand eye heart brain grass herb crop electric starter pack burden rack shelf pit store'''.replace('|', ' ').split()) | {'armor plate', 'measuring instrument', 'measuring device'}
OK = set('fur hide roof platform bag dish knife blade drum pipe key lock belt cap building house pot hook nail bolt ring plate stone rock grass herb hand eye heart brain bed horn button seat screen wire cable cell'.split())   # mốc tốt khi chính từ đó là tổ tiên trực tiếp (tối đa 2 bậc)
syn, idx = {}, {}
for l in open(os.path.join(D, 'data.noun'), encoding='utf-8'):
    if l[0] == ' ': continue
    p = l.split(' | ')[0].split(); n = int(p[3], 16); w = [p[4 + 2 * i].lower().replace('_', ' ') for i in range(n)]; c = 4 + 2 * n; m = int(p[c])
    syn[p[0]] = (int(p[1]), w, [p[c + 2 + 4 * i] for i in range(m) if p[c + 1 + 4 * i] == '@'])
for l in open(os.path.join(D, 'index.noun'), encoding='utf-8'):
    if l[0] == ' ': continue
    p = l.split(); idx[p[0].replace('_', ' ')] = p[-int(p[2]):]
lib = json.load(open(os.path.join(H, '..', '..', 'data', 'art-library.json'), encoding='utf-8'))
known = dict(lib['alias'])
for k, e in lib['entries'].items():
    for n in e['nouns']: known.setdefault(n, k)
def sense(word, tries):
    for o in idx.get(word, [])[:tries]:
        if syn[o][0] in LEX: return o
anchor, near = {}, {}
for n, k in known.items():
    o = sense(n, 2)
    if not o: continue
    if n in NO and n in OK: near.setdefault(o, k)
    elif n not in NO: anchor.setdefault(o, k)
out = {}; via = {}
for w, senses in idx.items():
    if w in known or not re.fullmatch(r"[a-z][a-z -]{2,28}", w) or w.count(' ') > 2: continue
    o = senses[0]                                              # chỉ nghĩa phổ biến nhất
    if syn[o][0] not in LEX: continue
    seen, level = {o}, [o]
    for step in range(6):
        hit = [q for q in level if q in anchor or (step <= 2 and q in near)]
        if hit: out[w] = anchor.get(hit[0]) or near[hit[0]]; via[w] = (step, syn[hit[0]][1][0]); break
        level = [h for q in level for h in syn[q][2] if h not in seen]; seen.update(level)
if '--stat' in sys.argv:
    c = collections.Counter((v[1], out[w]) for w, v in via.items()); print(len(out), c.most_common(130))
full = {**known, **out}                                          # từ cuối đã biết thì từ cuối quyết định: "silver bell" là cái chuông, không phải cây silverbell
out = {w: k for w, k in out.items() if ' ' not in w or w.split()[-1] not in full}
by = collections.defaultdict(list)
for w, k in sorted(out.items()): by[k].append(w)
json.dump({'source': 'WordNet 3.1, Copyright 2011 Princeton University. All rights reserved. https://wordnet.princeton.edu/license-and-commercial-use', 'nouns': {k: '|'.join(v) for k, v in sorted(by.items())}},
          open(os.path.join(H, '..', '..', 'data', 'art-thesaurus.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if len(sys.argv) > 2 and '-' != sys.argv[-1][0]:
    for w in sys.argv[-1].split(','): print(w, out.get(w) or known.get(w), via.get(w))
