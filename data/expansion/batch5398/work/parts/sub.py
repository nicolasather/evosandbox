import json, sys
# cắt lô đầy đủ thành lô con gồm các id có trong bản ghi đầu ra (chỉ để kiểm từng nhóm)
lot = json.load(open(sys.argv[1], encoding='utf-8'))
out = json.load(open(sys.argv[2], encoding='utf-8'))['items']
sub = [x for x in lot if x['id'] in out]
json.dump(sub, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False)
print('sub', len(sub))
