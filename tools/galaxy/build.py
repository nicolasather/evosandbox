"""Star lists for the galaxy page (public/galaxy/N/). Reads downloaded catalogues, writes stars.bin, more0..7.bin, names.json, objects.json."""
import csv,gzip,json,math,re,numpy as np,collections as C
from array import array
import sys
if len(sys.argv)<3:sys.exit('python3 tools/galaxy/build.py SOURCE_FOLDER/ OUT_FOLDER/   (what goes into the source folder: README, The galaxy)')
H=sys.argv[1].rstrip('/')+'/';OUT=sys.argv[2].rstrip('/')+'/';LY=3.261563777
# equatorial J2000 -> galactic -> the page's axes (Sun at 0, centre at -z, north +y, l=90 at -x)
G=np.array([[-0.0548755604,-0.8734370902,-0.4838350155],[0.4941094279,-0.4448296300,0.7469822445],[-0.8676661490,-0.1980763734,0.4559837762]])
A=np.array([[0,-1,0],[0,0,1],[-1,0,0]])@G   # rows: x=-gy, y=gz, z=-gx
def xyz(ra,de,d):
    r=math.radians(ra);e=math.radians(de);v=A@np.array([math.cos(e)*math.cos(r),math.cos(e)*math.sin(r),math.sin(e)]);return v*d
GR=dict(Alp='Alpha',Bet='Beta',Gam='Gamma',Del='Delta',Eps='Epsilon',Zet='Zeta',Eta='Eta',The='Theta',Iot='Iota',Kap='Kappa',Lam='Lambda',Mu='Mu',Nu='Nu',Xi='Xi',Omi='Omicron',Pi='Pi',Rho='Rho',Sig='Sigma',Tau='Tau',Ups='Upsilon',Phi='Phi',Chi='Chi',Psi='Psi',Ome='Omega')
CON=dict(zip('And Ant Aps Aqr Aql Ara Ari Aur Boo Cae Cam Cnc CVn CMa CMi Cap Car Cas Cen Cep Cet Cha Cir Col Com CrA CrB Crv Crt Cru Cyg Del Dor Dra Equ Eri For Gem Gru Her Hor Hya Hyi Ind Lac Leo LMi Lep Lib Lup Lyn Lyr Men Mic Mon Mus Nor Oct Oph Ori Pav Peg Per Phe Pic Psc PsA Pup Pyx Ret Sge Sgr Sco Scl Sct Ser Sex Tau Tel Tri TrA Tuc UMa UMi Vel Vir Vol Vul'.split(),'Andromedae Antliae Apodis Aquarii Aquilae Arae Arietis Aurigae Bootis Caeli Camelopardalis Cancri|Canum Venaticorum|Canis Majoris|Canis Minoris|Capricorni Carinae Cassiopeiae Centauri Cephei Ceti Chamaeleontis Circini Columbae|Comae Berenices|Coronae Australis|Coronae Borealis|Corvi Crateris Crucis Cygni Delphini Doradus Draconis Equulei Eridani Fornacis Geminorum Gruis Herculis Horologii Hydrae Hydri Indi Lacertae Leonis|Leonis Minoris|Leporis Librae Lupi Lyncis Lyrae Mensae Microscopii Monocerotis Muscae Normae Octantis Ophiuchi Orionis Pavonis Pegasi Persei Phoenicis Pictoris Piscium|Piscis Austrini|Puppis Pyxidis Reticuli Sagittae Sagittarii Scorpii Sculptoris Scuti Serpentis Sextantis Tauri Telescopii Trianguli|Trianguli Australis|Tucanae|Ursae Majoris|Ursae Minoris|Velorum Virginis Volantis Vulpeculae'.split('|')))if 0 else None
raw='Andromedae,Antliae,Apodis,Aquarii,Aquilae,Arae,Arietis,Aurigae,Bootis,Caeli,Camelopardalis,Cancri,Canum Venaticorum,Canis Majoris,Canis Minoris,Capricorni,Carinae,Cassiopeiae,Centauri,Cephei,Ceti,Chamaeleontis,Circini,Columbae,Comae Berenices,Coronae Australis,Coronae Borealis,Corvi,Crateris,Crucis,Cygni,Delphini,Doradus,Draconis,Equulei,Eridani,Fornacis,Geminorum,Gruis,Herculis,Horologii,Hydrae,Hydri,Indi,Lacertae,Leonis,Leonis Minoris,Leporis,Librae,Lupi,Lyncis,Lyrae,Mensae,Microscopii,Monocerotis,Muscae,Normae,Octantis,Ophiuchi,Orionis,Pavonis,Pegasi,Persei,Phoenicis,Pictoris,Piscium,Piscis Austrini,Puppis,Pyxidis,Reticuli,Sagittae,Sagittarii,Scorpii,Sculptoris,Scuti,Serpentis,Sextantis,Tauri,Telescopii,Trianguli,Trianguli Australis,Tucanae,Ursae Majoris,Ursae Minoris,Velorum,Virginis,Volantis,Vulpeculae'.split(',')
ab='And Ant Aps Aqr Aql Ara Ari Aur Boo Cae Cam Cnc CVn CMa CMi Cap Car Cas Cen Cep Cet Cha Cir Col Com CrA CrB Crv Crt Cru Cyg Del Dor Dra Equ Eri For Gem Gru Her Hor Hya Hyi Ind Lac Leo LMi Lep Lib Lup Lyn Lyr Men Mic Mon Mus Nor Oct Oph Ori Pav Peg Per Phe Pic Psc PsA Pup Pyx Ret Sge Sgr Sco Scl Sct Ser Sex Tau Tel Tri TrA Tuc UMa UMi Vel Vir Vol Vul'.split()
assert len(raw)==len(ab)==88,(len(raw),len(ab));CON=dict(zip(ab,raw))
def names(r):
    n=[]
    if r['proper']:n.append(r['proper'])
    c=CON.get(r['con'],r['con'])
    if r['bayer']:
        m=re.match(r'([A-Za-z]+)-?(\d*)',r['bayer']);g=GR.get(m.group(1),m.group(1));n.append(f"{g}{m.group(2)} {c}")
    if r['flam']:n.append(f"{r['flam']} {c}")
    if r['gl']:n.append(r['gl'].replace('Gl ','Gliese ').replace('GJ ','Gliese ').replace('NN ','Gliese ').strip())
    return n
a=[];b=[];nod=0;tot=0;farq=0
for f in('a1.gz','a2.gz'):
    hdr=None
    for l in gzip.open(H+f,'rt',newline=''):
        pass
        break
hdr=next(csv.reader([gzip.open(H+'a1.gz','rt').readline()]))
def rowsof():
    for f in('a1.gz','a2.gz'):
        g=gzip.open(H+f,'rt',newline='')
        if f=='a1.gz':g.readline()
        for x in csv.reader(g):yield x
ix={k:i for i,k in enumerate(hdr)}
for x in rowsof():
    tot+=1
    if x[0]=='1':continue
    d=x[ix['dist']]
    if not d:nod+=1;continue
    d=float(d)
    if d<=0 or d>12000:farq+=1;continue
    ra=float(x[ix['ra']])*15;de=float(x[ix['dec']])
    am=float(x[ix['absmag']] or 9);ci=x[ix['ci']];ci=float(ci) if ci else .8
    if x[ix['hyg']] or x[ix['proper']]:
        r={k:x[ix[k]] for k in('proper','bayer','flam','con','gl','hip','hd','spect')};a.append([ra,de,d*LY,am,ci,int(r['hip'] or 0),int(r['hd'] or 0),names(r),r['spect'],None])
    else:
        t=x[ix['tyc']];hd=x[ix['hd']]
        if hd:i=int(hd)|1<<31
        elif t:
            p=[int(q) for q in t.split('-')];i=p[0]<<17|p[1]<<3>>0&0x1fff8|p[2]
        else:continue
        b.append((ra,de,d*LY,am,ci,i))
print('rows',tot,'no distance',nod,'too far or bad',farq,'A',len(a),'B',len(b))
# ── planets of other stars
E=json.load(open(H+'exo.json'))['stars'];byhd={s[6]:s for s in a if s[6]};byhip={s[5]:s for s in a if s[5]};byn={n.lower():s for s in a for n in s[7]}
def sx(s):
    m=re.match(r'([+-]?)(\d+)[hd](\d+)m([\d.]+)s',s);v=int(m[2])+int(m[3])/60+float(m[4])/3600;return -v if m[1]=='-' else v
grid=C.defaultdict(list)
for s in a:grid[(int(s[0]),int(s[1]+90))].append(s)
matched=added=skipped=0
for n,v in E.items():
    if not v.get('exoplanets'):continue
    d=v.get('distance');alt=[q.strip() for q in (v.get('starAltNames') or '').split(',') if q.strip()];d=d*3.2615638 if d else None
    s=None
    for q in [n]+alt:
        m=re.match(r'HD (\d+)$',q);p=re.match(r'HIP (\d+)$',q)
        s=s or (byhd.get(int(m[1])) if m else None) or (byhip.get(int(p[1])) if p else None) or byn.get(q.lower().replace('gj ','gliese '))
    ra=sx(v['RA'])*15;de=sx(v['DE'])
    if not s and d:
        for i in(-1,0,1):
            for j in(-1,0,1):
                for q in grid[((int(ra)+i)%360,int(de+90)+j)]:
                    if abs(q[1]-de)<.02 and abs(q[0]-ra)*math.cos(math.radians(de))<.02 and abs(q[2]/d-1)<.12:s=q
    pl=[]
    for e in v['exoplanets']:
        P=e.get('period');ax=e.get('semiAxis')
        if not ax and P:ax=((v.get('smass') or 1)*(P/365.25)**2)**(1/3)
        if not ax:continue
        r=e.get('radius');m=e.get('mass')
        if not r:r=(m*317.8)**.28*.0892*1.0 if m and m*317.8<120 else 1.05 if m else .2
        pl.append([e['planetName'],round(ax,5),round(min(r,2.2),4),round(min(e.get('eccentricity') or 0,.95),3),round(P,4) if P else 0,e.get('discovered') or 0])
    if not pl:skipped+=1;continue
    pl.sort(key=lambda q:q[1])
    if s:
        s[9]=pl;matched+=1
        if n not in s[7] and not re.match(r'(HD|HIP) ',n):s[7].append(n)
    elif d:
        t=v.get('effectiveTemp') or 5000;R=v.get('sradius') or .8;L=R*R*(t/5772)**4;am=4.74-2.5*math.log10(L);x=5040/t;ci=max(-.3,min(2,1.09*(8450/t)-.865+.0))if 0 else max(-.3,min(1.9,(7090/t)-.71))
        q=[ra,de,d,am,ci,0,0,[n]+[z for z in alt if not z.startswith('Gaia')][:2],v.get('stype') or '',pl];a.append(q);added+=1
    else:skipped+=1
print('planet systems matched',matched,'added',added,'without distance or orbit',skipped,'planets',sum(len(s[9]) for s in a if s[9]))
for z in a:
    if 'TRAPPIST-1' in z[7]:z[2]=40.66
a.sort(key=lambda s:s[3]);b.sort(key=lambda s:s[3])
n=len(a);P=np.array([xyz(*s[:3]) for s in a],'<f4');M=lambda S:np.clip([(s[3]+12)/.125 for s in S],0,255).astype('u1');K=lambda S:np.clip([(s[4]+.5)*80 for s in S],0,255).astype('u1')
open(OUT+'stars.bin','wb').write(P.tobytes()+np.array([s[5] for s in a],'<u4').tobytes()+np.array([s[6] for s in a],'<u4').tobytes()+M(a).tobytes()+K(a).tobytes())
json.dump({'n':n,'names':{str(i):s[7] for i,s in enumerate(a) if s[7]},'planets':{str(i):s[9] for i,s in enumerate(a) if s[9]}},open(OUT+'names.json','w'),separators=(',',':'),ensure_ascii=False)
B=np.array([s[:3] for s in b]);r=np.radians(B[:,0]);e=np.radians(B[:,1]);U=np.stack([np.cos(e)*np.cos(r),np.cos(e)*np.sin(r),np.sin(e)],1)@A.T
q=(U*32767).round().astype('<i2');dl=(np.log(B[:,2])/11*65535).round().clip(0,65535).astype('<u2');ids=np.array([s[5] for s in b],'<u4');mb=M(b);kb=K(b)
N=8;step=-(-len(b)//N)
for i in range(N):
    z=slice(i*step,(i+1)*step);open(OUT+f'more{i}.bin','wb').write(q[z].tobytes()+dl[z].tobytes()+ids[z].tobytes()+mb[z].tobytes()+kb[z].tobytes())
# ── clouds, clusters, remnants
NM={}
for l in open(H+'nebnames.txt'):
    if l[0]=='#':continue
    m=re.search(r'_\("(.+?)"\)',l);NM.setdefault((l[:5].strip().upper(),l[5:20].strip()),[]).append(m.group(1) if m else l[20:].split('#')[0].strip())
KN={'M1':6500,'NGC1952':6500,'M16':5700,'IC4703':5700,'NGC6611':5700,'M17':5500,'M20':4100,'M42':1344,'M43':1344,'M78':1350,'NGC1499':1500,'IC434':1375,'B33':1375,'NGC2024':1350,'NGC2237':5000,'NGC2264':2400,'NGC2359':12000,'NGC2174':6400,'NGC3372':7500,'NGC3576':9000,'NGC3603':22000,'NGC6334':5500,'NGC6357':5700,'NGC6888':5000,'NGC6960':2400,'NGC6992':2400,'NGC6995':2400,'NGC7000':2600,'IC5070':2600,'IC5067':2600,'NGC7023':1300,'NGC7380':8500,'NGC7635':7100,'IC1396':3000,'IC1805':7500,'IC1848':7500,'IC405':1500,'IC410':10000,'IC443':5000,'IC5146':2600,'IC2118':900,'IC2177':3650,'IC2944':6500,'NGC281':9200,'SH2155':2400,'SH2240':3000,'SH2101':6000,'NGC1333':1000,'NGC1977':1350,'NGC1973':1350,'M27':1360,'M57':2570,'M76':2500,'M97':2000,'NGC7293':650,'NGC6543':3300,'NGC2392':6500,'NGC3132':2000,'NGC3242':4800,'NGC6302':3400,'NGC7027':3000,'NGC7662':5600,'NGC6826':4200,'NGC40':3500,'NGC246':1800,'M8':4100,'IC4604':450,'IC4592':450,'NGC6726':420,'NGC2070':160000,'NGC6164':4200,'IC2220':1200,'NGC1579':1700,'NGC1788':1300}
uc=[x for x in csv.DictReader(gzip.open(H+'ucc.csv.gz','rt')) if x['bad_oc']!='y'];ucd={}
def ud(x):
    d=x['dist'] or '';return float(d)*1000*LY if d else (float(x['dist_plx_pc'])*LY if x['dist_plx_pc'] else 0)
for x in uc:
    for f in x['fnames'].split(';'):ucd[f]=x
TY={'HII':'E','ISM':'E','BN':'E','EN':'E','C+N':'E','GNe':'E','MoC':'D','DN':'D','RN':'R','RNe':'R','PN':'P','PPN':'P','PN?':'P','SNR':'S','SR?':'S','GC':'G','OC':'O','Cl':'O'}
obj=[];lost=C.Counter();got=C.Counter();hand=0;used=set()
for l in open(H+'neb.txt'):
    if l[0]=='#':continue
    f=[q.strip() for q in l.rstrip('\n').split('\t')];t=TY.get(f[5])
    ids=[(p,f[i]) for p,i in(('M',18),('NGC',16),('IC',17),('C',19),('B',20),('SH2',21),('VDB',22),('RCW',23),('LDN',24),('LBN',25),('CR',26),('MEL',27)) if f[i] not in('0','')]
    if f[33]:ids.append(('PK',f[33]))
    if f[34]:ids.append(('PNG',f[34]))
    if f[35]:ids.append(('SNRG',f[35]))
    if ('M','45') in ids:t='O'
    gal=False
    d=float(f[14] or 0)*1000*LY or (1000/float(f[12])*LY if float(f[12] or 0)>0 else 0)
    
    if not t:continue
    key=[p+i for p,i in ids];k=next((KN[q] for q in key if q in KN),0);nm=[q for p,i in ids for q in NM.get((p,i),[])]
    if k:d=k;hand+=1
    if not d:
        for p,i in ids:
            u=ucd.get({'CR':'collinder','MEL':'melotte'}.get(p,p.lower())+i)
            if u:d=ud(u)
    if not d or d>330000:lost[t]+=1;continue
    if t=='O' and any({'CR':'collinder','MEL':'melotte'}.get(p,p.lower())+i in ucd for p,i in ids) :continue
    pre={'SH2':'Sh2-','CR':'Collinder ','MEL':'Melotte ','VDB':'vdB ','RCW':'RCW ','PK':'PK ','PNG':'PN G','SNRG':'SNR G','B':'Barnard ','M':'M ','C':'Caldwell '}
    full=nm+[pre.get(p,p+' ')+i for p,i in ids if p!='C'];full=list(dict.fromkeys(full))
    if not full:lost[t]+=1;continue
    s=max(float(f[7] or 0),float(f[8] or 0));rad=d*math.radians(s/60)/2 if s else {'P':.4,'S':20,'E':8,'D':6,'R':2,'G':40,'O':8,'X':5000}[t]
    v=xyz(float(f[1]),float(f[2]),d);obj.append([full,t]+[round(float(q),3 if d<3000 else 1) for q in v]+[round(max(rad,.02),2)]);got[t]+=1
def nice(n):return n
for x in uc:
    d=ud(x)
    if not d or d>120000:lost['O']+=1;continue
    fs=x['fnames'].split(';');nm=[]
    for q in fs:
        m=re.match(r'(m|ngc|ic|melotte|collinder)(\d+)$',q)
        if m:nm+=NM.get(({'melotte':'MEL','collinder':'CR'}.get(m[1],m[1].upper()),m[2]),[])
        if m and m[1]=='m':nm.append('M '+m[2])
    full=list(dict.fromkeys(nm+[x['Name']]));r=float(x['r_50'] or 5);v=xyz(float(x['RA_ICRS']),float(x['DE_ICRS']),d)
    obj.append([full,'O']+[round(float(q),3 if d<3000 else 1) for q in v]+[round(max(.3,min(80,d*math.radians(r/60))),2)]);got['O']+=1
BH=[('Cygnus X-1',299.590,35.202,7200,21.2),('V404 Cygni',306.016,33.867,7800,9),('A0620-00',95.686,-.346,3460,6.6),('GRS 1915+105',288.798,10.946,28000,12),('Gaia BH1',262.171,-.581,1560,9.6),('Gaia BH2',207.570,-59.239,3800,8.9),('Gaia BH3',294.828,14.931,1926,33),('GRO J1655-40',253.501,-39.846,10400,5.4),('XTE J1118+480',169.545,48.037,5500,7),('GX 339-4',255.706,-48.790,27000,6),('V4641 Sagittarii',274.840,-25.407,20200,6.4)]
for n_,ra,de,d,m in BH:obj.append([[n_],'B']+[round(float(q),2) for q in xyz(ra,de,d)]+[m]);got['B']+=1
obj.append([['Sagittarius A*'],'B',0,0,-26000,4300000]);got['B']+=1
for n_,v in json.load(open(H+'psr.json'))['pulsars'].items():
    d=v.get('distance')
    if not d or d>40:lost['N']+=1;continue
    P=v.get('period') or (1/v['frequency'] if v.get('frequency') else 0);ra=sx(v['RA'])*15;de=sx(v['DE']);al={'PSR J0534+2200':['Crab Pulsar'],'PSR J0835-4510':['Vela Pulsar'],'PSR J0633+1746':['Geminga']}.get(n_,[]);d={'PSR J0534+2200':2,'PSR J0835-4510':.294}.get(n_,d)
    obj.append([al+[n_],'N']+[round(float(q),2) for q in xyz(ra,de,d*1000*LY)]+[round(P,6)]);got['N']+=1
for n_,t_,ra,de,d,rr in(('Large Magellanic Cloud','X',80.894,-69.756,160000,14000),('Small Magellanic Cloud','X',13.187,-72.829,203000,9000),('Soul Nebula','E',43.8,60.4,7500,75),('Cone Nebula','E',100.25,9.6,2400,9),('Cassiopeia A','S',350.85,58.815,11000,8),("Tycho's Supernova",'S',6.34,64.14,9000,11),("Kepler's Supernova",'S',262.67,-21.49,17000,9),('SN 1006','S',225.7,-41.93,7200,32),('Vela Remnant','S',128.5,-45.8,936,65)):obj.append([[n_],t_]+[round(float(q),2) for q in xyz(ra,de,d)]+[rr]);got[t_]+=1
PRE={'M 42':'Orion Nebula','M 45':'Pleiades','M 1':'Crab Nebula','M 57':'Ring Nebula','M 27':'Dumbbell Nebula','M 13':'Hercules Cluster','NGC 5139':'Omega Centauri','NGC 104':'47 Tucanae','NGC 3372':'Carina Nebula','M 8':'Lagoon Nebula','M 16':'Eagle Nebula','M 17':'Omega Nebula','M 20':'Trifid Nebula','NGC 7293':'Helix Nebula','NGC 2238':'Rosette Nebula','NGC 2070':'Tarantula Nebula','NGC 2024':'Flame Nebula','IC 443':'Jellyfish Nebula','NGC 6334':"Cat's Paw Nebula",'NGC 6357':'Lobster Nebula','M 44':'Beehive Cluster','NGC 7000':'North America Nebula','NGC 6543':"Cat's Eye Nebula",'IC 434':'Horsehead Nebula','M 97':'Owl Nebula','NGC 2392':'Eskimo Nebula','NGC 6302':'Butterfly Nebula','M 4':'M 4','M 22':'M 22','NGC 869':'Double Cluster, h Persei','NGC 884':'Double Cluster, chi Persei','M 11':'Wild Duck Cluster','M 7':'Ptolemy Cluster','M 6':'Butterfly Cluster','Melotte 25':'Hyades','NGC 6960':'Veil Nebula, west','NGC 6992':'Veil Nebula, east','M 78':'M 78','IC 1805':'Heart Nebula','IC 1848':'Soul Nebula','NGC 7635':'Bubble Nebula','NGC 6888':'Crescent Nebula'}
GC=[(np.array(o[2:5])/np.linalg.norm(o[2:5]),float(np.linalg.norm(o[2:5]))) for o in obj if o[1]=='G'];Gu=np.array([g[0] for g in GC]);moved=0
for o in obj: # a pulsar inside a globular cluster stands as far off as the cluster
    if o[1]!='N':continue
    p=np.array(o[2:5]);d=np.linalg.norm(p);c=Gu@(p/d);k=int(c.argmax())
    if c[k]>math.cos(math.radians(.12)) and re.search(r'[+-]\d{4}[A-Z]{1,2}$',o[0][-1]):o[2:5]=[round(float(q),1) for q in p/d*GC[k][1]];moved+=1
print('pulsars moved into their cluster',moved)
seen={}
for o in obj:
    h=[PRE[q] for q in o[0] if q in PRE and (q not in seen or o[1] in 'EPSG')]
    asc=[q for q in o[0] if q.isascii()];o[0]=list(dict.fromkeys(h[:1]+asc+[q for q in o[0] if not q.isascii()]));MS={'NGC 6405':'M 6','NGC 1960':'M 36','NGC 2323':'M 50','NGC 581':'M 103'};o[0]+=[MS[q] for q in o[0] if q in MS and MS[q] not in o[0]]
    cat=[q for q in o[0][1:] if re.match(r'(M|NGC|IC) \d',q)];cat.sort(key=lambda q:q[0]!='M');o[0]=(o[0][:1]+cat+[q for q in o[0][1:] if q not in cat])[:7]
    if o[1]=='O' and h and h[0] in seen:o[0]=o[0][1:]+[o[0][0]+' cluster'] if len(o[0])>1 else o[0]
    if h:seen[h[0]]=1;seen.update({q:1 for q in o[0]})
json.dump(obj,open(OUT+'objects.json','w'),separators=(',',':'),ensure_ascii=False)
print('objects',len(obj),dict(got),'no distance',dict(lost),'hand',hand);json.dump({'A':len(a),'B':len(b),'got':got,'lost':lost,'nodist':nod},open(H+'counts.json','w'))
