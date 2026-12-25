from common import *
import sys,difflib
P=[n for n in json.load(open(RULE/'work'/'play.json'))['nodes'] if not n['id'].startswith('ef_')]
RAW=json.load(open(RULE/'work'/'raw.json'))+json.load(open(RULE/'work'/'base.json'))
BY={}
for n in sorted(P,key=lambda n:n['ds']): BY.setdefault(n['n'].lower(),n)
ERAS=['origins','fire','settlement','agriculture','civilization','trade','metallurgy','science','industry','electric','computing','network','games','simulation']
def stage(y):
    for lim,e in [(-10000,'origins'),(-3500,'agriculture'),(500,'civilization'),(1750,'science'),(1870,'industry'),(1945,'electric'),(1981,'computing'),(2020,'network')]:
        if y<lim: return e
    return 'simulation'
NEW=items()
def cap(y): d=ERAS.index(stage(y)); return d+2 if y>=-10000 else d+4 if y>=-500000 else d+2
for it in NEW: it['era']=stage(it['ds'])
ALL={n['id']:n for n in P}; ALL.update({it['id']:it for it in NEW})
for it in NEW: BY.setdefault(it['n'].lower(),it)
def level(n): return (ERAS.index(n['era']),n['ds'])
def load():
    R={}
    for line in open(HERE/'recipes.txt'):
        k,v=line.rstrip('\n').split('|',1); R.setdefault(int(k),[]).extend([x.strip() for x in p.split('+')] for p in v.split(';') if p.strip())
    return R
def evaluate(k,pair):
    it=NEW[k]; res=[]
    for name in pair:
        n=BY.get(name.lower())
        if not n: return None,f'?{name}'
        res.append(n)
    for n in res:
        if n['id']==it['id']: return None,'self'
        if not fits(it['ds'],n['id'],n['ds']): return None,f"time:{n['n']}({n['ds']})"
        lim=min(cap(it['ds']),13 if it['ds']>=1981 else 11 if it['ds']>=1945 else 6)
        if ERAS.index(n['era'])>lim and n['id'] not in PRIM: return None,f"stage:{n['n']}({n['era']})"
    return [n['id'] for n in res],None
USED=set()
for n in RAW:
    for r in n['rec']: USED.add(tuple(sorted(r)))
def run(verbose=True):
    R=load(); out={}; seen=set(); missing=set(); bad=[]
    for k,it in enumerate(NEW):
        good=[]; why=[]
        for p in R.get(k,[]):
            ids,err=evaluate(k,p)
            if not err:
                key=tuple(sorted(ids))
                if key in USED or key in seen: err='taken'
                else: seen.add(key); good.append(ids)
            if err:
                why.append('+'.join(p)+' ['+err+']')
                if err.startswith('?'): missing.add(err[1:])
        out[it['id']]=good
        if len(good)<4: bad.append(f"{k} {it['n']} ({it['ds']}) {len(good)}: "+'; '.join(why))
    if verbose:
        print('\n'.join(bad)); print('short',len(bad))
        P2=[n['n'] for n in P]; low={n.lower():n for n in P2}
        for m in sorted(missing):
            c=difflib.get_close_matches(m.lower(),low.keys(),3,0.72)
            w=[n for n in P2 if m.lower() in n.lower()][:5]
            print('?',m,'->',[low[x] for x in c],w)
    return out
if __name__=='__main__': run()
