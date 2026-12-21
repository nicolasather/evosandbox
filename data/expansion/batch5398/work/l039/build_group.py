#!/usr/bin/env python3
# Chỉ ĐÓNG GÓI: đọc file nhóm viết tay (## id / R a b / S svg) thành JSON {"items": ...}. Không sinh nội dung.
import json, sys
items, cur = {}, None
for line in open(sys.argv[1], encoding='utf-8'):
    line = line.rstrip('\n')
    if line.startswith('## '):
        cur = line[3:].strip(); items[cur] = {'rec': [], 'svg': ''}
    elif line.startswith('R '):
        _, a, b = line.split(); items[cur]['rec'].append([a, b])
    elif line.startswith('S '):
        items[cur]['svg'] = line[2:].strip()
json.dump({'items': items}, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
print('items:', len(items))
