"""Dựng data/art-library.json từ các file lib_*.py. Chạy: python3 tools/art-system/build_library.py"""
import glob, importlib, json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import dsl
for p in sorted(glob.glob(os.path.join(H, 'lib_*.py'))): importlib.import_module(os.path.basename(p)[:-3])
import lib_base
own, dup = {}, []
for k, v in dsl.REG.items():
    if k.startswith('base_'): continue
    for n in v['nouns']:
        if n in own and own[n] != k: dup.append((n, own[n], k))
        own.setdefault(n, k)
out = os.path.join(H, '..', '..', 'data', 'art-library.json')
E = [f'{json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in dsl.REG.items()]
open(out, 'w', encoding='utf-8', newline='\n').write('{"schema": "evo.artlib/1", "entries": {\n' + ',\n'.join(E) + '\n},\n"alias": ' + json.dumps(lib_base.ALIAS, ensure_ascii=False) + '}\n')
print('thân hình', len(dsl.REG), '| danh từ', len(own), '| danh từ khai báo hai nơi (lấy nơi đầu):', dup)
bad = [k for k in lib_base.ALIAS.values() if k not in dsl.REG]
if bad: sys.exit(f'LỖI ART-03: ALIAS trỏ tới thân hình không có: {bad}. Cách sửa: sửa ALIAS trong lib_base.py.')
