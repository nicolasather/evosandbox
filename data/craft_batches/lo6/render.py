# Render sheet: python3 -I render.py  (cần playwright; HTML tạm ở thư mục hiện tại tmp)
import os,re,sys,subprocess,tempfile
H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
for d in ('lo1','lo2','lo3','lo4','lo5','lo6','lo7','lo8'): sys.path.insert(0,H+'/../'+d)
import importlib
BN=sys.argv[1]; OUT=sys.argv[2]
b=importlib.import_module(BN)
cells=[]
for n,iid,t,r,g in b.ITEMS:
    a=open(f'{H}/svg/{iid}_2d.svg').read(); c=open(f'{H}/svg/{iid}_25d.svg').read()
    c=re.sub(r'<g data-z="(-?\d+)">',lambda m:f'<g transform="translate({int(m.group(1))*0.45},{-int(m.group(1))*0.45})" opacity="{0.55+0.45*min(int(m.group(1)),8)/8}">',c)
    cells.append(f'<div class=c><div class=s>{a}{c}</div><small>{n}</small></div>')
html='<style>body{background:#111;color:#ddd;font:11px sans-serif;margin:6px}.g{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.c{border:1px solid #333;padding:4px}.s{display:flex;gap:4px}svg{width:48%;height:auto;color:#ffd24a;background:#000}.s svg:nth-child(2){color:#5cf}</style><div class=g>'+''.join(cells)+'</div>'
d=tempfile.mkdtemp(); open(d+'/s.html','w').write(html)
js=f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1500,height:1300}}}});await p.goto('file://{d}/s.html');await p.screenshot({{path:'{H}/{OUT}',fullPage:true}});await b.close()}})()"
open(d+'/s.js','w').write(js); subprocess.run(['node',d+'/s.js'],check=True,cwd='/tmp')
