import sys, os, importlib
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,H)
for d in ('lo1','lo2','lo3','lo4','lo5','lo6','lo7','lo8'): sys.path.insert(0,H+'/../'+d)
import game
mod_name=sys.argv[1]; out_dir=sys.argv[2]
prev=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else []
cur=importlib.import_module(mod_name).ITEMS
ALL=[]
for m in prev+[mod_name]: ALL+=importlib.import_module(m).ITEMS
nodes,bn,ids,pairs=game.load()
os.makedirs(H+'/'+out_dir,exist_ok=True)
errors=[]; names=set(); bids=set(i[1] for i in ALL)
for n,iid,typ,recs,geo in cur:
    if n.lower() in bn: errors.append(f'{n}: trùng tên game')
    if n.lower() in names: errors.append(f'{n}: trùng tên')
    names.add(n.lower())
    if iid in ids: errors.append(f'{iid}: trùng id game')
local={}
for n,iid,typ,recs,geo in ALL:
    for a,b,_ in recs: local.setdefault(tuple(sorted((a,b))),n)
seen={}
for n,iid,typ,recs,geo in cur:
    if len(recs)<2: errors.append(f'{n}: chỉ {len(recs)} cách chế')
    for a,b,lg in recs:
        if a==iid or b==iid: errors.append(f'{n}: tự chế')
        for x in (a,b):
            if x not in ids and x not in bids: errors.append(f'{n}: nguyên liệu không tồn tại {x}')
        k=tuple(sorted((a,b)))
        if k in pairs: errors.append(f'{n}: cặp {k} đã có ở game -> {pairs[k]}')
        if local.get(k) and local[k]!=n: errors.append(f'{n}: cặp {k} trùng với {local[k]}')
        if seen.get(k) and seen[k]!=n: errors.append(f'{n}: cặp {k} trùng trong lô')
        seen[k]=n
graph={iid:set() for n,iid,*_ in ALL}
for n,iid,typ,recs,geo in ALL:
    for a,b,_ in recs:
        for x in (a,b):
            if x in graph: graph[iid].add(x)
state={}
def dfs(u,stack):
    state[u]=1
    for v in graph[u]:
        if state.get(v)==1: errors.append('vòng: '+' -> '.join(stack+[v]))
        elif v not in state: dfs(v,stack+[v])
    state[u]=2
for u in list(graph):
    if u not in state: dfs(u,[u])
known=set(ids.keys()); changed=True
allrec=[(iid,a,b) for n,iid,typ,recs,geo in ALL for a,b,_ in recs]
while changed:
    changed=False
    for iid,a,b in allrec:
        if iid not in known and a in known and b in known: known.add(iid); changed=True
unreach=[n for n,iid,*_ in cur if iid not in known]
ALLOWED={'G','P','L','C','D','Q'}
def pt(s):
    x,y=s.split(','); v=(float(x),float(y))
    if not all(0<=t<=100 for t in v): raise ValueError('ngoài 0..100: '+s)
    return v
def render(prim):
    opts={}; toks=prim.split(); op=toks[0]; body=[]
    for t in toks[1:]:
        if t.startswith('~'): opts['w']=float(t[1:])
        elif t.startswith('@'): opts['o']=float(t[1:])
        else: body.append(t)
    if op not in ALLOWED: raise ValueError('lệnh lạ '+op)
    st=''
    if 'w' in opts:
        if not (0.6<=opts['w']<=7.0): raise ValueError('stroke-width')
        st+=f' stroke-width="{opts["w"]:g}"'
    if 'o' in opts:
        if not (0<opts['o']<=1): raise ValueError('opacity')
        st+=f' opacity="{opts["o"]:g}"'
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
        return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" fill="none"{st}/>'
    if op=='D':
        cx,cy=pt(body[0]); r=float(body[1])
        return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" fill="currentColor" stroke="none"/>'
    if op=='Q':
        p=[pt(t) for t in body]
        if len(p)!=3: raise ValueError('Q cần 3 điểm')
        return f'<path d="M{p[0][0]:g} {p[0][1]:g} Q{p[1][0]:g} {p[1][1]:g} {p[2][0]:g} {p[2][1]:g}" fill="none"{st}/>'
def build(geo,depth):
    parts=[]
    for z,prims in geo:
        if not (-18<=z<=14): raise ValueError('z ngoài -18..14')
        els=[render(p) for p in prims]
        parts.append(f'<g data-z="{z}">'+''.join(els)+'</g>' if depth else ''.join(els))
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+''.join(parts)+'</svg>'
for n,iid,typ,recs,geo in cur:
    try:
        open(f'{H}/{out_dir}/{iid}_2d.svg','w').write(build(geo,False))
        open(f'{H}/{out_dir}/{iid}_25d.svg','w').write(build(geo,True))
    except Exception as e: errors.append(f'{n}: hình lỗi: {e}')
print('ITEMS',len(cur),'ERRORS',len(errors))
for e in errors: print(' -',e)
print('unreach:',unreach)
