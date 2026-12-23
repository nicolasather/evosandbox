"""Dựng data/expansion/item_text.json: mô tả cho item đã có, dự đoán cho item chưa tồn tại.
Nguồn, theo thứ tự ưu tiên: names*.txt và overrides.txt (viết riêng), nouns.txt + prefixes.txt (lớp ev_), WordNet 3.1 (định nghĩa từ điển).
Không đổi id, công thức hay niên đại. Chạy: python3 tools/item-text/build.py <thư mục dict của WordNet>"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..'); D = sys.argv[1]
rd = lambda p: json.load(open(os.path.join(R, p), encoding='utf-8'))
nodes = rd('data/expansion/merge/layer.json')['nodes'] + rd('data/expansion/merge/craft_nodes.json')['nodes'] + rd('data/expansion/batch5398/layer_5398.json')['nodes']
FILL = ('Catalogue entry; description not yet sourced.', 'Craft item; description not yet sourced.')
syn, idx = {}, {}
for l in open(os.path.join(D, 'data.noun'), encoding='utf-8'):
    if l[0] == ' ': continue
    a, g = l.rstrip('\n').split(' | ', 1); p = a.split(); syn[p[0]] = (int(p[1]), g.split('; "')[0].strip())
for l in open(os.path.join(D, 'index.noun'), encoding='utf-8'):
    if l[0] == ' ': continue
    p = l.split(); idx[p[0].replace('_', ' ')] = p[-int(p[2]):]
lines = lambda f: [l.rstrip('\n') for l in open(os.path.join(H, f), encoding='utf-8') if l.strip()]
over = dict(l.split('|', 1) for l in lines('overrides.txt'))
noun = {l.split('|')[0]: l.split('|')[1:] for l in lines('nouns.txt')}
pre = dict(l.split('|', 1) for l in lines('prefixes.txt'))
own = {l.split('|', 1)[0]: l.split('|', 1)[1] for l in lines('names.txt')}
sent = lambda s: (s[0].upper() + s[1:]).rstrip('.') + '.'
def gloss(n):
    o = idx.get(n['n'].lower()) or idx.get(n['n'].lower().rstrip('s'))
    if not o: return None
    s = syn[o[0]]
    if ' ' not in n['n'] and n['tags'][0] in ('craft',) or n['tags'][0].startswith(('food', 'kitchen', 'everyday', 'transport', 'toys', 'personal', 'office', 'comput', 'commun', 'astron', 'arch', 'chem')) and ' ' not in n['n']:
        for L in (6, 5, 20, 13, 27, 17, 8, 19):
            hit = next((syn[q] for q in o[:6] if syn[q][0] == L), None)
            if hit: s = hit; break
    return sent(re.sub(r'^\(.*?\) *', '', s[1]).split(';')[0].strip())
out, miss, src = {}, [], {}
def put(n, kind, a, b, s): out[n['id']] = {'k': kind, 'a': a, 'b': b}; src[s] = src.get(s, 0) + 1
for n in nodes:
    if n['id'].startswith('ev_'):
        p, _, base = n['n'].partition(' ')
        what, note = noun[base]; name = base if re.match(r'[A-Z]{2}', base) else base[0].lower() + base[1:]
        art = 'An' if re.match(r'[aeiouAEIOU]', n['n']) else 'A'
        how = f'In this {p.lower() if not p[1:2].isupper() else p} version, {pre[p]}.'
        if n.get('future'): put(n, 'pred', sent(what), f'Prediction: {note}. {how}', 'ghep')
        else: put(n, 'desc', sent(what), f'{note}. {how}', 'ghep')
    elif n['l1'] in FILL:
        if n['n'] in own:
            a, _, b = own[n['n']].partition('|'); put(n, 'pred' if b else 'desc', a, 'Prediction: ' + b if b else '', 'viet rieng')
        elif n['n'] in over: put(n, 'desc', over[n['n']], '', 'viet rieng')
        else:
            g = gloss(n)
            if g: put(n, 'pred' if (n['ds'] or 0) > 2026 else 'desc', g, '', 'tu dien')
            else: miss.append(n['n'])
json.dump(out, open(os.path.join(R, 'data/expansion/item_text.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
used = {n['n'] for n in nodes}
print('item', len(out), src, '| thiếu', len(miss), miss[:20], '| dự đoán', sum(v['k'] == 'pred' for v in out.values()), '| dòng thừa', [k for k in over if k not in used][:20])
fut = [n['n'] for n in nodes if (n.get('future') or (n['ds'] or 0) > 2026) and out.get(n['id'], {}).get('k') != 'pred']; print('tương lai chưa có dự đoán', len(fut), fut[:20])
