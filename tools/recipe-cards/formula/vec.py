import numpy as np, msgpack, functools, re
from spacy.strings import get_string_id
V=np.load('/home/claude/w2/vec/vectors',mmap_mode='r'); KR=msgpack.unpackb(open('/home/claude/w2/vec/key2row','rb').read(),strict_map_key=False)
@functools.lru_cache(None)
def vec(ph):
    v=[]
    for w in re.findall(r"[a-z]+",ph.lower()):
        if w in('of','the','a','and','by','for','in','s'): continue
        r=KR.get(get_string_id(w))
        if r is not None: x=np.array(V[r]); n=np.linalg.norm(x); v.append(x/n if n else x)
    if not v: return None
    m=np.mean(v,0); n=np.linalg.norm(m); return m/n if n else None
def sim(a,b):
    x,y=vec(a),vec(b); return 0. if x is None or y is None else float(x@y)
