import sys
p=sys.argv[1]; ext=eval(open(sys.argv[2],encoding='utf-8').read())
ns={}; exec(open(p,encoding='utf-8').read(),ns); G=ns['G']
for k,e in ext.items():
    s=G[k]['svg']; assert s.endswith('</g>'), k
    G[k]['svg']=s[:-4]+e+'</g>'
out="G = {\n"+"".join('"%s": {"rec": %r,\n "svg": %r},\n'%(k,v['rec'],v['svg']) for k,v in G.items())+"}\n"
open(p,'w',encoding='utf-8').write(out); print('patched',len(ext))
