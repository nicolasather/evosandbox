"""Dựng craft_bodies.json từ các file lib_*.py trong thư mục này. Chạy: python3 tools/art-system/craft/build_craft.py"""
import glob, importlib, json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import dsl_craft
for p in sorted(glob.glob(os.path.join(H, 'lib_*.py'))): importlib.import_module(os.path.basename(p)[:-3])
json.dump(dsl_craft.REG, open(os.path.join(H, 'craft_bodies.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('thân hình', len(dsl_craft.REG))
for n, e in dsl_craft.ERR: print('LỖI', n, e)
