import { LAND } from './land';
import { NOISE } from './shaders';

/* The surface of the Earth. Two programs from one text: the globe, and (NEAR) the patch of ground under the eye, which works in
   distances from the point below the eye and so stays exact down to a few metres. */

/** Rings of vertices around the point under the eye, wide at the horizon and close together below. */
export const PATCH_VERT = /* glsl */ `
precision highp float; precision highp int;
out vec3 vP; out vec3 vW; out vec2 vL;
uniform sampler2D tElev,tWater; uniform vec3 uA,uE,uN; uniform vec4 uLL; uniform float uIn,uOutR,uRise;
${NOISE}
${LAND.split('/* towns:')[0]}
void main(){ float r=uIn*(exp(position.x*log(1.+uOutR/uIn))-1.); vec2 q=vec2(cos(position.y),sin(position.y));
 float cr=cos(r),sr=sin(r); vec3 p=uA*cr+(uE*q.x+uN*q.y)*sr;
 /* where that is, measured from the point below the eye */
 float up=-2.*sin(r*.5)*sin(r*.5),no=q.y*sr,ea=q.x*sr; float y=no*uLL.z+up*uLL.w; /* sin(lat)-sin(lat0) */
 float s1=uLL.w+y,dl=abs(y)<.02?0.:asin(clamp(s1,-1.,1.))-uLL.y; if(abs(y)<.02){float k=y/uLL.z,t=uLL.w/uLL.z;dl=k+t*k*k*.5+(1.+3.*t*t)*k*k*k/6.;}
 float dn=atan(ea,uLL.z*(1.+up)-no*uLL.w); vL=vec2(dn,dl);
 vec2 uv=vec2((uLL.x+dn)/6.2831853+.5,(uLL.y+dl)/3.14159265+.5); float h=heightAt(p,uv,max(r*.012,4e-6))*uRise;
 vP=p; vW=p; vec3 l=vec3(ea,no,up)*(1.+h)+vec3(0.,0.,h); gl_Position=projectionMatrix*modelViewMatrix*vec4(l,1.); }`;

export const earthFrag = (near: boolean) => /* glsl */ `
precision highp float; precision highp int;
in vec3 vP; in vec3 vW; ${near ? 'in vec2 vL; uniform vec4 uLL; uniform ivec4 uCol; uniform vec4 uColF,uCos; uniform int uBand0,uRow; uniform float uRowF; uniform sampler2D tPlan; uniform ivec4 uPlanCol; uniform int uPlanRow,uPlanBand; uniform float uPlan;' : ''}
uniform sampler2D tDay,tWater,tElev,tLights; uniform vec3 uSun,uCam; uniform float uTime;
uniform float uIce,uFire,uFarm,uCity,uInd,uElec,uNet,uFut; uniform vec4 uPulse; uniform sampler2D tCrowd; uniform float uHeat,uTowns; uniform vec4 uPoint;
${NOISE}
${LAND}
/* smooth enlargement: a plain texture shows its squares once zoomed past its own detail */
vec4 tap(sampler2D t,vec2 uv,vec2 gx,vec2 gy,float m){vec4 c=textureGrad(t,uv,gx,gy);return m>.02?mix(c,bic(t,uv),smoothstep(.02,.4,m)):c;}
float line(float x,float w,float aa){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+aa,d);}
void main(){
 vec3 p=normalize(vP);
 ${near ? `float lat=uLL.y+vL.y,lon=uLL.x+vL.x,cl=max(cos(lat),.02); vec2 mq=vec2(vL.x*cl,vL.y); float px=max(length(dFdx(mq)),length(dFdy(mq)));
 float vv=uRowF+vL.y/GC; int cv=uRow+int(floor(vv)); int kb=(cv>>7)-uBand0; float uu;ivec2 C; if(kb>=0&&kb<4){uu=uColF[kb]+vL.x*uCos[kb]/GC;C=ivec2(uCol[kb]+int(floor(uu)),cv);}else{uu=lon*cos((float(cv>>7)+.5)*128.*GC)/GC;C=ivec2(int(floor(uu)),cv);} vec2 cf=fract(vec2(uu,vv));`
 : `float px=max(length(dFdx(p)),length(dFdy(p))); float lat=asin(clamp(p.y,-1.,1.)),lon=atan(-p.z,p.x),cl=max(cos(lat),.02);
 float vv=lat/GC; int cv=int(floor(vv)); float uu=lon*cos((float(cv>>7)+.5)*128.*GC)/GC; ivec2 C=ivec2(int(floor(uu)),cv); vec2 cf=fract(vec2(uu,vv));`}
 vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5);
 vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
 float tx=px/.001534; float mag=clamp(1.-tx,0.,1.); /* 0 = photograph is sharp, 1 = far past its detail */
 float cp=px/GC; /* cells in a pixel */
 vec4 n1=fbm(p,260.,11,px); vec4 n0=fbm(p+3.7,34.,4,px); vec4 nf=mag>.6?fbm(p+5.3,9000.,6,px):vec4(0.);
 vec3 N=normalize(vec3(0.,1.,0.)-p*p.y),E=cross(N,p); /* local north and east */

 /* land and sea: the real mask, its edge broken up by noise once it is enlarged */
 float w0=tap(tWater,uv,gx,gy,mag).r; float edge=4.*w0*(1.-w0);
 float w=w0+(n1.x*.55+nf.x*.08)*edge*smoothstep(.2,1.,mag); float q=clamp(tx*.5,.012,.5); float land=1.-smoothstep(.5-q,.5+q,w);

 /* relief */
 float ts=1./4096.; float e0=textureGrad(tElev,uv,gx,gy).r;
 float s2=max(1.,tx)*1.5*ts; float dE=textureGrad(tElev,uv+vec2(s2,0.),gx,gy).r-textureGrad(tElev,uv-vec2(s2,0.),gx,gy).r;
 float dN=textureGrad(tElev,uv+vec2(0.,s2*2.),gx,gy).r-textureGrad(tElev,uv-vec2(0.,s2*2.),gx,gy).r;
 float mount=smoothstep(.12,.55,e0);
 vec3 g=(E*dE/cl+N*dN)*(3.2-1.9*mag); vec3 gd=n1.yzw-p*dot(n1.yzw,p); vec3 gf=nf.yzw-p*dot(nf.yzw,p);

 /* ground colour */
 vec3 day=tap(tDay,uv,gx,gy,mag).rgb;
 float blue=clamp((day.b-max(day.r,day.g)*.92)*9.,0.,1.);
 vec3 d0=pow(day,vec3(1.2))*.68; {vec3 q=vec3(max(d0.r,d0.g*.52),d0.g*.8,min(d0.b,d0.g*.36));d0=mix(d0,q,land*smoothstep(.0,.02,d0.g-d0.r*1.15));} day=d0; vec3 ground=mix(day,vec3(.075,.088,.04),blue);
 float gr=clamp((d0.g-max(d0.r*.86,d0.b))*9.,0.,1.);
 float dry=smoothstep(.10,.34,d0.r)*(1.-smoothstep(.55,.8,d0.b));
 float bare=smoothstep(-.1,.45,n1.x+n0.x*.5+mount*.3);
 ground*=1.+(n1.x*.5+nf.x*.35)*mag+n0.x*.16;
 ground=mix(ground,ground*vec3(1.35,1.16,.86),bare*mag*.6);
 ground*=mix(vec3(1.),vec3(1.,.93,.77),dry*.85);

 float nr=tap(tLights,uv,gx,gy,mag).r,nl=smoothstep(.16,.95,nr); float nb=textureLod(tLights,uv,3.).r+textureLod(tLights,uv,5.).r;
 float suit=smoothstep(.03,.32,nb)*(1.-dry*.6)*(1.-mount*.7);
 float det=smoothstep(.12,.55,mag); /* how much of the made-up ground shows */
 Plot L; L.town=0.;L.road=9.;L.tid=0.;L.forest=0.;L.farm=0.;L.river=9.;L.wetland=0.;
 if(det>0.)L=plot(p,lat,lon,cl,gr,dry,mount,nl,nb,px);

 /* wild ground: meadow, wood, rock, snow */
 vec3 wood=mix(vec3(.018,.034,.012),vec3(.05,.066,.02),smoothstep(-.4,.5,nf.x+n1.x*.5)); wood=mix(wood,vec3(.02,.034,.022),smoothstep(.75,1.,abs(lat)));
 float canopy=L.forest*det; ground=mix(ground,wood*(.8+.5*gr+dry*.8),canopy*.82);
 float rock=smoothstep(.45,.8,mount+n1.x*.35+length(gd)*.0016)*mag; ground=mix(ground,vec3(.15,.135,.12)*(1.+n1.x*.7+nf.x*.6),rock*.7*(1.-dry*.6));
 float dune=dry*mag*(1.-rock)*smoothstep(.2,-.2,n0.x); float dw=sin((p.x*.6+p.z*.8)*9.e4+n1.x*26.+nf.x*2.)*(1.-smoothstep(4e-6,1.6e-5,px)); ground*=1.+dune*dw*.13;
 float snow=smoothstep(.62,.8,e0+n1.x*.12*mag-abs(lat)*-.12); ground=mix(ground,vec3(.62,.64,.66),snow*.75);
 ground=mix(ground,ground*vec3(.62,.86,.5)+vec3(.0,.008,.0),L.wetland*det*.7);

 /* fields: sections of 16 cells cut into strips; ruler-straight in the Americas and Australia, following the land elsewhere */
 float square=max(step(lon,-.55),step(1.95,lon)*step(lat,-.17)); vec2 wv=vec2(0.); if(square<.5&&L.farm>0.)wv=vec2(fbm(p+1.7,900.,3,px).x,fbm(p+6.1,900.,3,px).x)*13.;
 vec2 fv=cf+wv; ivec2 FC=C+ivec2(floor(fv)); fv=fract(fv); ivec2 S=FC>>4; vec2 sf=(vec2(FC&15)+fv)/16.;
 float ha=hh(S,31); vec2 cut=ha<.3?vec2(1.,4.):ha<.55?vec2(4.,2.):ha<.8?vec2(2.,8.):vec2(3.,3.); vec2 pq=sf*cut; ivec2 pi=S*11+ivec2(floor(pq)); pq=fract(pq); vec2 pw=16./cut; /* cells across */
 float r1=hh(pi,7),r2=hh(pi,9); vec3 crop=mix(vec3(.055,.088,.022),vec3(.25,.195,.08),r1*r1); crop=mix(crop,vec3(.125,.082,.047),step(.74,r2)); crop=mix(crop,vec3(.2,.17,.03),step(.93,r2)); crop*=.8+.4*hh(pi,13);
 vec2 em=min(pq,1.-pq)*pw; float hedge=1.-smoothstep(.12,.12+cp*1.6+.06,min(em.x,em.y)); float rowsN=(ha<.5?em.x:em.y)*9.; crop*=1.-.22*smoothstep(.25,.0,abs(fract(rowsN)-.5)-.18)*(1.-smoothstep(.02,.07,cp))*step(.35,r2);
 crop=mix(crop,mix(vec3(.022,.04,.012),vec3(.16,.13,.085),square*.8),hedge*(1.-smoothstep(1.2,4.,cp))*.75); crop=mix(crop,vec3(.115,.112,.042),smoothstep(3.,11.,cp));
 float till=L.farm*det*(1.-smoothstep(.25,.6,L.forest))*(1.-smoothstep(.02,.2,L.town)); float till0=smoothstep(1.05-uFarm*1.1,1.35-uFarm*1.1,suit+n0.x*.22+.12)*.55*uFarm*(1.-dry*.5)*(1.-det);
 ground=mix(ground,crop*(1.+n1.x*.18+nf.x*.12),till*.86); ground=mix(ground,vec3(.115,.112,.042)*(1.+n1.x*.3),till0);

 /* rivers */
 float rv=(1.-smoothstep(-max(px,1e-6)*.7,max(px,1e-6)*.7,L.river))*det*(1.-dry*.6); float bank=(1.-smoothstep(0.,.00006+px,L.river))*det; ground=mix(ground,ground*vec3(1.1,1.02,.8)+.012,bank*.5);

 /* towns: roofs and yards from far away, streets and blocks close up */
 float tn=smoothstep(.02,.3,L.town); float modern=clamp(uInd*.5+uElec*.5,0.,1.); float old=1.-modern;
 vec3 roof=mix(mix(vec3(.17,.125,.08),vec3(.215,.12,.075),smoothstep(.15,.5,uCity)),mix(vec3(.2,.19,.18),vec3(.14,.135,.13),hh(C>>1,5)),modern*step(.35,hh(C>>2,4)));
 float bl=hh(C,3); vec3 yard=mix(vec3(.105,.1,.075),vec3(.085,.105,.04),step(.55,hh(C,6))*(1.-smoothstep(.6,1.2,L.town)*.7)); vec3 lot=mix(yard,mix(vec3(.15,.13,.1),vec3(.12,.12,.122),modern),smoothstep(.35,1.1,L.town));
 vec3 mosaic=mix(yard,roof*(.7+.65*bl),step(.3,bl)); vec3 cityC=mix(lot,mix(mosaic,mix(vec3(.16,.13,.095),vec3(.165,.155,.14),modern)*(.72+.35*min(L.town,1.3)+.55*nf.x+.25*hh(C>>3,5)),smoothstep(.3,1.1,cp)),smoothstep(.06,.3,cp));
 vec2 ec=min(cf,1.-cf); float laneW=mix(.05,.1,modern); float st=1.-smoothstep(laneW,laneW+cp*1.1+.02,min(ec.x,ec.y)); vec2 e8=min(fract((vec2(C&7)+cf)/8.),1.-fract((vec2(C&7)+cf)/8.))*8.; float ave=1.-smoothstep(.17,.17+cp*1.1+.03,min(e8.x,e8.y));
 float streets=max(st*(1.-smoothstep(.16,.5,cp)),ave*(1.-smoothstep(1.2,3.5,cp)))*smoothstep(.06,.25,L.town);
 vec3 paving=mix(vec3(.17,.14,.1),vec3(.055,.055,.058),modern); cityC=mix(cityC,paving,streets*.9);
 ground=mix(ground,cityC,tn*det*.94);
 float far0=smoothstep(1.02-uCity*.78,1.32-uCity*.78,nl+n1.x*.42*mag)*step(.01,uCity)*(1.-det); ground=mix(ground,vec3(.125,.12,.114),far0*.8);

 /* roads between towns: tracks, then highways */
 float rw=mix(3.5e-6,7.5e-6,modern); float rd=(1.-smoothstep(rw,rw+max(px*1.2,1.5e-6),L.road))*det*step(L.river,9.)*min(1.,rw*2.4/px+.12); vec3 roadC=mix(vec3(.2,.16,.105),vec3(.21,.205,.2),modern);
 roadC=mix(roadC,vec3(.42,.4,.34),modern*(1.-smoothstep(4e-7,9e-7,L.road))*step(px,1.2e-6)); ground=mix(ground,roadC,rd*.85*(1.-tn*.4)); /* the sea has none: it is laid over the ground */

 ${near ? `/* shade under what stands here, thrown away from the Sun (the plan says what stands in each cell) */
 vec2 sl=vec2(dot(uSun,E),dot(uSun,N)); float se=max(dot(uSun,p),.12); vec2 toSun=sl/max(length(sl),1e-3); float shade=0.;
 if(uPlan>0.&&cp<.7)for(int k=0;k<5;k++){vec2 at=floor(cf+toSun*float(k)*.85);ivec2 c=C+ivec2(at);int b=(c.y>>7)-uPlanBand;if(b<0||b>3)continue;ivec2 t=ivec2(c.x-uPlanCol[b],c.y-uPlanRow);if(t.x<0||t.y<0||t.x>255||t.y>255)continue;vec4 s=texelFetch(tPlan,t,0);if(s.x<.1)continue;
  vec2 rel=cf-(at+.5),run=-sl/se*s.y*16.;float best=9.;for(int m=0;m<4;m++){vec2 b2=abs(rel-run*float(m)/3.)-s.z*.5;best=min(best,length(max(b2,0.))+min(max(b2.x,b2.y),0.));}
  shade=max(shade,(1.-smoothstep(-.06,.06+cp,best))*s.w);}
 shade*=mix(1.,.4,smoothstep(.06,.35,cp))*uPlan*(1.-smoothstep(.35,.7,cp));` : 'float shade=0.;'}

 /* future: solar fields in the deserts */
 vec2 sq0=vec2(C)/14.; ivec2 sid=ivec2(floor(sq0)); vec2 sff=fract(sq0)+cf/14.; float son=step(hh(sid,21),uFut*.75)*step(.45,dry)*step(.02,uFut); float cs=cp/14.;
 float pan=son*step(.12,sff.x)*step(.12,sff.y); float pf=line(sff.x*16.,.05,cs*16.*1.3)*.5+line(sff.y*16.,.05,cs*16.*1.3)*.5;
 {float k=smoothstep(.12,.5,cs);pan=mix(pan,uFut*.42*smoothstep(.4,.6,dry)*smoothstep(-.3,.3,n0.x+.1),k);}
 ground=mix(ground,vec3(.018,.026,.055)+pf*.1*(1.-smoothstep(.2,.8,cs*16.)),pan*.9);

 vec3 nL=normalize(p-g-gd*(.0005+.0004*n0.x+.0023*mount)*(.3+.7*mag)*(1.-tn*.8)*(1.-det*.45*(1.-mount))-gf*(.000016+.00005*canopy+.00004*rock)*(1.-max(tn,till*.9))*smoothstep(2e-5,5e-6,px));

 /* sea */
 float shelf=smoothstep(.02,.2,day.g-day.r); vec3 sea=mix(vec3(.004,.013,.032),day*vec3(.30,.34,.34),.55)+vec3(.0,.014,.017)*edge*shelf;
 vec4 wvs=land<1.?fbm(p+vec3(uTime*2e-6),5200.,7,px):vec4(0.); vec3 nW=normalize(p-(wvs.yzw-p*dot(wvs.yzw,p))*.000035);
 float surf=edge*smoothstep(.36,.5,w)*smoothstep(.62,.5,w)*mag; sea+=vec3(.25,.27,.26)*surf*smoothstep(-.1,.4,wvs.x+sin(uTime*.5+w*60.)*.3)*.6;
 land*=1.-rv; sea=mix(sea,vec3(.016,.034,.036),rv);

 /* ice age: sheets over North America and northern Europe, wider sea ice */
 float ld=degrees(lat),lo=degrees(lon); float am=exp(-pow((lo+91.)/37.,4.)),eu=exp(-pow((lo-24.)/33.,4.)),gri=exp(-pow((lo+42.)/21.,2.));
 float south=75.-max(max(am*31.,eu*22.),gri*16.); float iceN=smoothstep(-2.5,2.5,ld+n0.x*8.+n1.x*5.-mix(97.,south,uIce)); float iceS=smoothstep(-2.,2.,-ld+n0.x*4.-mix(94.,61.,uIce));
 float ice=max(iceN,iceS)*step(.01,uIce); vec3 iceC=vec3(.74,.79,.84)*(1.+n1.x*.16+nf.x*.08); iceC=mix(iceC,vec3(.32,.5,.62),smoothstep(.02,.0,abs(nf.x+n1.x*.4))*mag*.5);
 vec3 alb=mix(mix(sea,ground,land),iceC,ice); vec3 nn=mix(nW,nL,land); nn=normalize(mix(nn,p,ice*.4));

 vec3 V=normalize(uCam-p); float sd=dot(p,uSun); float dl=max(dot(nn,uSun),0.)*(1.-shade*.72*(1.-ice)); float dayA=smoothstep(-.09,.13,sd);
 dl*=1.-.4*smoothstep(.05,.5,fbm(p+vec3(uTime*4e-6,0.,uTime*2e-6),420.,4,px).x)*smoothstep(.7,.95,mag); /* shadows of passing clouds */
 vec3 sunC=mix(vec3(1.,.48,.22),vec3(1.,.97,.92),smoothstep(-.02,.32,sd));
 vec3 c=alb*(sunC*dl*2.35*dayA+mix(vec3(.05,.075,.12),vec3(.3,.34,.4),mag*.55)*dayA*.9*clamp(sd*2.+.3,.2,1.));
 vec3 H=normalize(V+uSun); float nh=max(dot(nW,H),0.); float sp=(pow(nh,60.)*.09+pow(nh,420.)*.2)*(1.+n0.x*.5)*(1.-land)*(1.-ice); c+=sunC*sp*dayA; c+=alb*vec3(.018,.024,.04)*(1.-dayA)*1.6*(1.+mag*12.)+vec3(.006,.011,.02)*(1.+wvs.x*.8)*(1.-land)*(1.-dayA)*mag; /* moonlight, stronger near the ground, so a night landing is never black */

 /* night side: hearths first, then lamps */
 float nightA=1.-smoothstep(-.12,.06,sd);
 vec3 fp=p*92.; ivec3 fc=ivec3(floor(fp)); float fh=h13(fc); vec3 fj=vec3(h13(fc+11),h13(fc+23),h13(fc+37))*.5+.25; vec3 fpos=normalize((vec3(fc)+fj)/92.); float fd=distance(p,fpos);
 float camps=step(fh,uFire*.26*smoothstep(.0,.22,nb+(1.-dry)*.035*smoothstep(1.05,.3,abs(lat))))*land*(exp(-pow(fd/max(px*1.25,.00004),2.))+exp(-fd/.00045)*.35*mag);
 c+=vec3(1.,.36,.09)*camps*(.88+.12*sin(uTime*1.3+fh*90.))*(nightA*1.5+.02)*(1.-uElec)*(1.-ice);
 float win=step(.45,hh(C,41))*step(max(abs(cf.x-.5),abs(cf.y-.5)),.2)*(1.-smoothstep(.3,.8,cp)); vec3 lampC=mix(vec3(1.,.56,.21),vec3(.92,.93,.95),uFut*.75+.12*uNet);
 float hearth=tn*det*smoothstep(.02,.3,uFarm+uFire*.4)*(1.-uElec); c+=vec3(1.,.42,.13)*hearth*nightA*(step(.8-.35*uCity,hh(C,41))*exp(-dot(cf-.5,cf-.5)*34.)*(.6+.3*uCity)*(1.-smoothstep(.4,1.2,cp))+smoothstep(.3,1.,cp)*.045*bl);
 float pool=exp(-dot(cf-.0,cf-.0)*26.)+exp(-dot(1.-cf,1.-cf)*26.)+exp(-dot(vec2(cf.x,1.-cf.y),vec2(cf.x,1.-cf.y))*26.)+exp(-dot(vec2(1.-cf.x,cf.y),vec2(1.-cf.x,cf.y))*26.); /* a lamp at every corner */
 float lamps=mix(streets*.09+pool*.24+win*.12,.2+.35*pow(bl,3.)*1.6,smoothstep(.35,1.4,cp)); float litT=tn*det*smoothstep(.02,.25,uElec)*step(hh(C>>4,17),.35+uElec*.8); c+=lampC*litT*lamps*nightA*(.45+.8*min(L.town,1.));
 c+=lampC*rd*land*nightA*smoothstep(.2,.7,uElec)*(.05+.5*smoothstep(.2,.0,abs(fract(float((C.x+C.y)&3)*.25+(cf.x+cf.y)*.25)-.5)-.38)*(1.-smoothstep(.5,2.,cp)));
 float nv=smoothstep(.06,.62,nr); float lit=smoothstep(1.03-uElec*.98,1.18-uElec*.72,nv+n1.x*.4*mag+.02)*step(.004,uElec); float glowN=pow(nv,1.7)*1.7+nv*.1; c+=lampC*lit*glowN*nightA*(.35+.65*uElec)*(1.-ice)*mix(1.,.022,det)*mix(1.,land,mag); c+=lampC*smoothstep(.05,.9,nb)*.07*uElec*nightA*land*(1.-ice)*(1.-det*.8);
 float grow=smoothstep(1.-uFut*.8,1.35-uFut*.8,suit*.75+n0.x*.3+.1)*land*uFut; c+=vec3(.85,.88,.92)*grow*(.05+.3*streets)*nightA;
 /* future: sea cities along the shelves */
 vec3 op=p*70.; ivec3 oc=ivec3(floor(op)); vec3 oj=normalize((vec3(oc)+.5)/70.); float oh=h13(oc+5); float od=distance(p,oj)/.0032;
 float osea=step(oh,uFut*.09)*(1.-land)*step(.004,uFut); float hexr=smoothstep(1.,.92,od)*(.35+.65*smoothstep(.07,.0,abs(fract(od*4.)-.5)-.35)); c=mix(c,vec3(.45,.44,.42)*(dl*2.6*dayA+.02)+vec3(.95,.9,.8)*nightA*.7,osea*hexr*.9);

 /* industrial haze */
 c=mix(c,vec3(.36,.31,.25)*dayA*max(sd,.0)*1.5,clamp(nb*.8,0.,1.)*uInd*.16*land);
 /* air between the eye and the ground */
 float vd=max(dot(p,V),0.); float air=pow(1.-vd,3.2); float alt=length(uCam)-1.; float haze=smoothstep(.0,.35,alt);
 c=mix(c,vec3(.24,.45,.85)*max(sd+.12,0.)*1.25,clamp(air*(.3+.4*haze)+.02,0.,.8)*dayA);
 ${near ? 'float away=distance(p,uCam)/max(alt,3e-4); c=mix(c,vec3(.3,.42,.6)*max(sd+.1,0.)*1.1*dayA+vec3(.004,.006,.012)*nightA,smoothstep(2.2,9.,away)*.62*smoothstep(.02,.006,alt));' : ''}
 c+=vec3(1.,.36,.12)*exp(-pow((sd-.015)/.055,2.))*air*.35;
 /* where people live, as heat: how many to a square kilometre (lib/earth/crowd.ts). The Earth under it goes dark and plain, by day and by night */
 if(uHeat>.003){vec2 cu=uv+vec2(n0.x,n1.x-n0.x*.6)*.016*vec2(1./max(cl,.3),1.)*.5; /* no country is a circle */ vec2 cr=textureLod(tCrowd,cu,0.).rg*.92+(textureLod(tCrowd,cu+vec2(.0012,.0),0.).rg+textureLod(tCrowd,cu-vec2(.0012,.0),0.).rg)*.04;
  /* in our own time people crowd where the lights are; before, along good land */
  float near_=clamp(nb*1.3+nl*.9,0.,2.6);float k=mix(mix(1.,.35+gr*.9,.5),.07+2.3*near_*near_,uTowns)*exp(clamp(n0.x*1.6+n1.x*1.1,-1.6,1.6))*(1.-mount*.72)*(1.-dry*.45*(1.-smoothstep(.1,.5,nb)));
  float hv=max(cr.r>.004?(cr.r+log(max(k,.02))/2.302585/6.4771)*land:0.,cr.g*(1.-land));hv=clamp(hv*(1.-ice),0.,1.);
  float grey=dot(alb,vec3(.35,.45,.2));vec3 plain=mix(vec3(.004,.007,.012),vec3(.02,.021,.024)+grey*.16+max(dot(nL,normalize(vec3(-.4,.7,.5)*.4+p)),0.)*.022,land)+vec3(.05,.055,.06)*edge*(1.-ice)*.5;
  vec3 hc=mix(vec3(.004,.05,.022),vec3(.012,.2,.06),smoothstep(.1,.36,hv));hc=mix(hc,vec3(.12,.42,.03),smoothstep(.36,.5,hv));hc=mix(hc,vec3(.8,.52,.0),smoothstep(.5,.65,hv));hc=mix(hc,vec3(.95,.19,.0),smoothstep(.66,.78,hv));hc=mix(hc,vec3(.72,.008,.012),smoothstep(.78,.89,hv)); /* green, yellow, red */
  float st=hv*6.4771,sl=max(fwidth(st),1e-4),iso=(1.-smoothstep(.0,1.3,abs(fract(st+.5)-.5)/sl))*step(.6,st)*(1.-smoothstep(.12,.5,sl)); /* a line at every ten times as many */
  vec3 hm=mix(plain,hc,smoothstep(.04,.3,hv)*(.6+.4*smoothstep(.2,.5,hv)))+hc*iso*.22;
  if(uPoint.w>0.){float a=acos(clamp(dot(p,uPoint.xyz),-1.,1.));hm+=vec3(.95,.93,.88)*exp(-pow((a-.03)/max(px*1.4,.0016),2.))*uPoint.w;}
  c=mix(c,hm,uHeat);}
 /* the ripple of a new discovery */
 if(uPulse.w>0.){float a=acos(clamp(dot(p,uPulse.xyz),-1.,1.)); float t=uPulse.w; c+=vec3(.93,.9,.84)*(exp(-pow((a-t*1.5)/.013,2.))*.75+exp(-pow(a/.03,2.))*.9)*(1.-t);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

/* What stands on the ground: trees, houses, towers. Built from the plan; positions are measured from the middle of the plan. */
export const THING_VERT = /* glsl */ `
in vec3 at; in vec4 form; in vec4 look; out vec3 vN; out vec3 vC; out vec3 vB; flat out float vSeed; flat out float vKind; uniform float uRise; uniform int uKind; uniform vec3 uTint;
void main(){float c=cos(form.x),s=sin(form.x);float rise=clamp(uRise*1.4-look.w*.4,0.,1.);vec3 q=position*vec3(form.y,form.y,form.z*rise);if(uKind==0){float t=color.x;q.xy*=.8+.5*fract(look.x*7.+t*3.);q.z*=.7+.6*fract(look.x*13.+t*5.);}
 q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 n=normal/vec3(form.y,form.y,max(form.z,1e-7))*form.y;vN=normalize(vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z));vC=color;vB=position;vSeed=look.x;vKind=look.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(at+q,1.);}`;
export const THING_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vN; in vec3 vC; in vec3 vB; flat in float vSeed; flat in float vKind; uniform int uKind; uniform vec3 uSunL,uTint; uniform float uElec,uInd,uCity,uFut,uNet,uDry,uCold,uFine;
float hs(float x){return fract(sin(x*127.1)*43758.5453);}
/* along a wall, whichever way it was turned; and how far its windows have shrunk below a pixel */
float side(vec2 b){vec2 w=fwidth(b);return w.x>w.y?b.x:b.y;} float tiny(vec2 w){vec2 d=fwidth(w);return smoothstep(.3,.8,max(d.x,d.y));}
void main(){vec3 n=normalize(vN);float up=uSunL.z;float day=smoothstep(-.09,.13,up);float d=max(dot(n,uSunL),0.);vec3 a;vec3 glow=vec3(0.);float modern=clamp(uInd*.5+uElec*.5,0.,1.);
 if(uKind==0){float t=fract(vSeed*17.+vC.x*3.7);a=mix(vec3(.03,.055,.016),vec3(.075,.1,.028),t);a=mix(a,vec3(.022,.042,.026),uCold);a=mix(a,vec3(.11,.105,.045),uDry*.7);a*=.55+.6*vB.z;d=d*.75+.25*max(up,0.);}
 else if(uKind==1){float r=vC.x;float h=hs(vSeed*91.+vC.y*7.);bool top=r>.5;if(uCity<.16)a=top?vec3(.2,.155,.085)*(.8+.4*h):vec3(.17,.13,.09);else{vec3 tile=mix(vec3(.24,.105,.06),vec3(.16,.09,.06),h);vec3 mod2=mix(vec3(.11,.11,.12),vec3(.2,.13,.1),h);a=top?mix(tile,mod2,modern*.75):mix(vec3(.4,.35,.27),mix(vec3(.45,.43,.4),vec3(.3,.18,.13),step(.7,h)),modern);}
  if(!top&&abs(n.z)<.4){vec2 w=vec2(side(vB.xy)*max(4.,26.*uFine),vB.z*3.);vec2 f=abs(fract(w)-.5);float far=tiny(w);float win=mix(step(f.x,.2)*step(f.y,.26),.2,far);a=mix(a,vec3(.05,.06,.075),win*.7*step(.16,uCity));glow=win*mix(step(.45,hs(floor(w.x)+floor(w.y)*7.+vSeed*50.)),.55,far)*mix(vec3(1.,.42,.13)*.55,vec3(1.,.7,.36),uElec);}}
 else{float r=vC.x;float h=hs(vSeed*37.);vec3 glass=mix(vec3(.05,.075,.1),vec3(.14,.15,.16),h);vec3 stone=mix(vec3(.3,.27,.23),vec3(.2,.17,.15),h);a=r>.5?vec3(.13,.13,.13):mix(stone,glass,uElec*step(.35,h));
  if(r<.5){vec2 w=vec2(side(vB.xy)*max(5.,16.*uFine),vB.z*(10.+14.*h)*mix(.8,1.,uFine));vec2 f=abs(fract(w)-.5);float far=tiny(w);float win=mix(step(f.x,.32)*step(f.y,.3),.38,far);a=mix(a,mix(vec3(.05,.065,.085),vec3(.1,.14,.19),h),win*.75);glow=win*mix(step(.5,hs(floor(w.x)*3.+floor(w.y)*11.+vSeed*77.)),.5,far)*mix(vec3(1.,.72,.4),vec3(.8,.9,1.),step(.6,h)*.7+uFut*.3)*smoothstep(.03,.3,uElec);glow*=1.5;a+=pow(max(dot(reflect(-uSunL,n),vec3(0.,-.5,.86)),0.),12.)*.3*uElec;}
  a=mix(a,mix(a,vec3(.07,.12,.045),step(.5,r)),uFut);}
 vec3 sun=mix(vec3(1.,.48,.22),vec3(1.,.97,.92),smoothstep(-.02,.32,up));vec3 c=a*(sun*d*2.35*day+vec3(.3,.34,.42)*.75*day*clamp(up*2.+.3,.2,1.)*(.6+.4*n.z)+vec3(.02,.027,.045)*(1.-day)*(4.+4.*max(n.z,0.)));
 c+=glow*(1.-smoothstep(-.1,.1,up))*.95;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
