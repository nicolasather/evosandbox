"""Small WordNet 3.1 reader (nouns): senses, what a thing is, what it is made of, gloss."""
import collections, functools, re
D='/home/claude/wn/node_modules/wordnet-db/dict/'
SYN={}; IDX={}
for l in open(D+'data.noun',encoding='latin1'):
    if l[0]==' ': continue
    a,g=l.split(' | ',1); p=a.split(); n=int(p[3],16)
    w=[p[4+2*i].lower().replace('_',' ') for i in range(n)]; k=4+2*n; m=int(p[k]); P=collections.defaultdict(list)
    for i in range(m):
        s,o,pos,_=p[k+1+4*i:k+5+4*i]
        if pos=='n': P[s].append(int(o))
    SYN[int(p[0])]=(w,int(p[1]),P,g.strip())
for l in open(D+'index.noun',encoding='latin1'):
    if l[0]==' ': continue
    p=l.split(); n=int(p[2]); IDX[p[0].replace('_',' ')]=[int(x) for x in p[-n:]]
EXC={'leaves':'leaf','knives':'knife','teeth':'tooth','feet':'foot','geese':'goose','mice':'mouse','men':'man','women':'woman','wolves':'wolf','loaves':'loaf','shelves':'shelf','hooves':'hoof','halves':'half'}
@functools.lru_cache(None)
def lemma(w):
    w=w.lower()
    if w in EXC: return EXC[w]
    if w in IDX: return w
    for a,b in (('ies','y'),('ches','ch'),('shes','sh'),('sses','ss'),('xes','x'),('oes','o'),('es','e'),('s','')):
        if w.endswith(a) and w[:-len(a)]+b in IDX: return w[:-len(a)]+b
    return w
@functools.lru_cache(None)
def up(o):
    out={o}
    for h in SYN[o][2]['@']+SYN[o][2]['@i']: out|=up(h)
    return frozenset(out)
def sense(word,k=1): return IDX[word][k-1]
STOP=set('a an the of and or to in for with by from on at is are was be it its that this which used made as into very small large'.split())
def bag(t): return {lemma(x) for x in re.findall(r"[a-z]+",t.lower())}-STOP
@functools.lru_cache(None)
def best(word,text=''):
    """The sense of a word that shares most words with the description; the commonest one when nothing speaks for another."""
    S=IDX.get(word)
    if not S: return None
    b=bag(text)-{word}
    return max(enumerate(S[:6]),key=lambda q:(len(b&bag(SYN[q[1]][3]))*1.0-0.45*q[0]))[1]
