# Công cụ đọc: liệt kê cặp trong bảng palette đã bị chiếm (taken/toàn game). Chỉ đọc, không sinh cặp.
import json, itertools, sys
W = '/home/claude/evo_src/repo/data/expansion/batch5398/work'
pal = sys.argv[1].split(',')
owner = json.load(open(W + '/global_owner.json')); taken = set(json.load(open(W + '/taken_pairs.json')))
for a, b in itertools.combinations(pal, 2):
    k = '|'.join(sorted((a, b)))
    if k in taken or k in owner:
        print(a, b, 'GAME' if k in taken else owner[k])
