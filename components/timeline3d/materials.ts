import { NOISE } from '@/components/kardashev/shaders';

/* THE LOOK OF THINGS on the road of time: the programs the graphics card runs. scene.ts decides what stands where, film.ts develops the
   picture (bloom, focus, colour). Lengths are those of model.ts; the year along the road comes from the small picture `tAge`. */

/* The unevenness of the ground, ready made (grain.ts). soil: p in features (16 to a picture), px = how much of a feature one point of the screen covers */
const GRAIN = /* glsl */ `uniform sampler2D tGrain;
vec4 soil(vec2 p,float px){float l=max(log2(px*16.),0.);vec2 q=p*16.,i=floor(q),f=fract(q);f=mix(f*f*(3.-2.*f),f,min(l,1.));return textureLod(tGrain,(i+f+.5)/256.,l);}`;
const PICK = /* glsl */ `float h13(ivec3 v){return texelFetch(tGrain,ivec2(v.x+v.z*73,v.y+v.z*29+(v.x>>8)*57)&255,0).a;}
float n2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tGrain,(i+f+.5)/256.,0.).a;}`;
export const LAND = /* glsl */ `
uniform sampler2D tAge; uniform float uLen;
/* tBed: the river on the right (how far its middle lies from the road, half its width), how high the road has climbed, how much shines at night */
uniform sampler2D tBed; vec4 bed(float z){return textureLod(tBed,vec2(z/uLen,.5),0.);}
float rx(float z){return 13.*sin(z*.0083)+8.*sin(z*.0191+1.3);} float ry(float z){return 2.4*sin(z*.0117)+1.3*sin(z*.0273+2.)+bed(z).z;}
vec4 age(float z,float row){return texture(tAge,vec2(z/uLen,(row+.5)/4.));}
float hy(float x,float z){float f=clamp((abs(x-rx(z))-9.)/60.,0.,1.);float e=f*f*(3.-2.*f)*age(z,3.).y;float y=e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));
 vec2 v=bed(z).xy;float r=abs(x-rx(z)-v.x)-v.y,t=clamp((r-1.)/15.,0.,1.),q=clamp((r+4.5)/6.5,0.,1.);return ry(z)+y*t*t*(3.-2.*t)-(1.-q*q*(3.-2.*q))*2.9;}
uniform float uZ; float bend(float z){float d=max(z-uZ,0.);return d*d*.00052;}`;
export const AIR = /* glsl */ `uniform vec3 uHaze,uSunW,uTop; uniform float uDay,uSmog,uCity,uAir; vec3 air(vec3 c,float d,float up){float f=smoothstep(mix(170.,40.,uAir),mix(320.,270.,uAir),d)*.95;f*=1.-.55*uAir*smoothstep(12.,60.,up);f=max(f,uSmog*.5*smoothstep(10.,120.,d)*(1.-smoothstep(6.,34.,up)));return mix(c,uHaze,f);}
`;
/* What light does. Physically based: a surface has a colour, a roughness and a share of metal; GGX highlights, Fresnel, a sky to mirror, and
   shadows that grow softer the further they fall. Everything is in linear light, brighter than 1 where it is bright (film.ts develops it). */
export const PBR = /* glsl */ `
uniform sampler2D tShade; uniform mat4 uLight; uniform float uShade,uTaps,uClock;
vec3 sunny(){return mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*2.5*smoothstep(.02,.4,uDay);}
float spin(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;}
/* first how far away the thing is that throws the shadow, then as wide a blur as that asks for */
float cv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
/* clouds drift over the land and take the sun away here and there */
float cloud(vec3 P){if(uTaps<5.)return 1.;vec2 q=P.xz*.0125+vec2(uClock*.022,uClock*.009);float n=cv(q)*.6+cv(q*2.3+7.)*.28+cv(q*5.1)*.12;return 1.-.62*uAir*smoothstep(.52,.74,n);}
float thrown(vec3 P,vec3 N){
 if(uShade<.01)return 1.;vec3 q=(uLight*vec4(P+N*.14,1.)).xyz*.5+.5;vec2 b=abs(q.xy-.5);float rim=smoothstep(.5,.4,max(b.x,b.y));if(rim<=0.||q.z>1.)return 1.;
 float z=q.z-.0009,a=spin(),sum=0.,n=0.;for(int i=0;i<7;i++){float r=float(i)/6.*.0052;a+=2.39996;float d=textureLod(tShade,q.xy+vec2(cos(a),sin(a))*r,0.).r;if(d<z){sum+=d;n++;}}
 if(n<.5)return 1.;float wide=clamp((z-sum/n)*.13,.0004,.0075),lit=0.;for(int i=0;i<16;i++){if(float(i)>=uTaps)break;float r=sqrt((float(i)+.5)/uTaps)*wide;a+=2.39996;lit+=step(z,textureLod(tShade,q.xy+vec2(cos(a),sin(a))*r,0.).r);}
 return mix(1.,lit/uTaps,rim*uShade);}
float shade(vec3 P,vec3 N){return thrown(P,N)*cloud(P);}
/* what a mirror would show: sky, haze, ground, the sun, and at night the glow of the town */
vec3 env(vec3 R,float r){vec3 sky=mix(uHaze,uTop,smoothstep(0.,.75,R.y+r*.1));float sharp=1.-smoothstep(.12,.45,r);
 if(sharp>.01&&uTaps>5.){float y=max(R.y,0.);vec2 q=R.xz/(y+.16)*1.25+uClock*.012;float n=cv(q)*.6+cv(q*2.7+3.)*.28+cv(q*6.1)*.12;sky=mix(sky,mix(uHaze*.5,vec3(1.,.97,.93),smoothstep(.2,.8,uDay))*(.12+uDay*.95),smoothstep(.46,.78,n)*smoothstep(.02,.2,y)*uAir*.62*sharp);
  float a=atan(R.x,-R.z),far=.035+.05*cv(vec2(a*5.,1.))+uCity*.1*step(.42,cv(vec2(floor(a*26.)*.7,5.)))*cv(vec2(floor(a*26.),9.));sky=mix(sky,uHaze*.42+uTop*.06,smoothstep(far+.01+r*.1,far-.01-r*.1,R.y)*.75*sharp*uAir);}
 vec3 c=mix(uHaze*mix(.34,.16,uCity)+vec3(.012),sky,smoothstep(-.06-r*.5,.06+r*.5,R.y));float s=max(dot(R,uSunW),0.);c+=sunny()*(pow(s,mix(90.,4.,r))*mix(.7,.05,r));return c+vec3(1.,.66,.36)*uCity*(1.-uDay)*.22*exp(-abs(R.y)*7.);}
vec3 lit(vec3 base,vec3 N,vec3 V,float rough,float metal,float sh,float ao){
 vec3 L=uSunW,H=normalize(L+V);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.04),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=rough*rough,a2=a*a;
 vec3 F0=mix(vec3(.04),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);float D=a2/pow(nh*nh*(a2-1.)+1.,2.),G=.25/mix(nl*nv,.5*(nl+nv),a+.02);
 vec3 dif=base*(1.-metal),direct=(dif*(1.-F)+min(D*G*F,vec3(12.)))*nl*sunny()*sh;
 vec3 round_=mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*mix(.34,1.,uAir)*(.74+.26*N.y)+uHaze*.12*(1.-abs(N.y));
 vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);return direct+(dif*round_+env(reflect(-V,N),rough)*Fr*(1.-rough*.55))*ao;}
/* relief from a height, by how it changes from one point of the screen to the next */
vec3 bump(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
/* the same for the ground, where a road ends: never steeper than a trodden edge */
vec3 bumpG(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);float L=length(g),m=abs(d)*.26;if(L>m)g*=m/L;return normalize(abs(d)*N-g);}`;
export const GROUND_VERT = /* glsl */ `out vec3 vW; out float vD; ${LAND} uniform vec2 uAt; void main(){vec3 p=vec3(position.x+uAt.x,0.,position.y+uAt.y);p.y=hy(p.x,p.z);vW=p;vD=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const GROUND_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vW; in float vD; uniform float uTime;
${GRAIN} ${PICK} ${LAND} ${AIR} ${PBR}
/* paving: cells of a size, their joints dark; x = shade of the stone, y = 1 on the stone. gH height, gR roughness, gE what shines of itself, gV where one looks from */
float gH=0.,gR=.9;vec3 gleam=vec3(0.),gE=vec3(0.),gV=vec3(0.,1.,0.);
vec2 pave(vec2 q,float gap,float px,int id){float row=floor(q.y);q.x+=mod(row,2.)*.5+h13(ivec3(int(row),id,3))*.3;vec2 c=floor(q),f=abs(fract(q)-.5);float e=.5-gap;float on=1.-smoothstep(e-px,e+px,max(f.x,f.y));gH=on*(1.-dot(f,f)*1.7);return vec2(h13(ivec3(ivec2(c),id)),on);}
/* stones as they come, fitted together: x = which one, y = how far from its joint, z = how far from its middle */
vec3 cells(vec2 q,int id){ivec2 c=ivec2(floor(q));float a=9.,b=9.,k=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ivec2 i=c+ivec2(x,y);float h=h13(ivec3(i,id)),g=h13(ivec3(i,id+7));vec2 v=q-vec2(i)-.15-.7*vec2(h,g);float l=dot(v,v);if(l<a){b=a;a=l;k=fract(h*7.3+g*3.1);}else if(l<b)b=l;}return vec3(k,sqrt(b)-sqrt(a),sqrt(a));}
/* small stones lying about on a trodden way */
vec3 loose(vec3 c,vec2 q,float much,float px,int id){float see=1.-smoothstep(.12,.4,px*7.);if(see<.01||uTaps<5.)return c;vec3 s=cells(q*7.,id);float on=step(1.-much,s.x)*smoothstep(.34,.2,s.z)*see;gH+=on*(.05-s.z*.12)*.5;gR=mix(gR,.62,on);return mix(c,mix(vec3(.16,.14,.12),vec3(.42,.38,.32),fract(s.x*37.)),on*.85);}
vec3 surface(int t,float x,float z,float d,float w,vec3 c,vec4 f,float px){
 gH=f.x*.08;gR=.92;gE=vec3(0.);if(t<=0)return loose(mix(c,vec3(.2,.155,.1)*(1.+f.x*.5),.62),vec2(x,z),.14,px,51);
 float rut=1.-smoothstep(.12,.34,abs(d-w*.42));
 gH-=rut*.07;if(t==1)return loose(mix(vec3(.23,.175,.11)*(1.+f.x*.5),c*.8+vec3(.03,.025,.01),(1.-smoothstep(.1,.45,d+f.x*.3))*.55)*(1.-rut*.42),vec2(x,z),.2,px,52);
 if(t==2){vec2 q=vec2(x,z)*.92+f.xy*.05;vec3 s=cells(q,7);float top=smoothstep(.015,.17+px*.4,s.y);gH=top*.13+f.x*.03*top-rut*top*.05;gR=mix(.95,.3+.3*fract(s.x*9.)+f.x*.25-rut*.12,top);vec3 st=mix(vec3(.17,.165,.165),vec3(.42,.37,.3),s.x)*(.8+.35*fract(s.x*17.)+f.x*.3);vec3 jo=mix(vec3(.055,.048,.036),vec3(.05,.085,.025),smoothstep(-.05,.3,f.y+f.x*.5));return mix(jo,st*mix(.62,1.,smoothstep(0.,.32,s.y)),top);}
 if(t==3)return loose(vec3(.15,.11,.07)*(1.+f.x*.7)*(1.-rut*.45),vec2(x,z),.16,px,53);
 if(t==4){vec2 s=pave(vec2(x*2.6,z*2.2),.09,px*2.4,11);float h=gH;gH*=.1;gR=mix(.95,.36+.24*s.x-rut*.1,s.y);float a=mix(s.y*mix(.55,1.,smoothstep(.25,.95,h)),.75,smoothstep(.2,.7,px*2.));vec3 st=mix(vec3(.1,.1,.108),vec3(.2,.178,.155),fract(s.x*5.))*(.62+.75*s.x);return mix(mix(vec3(.04,.037,.033),vec3(.04,.06,.022),smoothstep(0.,.3,f.y)),st,a);}
 if(t==5){vec2 q=vec2(x,z);vec3 a=cells(q*4.2,54);float see=1.-smoothstep(.15,.5,px*4.2),top=smoothstep(.0,.3,a.y);gH=(top*.035+f.x*.03-rut*.05)*mix(.4,1.,see);gR=mix(.9,.55+.3*a.x,see);vec3 b=vec3(.25,.225,.19)*(1.+f.x*.45)*(1.-rut*.3);b*=mix(1.,(.62+.62*a.x)*mix(.55,1.,top),see);return loose(b,q,.3*(1.-rut),px,55);}
 /* tar: grains of stone in it, polished where the wheels run, patched, cracked and mended, with lids over what lies below */
 if(t<8){float see=1.-smoothstep(.2,.55,px*34.),mid=1.-smoothstep(.25,.6,px*9.);float g=h13(ivec3(ivec2(floor(vec2(x,z)*34.)),3)),lane=1.-smoothstep(.1,.42,abs(abs(d-w*.5)-.72));
  vec3 tar=vec3(.05,.051,.054)*(1.+f.x*.3)*mix(1.,.8,lane);tar=mix(tar,mix(tar*.7,vec3(.17,.165,.16),step(.66,g)*fract(g*31.)),see*.75);gH=(f.x*.01+(g-.5)*.008*see)*mix(1.,.45,lane);gR=mix(.86,.5,lane)+f.x*.14+see*(g-.5)*.16;
  {vec2 q=vec2(x/w*1.5,z*.105),i=floor(q),u=fract(q);float h=h13(ivec3(ivec2(i),57));if(h>.8){vec2 e=min(u,1.-u)*vec2(w/1.5,9.5);float in_=smoothstep(.0,.05+px,min(e.x-.12,e.y-1.6*fract(h*71.)));tar=mix(tar,vec3(.033,.034,.037)*(1.+f.x*.2),in_*.85);gR=mix(gR,.42,in_);float rim=in_*(1.-smoothstep(.05,.12+px,min(e.x-.12,e.y-1.6*fract(h*71.))));tar*=1.-rim*.6;gR=mix(gR,.2,rim);}}
  {float n=n2_(vec2(x,z)*.42+f.xy*.16),m=n2_(vec2(x*.9+7.,z*.55)+f.yx*.2),cr=min(abs(n-.5),abs(m-.47)*1.3);float on=(1.-smoothstep(.0,.006+px*.25,cr))*smoothstep(.45,.7,n2_(vec2(x,z)*.07+3.))*mid;tar=mix(tar,vec3(.014),on*.85);gR=mix(gR,.75,on);}
  tar*=mix(1.,.62,smoothstep(w-.55,w-.05,d));gR=mix(gR,.3,smoothstep(w-.4,w-.08,d));
  float dirt_=smoothstep(.0,.45,f.x+.2);
  if(t==7){float wear=mix(1.,.62+.38*step(.3,g),see)*(.86+.14*dirt_),mark=(1.-smoothstep(.06,.09+px,d))*step(.5,fract(z*.1));mark=max(mark,(1.-smoothstep(.05,.08+px,abs(d-w+.35)))*.9);
   float zc=mod(z,84.)-42.;mark=max(mark,step(abs(zc),1.5)*smoothstep(.25+px,.25-px,abs(fract(x*.95)-.5))*step(d,w-.6)*step(.45,h13(ivec3(int(floor(z/84.)),59,1)))*.92);tar=mix(tar,vec3(.62,.61,.56),mark*wear);gR=mix(gR,.36,mark*wear);gH+=mark*wear*.006;}
  {float k=floor(z/27.);vec2 q=vec2(x-w*(.25+.4*h13(ivec3(int(k),61,1)))*(h13(ivec3(int(k),61,2))>.5?1.:-1.),mod(z,27.)-13.5);float l=length(q),in_=1.-smoothstep(.36,.36+px,l);if(l<.6){float tr=step(.5,fract(q.x*9.))*.5+step(.5,fract(q.y*9.))*.5;tar=mix(tar,vec3(.13,.125,.12)*(.55+.6*tr),in_);gR=mix(gR,.3,in_);gH+=in_*tr*.02;tar*=1.-.75*exp(-pow((l-.39)*26.,2.));}}
  return tar;}
 /* the roads to come: plates of thick glass; one looks down into them, at what runs underneath */
 {vec2 q=vec2(x,z)*.62;const vec2 S=vec2(1.,1.7320508);vec2 A=mod(q,S)-S*.5,B=mod(q-S*.5,S)-S*.5,v=dot(A,A)<dot(B,B)?A:B,id=floor((q-v)*2.+.5),g=abs(v);float e=.5-max(g.x,dot(g,vec2(.5,.8660254))),seam=1.-smoothstep(.004,.009+px*.62,e),h=h13(ivec3(ivec2(id),63)),near=1.-smoothstep(.1,.35,px);
  gH=-seam*.03;gR=mix(.07+.05*h,.45,seam);vec3 c0=mix(vec3(.022,.034,.042),vec3(.05,.07,.082),h)*(1.+f.x*.15);c0=mix(c0,vec3(.1,.125,.135),seam*.5);
  for(int k=1;k<3;k++){vec2 u=vec2(x,z)-gV.xz*vec2(1.,-1.)/max(gV.y,.16)*.3*float(k);vec2 b=u*vec2(1.7,.62)*(k==1?1.:1.7);float row=floor(b.x),run=fract(b.y*.55+h13(ivec3(int(row),67,k))-uTime*(.05+.12*h13(ivec3(int(row),68,k)))),line=(1.-smoothstep(.03,.06+px*1.4,abs(fract(b.x)-.5)))*step(.45,h13(ivec3(int(row),66,k)));
   gE+=mix(vec3(.2,.75,1.),vec3(1.,.62,.28),step(.72,h13(ivec3(int(row),69,k))))*line*(.05+1.1*pow(run,14.))*near*(k==1?.62:.3);c0+=vec3(.012,.03,.036)*line*near;}
  gE*=1.-seam;return c0;}
}
/* craters of a size: x = height, y = how fresh */
float pits(vec2 q,int id){float h=0.;ivec2 c=ivec2(floor(q));for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){ivec2 i=c+ivec2(x,y);float a=h13(ivec3(i,id)),b=h13(ivec3(i,id+7));float r=.14+.3*a*a;float l=length(q-vec2(i)-vec2(a,b)*.8-.1)/r;h+=(l<1.?-(1.-l*l)*.9:0.)+exp(-pow((l-1.05)*4.5,2.))*.42;h*=1.;}return h;}
void main(){vec3 p=vW;float px=length(fwidth(p.xz));float deck=age(p.z,3.).z,dust=age(p.z,3.).w;if(deck>.5&&abs(p.x-rx(p.z))>10.4)discard;vec4 A=age(p.z,0.),B=age(p.z,1.),C=age(p.z,2.),D=age(p.z,3.);float snowy=A.w,field=B.w,yard=C.x,kind=C.y*8.,w=C.z*6.,lamps=C.w,rail=D.x;
 float dx=p.x-rx(p.z),d=abs(dx);vec4 n=soil(p.xz*.045,px*.045)*vec4(1.,.17,.17,0.),f=soil(p.zx*.6+5.3,px*.6)*vec4(1.,2.1,2.1,0.);
 vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,smoothstep(-.4,.5,n.x+f.x*.4))*(1.+f.x*.55);

 float wildH=0.;{float close=1.-smoothstep(.05,.22,px),rockA=D.w+D.z;if(close>.01&&rockA<.5&&uTaps>5.){float a=n2_(p.xz*2.3+n.xy*2.),b=n2_(p.xz*vec2(11.,9.)+a*3.),g=n2_(vec2(p.x*46.+b*4.,p.z*17.))*(1.-smoothstep(.01,.05,px));vec3 lush=B.rgb*B.rgb*vec3(.7,.92,.5)+vec3(.004,.012,.0),dryc=A.rgb*A.rgb*vec3(1.2,1.04,.78);vec3 t=mix(c,mix(lush,dryc,smoothstep(.35,.8,a+f.x*.3)),.45);t*=.62+.5*b+.36*g;t=mix(t,vec3(.17,.125,.08)*(.7+.6*b),smoothstep(.62,.8,n2_(p.xz*.5+9.)+f.x*.25)*.55);c=mix(c,t,close*(1.-snowy)*(1.-rockA));wildH=(a*.09+b*.05+g*.03)*close*(1.-snowy*.6)*(1.-rockA);}}
 vec2 q=vec2(p.x*.045+n.x*.12,p.z*.03);ivec2 ci=ivec2(floor(q));float h=h13(ivec3(ci,5));vec3 crop=mix(vec3(.07,.11,.03),vec3(.36,.28,.11),h*h);crop=mix(crop,vec3(.13,.09,.055),step(.82,h13(ivec3(ci,9))));crop*=1.-.3*smoothstep(.3,.5,abs(fract(p.x*(h>.5?1.2:.0)+p.z*(h>.5?.0:1.2))-.5))*(1.-smoothstep(.1,.4,px));vec2 e=abs(fract(q)-.5);crop=mix(crop,vec3(.03,.05,.018),smoothstep(.465,.49,max(e.x,e.y)));
 c=mix(c,crop*(1.+f.x*.25),step(h13(ivec3(ci,13)),field)*smoothstep(12.,20.,d)*(1.-.85*yard*(1.-smoothstep(50.,85.,d))));
 float hard=smoothstep(.55,1.,yard);float court=smoothstep(.1,.6,yard)*(1.-smoothstep(20.+yard*36.,34.+yard*60.,d+n.x*14.));vec3 dirt=mix(vec3(.2,.155,.1),vec3(.12,.118,.115),hard)*(1.+f.x*.3);c=mix(c,dirt,court*.9);
 /* the banks of the river: sand and pebbles, wet and dark by the water */
 vec2 bv=bed(p.z).xy;float shore=abs(dx-bv.x)-bv.y+n.x*1.6;{float bank=1.-smoothstep(1.2,5.5,shore);vec2 pb=pave(p.xz*2.3+f.xy*.5,.16,px*2.3,31);vec3 sand=mix(mix(vec3(.36,.29,.19),B.rgb*B.rgb*1.7+.05,.45),vec3(.24,.235,.22),hard*.7)*(1.+f.x*.35);sand=mix(sand,vec3(.2,.19,.175)*(.6+.9*pb.x),pb.y*smoothstep(.1,.5,n.x+f.x*.5+.25)*(1.-smoothstep(.2,.6,px)));sand*=mix(.42,1.,smoothstep(.0,1.5,p.y-ry(p.z)+.8));c=mix(c,sand,bank);}
 /* dust: craters, large and small, and pale stones; a deck: plates of metal with a line of light along the edge */
 float pit=0.;if(dust>.02){float a=pits(p.xz*.06,41),b=pits(p.xz*.21+3.,43)*.5,s=px<.3?pits(p.xz*.9,47)*.16:0.;pit=(a*1.5+b*1.1+s)*dust*smoothstep(w+.4,w+5.,d);c=mix(c,mix(B.rgb*B.rgb,A.rgb*A.rgb,clamp(.55+n.x+pit*.35,0.,1.))*(1.+f.x*.22),dust);}
 if(deck>.02){vec2 pl=pave(vec2(dx*.42,p.z*.3),.02,px*.45,61);vec3 m=mix(B.rgb*B.rgb,A.rgb*A.rgb,.35+.5*pl.x)*(.9+.2*f.x)*mix(.35,1.,pl.y);c=mix(c,m,smoothstep(.2,.6,deck));}
 /* a paved edge for walkers once the streets are paved */
 gH=0.;gR=.9;float walk=hard*smoothstep(3.6,5.,kind+.5)*(1.-smoothstep(w+2.3,w+2.4+px,d))*step(w,d);vec2 fl=pave(vec2(dx*1.1,p.z*1.1),.03,px*1.2,5);c=mix(c,vec3(.25,.24,.225)*(.85+.3*fl.x)*mix(.6,1.,fl.y),walk);float wH=gH*.05*walk;{float k=d-w,stone=walk*(1.-smoothstep(.24,.26+px,k)),j=1.-smoothstep(.012,.02+px,abs(fract(p.z*.9)-.5)/.9);c=mix(c,vec3(.36,.35,.33)*(.8+.35*h13(ivec3(int(floor(p.z*.9+.5)),71,1)))*(1.+f.x*.25)*(1.-.7*j),stone);c*=1.-.72*walk*(1.-smoothstep(.0,.05+px,k));wH=mix(wH,smoothstep(.0,.07,k)*.09-j*.03,stone);}
 vec3 snow=vec3(.4,.45,.52)*(.92+n.x*.14);float sn=smoothstep(.28,.72,snowy+n.x*.25+f.x*.1+smoothstep(6.,16.,p.y)*.2*(snowy+.1));c=mix(c,snow,sn);
 {vec3 P0=vec3(p.x,p.y-bend(p.z),-p.z);gV=normalize(cameraPosition-P0);}float edge=kind<1.5?.5+f.x*.7:kind<3.5?.35+f.x*.35:.04;float on=1.-smoothstep(w-.12,w+edge+px,d);float t0=floor(kind+.02),bl=smoothstep(.2,.8,fract(kind+.02)-.0);/* the road is asked up to three times: how high its stones are (one looks into it at an angle), what it is here, and what it is turning into. One loop, so that the card has to learn it only once */
 vec2 dig=vec2(0.);vec3 road=c;int first=uTaps>9.&&px<.09&&on>.01&&kind>1.5&&kind<5.6?0:1,last=on<.004?0:bl>.01?2:1;
 for(int k=first;k<=last;k++){float h0=gH,r0=gR;vec3 e0=gE;vec2 o=k==1?dig:vec2(0.);vec3 a=surface(int(t0)+(k==2?1:0),dx+o.x,p.z+o.y,abs(dx+o.x),w,c,f,px);if(k==0)dig=-gV.xz*vec2(1.,-1.)/max(gV.y,.25)*max(.11-gH,0.)*.62;else if(k==1)road=a;else{road=mix(road,a,bl);gH=mix(h0,gH,bl);gR=mix(r0,gR,bl);gE=mix(e0,gE,bl);}}
 road=mix(road,snow*.72,sn*(kind<4.5?.7:.45));c=mix(c,road,on);
 /* water stands in the hollows of old roads */
 float wet=on*(1.-snowy)*smoothstep(.12,.3,-n.x*.8+n.y*.25-f.x*.22)*(kind<.5?0.:kind<3.5?.9:kind<7.5?.55:0.);c*=1.-wet*.55;float rough=mix(mix(.93,.78,walk),gR,on);rough=mix(mix(rough,.55,sn),.06,smoothstep(.35,.9,wet));rough=mix(rough,.28,(1.-smoothstep(.1,.7,p.y-ry(p.z)+.8))*(1.-on));rough=mix(rough,.36,deck*(1.-on));rough=mix(rough,.95,min(1.,on*(1.-on)*5.)*step(kind,3.5));float high=mix((f.x*.1+wildH*(1.-field*.5))*(1.-court*hard)*(1.-walk)+wH,gH,on)*(1.-smoothstep(.2,.9,wet))*(1.-smoothstep(.1,.5,px))+pit*.55*(1.-on);
 float night=1.-uDay,streak=on*night*lamps*smoothstep(5.2,6.,kind+.5);if(streak>.01){float q=n2_(vec2(p.x*9.,p.z*.22))*.6+n2_(vec2(p.x*23.,p.z*.5))*.4;float s1=exp(-pow((abs(dx)-w*.82)*1.5,2.)),s2=exp(-pow(dx*1.1,2.))*.35;float back=exp(-pow(fract(p.z/20.+.5)*20.-7.,2.)*.02);gleam=vec3(1.,.7,.4)*streak*(s1*back+s2*.25)*smoothstep(.4,.85,q)*.55;rough=mix(rough,.3,streak*.6);}
 /* rails on the left */
 if(rail>.02){float r=-dx-w-8.5;float bed=(1.-smoothstep(1.5,1.9+f.x*.4,abs(r)))*rail;vec3 bc=vec3(.12,.11,.1)*(1.+f.x*.9);bc=mix(bc,vec3(.09,.06,.04),step(abs(r),1.15)*step(.55,fract(p.z*1.1))*(1.-smoothstep(.25,.6,px)));bc=mix(bc,vec3(.42,.43,.45),1.-smoothstep(.06,.1+px,abs(abs(r)-.75)));c=mix(c,bc,bed);}
 vec3 N=normalize(cross(dFdx(vec3(p.x,p.y,-p.z)),dFdy(vec3(p.x,p.y,-p.z))));if(N.y<0.)N=-N;vec3 P=vec3(p.x,p.y-bend(p.z),-p.z),V=normalize(cameraPosition-P);float sh=shade(P,N);N=bumpG(P,N,high);c=lit(c,N,V,clamp(rough,.05,1.),0.,sh,1.);
 float gap=kind<5.5?15.:18.;float lz=abs(fract(p.z/gap+.5)-.5)*gap;float lamp=exp(-(pow(d-w-.3,2.)*.7+lz*lz)*.05)*lamps*night;c+=vec3(1.,.68,.36)*(vec3(.02)+dirt*.6+wet*.12)*lamp*4.6;
 float lite=smoothstep(7.2,8.,kind);c+=vec3(.55,.85,1.)*lite*on*(exp(-pow((d-w+.3)*13.,2.))*(.4+night)+exp(-pow((d-w+.3)*2.4,2.))*(.03+.09*night)+exp(-d*d*160.)*step(.5,fract(p.z*.08-uTime*.35))*.7);
 c+=gleam+gE*on*(.35+night*1.1);c=air(c,vD,0.);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const SKY_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vP; uniform float uTime,uCold,uRing,uZ; /* mirrors round the Sun, ships, a second Moon, towns on the Moon */ uniform vec4 uAloft; /* the Earth below, the Earth in the sky, a great world with rings, a near Sun */ uniform vec4 uNearby; /* a sea of cloud below, dust in the air, a cloud of stars */ uniform vec4 uBelow; uniform vec3 uEye;
/* inside a turning cylinder, on a turning ring, between shells of machines, under a sky of lamps */ uniform vec4 uInside; /* a black hole, the galaxy from outside, the open sea, a red sun */ uniform vec4 uOut; /* how much of the galaxy glows with used power */ uniform float uWarm; ${AIR} ${NOISE} ${GRAIN}
/* a world seen from outside: 0 the Earth, 1 a giant of gas. r = how large it stands in the sky (radians; more than 1: close below) */
vec3 globe(vec3 d,vec3 at,float r,int kind,vec3 back){float D=1./sin(min(r,1.45)),b=dot(d,at)*D,q=b*b-D*D+1.;float rim=sqrt(max(D*D-b*b,0.));vec3 blue=kind==0?vec3(.25,.55,1.):vec3(.9,.7,.5);float day_;if(q<0.||b<0.){vec3 near=normalize(d*max(b,0.)-at*D);day_=smoothstep(-.35,.5,dot(near,uSunW));return back+blue*exp(-(rim-1.)*(r>1.?70.:16.))*(.1+1.1*day_)*step(0.,b);}
 vec3 n=d*(b-sqrt(q))-at*D;day_=smoothstep(-.12,.35,dot(n,uSunW));vec3 s=n;float a=uTime*.004+(r>1.?uZ*.00004:0.);s.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*s.xz;vec3 c;
 if(kind==0){vec4 l=fbm(s*1.7+4.,1.,6,.004),e=fbm(s*6.,1.,5,.004),w=fbm(s*vec3(3.,5.,3.)+vec3(l.x,0.,uTime*.004),1.,6,.004);float land=smoothstep(.02,.07,l.x+e.x*.16),dry=smoothstep(.1,.5,1.-abs(s.y)*1.6+e.x*.4);c=mix(vec3(.012,.05,.13),mix(vec3(.05,.12,.035),vec3(.32,.23,.11),dry*.75),land);c=mix(c,vec3(.75,.8,.85),smoothstep(.82,.92,abs(s.y)+e.x*.1));float cl=smoothstep(.08,.42,w.x+.12);c=mix(c,vec3(.86,.88,.9),cl*.9);float gl=pow(max(dot(reflect(-uSunW,n),-d),0.),26.)*(1.-land)*(1.-cl);c=c*(.012+1.5*day_)+vec3(1.,.8,.55)*gl*.7*day_;float town=step(.62,h13(ivec3(floor(s*150.))))*smoothstep(.1,.35,e.x+l.x*.5);c+=vec3(1.,.68,.34)*town*land*(1.-day_)*(1.-cl)*.9;}
 else{vec4 w=fbm(s*vec3(1.4,7.,1.4),1.,5,.01);float y=s.y*9.+w.x*1.5;c=mix(mix(vec3(.62,.36,.2),vec3(.88,.72,.5),.5+.5*sin(y)),vec3(.95,.88,.76),.5+.5*sin(y*2.7+1.));c*=(.03+1.05*day_);}
 float fr=pow(1.-max(dot(n,-d),0.),3.);return mix(c,blue*(.03+1.*day_),fr*.75);}
vec3 moon(vec3 d,vec3 at,float r,float town,float night){vec3 x=normalize(cross(vec3(0.,1.,0.),at)),y=cross(at,x);vec2 q=vec2(dot(d,x),dot(d,y))/r;float l=length(q);if(dot(d,at)<0.||l>4.)return vec3(0.);vec3 c=vec3(.5,.6,.85)*.05*exp(-l*1.1)*night;if(l<1.){vec3 n=vec3(q,sqrt(1.-l*l));vec4 f=fbm(vec3(q*1.6,at.x*9.),1.,5,.02);float sun=smoothstep(-.12,.35,dot(n,normalize(vec3(.62,.3,.55))));vec3 k=vec3(.92,.9,.84)*(.62+f.x*.55)*(sun*1.5+.02);k+=vec3(1.,.72,.4)*step(.86,h13(ivec3(floor(q*26.),7)))*town*(1.-sun)*1.6;c+=k*(.12+.88*night)*smoothstep(1.,.93,l);}return c;}
/* land as it looks from far above: woods, fields, water, towns that shine at night */
vec3 lands(vec2 p,float px,float day){vec4 n=fbm(vec3(p,1.7),1.,5,px),f=fbm(vec3(p*3.1,6.),1.,3,px*3.);vec3 c=mix(vec3(.05,.13,.035),vec3(.24,.27,.08),smoothstep(-.15,.35,n.x+f.x*.3));vec2 q=floor(p*7.);float h=h13(ivec3(ivec2(q),9));c=mix(c,mix(vec3(.3,.25,.09),vec3(.1,.2,.05),h),step(.62,h)*.7);c=mix(c,vec3(.03,.13,.2),smoothstep(.03,.06,-n.x-.12));float town=step(.8,h13(ivec3(ivec2(floor(p*34.)),4)))*smoothstep(.02,.22,f.x+n.x*.4);return c*(.1+1.15*day)+vec3(.5,.48,.42)*town*day*.6+vec3(1.,.72,.38)*town*(1.-day)*.8;}
/* the inside of a cylinder that turns: three strips of land, three of window, a line of light along the middle; its far end closes it like a drum */
vec3 tube(vec3 d,vec3 sky){vec2 o=vec2(0.,-.9),h;float A=dot(d.xy,d.xy)+1e-4,B=dot(o,d.xy),t=(-B+sqrt(B*B+A*.19))/A,go=-d.z*t;vec3 c;
 if(abs(go)>7.){t=7./abs(d.z);h=o+d.xy*t;float r=length(h);vec4 n=fbm(vec3(h*3.,2.),1.,4,.02);c=mix(uHaze*.7,vec3(.3,.34,.36),.5)*(.35+.7*uDay)*(.8+.35*step(.5,fract(r*9.)))+n.x*.05+vec3(1.,.9,.7)*exp(-r*7.)*(.3+uDay);}
 else{h=o+d.xy*t;float th=atan(h.x,-h.y),k=mod(th+.5236,2.0944)-1.0472;bool land=abs(k)>.5236;vec2 p=vec2(th*2.6,go*1.7+uZ*.003);float px=.004*t;
  if(land)c=lands(p,px,uDay);else{float fr=max(smoothstep(.44,.48,abs(fract(th*9.)-.5)),smoothstep(.45,.485,abs(fract(p.y*2.)-.5)));vec3 g=floor(vec3(p*60.,3.));c=mix(vec3(.012,.018,.04)+step(.985,h13(ivec3(g)))*.7,uHaze*1.25,.75*uDay);c=mix(c,vec3(.12,.13,.14)*(.3+uDay),fr*.8);}}
 vec4 w=fbm(vec3(h*1.7,-d.z*t*.8+uTime*.01),1.,5,.02);float cl=smoothstep(.1,.5,w.x)*(1.-smoothstep(.75,1.,length(h)*.98));c=mix(c,vec3(.9,.92,.94)*(.12+.95*uDay),smoothstep(.12,.55,w.x)*.55);
 float ax=.9*abs(d.x)/sqrt(A);c=mix(c,sky,1.-exp(-t*.2));return c+(vec3(1.,.93,.78)*exp(-ax*34.)*1.5+vec3(1.,.9,.72)*exp(-ax*6.)*.16)*(.12+uDay)*step(0.,d.y);}
/* one shell of six-sided plates: its colour, and how much of it stands before what lies behind */
vec4 shell(vec2 q,vec3 hot,float k){const vec2 S=vec2(1.,1.7320508);vec2 A=mod(q,S)-S*.5,B=mod(q-S*.5,S)-S*.5,f=dot(A,A)<dot(B,B)?A:B,id=floor((q-f)*2.+.5);vec2 g=abs(f);float e=.5-max(g.x,dot(g,vec2(.5,.8660254))),h=h13(ivec3(ivec2(id),int(k))),open=step(.86,h),w=max(fwidth(q.x),.004);
 float ring=abs(e-.17),an=atan(f.y,f.x),beat=.5+.5*sin(uTime*(.3+h)+h*60.);vec3 p=vec3(.035,.033,.036)*(.5+1.2*h)*(.75+.5*smoothstep(.0,.3,e));
 p+=hot*(smoothstep(.012+w,.006,ring)*(.12+.7*pow(.5+.5*sin(an*3.-uTime*(.5+h*1.5)+h*40.),8.))+smoothstep(.05+w,.03,length(f))*(.3+.9*beat)+smoothstep(.008+w,.003,min(abs(f.x),abs(f.y)))*step(.2,e)*.22*beat+step(.8,h13(ivec3(ivec2(floor((q+7.)*26.)),int(k)+3)))*step(.02,e)*step(e,.15)*.16);
 float rim=smoothstep(.022+w,.012,e);p=mix(p,vec3(.12,.11,.115)+hot*.12,smoothstep(.05,.03,e)*(1.-rim));float a=1.-max(rim,open*smoothstep(.03,.05,e));return vec4(p,a);}
vec3 shells(vec3 d,float day){vec3 hot=mix(vec3(.2,.5,1.25),vec3(1.7,.55,.15),smoothstep(.2,.45,day));vec2 q=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));float far=1.-abs(d.y)*.3;
 vec4 a=shell(q*vec2(4.1,4.1)+vec2(uTime*.004,0.),hot,1.),b=shell(q*9.3+vec2(-uTime*.006,3.3),hot*.7,2.);vec3 deep_=hot*(.35+.5*exp(-dot(q-vec2(.25,.2),q-vec2(.25,.2))*2.2));vec3 c=mix(deep_,b.rgb*.7+hot*.05,b.a);return mix(c*.75,a.rgb*far,a.a);}
void main(){vec3 d=normalize(vP);float y=max(d.y,0.),night=1.-uDay,/* where the Sun we know is not in the sky */ lone=clamp(1.-uInside.x-uInside.z-uInside.w-uOut.x-uOut.y-uOut.w,0.,1.);vec3 c=mix(uHaze,uTop,1.-exp(-y*4.6));float s=max(dot(d,uSunW),0.);vec3 warm=mix(vec3(1.,.45,.18),vec3(1.,.86,.62),smoothstep(.2,.6,uSunW.y));c+=warm*lone*((pow(s,7.)*.26+pow(s,60.)*.35)*uAir+(1.-uAir)*pow(s,900.)*.6+smoothstep(.9994,.9998,s)*4.)*smoothstep(.02,.35,uDay);
 vec2 high=d.xz/(y+.13)*1.1+uTime*.006;float thin=.0016/((y+.13)*(y+.13));vec4 n=soil(high,thin);n.x+=soil(high.yx*3.7,thin*3.7).y*.16;float cl=smoothstep(.02,.62,n.x)*smoothstep(0.,.14,y)*uAir;vec3 lit=mix(vec3(.05,.06,.09)+uHaze*.35,mix(vec3(1.,.62,.42),vec3(1.,.97,.93),smoothstep(.45,.95,uDay))*(.55+.4*s),smoothstep(.0,.5,uDay));c=mix(c,lit,cl*(1.-y*.55)*(.72+.2*uSmog));
 vec3 g=floor(d*230.);float st=h13(ivec3(g));c+=vec3(.85,.9,1.)*step(.9972,st)*smoothstep(.48,.12,length(fract(d*230.)-.5))*1.5*max(smoothstep(.35,.9,night),1.-uAir)*(1.-cl)*max(smoothstep(.05,.3,y),1.-uAir)*(.35+.65*fract(st*911.))*(1.-uCity*.65)*(.75+.25*sin(uTime*2.+st*900.));
 /* the milky way on nights without lamps, and northern lights in the cold ages */
 float band=exp(-pow(dot(d,normalize(vec3(.5,.42,.75)))*4.2,2.));c+=vec3(.16,.17,.23)*band*(.35+.8*max(n.x+.25,0.))*max(night*(1.-uCity),(1.-uAir)*.8)*(1.-cl)*(1.+uBelow.z*2.4);if(uBelow.z>.01){vec4 m=fbm(d*2.2+3.,1.,6,.004),m2=fbm(d*3.3+m.x*.5+7.,1.,5,.004);c+=(mix(vec3(.05,.12,.42),vec3(.62,.12,.36),smoothstep(-.2,.35,m2.x))*smoothstep(-.05,.55,m.x)+vec3(1.,.62,.3)*pow(max(m2.x+.1,0.),3.)*2.2)*.42*uBelow.z;}
 float au=sin(d.x*7.+uTime*.12+n.y*.12)*.5+.5;c+=mix(vec3(.08,.5,.28),vec3(.3,.12,.5),smoothstep(.2,.55,y))*pow(au,3.)*smoothstep(.06,.2,y)*(1.-smoothstep(.3,.7,y))*uCold*night*.8;
 {float clear=1.-cl*.9;c+=moon(d,normalize(vec3(-.46,.36,-.82)),.034,uAloft.w,smoothstep(.2,.85,night))*clear*(1.-uBelow.w);if(uAloft.z>.01)c+=moon(d,normalize(vec3(-.2,.52,-.8)),.013,0.,smoothstep(.2,.85,night))*clear*uAloft.z;
 /* rings of mirrors: thousands of small glints about the Sun, and faint threads between them */
 if(uAloft.x*lone>.01){vec3 x=normalize(cross(vec3(0.,1.,0.),uSunW)),yy=cross(uSunW,x);vec2 q=vec2(dot(d,x),dot(d,yy));if(dot(d,uSunW)>0.)for(int i=0;i<3;i++){float R=.17+.085*float(i),a=.5+.45*float(i);vec2 e=mat2(cos(a),-sin(a),sin(a),cos(a))*q;e.y*=2.6-.5*float(i);float l=length(e),ang=atan(e.y,e.x)*38.+uTime*(.05+.02*float(i));float seg=step(.22,fract(ang)),tw=h13(ivec3(int(floor(ang)),i,5));float g=smoothstep(.0052,.0018,abs(l-R));c+=mix(vec3(1.,.86,.6),vec3(.7,.9,1.),tw)*g*seg*uAloft.x*lone*(.35+1.5*pow(.5+.5*sin(uTime*.9+tw*80.),8.))*clear;}}
 /* ships: points of light that climb and leave a thread behind */
 if(uAloft.y>.01)for(int i=0;i<7;i++){float k=float(i),h=fract(k*.618+.13),t=fract(uTime*(.012+.012*h)+k*.37);float az=(h-.5)*2.6+t*(.5-h)*.5,el=.1+t*t*.9;vec2 q=vec2(atan(d.x,-d.z)-az,asin(clamp(d.y,-1.,1.))-el);float tail=exp(-abs(q.x+q.y*(.5-h)*.5)*420.)*step(q.y,0.)*exp(q.y*16.);c+=(vec3(.8,.93,1.)*exp(-dot(q,q)*90000.)*5.+vec3(.45,.7,1.)*tail*.5)*uAloft.y*(.25+.75*night)*smoothstep(0.,.08,t)*(1.-smoothstep(.8,1.,t));}}
 /* four ranges of hills, each paler than the one before it: how far the land goes */
 {float a=atan(d.x,-d.z)+uZ*.00006;for(int i=0;i<4;i++){float q=float(3-i),sc=3.2+q*1.6;vec4 m=fbm(vec3(a*sc,q*7.3,uZ*.0004+q),1.,4,.1);float hgt=.012+.03*q*.5+(.03+.028*q)*(m.x*.9+.5)*(.75+.25*sin(a*3.+q*2.));float on=smoothstep(.0016,-.0016,d.y-hgt);vec3 hill=mix(mix(uHaze*.42,uTop*.3+vec3(.012,.014,.02),.45)*(.8+m.y*.5),uHaze,.36+q*.16);hill=mix(hill,mix(uHaze,vec3(1.),.35*uDay),smoothstep(.055,.085,hgt)*smoothstep(-.02,.0,d.y-hgt+.018)*step(1.5,q)*(.35+.65*uCold)*.8);c=mix(c,hill,on*(1.-.35*uSmog)*uAir*(1.-uBelow.x)*(1.-uInside.x)*(1.-uOut.z));}}
 /* the great bodies stand before the stars, and whatever has no ground beneath it looks down on them */
 if(uBelow.x>.01&&d.y<.02){vec2 q=(uEye.xz*vec2(1.,1.)+d.xz*(70./max(-d.y,.012)))*.011;q.y-=uTime*.02;float far=smoothstep(-.012,-.2,d.y);vec4 m=fbm(vec3(q.x,3.,q.y),1.,5,.03);vec4 m2=fbm(vec3(q.x*.5+uSunW.x*.25,3.,q.y*.5+uSunW.z*.25),2.,4,.03);float th=smoothstep(-.35,.45,m.x),li=clamp(.62+(m.x-m2.x)*1.1,.12,1.25);vec3 sea=mix(mix(uTop*.55,uHaze*.6,.5),mix(uHaze,vec3(1.,.96,.9),.55)*(.16+.98*uDay)*li,.35+.65*th);c=mix(c,mix(uHaze,sea,far),uBelow.x*smoothstep(.02,-.01,d.y));}
 if(uNearby.x>.01)c=mix(c,globe(d,normalize(vec3(.25,-.93,-.42)),1.2,0,c),uNearby.x);
 if(uNearby.y>.01)c=mix(c,globe(d,normalize(vec3(-.5,.33,-.82)),.13,0,c),uNearby.y*step(0.,d.y+.02));
 if(uNearby.z>.01){vec3 at=normalize(vec3(.42,.3,-.86));vec3 g=globe(d,at,.24,1,c);vec3 nr=normalize(vec3(.28,.93,.24));float k=dot(at*4.166,nr)/dot(d,nr);vec3 hit=d*k-at*4.166;float R=length(hit)*1.;bool front=k>0.&&k<4.166||(length(cross(d,at))>.24);float band=smoothstep(1.35,1.42,R)*smoothstep(2.5,2.4,R)*(.35+.65*smoothstep(.2,.8,fract(sin(floor(R*26.))*437.5)))*(1.-smoothstep(1.92,1.95,R)*smoothstep(2.03,2.,R));if(k>0.&&front){float lit_=smoothstep(-.1,.2,dot(normalize(hit),uSunW)+.95);g=mix(g,vec3(.92,.82,.66)*(.12+.8*lit_)*(.35+uDay),band*.8);}float hz=smoothstep(-.02,.16,d.y);c=mix(c,mix(c,g,hz*(.62+.38*(1.-uDay))),uNearby.z);}
 if(uNearby.w>.01){float a=max(dot(d,uSunW),0.),l=acos(min(a,1.))/.13;if(l<1.){vec2 q=vec2(atan(d.x,-d.z),d.y)*22.;vec4 m=fbm(vec3(q,uTime*.05),1.,5,.03);c=mix(c,vec3(5.,2.9,1.1)*(1.05+m.x*1.1)*(.55+.45*sqrt(1.-l*l)),uNearby.w*smoothstep(1.,.96,l));}else c+=vec3(1.,.5,.18)*uNearby.w*(exp(-(l-1.)*1.5)*.9+.05/l);}
 if(uInside.x>.01)c=mix(c,tube(d,mix(uHaze,uTop,.35)),uInside.x*smoothstep(-.06,.0,d.y));
 /* the ring one stands on: a band of land that climbs ahead and behind and meets overhead, between two high walls */
 if(uInside.y>.01&&d.y>0.){float t=2.*d.y/(d.y*d.y+d.z*d.z),w=abs(t*d.x)/.2;if(w<1.05){float ph=atan(-t*d.z,1.-t*d.y);vec3 b=lands(vec2(t*d.x*13.,ph*9.),.006,uDay);vec4 k=fbm(vec3(t*d.x*9.,ph*6.,uTime*.01),1.,4,.01);b=mix(b,vec3(.9)*(.1+uDay),smoothstep(.1,.5,k.x)*.7);b=mix(b,vec3(.75,.8,.84)*(.15+uDay),smoothstep(.93,.97,w));float a=smoothstep(1.02,.99,w)*smoothstep(.12,.75,t);c=mix(c,b*.8+c*.32,a*uInside.y*.9);}}
 /* shells of machines on every side, one behind the other: dark plates, light in the joints, thoughts running along them */
 if(uInside.z>.01)c=mix(c,shells(d,uDay),uInside.z);
 /* lamps hung where a sky would be */
 if(uInside.w>.01&&d.y>.02){vec2 q=d.xz/(d.y+.1)*2.6+vec2(0.,uZ*.0016);ivec2 i=ivec2(floor(q));float s=0.;vec3 k=vec3(0.);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ivec2 j=i+ivec2(a,b);float h=h13(ivec3(j,21)),g=h13(ivec3(j,22));vec2 v=q-vec2(j)-.2-.6*vec2(h,g);float l=dot(v,v);k+=mix(vec3(1.,.72,.4),vec3(.75,.85,1.),step(.8,g))*(.0011/(l+.0009)+.05*exp(-l*16.))*(.5+.6*h)*step(.18,g);}c+=k*uInside.w*smoothstep(.02,.2,d.y);}
 /* a sun that is small, red and close */
 if(uOut.w>.01){float l=acos(clamp(dot(d,uSunW),-1.,1.))/.095;vec2 q=vec2(atan(d.x,-d.z),d.y)*30.;if(l<1.1){vec4 m=fbm(vec3(q,uTime*.03),1.,5,.03);c=mix(c,vec3(1.5,.2,.045)*(1.+m.x*1.2)*(.5+.5*sqrt(max(1.-l*l,0.))),uOut.w*smoothstep(1.02,.97,l));}c+=vec3(1.,.3,.1)*uOut.w*exp(-max(l-1.,0.)*.7)*.5*step(1.,l);}
 /* the galaxy seen from outside. Where its light has been put to use, it glows warm instead of white */
 if(uOut.y>.01){vec3 C=vec3(.1,.62,-2.5),N=normalize(vec3(.22,.78,-.58));float k=dot(C,N)/dot(d,N);if(k>0.){vec3 h=d*k-C,X=normalize(cross(N,vec3(0.,0.,1.))),Y=cross(N,X);vec2 p=vec2(dot(h,X),dot(h,Y));float R=length(p);if(R<2.3){float an=atan(p.y,p.x);vec4 m=fbm(vec3(p*3.,1.),1.,6,.01),f=fbm(vec3(p*9.,4.),1.,4,.02);float arm=.5+.5*cos(2.*(an-log(R+.06)*2.9)+m.x*2.2),lane=smoothstep(.55,.2,arm)*smoothstep(.2,.7,R);float den=(.12+1.1*arm*arm)*exp(-R*1.55)*smoothstep(2.25,1.3,R)*(.75+.8*m.x+.5*f.x);
   float used=clamp(uWarm*1.05+(uWarm<.9?smoothstep(.75,.2,length(p-vec2(-.75,.28)))-.22:0.),0.,1.);vec3 col=mix(vec3(.62,.74,1.),vec3(1.,.86,.62),smoothstep(.75,.1,R));col=mix(col,vec3(1.,.42,.17),used*.86);c+=uOut.y*(col*den*2.1*(1.-.5*lane)*mix(1.,.72,used)+mix(vec3(1.,.9,.7),vec3(1.,.55,.28),used)*exp(-R*R*42.)*1.5+vec3(.9,.95,1.)*step(.988,h13(ivec3(floor(p.x*70.),floor(p.y*70.),2)))*arm*exp(-R)*.6*(1.-used*.7));}}}
 /* a black hole: the disc of glowing gas round it, the far side of which is bent up over the top */
 if(uOut.x>.01){vec3 at=normalize(vec3(.1,.27,-.96)),X=normalize(cross(vec3(.2,1.,0.),at)),Y=cross(at,X);if(dot(d,at)>0.){vec2 q=vec2(dot(d,X),dot(d,Y))/.15;float l=length(q),R=length(vec2(q.x,q.y*5.4)),an=atan(q.y*5.4,q.x)-uTime*.5/(.6+R*.5);vec4 m=fbm(vec3(cos(an)*R*.8,sin(an)*R*.8,R*2.6),1.,5,.02);
  float side=1.+.6*q.x/max(R,1.),disk=smoothstep(1.3,1.65,R)*exp(-max(R-1.6,0.)*.55)*smoothstep(9.,5.,R)*max(.35+1.5*m.x,.05);vec3 hot=mix(vec3(1.,.38,.1),vec3(1.,.92,.78),exp(-max(R-1.5,0.)*.45));float up_=smoothstep(-.5,.5,q.y),arch=exp(-pow((l-1.38)*5.,2.))*(.25+.75*up_)*(.75+.8*m.x)+exp(-pow((l-1.1)*20.,2.))*.8;
  c=mix(c,vec3(0.),uOut.x*smoothstep(1.07,1.,l));float seen=max(step(q.y,0.),smoothstep(1.,1.05,l));c+=uOut.x*side*(hot*disk*2.2*seen+vec3(1.,.72,.42)*arch*1.25+vec3(1.,.45,.16)*exp(-l*.55)*.16*step(1.,l));}}
 /* the open sea under a road that has no land beside it */
 if(uOut.z>.01&&d.y<.004){float k=5./max(-d.y,.004);vec2 q=vec2(uEye.x+d.x*k,uEye.z+d.z*k);float px=k*.0022;vec4 a=fbm(vec3(q.x*.16,uTime*.11,q.y*.16),1.,6,px*.16),b=fbm(vec3(q.x*.9+uTime*.2,3.,q.y*.9),1.,3,px*.9);float calm=1./(1.+px*2.5);vec3 n=normalize(vec3((a.y*.13+b.y*.05)*calm,1.,(a.w*.13+b.w*.05)*calm));float fr=.03+.97*pow(1.-max(dot(n,-d),0.),5.);vec3 r=reflect(d,n);vec3 w=mix(vec3(.006,.06,.085)*(.25+uDay),mix(uHaze,uTop,smoothstep(0.,.6,r.y)),min(fr,.8));w+=vec3(1.,.9,.7)*pow(max(dot(r,uSunW),0.),180.)*uDay*3.;w+=vec3(.75,.85,.88)*smoothstep(.3,.5,a.x+b.x*.4)*calm*.35*uDay;c=mix(c,mix(w,uHaze,smoothstep(120.,900.,k)*.9),uOut.z*smoothstep(.004,-.004,d.y));}
 float r=dot(d,normalize(vec3(.35,-.62,.7)));c+=vec3(.75,.9,1.)*uRing*(smoothstep(.014,.008,abs(r))*.75+smoothstep(.006,.002,abs(r-.026))*.4)*smoothstep(0.,.08,d.y);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const RUN = /* glsl */ `float along(float z,vec4 r){return r.x==0.?z:r.z+mod(z-r.z+r.x*uTime,max(r.w-r.z,1.));}`;
/* HOW PEOPLE WALK. l looks towards -y and is 1.76 high. ph = where in the stride, amp = 0 standing, 1 walking, more: running. The standing foot
   stays where it is: the hips sink by just as much as the slanting leg is shorter, and the stride is as long as the way made (scene.ts: PACE). */
const GAIT = /* glsl */ `
vec2 turn(vec2 v,vec2 o,float a){vec2 d=v-o;float c=cos(a),s=sin(a);return o+vec2(d.x*c+d.y*s,d.y*c-d.x*s);} vec2 turnN(vec2 d,float a){float c=cos(a),s=sin(a);return vec2(d.x*c+d.y*s,d.y*c-d.x*s);}
void gait(int limb,float ph,float amp,inout vec3 l,inout vec3 m){float swing=.44*min(amp,1.25);
 if(limb==1||limb==2){float p=ph+(limb==2?3.14159:0.),a=swing*sin(p)+.05*amp,k=.04+amp*(.1+1.02*pow(max(cos(p+.42),0.),2.)+.12*pow(max(-cos(p-.6),0.),2.)),up=smoothstep(.12,.07,l.z),kn=smoothstep(.57,.43,l.z);
  float f=-(a-k)*.78+amp*.3*pow(max(cos(p+1.1),0.),3.)*-1.;l.yz=turn(l.yz,vec2(.02,.09),f*up);m.yz=turnN(m.yz,f*up);l.yz=turn(l.yz,vec2(0.,.5),-k*kn);m.yz=turnN(m.yz,-k*kn);float hi=smoothstep(1.02,.86,l.z);l.yz=turn(l.yz,vec2(0.,.93),a*hi);m.yz=turnN(m.yz,a*hi);}
 else if(limb==3||limb==4){float p=ph+(limb==3?3.14159:0.),a=swing*.86*sin(p)+.04,e=.16+amp*(.16+.3*max(sin(p),0.))+max(amp-1.,0.)*2.4,el=smoothstep(1.2,1.06,l.z),sh=smoothstep(1.47,1.38,l.z);l.yz=turn(l.yz,vec2(.01,1.13),e*el);m.yz=turnN(m.yz,e*el);l.yz=turn(l.yz,vec2(0.,1.42),a*sh);m.yz=turnN(m.yz,a*sh);l.x*=1.+.1*amp*smoothstep(1.3,.9,l.z);}
 else if(limb==6){float a=swing*.86*sin(ph)+.04;l.y-=sin(a)*.6+.2*amp*max(sin(ph),0.);l.z+=.6*(1.-cos(a))+.02;} /* a staff stays upright in the hand */
 else if(limb==5){float w=clamp((.96-l.z)/.6,0.,1.3)*amp,s=sin(ph);l.y+=(l.y<0.?-1.:1.)*w*.1*abs(s)-w*.12*s*clamp(l.x*-9.,-1.,1.);l.x+=w*.03*sin(ph*2.);}
 if(limb==0||limb==3||limb==4){float up=max(l.z-.95,0.),tw=amp*.1*sin(ph)*smoothstep(1.,1.42,l.z)*smoothstep(1.62,1.5,l.z);l.xy=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*l.xy;l.y-=up*(.035*amp+max(amp-1.,0.)*.32);}
 l.x+=.016*amp*sin(ph)*smoothstep(0.,.9,l.z);l.z-=.88*(1.-cos(swing*sin(ph)));l.z+=max(amp-1.,0.)*.22*abs(cos(ph));}`;
/* one leaf after another on a card: 0 broad, 1 needles, 2 long leaflets on a stem, 3 small round ones, 4 blossom. x = there is leaf here, y = its shade */
export const LEAF = /* glsl */ `
float lh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
vec2 leafy(vec2 uv,float id){float kind=floor(uv.x*.5+.1);vec2 q=vec2(uv.x-kind*2.,uv.y),p=q*2.-1.;float on=0.,sh=1.;
 if(kind<.5){for(int i=0;i<7;i++){float t=float(i),s=mod(t,2.)<.5?1.:-1.,a=i==6?0.:s*(.95-.05*t),L=.82-.05*abs(t-2.5);vec2 o=vec2(0.,-.95+t*.21),d=p-o,e=vec2(sin(a),cos(a));float x=dot(d,e)/L,y=dot(d,vec2(e.y,-e.x));float w=.235*sin(3.14159*clamp(pow(clamp(x,0.,1.),.8),0.,1.));if(x>0.&&x<1.&&abs(y)<w){on=1.;sh=.8+.28*lh(vec2(t,id))-.22*smoothstep(.02,.0,abs(y))+.12*y/w;}}if(abs(p.x)<.025&&p.y<.4){on=1.;sh=.5;}}
 else if(kind<1.5){float w=(1.-q.y*.86)*.98,x=abs(p.x),a=fract(q.y*13.-x*3.6);on=x<w*(.82+.18*lh(vec2(floor(q.y*13.-x*3.6),sign(p.x)+id)))&&abs(a-.5)<.3+.12*(1.-x/w)?1.:0.;sh=.72+.42*x/w;if(x<.05&&q.y<.92){on=1.;sh=.55;}}
 else if(kind<2.5){float w=.96*pow(sin(3.14159*(q.y*.86+.1)),.55),x=abs(p.x),a=fract(q.y*11.-x*1.7);on=x<w&&abs(a-.5)<.33*(1.-.55*x/w)?1.:0.;sh=.78+.3*x;if(x<.04){on=1.;sh=.7;}}
 else{vec2 g=p*1.9+3.,i=floor(g);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=i+vec2(float(x),float(y));float h=lh(c+id*7.);vec2 d=g-c-.5-(vec2(h,lh(c.yx+id*3.))-.5)*.9;float a=atan(d.y,d.x),r=length(d),R=kind>3.5?.36+.12*cos(a*5.+h*20.):.3+.17*abs(cos(a*.5+h*12.));if(r<R*(.7+.5*h)&&length(c+.5-3.)<2.05){on=1.;sh=.76+.36*h+(kind>3.5?.3*(1.-r/R):0.);}}}
 return vec2(on,sh);}`;
/* the same from the picture of them (grain.ts). w = how much of a card one point of the screen covers; thin leaves must not vanish in the distance */
const LEAVES = /* glsl */ `uniform sampler2D tLeaf; vec2 leafy(vec2 uv,float id,vec2 w){float kind=floor(uv.x*.5+.1),l=max(log2(max(w.x>1.?0.:w.x,w.y)*256.+.001),0.);vec2 t=textureLod(tLeaf,(vec2(kind,mod(id,3.))+clamp(vec2(uv.x-kind*2.,uv.y),.012,.988))/vec2(5.,3.),min(l,5.)).rg;return vec2(t.x+min(l,5.)*.05,t.y*1.5);}`;
export const THING = /* glsl */ `out vec2 vU; ${GAIT} in vec3 tint; in vec3 mat; in vec3 at; in vec4 form; in vec4 run; out vec3 vN; out vec3 vC; out vec3 vB; out vec3 vP; out vec2 vR; flat out vec3 vS; flat out vec4 vL; flat out float vG; flat out float vG_; out float vD; out float vUp; uniform float uTime; uniform vec3 uEye; ${LAND} ${RUN}
#define PACE 4.194
void main(){float s=form.y,H=form.y*form.z;vec3 l=position,m=normal;vU=mat.yz;
 if(mat.x>39.5){bool goes=run.x!=0.;gait(int(mat.x-39.5),goes?uTime*abs(run.x)*PACE/s+form.w*40.:run.y,goes?1.:run.z,l,m);}
 bool see=mat.x>10.5&&mat.x<11.5;
#ifdef GLASS
 if(!see){gl_Position=vec4(2.,2.,2.,1.);return;}
#else
 if(see){gl_Position=vec4(2.,2.,2.,1.);return;}
#endif
 if(mat.x>7.5&&mat.x<8.5){float a=uTime*(.55+form.w*.5)+form.w*6.;vec2 r=vec2(l.x,l.z-mat.y);float c=cos(a),q=sin(a);l.x=r.x*c-r.y*q;l.z=mat.y+r.x*q+r.y*c;}
 if(mat.x>12.5&&mat.x<13.5){float swing=sin(uTime*abs(run.x)*4.2+form.w*40.+(l.x>0.?3.1416:0.)+(l.y>.25?3.1416:0.));l.y+=swing*max(mat.y-l.z,0.)*.42*step(.01,abs(run.x));}
 vG=s<1.6?s:1.;vG_=bed(at.z).w;vec3 q=l*vec3(s,s,H);float z=along(at.z,run),x=at.x,y=at.y,rot=form.x;if(run.x!=0.){float g=(rx(z+1.)-rx(z-1.))*.5;bool afloat=run.y>500.;if(afloat){float e=(bed(z+4.).x-bed(z-4.).x)*.125;g+=e;x=rx(z)+bed(z).x+(run.y-1000.)*bed(z).y;y=ry(z)-.8+at.y+sin(uTime*.9+form.w*30.)*.05;}else{x=rx(z)+run.y*sqrt(1.+g*g);y=ry(z)+at.y;}rot-=atan(g);}
 /* what lies on the road or drives on it leans with its slope */ bool lies=run.x!=0.?run.y<500.:mat.x<39.5&&abs(at.x-rx(at.z))<.3;
 float c=cos(rot),k=sin(rot);q.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c);if(lies)q.z+=ry(z+q.y)-ry(z);m=normalize(m/vec3(1.,1.,form.z));m.xy=vec2(m.x*c-m.y*k,m.x*k+m.y*c);vN=vec3(m.x,m.z,-m.y);vC=tint;vB=l*vec3(s,s,H);vS=vec3(form.w,mat.x,mat.z);vec4 street=age(z,2.);vL=vec4(street.w,age(z,0.).w,street.z*6.,street.y*8.);
 if((mat.x>6.5&&mat.x<7.5)||(mat.x>13.5&&mat.x<14.5)){float w=smoothstep(0.,4.,q.z)*.09;q.x+=sin(uTime*1.3+at.x*.4+at.z*.23+q.z*.5)*w+sin(uTime*4.1+l.x*5.+l.y*7.+form.w*9.)*.018;q.y+=cos(uTime*1.1+at.z*.3)*w*.6;}
 vec3 p=vec3(x+q.x,y+q.z,z+q.y);vD=p.z-uZ;vUp=vB.z;vR=vec2(p.x-rx(p.z),p.z);p.y-=bend(p.z);p.z=-p.z;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 /* nothing drives or walks through the lens */ if(run.x!=0.&&distance(vec2(x,-z),uEye.xz)<(mat.x>39.5?.9:3.6*s))gl_Position=vec4(2.,2.,2.,1.);}`;
export const SHADE_FRAG = /* glsl */ `precision highp float; flat in vec3 vS; in vec2 vU; ${LEAVES} void main(){vec2 w=fwidth(vU);if(vS.y>13.5&&vS.y<14.5&&leafy(vU,floor(vS.x*97.),w).x<.5)discard;gl_FragColor=vec4(1.);}`;
const THING_IN = /* glsl */ `precision highp float; in vec3 vN; in vec3 vC; in vec3 vB; in vec3 vP; in vec2 vR; in vec2 vU; flat in vec3 vS; flat in vec4 vL; flat in float vG; flat in float vG_; in float vD; in float vUp; uniform float uTime; ${AIR} ${PBR}
float hs(float x){return fract(sin(x*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float tiny(vec2 w){vec2 d=fwidth(w);return smoothstep(.3,.85,max(d.x,d.y));}`;
export const GLASS_FRAG = /* glsl */ `${THING_IN}
/* thin glass: what is behind it stays visible, less at a flat angle, where it mirrors the sky instead */
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;float f=.05+.95*pow(1.-max(dot(N,V),0.),5.),night=1.-uDay;vec3 R=reflect(-V,N);vec3 c=env(R,.03)*f;float s=max(dot(R,uSunW),0.);c+=sunny()*(pow(s,900.)*9.+pow(s,60.)*.12)*shade(vP,N);c+=vC*mix(.012,.06,uDay)*(.4+.6*n2(vB.xz*3.+vB.y*2.));
 float through=(1.-f)*dot(vC,vec3(.33))*1.12;c+=vec3(1.,.7,.38)*vL.x*night*.05;through=clamp(through,0.,.94);c=air(c,vD,vUp);float far=smoothstep(40.,270.,vD)*.95;gl_FragColor=vec4(c,through*(1.-far));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const THING_FRAG = /* glsl */ `${THING_IN} ${LEAVES}
/* roughness, metal; the order is FINISH in shapes.ts */
const vec2 MADE[22]=vec2[22](vec2(.82,0.),vec2(.72,0.),vec2(.86,0.),vec2(.84,0.),vec2(.62,0.),vec2(.45,0.),vec2(.93,0.),vec2(.8,0.),vec2(.38,.85),vec2(.22,0.),vec2(.26,1.),vec2(.96,0.),vec2(.16,0.),vec2(.5,0.),vec2(.2,.1),vec2(.11,0.),vec2(.3,1.),vec2(.1,1.),vec2(.9,0.),vec2(.5,0.),vec2(.9,0.),vec2(.4,0.));
/* stones in a bond: x = shade of the stone, y = relief */
vec2 bond(vec2 q,float gap){float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 f=abs(fract(q)-.5);float e=max(f.x-.5+gap,(f.y-.5+gap));return vec2(h2(vec2(floor(q.x),row)),1.-smoothstep(-gap*.6,gap*.5,e));}
/* the room behind a window: walls, floor and ceiling where the look really meets them */
vec3 room(vec2 p,vec2 size,vec3 d,float id,float on){vec3 inv=1./max(abs(d),vec3(1e-3));float deep=size.x*1.3;vec3 t=vec3((d.x>0.?size.x*.5-p.x:p.x+size.x*.5)*inv.x,(d.y>0.?size.y*.5-p.y:p.y+size.y*.5)*inv.y,deep*inv.z);float k=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*k;vec3 wall=mix(vec3(.42,.34,.25),mix(vec3(.5,.24,.18),vec3(.25,.34,.36),hs(id*3.1)),.45);vec3 c=k==t.y?(d.y>0.?vec3(.6):vec3(.2,.13,.08)):wall*(k==t.x?.75:1.);
 if(k==t.z){float q=hs(id*7.7)-.5;if(abs(h.x-q*size.x*.5)<size.x*.15&&h.y<size.y*(.02+.2*hs(id*1.7)))c=vec3(.11,.075,.05);if(abs(h.x+q*size.x*.6)<size.x*.09&&abs(h.y-size.y*.12)<size.y*.09)c=vec3(.3,.36,.3);}
 float lamp=1./(1.+2.4*dot(h-vec3(0.,size.y*.3,deep*.5),h-vec3(0.,size.y*.3,deep*.5)));return c*(on*vec3(1.,.72,.42)*(.5+2.2*lamp)+uDay*.22*exp(-h.z*1.1)*mix(vec3(1.),uHaze,.5));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);bool spray=vS.y>13.5&&vS.y<14.5;if(!gl_FrontFacing&&!spray)N=-N;float night=1.-uDay,up=step(abs(N.y),.5),near=uTaps<5.?1.-smoothstep(14.,30.,vD):1.-smoothstep(34.,68.,vD),id=vS.x;int m=int(vS.y+.5),fin=int(vS.z+.5);vec2 lf=vec2(1.);if(spray){fin=0;vec2 w=fwidth(vU);float far=smoothstep(.10,.34,max(w.x>1.?0.:w.x,w.y));lf=leafy(vU,floor(id*97.),w);lf=mix(lf,vec2(step(h2(floor(gl_FragCoord.xy)+floor(id*91.)),.62),.92),far>h2(gl_FragCoord.yx)?1.:0.);if(lf.x<.5)discard;}if(m>=40)m=0;
 vec3 c=vC*(.84+.32*hs(floor(id*53.)+1.)),e=vec3(0.);vec2 pbr=MADE[fin];float high=0.,ao=mix(1.,.45+.55*smoothstep(-.3,1.8,vUp),smoothstep(-2.6,-1.4,vUp)),clear=0.;
 /* the coordinate that runs along this wall, and which way it runs */
 vec2 wx=fwidth(vB.xy);bool alongX=wx.x>wx.y;float s=alongX?vB.x:vB.y;vec3 T=normalize(vec3(-N.z,0.,N.x)+1e-5);float way=sign(dFdx(s)*dFdx(dot(vP,T))+dFdy(s)*dFdy(dot(vP,T)));vec2 w=vec2(s,vB.z);
 if(near>.01&&m!=7&&m!=5){float t=0.;float fine=n2(w*vec2(9.,9.)+vB.yx*3.)-.5,broad=n2(w*1.3+id*9.)-.5;
  if(fin==1){float g=n2(vec2(s*17.,vB.z*1.6)+id)+.5*n2(vec2(s*41.,vB.z*3.));high=g*.012;c*=mix(1.,.68+.44*g,near);}
  else if(fin==2){vec2 b=bond(w*vec2(1.05,2.),.035);float k=near*(1.-tiny(w*vec2(1.05,2.)*2.));high=(b.y*.03+fine*.012)*k;c*=mix(1.,(.78+.36*b.x+fine*.2)*mix(.6,1.,b.y),k);}
  else if(fin==3){vec2 b=bond(w*vec2(3.,8.6),.08);float k=near*(1.-tiny(w*vec2(3.,8.6)));high=b.y*.013*k;c=mix(c,mix(vC*.3+vec3(.11,.1,.085),c*(.68+.62*b.x),b.y),k);pbr.x=mix(pbr.x,.95,1.-b.y);}
  else if(fin==4||fin==5){vec2 q=vec2(s*(fin==4?3.4:2.6),vB.z*(fin==4?4.2:4.8));float row=floor(q.y),x=fract(q.x+(fin==5?mod(row,2.)*.5:0.))-.5,k=near*(1.-tiny(q));high=((fin==4?sqrt(max(.27-x*x,0.))*.09:.02*step(abs(x),.46))+(1.-fract(q.y))*.05)*k;c*=mix(1.,(.72+.5*h2(vec2(floor(q.x+mod(row,2.)*.5),row)+id))*(.62+.38*smoothstep(0.,.3,1.-fract(q.y)))*(fin==4?.75+.5*sqrt(max(1.-4.*x*x,0.)):1.),k);}
  else if(fin==6||fin==13||fin==0){high=(broad*.02+fine*.008)*near;c*=1.+(broad*.28+fine*.12)*near;float rain=n2(vec2(s*5.,vB.z*.35+id*3.));c*=1.-.18*near*smoothstep(.5,.9,rain)*up;}
  else if(fin==7){vec2 q=abs(fract(w*vec2(.42,.62))-.5);high=-.02*smoothstep(.485,.495,max(q.x,q.y))*near;c*=1.+(broad*.25+fine*.12+high*12.)*near;}
  else if(fin==8){pbr.x+=broad*.2*near;c*=1.-smoothstep(.1,.45,broad)*.25*near;}
  else if(fin==11){float g=n2(vec2(s*30.,vB.z*2.+id));high=g*.03*near;c*=mix(1.,.62+.7*g,near);}
  else if(fin==12){e+=c*uDay*.12;high=broad*.05*near;}}
 if(fin==20){float k=hs(floor(id*37.)+1.);vec3 hue=k<.16?vec3(.5,.12,.08):k<.3?vec3(.1,.2,.14):k<.45?vec3(.12,.2,.36):k<.58?vec3(.56,.38,.14):k<.7?vec3(.32,.14,.22):k<.84?vec3(.5,.46,.38):vec3(.16,.28,.3);if(vL.w<3.5)hue=mix(vec3(dot(hue,vec3(.33))),hue,.55)*vec3(1.1,.95,.75);c=hue;}
 if(fin==18||fin==20){float weave=n2(vB.xz*vec2(90.,90.))*near;c*=.93+.13*weave;}
 if(fin==21){e+=vC*(1.1+3.2*night);c*=.3;}
 if(fin==14){float k=hs(floor(id*97.));vec3 hue=k<.2?vec3(.42,.03,.025):k<.36?vec3(.03,.09,.26):k<.5?vec3(.02,.13,.1):k<.62?vec3(.55,.5,.4):k<.8?vec3(.03,.032,.036):vec3(.62,.63,.64);c=mix(c,hue,.8);}
 /* since people could choose, every house has had a colour of its own */
 if(m==1&&vL.w>3.4&&(fin==6||fin==0||fin==2)){float k=hs(floor(id*61.)+3.);vec3 hue=k<.13?vec3(.62,.36,.12):k<.25?vec3(.5,.16,.1):k<.37?vec3(.2,.31,.2):k<.5?vec3(.16,.27,.4):k<.62?vec3(.66,.58,.42):k<.73?vec3(.58,.27,.24):k<.84?vec3(.68,.5,.2):vec3(.62,.62,.58);float l=dot(c,vec3(.33));c=mix(c,hue*(.55+l*1.25),.8*up*(1.-.35*uSmog));}
 if(m==1&&fin==3){float k=hs(floor(id*61.)+3.);c*=k<.3?vec3(1.12,1.,.86):k<.55?vec3(.82,.86,.95):k<.75?vec3(1.3,1.12,.9):vec3(1.);}
 if(m==12){float k=hs(floor(id*37.)+1.);c*=k<.2?vec3(.62,.07,.05):k<.38?vec3(.05,.22,.13):k<.55?vec3(.05,.13,.36):k<.7?vec3(.72,.42,.06):k<.85?vec3(.3,.08,.22):vec3(.1,.28,.3);if(vS.y<12.5&&vUp<1.7&&vL.w<3.5)c=mix(vec3(dot(c,vec3(.33))),c,.6)*vec3(.95,.8,.62);}
 vec2 cell=vec2(0.),pane=vec2(0.);float share=0.;if(up>.5){if(m==1){cell=vec2(1.75,2.35);pane=vec2(.19,.24);share=.5;}else if(m==2){cell=vec2(1.25,1.75);pane=vec2(.27,.3);share=.46;}else if(m==3){cell=vec2(1.5,2.);pane=vec2(.46,.445);share=.42;}}
 if(share>0.){vec2 g=w/(cell*vG),i=floor(g),f=fract(g)-.5,a=abs(f);float far=tiny(g),win=mix(step(a.x,pane.x)*step(a.y,pane.y),pane.x*pane.y*4.,far),k=h2(i+floor(id*77.)),on=mix(step(1.-share,k),share,far)*vL.x*night;bool glazed=vL.w>3.5||vL.x>.2;
  /* frame and glazing bars stand out, the pane lies back */
  float edge=max(a.x-pane.x,a.y-pane.y);if(near>.01&&m!=3){float fr=smoothstep(.055,.045,edge)*(1.-win);c=mix(c,vC*.45+vec3(.22,.2,.17),fr*near*.8);high+=fr*.05*near;if(m==1&&glazed)win*=1.-near*step(min(a.x,abs(f.y-.05)),.014);c*=1.-.35*near*smoothstep(0.,.06,-f.y-pane.y)*step(a.x,pane.x+.04)*step(-f.y-pane.y,.09);}
  if(m==3)c=vec3(.2,.21,.22);vec3 seen=vec3(.02,.025,.03)*(1.-far)+on*mix(vec3(1.,.7,.36),vec3(.8,.88,1.),step(.75,hs(id*31.)))*(m==1?1.1:.9);
  if(near>.01&&win>.5){vec3 d=-V;vec3 r=vec3(dot(d,T)*way,d.y,max(-dot(d,N),.05));vec3 in_=room(f*cell*vG,cell*vG,r,k*91.+id*13.,on);if(hs(k*57.)<.34&&m==1){float fold=.7+.3*sin(f.x*cell.x*46.);in_=mix(in_,mix(vec3(.5,.42,.32),vec3(.42,.16,.13),step(.5,hs(k*9.)))*fold*(on*.9+uDay*.14),step(.35,a.x/pane.x));}seen=mix(seen,in_*1.25,near);}
  clear=win;c=mix(c,vec3(0.),win);e+=seen*win;{float dipT=smoothstep(.16,.0,pane.y-f.y),dipS=smoothstep(.1,.0,pane.x-abs(f.x));e*=1.-win*near*(.55*dipT+.25*dipS);}pbr=mix(pbr,vec2(glazed?.05:.95,0.),win);high*=1.-win;if(m==3){c=mix(c,vC*.5+.16,win);pbr.y=win*.62;e*=1.-.35*win;}}
 else if(m==4){e=vC*(.2+night*3.8)*clamp(vL.x*1.5,.08,1.);} else if(m==5){float fl=.8+.25*sin(uTime*11.+id*40.)+.18*sin(uTime*17.+id*9.+vUp*4.);e=mix(vec3(3.4,.75,.1),vec3(5.,3.1,1.1),smoothstep(1.4,.1,vUp))*fl;c*=0.;} else if(m==6){e=vC*(.3+night*2.7);c*=.45;}
 else if(m==7){float k=hs(floor(vB.x*2.3)+floor(vB.y*2.1)*7.+floor(vB.z*2.6)*13.+id);c*=.78+.4*k*(1.-tiny(vB.xz*2.));c=mix(c,c*vec3(1.35,1.02,.6),.35*hs(id*17.));c*=.55+.45*smoothstep(-.6,.7,N.y);pbr=vec2(.6,0.);}
 else if(m==14){c*=lf.y;c=mix(c,c*vec3(1.32,1.03,.62),.4*hs(id*17.));c*=.62+.38*smoothstep(-.7,.6,N.y);pbr=vec2(.88,0.);e+=vC*pow(lf.y,3.)*vG_*night*2.6*(.5+.5*sin(uTime*.7+vP.x*.6+vP.z*.4));}
 else if(m==9){vec2 g=vec2(vB.x*1.1,vB.y*1.7),f=abs(fract(g)-.5);float line=step(.46,max(f.x,f.y))*(1.-tiny(g));c=mix(vec3(.012,.02,.05),vec3(.55,.6,.66),line);pbr=vec2(.12,0.);} else if(m==10){vec3 k=.5+.5*cos(6.283*(id+vec3(0.,.33,.67)));e=k*night*vL.x*3.6;c=mix(c,k*.4,.5);}
 float sn=smoothstep(.25,.7,N.y)*smoothstep(.3,.75,vL.y)*(m==5||m==4||vS.y>39.5?0.:.92);c=mix(c,vec3(.44,.49,.56),sn);pbr=mix(pbr,vec2(.6,0.),sn);
 float sh=m==7||m==14||fin==19||dot(N,uSunW)>-.2?shade(vP,N):0.;vec3 G=N;if(near>.01&&high!=0.)N=bump(vP,N,high*(1.-smoothstep(.02,.12,length(fwidth(vP)))));
 vec3 o=lit(c,N,V,clamp(pbr.x,.05,1.),pbr.y,sh,ao);
 {float coat=fin==14?1.:fin==9||fin==12?.5:fin==21?.35:m==40||fin==16||fin==17?.0:0.;if(coat>0.){float f0=.045+.955*pow(1.-max(dot(G,V),0.),5.);vec3 q=reflect(-V,G);o=o*(1.-f0*coat)+env(q,.02)*f0*coat*ao*1.25;float hs_=max(dot(G,normalize(uSunW+V)),0.);o+=sunny()*coat*min(pow(hs_,900.)*5.+pow(hs_,90.)*.1,6.)*sh;}}
 if(m==14){float back=max(dot(-V,uSunW),0.);o+=c*vec3(1.05,1.,.32)*sunny()*(.32*max(-dot(N,uSunW)+.35,0.)+.5*pow(back,5.))*sh;} /* light through a leaf */
 /* what stands on a plinth, and the traveller a little, are lit from where one looks */
 {float show=abs(id-.37)<.001?1.:abs(id-.13)<.001?.22:0.;if(show>0.){vec3 K=normalize(V+vec3(.35,.7,0.));float kd=max(dot(N,K),0.),ks=pow(max(dot(N,normalize(K+V)),0.),mix(160.,14.,pbr.x))*mix(1.4,.12,pbr.x);o+=(c*(1.-pbr.y*.55)*kd*(.42+.5*uDay)+mix(vec3(.04),c,pbr.y)*ks*2.4+env(reflect(-V,N),pbr.x)*pow(1.-max(dot(N,V),0.),3.)*(1.-pbr.x)*.5)*vec3(1.,.95,.87)*show;}}
 if(fin==19)o+=c*vec3(.55,.16,.08)*sunny()*max(.45-abs(dot(N,uSunW)),0.)*sh; /* and a little through skin */
 if(fin==18||fin==20||fin==11){float rim=pow(1.-max(dot(N,V),0.),3.);o+=c*rim*(uHaze*.8+sunny()*.22*sh);}
 if(m==7)o+=c*vec3(1.,.9,.4)*sunny()*pow(max(dot(-V,uSunW),0.),3.)*.5*sh; /* sun through the leaves */
 /* the street lamps light what stands beside the road */
 if(vL.x*night>.02){float gap=vL.w<5.5?15.:18.,lz=abs(fract(vR.y/gap+.5)-.5)*gap,dx=abs(vR.x)-vL.z-.3;float glow=exp(-(dx*dx*.35+lz*lz)*.045)*exp(-max(vUp-4.5,0.)*.4)*vL.x*night;o+=(c+.02)*vec3(1.,.68,.36)*glow*(.5+.5*clamp(-sign(vR.x)*G.x+.3,0.,1.))*2.;}
 o+=e;o=air(o,vD,vUp);gl_FragColor=vec4(o,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* grass, reeds and flowers along the road: every blade finds its own place in the land as it comes near */
export const TUFT_VERT = /* glsl */ `in float id; uniform float uTime; uniform vec2 uAt; uniform sampler2D tShade; uniform mat4 uLight; uniform float uShade; ${LAND} ${AIR} out vec3 vC;
float h1(float x){return fract(sin(x*78.233)*43758.5453);}
void main(){vec2 box=vec2(44.,48.);float a=h1(id),b=h1(id+.37),k=h1(id+.71);vec2 o=vec2(uAt.x-22.,uZ-3.);vec2 q=o+mod(vec2(a,b)*box-o,box);float d=abs(q.x-rx(q.y));vec4 A=age(q.y,0.),B=age(q.y,1.),C=age(q.y,2.),D=age(q.y,3.);float w=C.z*6.;gl_Position=vec4(2.,2.,2.,1.);if(D.z>.12||D.w>.3)return;
 float far=q.y-uZ,open=(1.-smoothstep(.12,.55,C.x))*(1.-smoothstep(.25,.6,A.w));if(h1(id+.13)>open*.95+.02||d<w+.5||far<1.||(D.x>.3&&abs(q.x-rx(q.y)+w+8.5)<2.2))return;
 float patchy=.5+.5*sin(q.x*.7+sin(q.y*.5)*2.)*sin(q.y*.43+q.x*.2);if(k>.25+patchy*.9)return;
 float size=(.45+1.05*h1(id+.9)*h1(id+.77))*(1.-smoothstep(30.,44.,far))*smoothstep(1.,2.5,far)*mix(.7,1.25,patchy)*(1.-.5*smoothstep(.0,1.2,w+1.6-d)),r=k*6.283;vec3 p=position*vec3(size,size*(.75+.6*b),size);p.xz=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xz;p.x+=(sin(uTime*1.7+q.x*.5+q.y*.3)*.09+sin(uTime*3.9+id*40.)*.03)*position.y*position.y*size*3.;
 vec3 P=vec3(q.x+p.x,hy(q.x,q.y)+p.y-.03,q.y+p.z);P.y-=bend(P.z);P.z=-P.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 float sh=1.;if(uShade>.01){vec3 s=(uLight*vec4(P+vec3(0.,.25,0.),1.)).xyz*.5+.5;if(max(abs(s.x-.5),abs(s.y-.5))<.48)sh=mix(1.,step(s.z-.002,textureLod(tShade,s.xy,0.).r),uShade);}
 float gap=C.y*8.<5.5?15.:18.;vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,.25+.75*h1(id+.5))*mix(.55,1.5,position.y*2.);float fl=step(.955,h1(id+.21))*smoothstep(.3,.45,position.y);c=mix(c,h1(id+.3)>.6?vec3(.75,.55,.08):h1(id+.3)>.3?vec3(.72,.7,.66):vec3(.42,.12,.35),fl);
 vec3 sun=mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*smoothstep(.02,.4,uDay);c*=sun*(.75+position.y*1.6)*sh*mix(.6,1.,uSunW.y)*1.5+mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*.9+vec3(1.,.68,.36)*exp(-(pow(d-w-.3,2.)*.7+pow(abs(fract(q.y/gap+.5)-.5)*gap,2.))*.05)*C.w*(1.-uDay)*2.4;{vec3 V=normalize(cameraPosition-P);c+=sun*pow(max(dot(normalize(vec3(p.x*.4,1.,p.z*.4)),normalize(uSunW+V)),0.),24.)*position.y*.7*sh;c+=c*vec3(1.1,1.,.3)*pow(max(dot(-V,uSunW),0.),4.)*position.y*2.4*sh;}vC=air(c,far,0.);}`;
export const TUFT_FRAG = /* glsl */ `precision highp float; in vec3 vC; void main(){gl_FragColor=vec4(vC,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* smoke, steam and sparks */
export const PUFF_VERT = /* glsl */ `in vec3 at; in vec4 run; in vec2 what; uniform float uTime,uPx; out vec4 vC; ${LAND} ${AIR} ${RUN}
void main(){float k=what.x,t=fract(uTime*(k>2.5?.8:k>1.5?.11:.075)+what.y);float z=along(at.z,run),x=at.x,y=at.y;if(run.x!=0.){x=rx(z)+run.y;y=ry(z)+at.y;z-=run.x*t*6.;}
 float r=what.y*6.283*7.;vec3 p=vec3(x,y,z);p.y+=k>2.5?t*2.4:t*(k>1.5?9.:13.);p.x+=(k>2.5?.25:t*t*9.)+sin(r+t*4.)*(k>2.5?.2:.5+t*1.6);p.z+=cos(r)*(k>2.5?.2:t*1.8);float d=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min((k>2.5?.12:mix(k<.75?.7:1.4,k<.75?3.:k>1.5?6.5:8.,t))*uPx/max(-v.z,.1),260.);
 vec3 c=k>2.5?vec3(3.,1.3,.3):(k>1.5?vec3(.75,.77,.8):k<.75?vec3(.42,.42,.43):vec3(.1,.095,.09))*(.12+uDay*.95);vC=vec4(mix(c,uHaze,k>2.5?0.:smoothstep(40.,270.,d)*.95),k>2.5?1.-t:(k>1.5?.34:k<.75?.1:.42)*smoothstep(0.,.12,t)*(1.-t)*(1.-smoothstep(230.,300.,d)));if(d<1.5)gl_Position=vec4(2.,2.,2.,1.);}`;
export const PUFF_FRAG = /* glsl */ `precision highp float; in vec4 vC; void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q)*(1.+.35*sin(q.x*5.+vC.a*30.)*sin(q.y*6.+vC.r*40.));if(r>1.)discard;gl_FragColor=vec4(vC.rgb*(1.+.35*(q.x-q.y)*(1.-r)),vC.a*(1.-r)*(1.-r*.4));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* what drifts in the air near the traveller: snow in the cold, seeds, pollen and falling leaves by day, fireflies where the nights are dark */
export const FLAKE_VERT = /* glsl */ `uniform vec3 uEye; uniform float uTime,uPx,uCold,uWild; ${AIR} out vec4 vC; void main(){float k=fract(position.x*91.7+position.y*37.3),night=1.-uDay,cold=smoothstep(.4,.9,uCold);bool snow=k<cold;bool leaf=!snow&&k>.93;vec3 b=vec3(44.,24.,44.),p=position*b;
 if(snow){p.y-=uTime*(1.6+position.x*1.4);p.x+=sin(uTime*.7+position.z*20.)*1.2+uTime*.9;}else if(leaf){p.y-=uTime*(.7+position.x*.5);p.x+=sin(uTime*1.1+position.z*30.)*1.5+uTime*.8;p.z+=cos(uTime*.9+position.x*30.);}else{p.y+=sin(uTime*.3+position.x*40.)*1.4;p.x+=uTime*.35+sin(uTime*.23+position.z*50.)*1.6;p.z+=cos(uTime*.19+position.y*50.)*1.3;}
 p=mod(p-uEye+b*.5,b)-b*.5+uEye;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float near=smoothstep(1.,4.,-v.z)*(1.-smoothstep(17.,22.,-v.z)),up=p.y-uEye.y;
 if(snow){gl_PointSize=clamp(.07*uPx/max(-v.z,.2),1.,9.);vC=vec4(vec3(.35+.75*uDay),cold*near*.8);}
 else if(leaf){gl_PointSize=clamp(.1*uPx/max(-v.z,.2),1.,9.);vC=vec4(mix(vec3(.42,.2,.04),vec3(.3,.3,.07),fract(k*77.))*(.12+uDay*1.5),near*uWild*.9);}
 else if(night>.45){float on=pow(max(sin(uTime*(1.+k)+k*90.),0.),6.);gl_PointSize=clamp(.1*uPx/max(-v.z,.2),1.5,9.);vC=vec4(vec3(1.7,2.6,.45)*2.,on*near*uWild*(1.-uCity)*smoothstep(.45,.75,night)*step(k,.4)*(1.-smoothstep(-1.,2.5,up)));}
 else{gl_PointSize=clamp(.035*uPx/max(-v.z,.2),1.,5.);float sun=pow(max(dot(normalize(p-uEye),uSunW),0.),2.);vC=vec4(vec3(1.,.93,.75)*(.7+2.2*sun),near*(.25+.75*sun)*.6*smoothstep(.4,.7,uDay)*(.25+.75*uWild));}
 if(vC.a<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
export const FLAKE_FRAG = /* glsl */ `precision highp float; in vec4 vC; void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC.rgb,vC.a*(1.-r));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
