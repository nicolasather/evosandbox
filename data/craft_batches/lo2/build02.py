import sys, json, re, os
sys.path.insert(0,'/home/user/work/lo1')
import game
sys.path.insert(0,'/home/user/work/lo1')
from batch02 import ITEMS as ITEMS2
from batch01 import ITEMS as ITEMS1
nodes,bn,ids,pairs=game.load()
ITEMS=ITEMS2
ALL=ITEMS1+ITEMS2
OUT='/home/user/work/lo1/out2'
os.makedirs(OUT,exist_ok=True)
BATCH2_PENDING=set()
errors=[]; warns=[]
names=set(); bids=set(i[1] for i in ALL)
for n,iid,typ,recs,geo in ITEMS:
    if n.lower() in bn: errors.append(f'{n}: trùng tên game')
    if n.lower() in names: errors.append(f'{n}: trùng tên trong lô')
    names.add(n.lower())
    if iid in ids: errors.append(f'{iid}: trùng id game')
local_pairs={}
for n,iid,typ,recs,geo in ITEMS1:
    for a,b,_ in recs: local_pairs[tuple(sorted((a,b)))]=n
for n,iid,typ,recs,geo in ITEMS:
    if len(recs)<2: errors.append(f'{n}: chỉ {len(recs)} cách chế')
    for a,b,lg in recs:
        if a==iid or b==iid: errors.append(f'{n}: tự chế chính nó')
        for x in (a,b):
            if x not in ids and x not in bids and x not in BATCH2_PENDING:
                errors.append(f'{n}: nguyên liệu không tồn tại {x}')
            if x in BATCH2_PENDING: warns.append(f'{n}: phụ thuộc lô 2 ({x})')
        k=tuple(sorted((a,b)))
        if k in pairs: errors.append(f'{n}: cặp {k} đã có ở game -> {pairs[k]}')
        if k in local_pairs: errors.append(f'{n}: cặp {k} trùng với {local_pairs[k]}')
        local_pairs[k]=n
# cycle check among batch items (batch2 pending items are leaves)
graph={iid:set() for n,iid,*_ in ALL}
for n,iid,typ,recs,geo in ALL:
    for a,b,_ in recs:
        for x in (a,b):
            if x in graph: graph[iid].add(x)
state={}
def dfs(u,stack):
    state[u]=1
    for v in graph[u]:
        if state.get(v)==1: errors.append(f'vòng: {" -> ".join(stack+[v])}')
        elif v not in state: dfs(v,stack+[v])
    state[u]=2
for u in graph:
    if u not in state: dfs(u,[u])
# reachability from game roots: an item is craftable if some recipe has both ingredients craftable
craftable=set(ids.keys())-set()
known=set(ids.keys())|BATCH2_PENDING
changed=True
allrec=[(iid,a,b) for n,iid,typ,recs,geo in ALL for a,b,_ in recs]
while changed:
    changed=False
    for iid,a,b in allrec:
        if iid not in known and a in known and b in known:
            known.add(iid); changed=True
unreach=[n for n,iid,*_ in ALL if iid not in known]
# geometry
ALLOWED={'G','P','L','C','D','Q'}
num=re.compile(r'^-?\d+(\.\d+)?$')
def pt(s):
    x,y=s.split(',')
    v=(float(x),float(y))
    if not all(0<=t<=100 for t in v): raise ValueError(f'ngoài 0..100: {s}')
    return v
def render(prim):
    opts={}
    toks=prim.split()
    op=toks[0]
    body=[]
    for t in toks[1:]:
        if t.startswith('~'): opts['w']=float(t[1:]); 
        elif t.startswith('@'): opts['o']=float(t[1:])
        else: body.append(t)
    if op not in ALLOWED: raise ValueError(f'lệnh lạ {op}')
    if 'w' in opts and not (0.6<=opts['w']<=7.0): raise ValueError('stroke-width ngoài 0.6..7')
    if 'o' in opts and not (0<opts['o']<=1): raise ValueError('opacity ngoài')
    st=''
    if 'w' in opts: st+=f' stroke-width="{opts["w"]:g}"'
    if 'o' in opts: st+=f' opacity="{opts["o"]:g}"'
    if op=='G':
        p=[pt(t) for t in body]
        if len(p)<3: raise ValueError('G cần ≥3 điểm')
        return f'<polygon points="{" ".join(f"{x:g} {y:g}" for x,y in p)}"{st}/>'
    if op=='P':
        p=[pt(t) for t in body]
        return f'<polyline points="{" ".join(f"{x:g} {y:g}" for x,y in p)}"{st}/>'
    if op=='L':
        p=[pt(t) for t in body]
        if len(p)!=2: raise ValueError('L cần 2 điểm')
        return f'<line x1="{p[0][0]:g}" y1="{p[0][1]:g}" x2="{p[1][0]:g}" y2="{p[1][1]:g}"{st}/>'
    if op=='C':
        cx,cy=pt(body[0]); r=float(body[1])
        if not (0<r<=50): raise ValueError('bán kính')
        return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" fill="none"{st}/>'
    if op=='D':
        cx,cy=pt(body[0]); r=float(body[1])
        return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" fill="currentColor" stroke="none"/>'
    if op=='Q':
        p=[pt(t) for t in body]
        if len(p)!=3: raise ValueError('Q cần 3 điểm')
        return f'<path d="M{p[0][0]:g} {p[0][1]:g} Q{p[1][0]:g} {p[1][1]:g} {p[2][0]:g} {p[2][1]:g}" fill="none"{st}/>'
def build(geo, depth):
    parts=[]
    for z,prims in geo:
        if not (-18<=z<=14): raise ValueError('z ngoài -18..14')
        els=[render(p) for p in prims]
        if depth: parts.append(f'<g data-z="{z}">'+''.join(els)+'</g>')
        else: parts.append(''.join(els))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+''.join(parts)+'</svg>'
summary=[]
for n,iid,typ,recs,geo in ITEMS:
    try:
        s2=build(geo,False); s25=build(geo,True)
        open(f'{OUT}/{iid}_2d.svg','w').write(s2)
        open(f'{OUT}/{iid}_25d.svg','w').write(s25)
        if '<text' in s2 or 'fill="#' in s2: errors.append(f'{n}: có text/màu')
    except Exception as e:
        errors.append(f'{n}: hình lỗi: {e}')
print('ITEMS',len(ITEMS))
print('ERRORS',len(errors))
for e in errors: print(' -',e)
print('WARN',len(warns))
for w in warns[:20]: print(' *',w)
print('unreach (chưa dựng được từ game sau vòng lặp):',unreach)
