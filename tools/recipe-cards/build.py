"""Kiểm thẻ công thức và ghi data/recipe-cards/cards.json. Chạy: python3 tools/recipe-cards/build.py <play.json>
play.json: database xuất bằng tools/era-rule/dump.mjs với NEXT_PUBLIC_ERA_RULE=on và NEXT_PUBLIC_RECIPE_CARDS=off."""
import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from rule import MOST_ALL_OLD, MOST_SAME_OLD, all_old, old_pieces, piece_fits, way_fits
ROOT = pathlib.Path(__file__).resolve().parents[2]
D = ROOT / 'data/recipe-cards'
db = json.load(open(sys.argv[1], encoding='utf8'))
nodes, states = db['nodes'], db['states']
FORMULA = re.compile(r'^(spree\d*|mega|intg|r1\dp\d+)_')
rank = {e: i for i, e in enumerate(db['eras'])}
by = {}
for n in sorted(nodes, key=lambda n: (bool(FORMULA.match(n['id'])), not n['tier'], n['no'])): by.setdefault(n['n'].lower(), n)
for s in states: by.setdefault(s['n'].lower(), s)
# worked states came from the hands, which the game no longer has (24/12/2026): the player cannot hold them
WORKED = {o for t in db['transforms'] for o in t['out']} & {s['id'] for s in states}
by['water'] = next(s for s in states if s['id'] == 'water')      # the water the player holds first
errors, cards, stage, nature = [], {}, {}, []
section = ''
for no, line in enumerate(open(D / 'cards.txt', encoding='utf8'), 1):
    line = line.strip()
    if line.startswith('## '): section = line[3:]
    if not line or line.startswith('#'): continue
    name, ways = line.split(' = ', 1)
    item = by.get(name.lower())
    if not item: errors.append(f'CARD-01 dòng {no}: không có món "{name}"'); continue
    out = []
    for w in ways.split(' ; '):
        pieces, _, why = w.partition(' : ')
        ids = []
        for p in pieces.split(' + '):
            x = by.get(p.strip().lower())
            if not x: errors.append(f'CARD-02 dòng {no}: không có nguyên liệu "{p.strip()}"'); break
            ids.append(x['id'])
        else:
            if not why.strip(): errors.append(f'CARD-03 dòng {no}: "{pieces}" chưa có lý do')
            if WORKED & set(ids): errors.append(f'CARD-08 dòng {no}: "{pieces}" dùng nguyên liệu người chơi không lấy được')
            if item['id'] in ids: errors.append(f'CARD-04 dòng {no}: "{name}" tự ghép ra chính nó')
            out.append([sorted(ids), why.strip()])
    if len(out) < 4: errors.append(f'CARD-05 dòng {no}: "{name}" chỉ có {len(out)} cách')
    cards[item['id']] = out
    if section == 'nature': nature.append(item['id'])
    # prehistoric things that sat in a later stage could not be made when they were needed (Spear stood in the last one)
    if (section == 'nature' or item['ds'] <= -10000) and rank[item['era']] > 0: stage[item['id']] = 'origins'
seen = {}
for i, ways in cards.items():
    for ids, _ in ways:
        k = ' '.join(ids)
        if k in seen: errors.append(f'CARD-06: cặp "{k}" thuộc cả "{seen[k]}" và "{i}"')
        seen[k] = i
for n in nodes:
    if n['id'] in cards: continue
    left = [r for r in n['rec'] if ' '.join(sorted(r)) not in seen]
    if len(left) < min(4, len(n['rec'])): errors.append(f"CARD-07: thẻ lấy mất cách của \"{n['n']}\", còn {len(left)}: " + '; '.join(' '.join(sorted(r))+' -> '+seen[' '.join(sorted(r))] for r in n['rec'] if ' '.join(sorted(r)) in seen))
fresh = {r[2].lower(): r[0] for r in json.load(open(D / 'new_items.json', encoding='utf8'))['items']}   # new things are not in the dump
# mud, islands, squirrels: things of nature have no age (same rule in formula/full.py)
nature += [r[0] for r in json.load(open(D / 'new_items.json', encoding='utf8'))['items'] if r[4] in ('biology', 'knowledge') and r[3] <= -100_000 or r[3] == -300_000 and r[4] == 'material']
missing, ever = [], {}
for line in open(D / 'everlasting.txt', encoding='utf8'):
    if line.startswith('#'): continue
    for w in line.strip().split(','):
        w = w.strip()
        if not w: continue
        w, _, until = (x.strip() for x in w.partition(' ..'))
        hits = [n['id'] for n in nodes if n['n'].lower() == w.lower() and not FORMULA.match(n['id'])] + [s['id'] for s in states if s['n'].lower() == w.lower()]
        if w.lower() in fresh: hits.append(fresh[w.lower()])
        for h in hits: ever[h] = int(until) if until else None
        if not hits: missing.append(w)
# old things in moderation: tools/recipe-cards/rule.py
info = {x['id']: x for x in states + nodes}
wild = set(nature) | {'water'}
for i, ways in cards.items():
    y, count = info[i]['ds'], {}
    for ids, _ in ways:
        pieces = [(p, info[p]['ds']) for p in ids]
        text = info[i]['n'] + ' = ' + ' + '.join(info[p]['n'] for p in ids)
        for p, py in pieces:
            if not piece_fits(i, y, p, py, ever, wild): errors.append(f'CARD-09: {text}: "{info[p]["n"]}" quá cũ và không có trong everlasting.txt, hoặc đã hết dùng')
        if all(piece_fits(i, y, p, py, ever, wild) for p, py in pieces) and not way_fits(i, y, pieces, ever, wild): errors.append(f'CARD-10: {text}: không có nguyên liệu nào đúng thời của món')
        for p in old_pieces(i, y, pieces, wild): count[p] = count.get(p, 0) + 1
    k = sum(all_old(i, y, [(p, info[p]['ds']) for p in ids], wild) for ids, _ in ways)
    if k > MOST_ALL_OLD: errors.append(f'CARD-10: "{info[i]["n"]}" có {k} cách toàn đồ cũ, tối đa {MOST_ALL_OLD}')
    for p, k in count.items():
        if k > MOST_SAME_OLD: errors.append(f'CARD-11: "{info[i]["n"]}" dùng đồ cũ "{info[p]["n"]}" trong {k} cách, tối đa {MOST_SAME_OLD}')
print(f'{len(cards)} thẻ, {len(seen)} cách, {len(stage)} món mở sớm, {len(ever)} thứ cũ còn dùng; không có trong game: {missing}')
print('\n'.join(errors) or 'Không lỗi')
if errors: sys.exit(1)
# a dump made with the cards on already shows the moved stages: keep the ones written before
old = D / 'cards.json'
if old.exists(): stage = {**{k: v for k, v in json.load(open(old, encoding='utf8'))['stage'].items() if k in cards}, **stage}
json.dump({'cards': cards, 'stage': stage, 'nature': nature + ['water'], 'everlasting': dict(sorted(ever.items()))}, open(D / 'cards.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
