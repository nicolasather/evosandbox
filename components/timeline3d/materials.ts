import { NOISE } from '@/components/kardashev/shaders';
import { SKIN, SKINS } from './skins';

/* THE LOOK OF THINGS on the road of time: the programs the graphics card runs. scene.ts decides what stands where, film.ts develops the
   picture (bloom, focus, colour). Lengths are those of model.ts; the year along the road comes from the small picture `tAge`. */

/* The unevenness of the ground, ready made (grain.ts). soil: p in features (16 to a picture), px = how much of a feature one point of the screen covers */
export const GRAIN = /* glsl */ `uniform sampler2D tGrain;
vec4 soil(vec2 p,float px){float l=max(log2(px*16.),0.);vec2 q=p*16.,i=floor(q),f=fract(q);f=mix(f*f*(3.-2.*f),f,min(l,1.));return textureLod(tGrain,(i+f+.5)/256.,l);}`;
/* Straight to the screen (level 0) a picture is developed where it is painted; else film.ts does it, once for all. One and the same program does
   both, so that no program has to be made twice. `film` is the curve of ACES at the exposure of this scene. */
export const FILM = /* glsl */ `vec3 film(vec3 c){const mat3 I=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=I*(c*1.8667);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(O*c,0.,1.);}
vec3 screen(vec3 c){return mix(1.055*pow(max(c,0.),vec3(.41666))-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));}`;
export const SHOW = `${FILM} uniform float uShow; vec3 shown(vec3 c){return uShow>.5?screen(film(c)):c;}`;
export const PICK = /* glsl */ `float h13(ivec3 v){return texelFetch(tGrain,ivec2(v.x+v.z*73,v.y+v.z*29+(v.x>>8)*57)&255,0).a;}
float n2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return textureLod(tGrain,(i+f+.5)/256.,0.).a;}`;
export const LAND = /* glsl */ `
uniform sampler2D tAge; uniform float uLen;
/* tBed: the river on the right (how far its middle lies from the road, half its width), how high the road has climbed, how much shines at night */
uniform sampler2D tBed; vec4 bed(float z){return textureLod(tBed,vec2(z/uLen,.5),0.);}
float rx(float z){return 13.*sin(z*.0083)+8.*sin(z*.0191+1.3);} float ry(float z){return 2.4*sin(z*.0117)+1.3*sin(z*.0273+2.)+bed(z).z;}
vec4 age(float z,float row){return texture(tAge,vec2(z/uLen,(row+.5)/4.));}
float hy(float x,float z){float f=clamp((abs(x-rx(z))-9.)/60.,0.,1.);float e=f*f*(3.-2.*f)*age(z,3.).y;float y=e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));
 vec2 v=bed(z).xy;float r=abs(x-rx(z)-v.x)-v.y,t=clamp((r-1.)/15.,0.,1.),q=clamp((r+4.5)/6.5,0.,1.);return ry(z)+y*t*t*(3.-2.*t)-(1.-q*q*(3.-2.*q))*2.9;}
uniform float uZ; float bend(float z){float d=max(z-uZ,0.);return d*d*.00052;}
/* THE CROSS-SECTION: how much higher than the road the land beside it lies. d = distance from the middle, w = half the road. The same as verge in model.ts.
   Paths are worn into the ground, tracks run between banks, highways have a shoulder, a ditch and a bank, streets a kerb. */
float paved(float kind,float yard){return smoothstep(.42,.72,yard)*smoothstep(3.3,4.,kind);}
float verge(float d,float w,float kind,float yard,float deck){float e=d-w,lane=.5*smoothstep(.02,.85,e),old=.36*smoothstep(.0,.55,e),way=-.3*smoothstep(1.3,1.75,e)+.72*smoothstep(1.95,2.9,e);
 float h=mix(.24*smoothstep(-.4,.6,e),lane,smoothstep(.2,.8,kind));h=mix(h,old,smoothstep(1.4,1.7,kind)*(1.-smoothstep(2.3,2.6,kind))+smoothstep(3.4,3.7,kind)*(1.-smoothstep(4.3,4.6,kind)));h=mix(h,way,smoothstep(5.4,5.7,kind)*(1.-smoothstep(7.4,7.7,kind)));h=mix(h,.14*smoothstep(0.,.04,e)+.2*smoothstep(1.6,2.6,e),smoothstep(7.4,7.7,kind));
 h=mix(h,.17*smoothstep(0.,.035,e)+.1*smoothstep(2.36,2.62,e),paved(kind,yard));return mix(h,.16*smoothstep(0.,.035,e),deck);}
float vergeAt(float d,float z){vec4 C=age(z,2.);return verge(d,C.z*6.,C.y*8.,C.x,smoothstep(.3,.7,age(z,3.).z));}`;
export const SHAPE = /* glsl */ `
/* ruts, hollows and humps on top of the cross-section; x = height, y = how deep a hollow */
float soft_(float k){return 1.-smoothstep(1.4,1.7,k)+smoothstep(2.4,2.7,k)*(1.-smoothstep(3.3,3.6,k));}
vec2 worn(float dx,float z,vec4 C,float deck,float ahead){float d=abs(dx),w=C.z*6.,k=C.y*8.,e=d-w,pv=paved(k,C.x),old=1.-smoothstep(5.2,5.7,k);vec4 a=soil(vec2(dx,z)*.52+7.,.22),b=soil(vec2(dx*.33,z*.21)+3.,.2);
 float edge=e+b.y*.42*(1.-pv)*old,on=1.-smoothstep(-.12,.2,edge),so=soft_(k),near=1.-smoothstep(34.,70.,ahead);
 float rut=1.-smoothstep(.07,.33,abs(d-w*.46+b.z*.22));float h=-on*rut*mix(.035,.16,so)*step(.5,k)*old-on*(1.-step(.5,k))*.08*(1.-smoothstep(.0,w*1.1,d));
 h+=on*(1.-old)*(1.-smoothstep(7.3,7.6,k))*(.07*(1.-min(d*d/(w*w),1.))-.055*(1.-smoothstep(.12,.5,abs(abs(d-w*.5)-.72))));float bump=a.x*mix(mix(.05,.06*(1.-smoothstep(7.3,7.6,k))+.006,1.-old),.13,so)+b.x*mix(.06,.12,so);h+=on*bump*near;
 float free=(1.-on)*(1.-pv*(1.-smoothstep(2.3,2.7,e)))*(1.-smoothstep(5.5,7.,k)*(1.-smoothstep(1.,1.5,e)));h+=free*(a.z*.2+b.z*.24)*near*(1.-.7*C.x);
 return vec2(h*(1.-deck),edge);}`;
export const AIR = /* glsl */ `uniform vec3 uHaze,uSunW,uTop; uniform float uDay,uSmog,uCity,uAir; vec3 air(vec3 c,float d,float up){float f=smoothstep(mix(170.,40.,uAir),mix(320.,270.,uAir),d)*.95;f*=1.-.55*uAir*smoothstep(12.,60.,up);f=max(f,uSmog*.5*smoothstep(10.,120.,d)*(1.-smoothstep(6.,34.,up)));return mix(c,uHaze,f);}
`;
/* What light does. Physically based: a surface has a colour, a roughness and a share of metal; GGX highlights, Fresnel, a sky to mirror, and
   shadows that grow softer the further they fall. Everything is in linear light, brighter than 1 where it is bright (film.ts develops it). */
export const PBR = /* glsl */ `${GRAIN} ${SHOW}
uniform highp sampler2DShadow tShade; uniform mat4 uLight; uniform float uShade,uTaps,uClock;
/* THE GLOSS. The last picture is kept (tPast, with smaller and smaller copies of itself: the rougher a surface, the smaller the copy it asks).
   What a surface mirrors is looked up there: the look goes on until it meets the houses and trees that stand along the road, and that place is
   found again in the last picture. So a wet road mirrors what really stands beside it, for the price of one look.
   uPastOn = how far it can be trusted, uCur = where the middle of the road runs (x = a + b*s + c*s*s, s from w), uWet = how wet the land is after rain */
uniform sampler2D tPast; uniform mat4 uPast; uniform float uPastOn,uWet; uniform vec4 uCur; uniform vec3 uGlare;
vec3 at_=vec3(0.);float mirrors=0.,f0_=.04,gleam=1.;
vec4 past(vec3 P,vec3 R,float r){if(uPastOn*mirrors<.01||R.z>-.03)return vec4(0.);float s=-P.z-uCur.w,mid=uCur.x+s*(uCur.y+s*uCur.z),t=clamp((14.-sign(R.x)*(P.x-mid))/max(abs(R.x+R.z*(uCur.y+2.*s*uCur.z)),1e-3),3.,170.);
 vec4 q=uPast*vec4(P+R*t,1.);if(q.w<.5)return vec4(0.);vec2 u=q.xy/q.w*.5+.5;float e=smoothstep(0.,.07,u.x)*smoothstep(0.,.07,1.-u.x)*smoothstep(1.,.84,u.y)*smoothstep(-.03,.03,R.y);if(e<.01)return vec4(0.);vec3 c=pow(textureLod(tPast,u,min(r*9.,5.)).rgb,vec3(1.9));return vec4(c/(1.05-c)*.52,e*uPastOn);}
vec3 sunny(){return mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.45,uSunW.y))*2.9*smoothstep(.02,.4,uDay);}
float spin(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;}
/* first how far away the thing is that throws the shadow, then as wide a blur as that asks for */
float cv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(127.1,311.7)),dot(i+vec2(1.,0.),vec2(127.1,311.7)),dot(i+vec2(0.,1.),vec2(127.1,311.7)),dot(i+1.,vec2(127.1,311.7))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
/* clouds drift over the land and take the sun away here and there */
float cloud(vec3 P){float n=textureLod(tGrain,(P.xz*.0125+vec2(uClock*.022,uClock*.009))/16.+.03,1.).r;return 1.-.6*uAir*smoothstep(.06,.26,n);}
float thrown(vec3 P,vec3 N){
 if(uShade<.01)return 1.;vec3 q=(uLight*vec4(P+N*.07,1.)).xyz*.5+.5;vec2 b=abs(q.xy-.5);float rim_=smoothstep(.5,.42,max(b.x,b.y));if(rim_<=0.||q.z>1.)return 1.;q.z-=.00016;const float T=1./2048.;float lit;
#ifdef FAR
 lit=textureLod(tShade,q,0.);
#else
 if(uTaps<5.)lit=.25*(textureLod(tShade,q+vec3(-.7*T,-.3*T,0.),0.)+textureLod(tShade,q+vec3(.3*T,-.7*T,0.),0.)+textureLod(tShade,q+vec3(.7*T,.3*T,0.),0.)+textureLod(tShade,q+vec3(-.3*T,.7*T,0.),0.));
 else{float a=spin();lit=0.;for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*2.1*T;a+=2.39996;lit+=textureLod(tShade,q+vec3(cos(a)*r,sin(a)*r,0.),0.);}lit*=.125;}
#endif
 return mix(1.,lit,rim_*uShade);}
float shade(vec3 P,vec3 N){return thrown(P,N)*cloud(P);}
/* what a mirror would show: sky, haze, ground, the sun, and at night the glow of the town */
vec3 env(vec3 R,float r){vec3 sky=mix(uHaze,uTop,smoothstep(0.,.75,R.y+r*.1));float sharp=1.-smoothstep(.12,.3,r);
 if(sharp>.01){float y=max(R.y,0.);vec2 q=R.xz/(y+.16)*1.25+uClock*.012;float n=soil(q*.8,.02).x;sky=mix(sky,mix(uHaze*.5,vec3(1.,.97,.93),smoothstep(.2,.8,uDay))*(.12+uDay*.95),smoothstep(-.04,.34,n)*smoothstep(.02,.2,y)*uAir*.62*sharp);
  float a=atan(R.x,-R.z),far=.05+uCity*.1*fract(sin(floor(a*26.)*12.99)*437.5)*step(.4,fract(sin(floor(a*26.)*78.2)*437.5));sky=mix(sky,uHaze*.42+uTop*.06,smoothstep(far+.01+r*.1,far-.01-r*.1,R.y)*.75*sharp*uAir);}
 sky*=mix(1.,1.3,sharp*uDay);sky+=sunny()*uAir*.24*pow(max(dot(R,uGlare),0.),mix(26.,6.,r));vec3 c=mix(uHaze*mix(.26,.14,uCity)+vec3(.012),sky,smoothstep(-.06-r*.5,.06+r*.5,R.y));float s=max(dot(R,uSunW),0.);c+=sunny()*(pow(s,mix(90.,4.,r))*mix(.7,.05,r));return c+vec3(1.,.66,.36)*uCity*(1.-uDay)*.22*exp(-abs(R.y)*7.);}
vec3 mirror(vec3 R,float r){vec3 c=env(R,r);if(r<.44){vec4 m=past(at_,R,r);c=mix(c,m.rgb,m.a*(1.-smoothstep(.3,.44,r)));}return c;}
/* how bright one grain may flash in the sun, and how far it may turn from the eye: a grain seen edge on would be a white dot */ float flash=12.,edge_=.04;
vec3 glare(vec3 N,vec3 V,float rough,vec3 F0){if(rough>.62)return vec3(0.);vec3 H=normalize(uGlare+V);/* ends softly: a grain is not either dark or bright */ float soft_=smoothstep(.62,.34,rough);float nh=max(dot(N,H),0.),a=rough*rough+.02,a2=a*a,D=a2/pow(nh*nh*(a2-1.)+1.,2.);return (F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.))*min(D*.075,flash*.25)*max(dot(N,uGlare),0.)*mix(vec3(.5,.62,.9)*.25,sunny(),uDay)*mix(.4,1.,uAir)*gleam*soft_;}
vec3 lit(vec3 base,vec3 N,vec3 V,float rough,float metal,float sh,float ao){
 vec3 L=uSunW,H=normalize(L+V);float nl=max(dot(N,L),0.),nv=max(dot(N,V),edge_),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=rough*rough,a2=a*a;
 vec3 F0=mix(vec3(f0_),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);float D=a2/pow(nh*nh*(a2-1.)+1.,2.),G=.25/mix(nl*nv,.5*(nl+nv),a+.02);
 vec3 dif=base*(1.-metal),direct=(dif*(1.-F)+min(D*G*F,vec3(flash)))*nl*sunny()*sh;
 vec3 round_=mix(vec3(.05,.065,.12),vec3(.34,.39,.48),uDay)*mix(.34,1.,uAir)*(.74+.26*N.y)+uHaze*.12*(1.-abs(N.y));
 vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);return direct+(dif*round_+mirror(reflect(-V,N),rough)*Fr*gleam*(1.-rough*.55))*ao
 /* the bright sky at the end of the road draws long streaks over whatever is smooth */ +glare(N,V,rough,F0)*ao*(.4+.6*sh);}
/* relief from a height, by how it changes from one point of the screen to the next */
vec3 bump(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}`;
/* The sky is told in parts. The great bodies, the inside of a cylinder and the like each stand between #ifdef and #endif, and a program holds only
   those that are to be seen: all of them together took a small graphics card half a minute to make ready. */
export const SKY_PARTS: Readonly<Record<string, string>> = { stars: 'STARS', clouds: 'CLOUDS', below: 'GLOBES', aloft: 'GLOBES', giant: 'GLOBES', close: 'CLOSE', tube: 'TUBE', band: 'BAND', shells: 'SHELLS', lamps: 'LAMPS', ember: 'EMBER', far: 'FAR', hole: 'HOLE', sea: 'SEA' };
/** the same noise, but the number of turns is not known beforehand: then the driver keeps the loop as it is, and does not write it out turn by turn */
const SLOW_NOISE = `uniform float uNil; ${NOISE.replace('i<oct;', 'i<oct+int(uNil);')}`;
export const SKY_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vP; uniform float uTime,uCold,uRing,uZ; /* mirrors round the Sun, ships, a second Moon, towns on the Moon */ uniform vec4 uAloft; /* the Earth below, the Earth in the sky, a great world with rings, a near Sun */ uniform vec4 uNearby; /* a sea of cloud below, dust in the air, a cloud of stars */ uniform vec4 uBelow; uniform vec3 uEye;
/* inside a turning cylinder, on a turning ring, between shells of machines, under a sky of lamps */ uniform vec4 uInside; /* a black hole, the galaxy from outside, the open sea, a red sun */ uniform vec4 uOut; /* how much of the galaxy glows with used power */ uniform float uWarm; ${AIR} ${SLOW_NOISE} ${GRAIN} ${SHOW}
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
 float band=exp(-pow(dot(d,normalize(vec3(.5,.42,.75)))*4.2,2.));c+=vec3(.16,.17,.23)*band*(.35+.8*max(n.x+.25,0.))*max(night*(1.-uCity),(1.-uAir)*.8)*(1.-cl)*(1.+uBelow.z*2.4);
#ifdef STARS
if(uBelow.z>.01){vec4 m=fbm(d*2.2+3.,1.,6,.004),m2=fbm(d*3.3+m.x*.5+7.,1.,5,.004);c+=(mix(vec3(.05,.12,.42),vec3(.62,.12,.36),smoothstep(-.2,.35,m2.x))*smoothstep(-.05,.55,m.x)+vec3(1.,.62,.3)*pow(max(m2.x+.1,0.),3.)*2.2)*.42*uBelow.z;}
#endif
float au=sin(d.x*7.+uTime*.12+n.y*.12)*.5+.5;c+=mix(vec3(.08,.5,.28),vec3(.3,.12,.5),smoothstep(.2,.55,y))*pow(au,3.)*smoothstep(.06,.2,y)*(1.-smoothstep(.3,.7,y))*uCold*night*.8;
 {float clear=1.-cl*.9;c+=moon(d,normalize(vec3(-.46,.36,-.82)),.034,uAloft.w,smoothstep(.2,.85,night))*clear*(1.-uBelow.w);if(uAloft.z>.01)c+=moon(d,normalize(vec3(-.2,.52,-.8)),.013,0.,smoothstep(.2,.85,night))*clear*uAloft.z;
 /* rings of mirrors: thousands of small glints about the Sun, and faint threads between them */
 if(uAloft.x*lone>.01){vec3 x=normalize(cross(vec3(0.,1.,0.),uSunW)),yy=cross(uSunW,x);vec2 q=vec2(dot(d,x),dot(d,yy));if(dot(d,uSunW)>0.)for(int i=0;i<3;i++){float R=.17+.085*float(i),a=.5+.45*float(i);vec2 e=mat2(cos(a),-sin(a),sin(a),cos(a))*q;e.y*=2.6-.5*float(i);float l=length(e),ang=atan(e.y,e.x)*38.+uTime*(.05+.02*float(i));float seg=step(.22,fract(ang)),tw=h13(ivec3(int(floor(ang)),i,5));float g=smoothstep(.0052,.0018,abs(l-R));c+=mix(vec3(1.,.86,.6),vec3(.7,.9,1.),tw)*g*seg*uAloft.x*lone*(.35+1.5*pow(.5+.5*sin(uTime*.9+tw*80.),8.))*clear;}}
 /* ships: points of light that climb and leave a thread behind */
 if(uAloft.y>.01)for(int i=0;i<7;i++){float k=float(i),h=fract(k*.618+.13),t=fract(uTime*(.012+.012*h)+k*.37);float az=(h-.5)*2.6+t*(.5-h)*.5,el=.1+t*t*.9;vec2 q=vec2(atan(d.x,-d.z)-az,asin(clamp(d.y,-1.,1.))-el);float tail=exp(-abs(q.x+q.y*(.5-h)*.5)*420.)*step(q.y,0.)*exp(q.y*16.);c+=(vec3(.8,.93,1.)*exp(-dot(q,q)*90000.)*5.+vec3(.45,.7,1.)*tail*.5)*uAloft.y*(.25+.75*night)*smoothstep(0.,.08,t)*(1.-smoothstep(.8,1.,t));}}
 /* four ranges of hills, each paler than the one before it: how far the land goes */
 {float a=atan(d.x,-d.z)+uZ*.00006;for(int i=0;i<4;i++){float q=float(3-i),sc=3.2+q*1.6;vec4 m=fbm(vec3(a*sc,q*7.3,uZ*.0004+q),1.,4,.1);float hgt=.012+.03*q*.5+(.03+.028*q)*(m.x*.9+.5)*(.75+.25*sin(a*3.+q*2.));float on=smoothstep(.0016,-.0016,d.y-hgt);vec3 hill=mix(mix(uHaze*.42,uTop*.3+vec3(.012,.014,.02),.45)*(.8+m.y*.5),uHaze,.36+q*.16);hill=mix(hill,mix(uHaze,vec3(1.),.35*uDay),smoothstep(.055,.085,hgt)*smoothstep(-.02,.0,d.y-hgt+.018)*step(1.5,q)*(.35+.65*uCold)*.8);c=mix(c,hill,on*(1.-.35*uSmog)*uAir*(1.-uBelow.x)*(1.-uInside.x)*(1.-uOut.z));}}
 /* the great bodies stand before the stars, and whatever has no ground beneath it looks down on them */
 
#ifdef CLOUDS
if(uBelow.x>.01&&d.y<.02){vec2 q=(uEye.xz*vec2(1.,1.)+d.xz*(70./max(-d.y,.012)))*.011;q.y-=uTime*.02;float far=smoothstep(-.012,-.2,d.y);vec4 m=fbm(vec3(q.x,3.,q.y),1.,5,.03);vec4 m2=fbm(vec3(q.x*.5+uSunW.x*.25,3.,q.y*.5+uSunW.z*.25),2.,4,.03);float th=smoothstep(-.35,.45,m.x),li=clamp(.62+(m.x-m2.x)*1.1,.12,1.25);vec3 sea=mix(mix(uTop*.55,uHaze*.6,.5),mix(uHaze,vec3(1.,.96,.9),.55)*(.16+.98*uDay)*li,.35+.65*th);c=mix(c,mix(uHaze,sea,far),uBelow.x*smoothstep(.02,-.01,d.y));}
#endif

#ifdef GLOBES
if(uNearby.x>.01)c=mix(c,globe(d,normalize(vec3(.25,-.93,-.42)),1.2,0,c),uNearby.x);
 if(uNearby.y>.01)c=mix(c,globe(d,normalize(vec3(-.5,.33,-.82)),.13,0,c),uNearby.y*step(0.,d.y+.02));
 if(uNearby.z>.01){vec3 at=normalize(vec3(.42,.3,-.86));vec3 g=globe(d,at,.24,1,c);vec3 nr=normalize(vec3(.28,.93,.24));float k=dot(at*4.166,nr)/dot(d,nr);vec3 hit=d*k-at*4.166;float R=length(hit)*1.;bool front=k>0.&&k<4.166||(length(cross(d,at))>.24);float band=smoothstep(1.35,1.42,R)*smoothstep(2.5,2.4,R)*(.35+.65*smoothstep(.2,.8,fract(sin(floor(R*26.))*437.5)))*(1.-smoothstep(1.92,1.95,R)*smoothstep(2.03,2.,R));if(k>0.&&front){float lit_=smoothstep(-.1,.2,dot(normalize(hit),uSunW)+.95);g=mix(g,vec3(.92,.82,.66)*(.12+.8*lit_)*(.35+uDay),band*.8);}float hz=smoothstep(-.02,.16,d.y);c=mix(c,mix(c,g,hz*(.62+.38*(1.-uDay))),uNearby.z);}
#endif

#ifdef CLOSE
if(uNearby.w>.01){float a=max(dot(d,uSunW),0.),l=acos(min(a,1.))/.13;if(l<1.){vec2 q=vec2(atan(d.x,-d.z),d.y)*22.;vec4 m=fbm(vec3(q,uTime*.05),1.,5,.03);c=mix(c,vec3(5.,2.9,1.1)*(1.05+m.x*1.1)*(.55+.45*sqrt(1.-l*l)),uNearby.w*smoothstep(1.,.96,l));}else c+=vec3(1.,.5,.18)*uNearby.w*(exp(-(l-1.)*1.5)*.9+.05/l);}
#endif

#ifdef TUBE
if(uInside.x>.01)c=mix(c,tube(d,mix(uHaze,uTop,.35)),uInside.x*smoothstep(-.06,.0,d.y));
#endif
/* the ring one stands on: a band of land that climbs ahead and behind and meets overhead, between two high walls */
 
#ifdef BAND
if(uInside.y>.01&&d.y>0.){float t=2.*d.y/(d.y*d.y+d.z*d.z),w=abs(t*d.x)/.2;if(w<1.05){float ph=atan(-t*d.z,1.-t*d.y);vec3 b=lands(vec2(t*d.x*13.,ph*9.),.006,uDay);vec4 k=fbm(vec3(t*d.x*9.,ph*6.,uTime*.01),1.,4,.01);b=mix(b,vec3(.9)*(.1+uDay),smoothstep(.1,.5,k.x)*.7);b=mix(b,vec3(.75,.8,.84)*(.15+uDay),smoothstep(.93,.97,w));float a=smoothstep(1.02,.99,w)*smoothstep(.12,.75,t);c=mix(c,b*.8+c*.32,a*uInside.y*.9);}}
#endif
/* shells of machines on every side, one behind the other: dark plates, light in the joints, thoughts running along them */
 
#ifdef SHELLS
if(uInside.z>.01)c=mix(c,shells(d,uDay),uInside.z);
#endif
/* lamps hung where a sky would be */
 
#ifdef LAMPS
if(uInside.w>.01&&d.y>.02){vec2 q=d.xz/(d.y+.1)*2.6+vec2(0.,uZ*.0016);ivec2 i=ivec2(floor(q));float s=0.;vec3 k=vec3(0.);for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){ivec2 j=i+ivec2(a,b);float h=h13(ivec3(j,21)),g=h13(ivec3(j,22));vec2 v=q-vec2(j)-.2-.6*vec2(h,g);float l=dot(v,v);k+=mix(vec3(1.,.72,.4),vec3(.75,.85,1.),step(.8,g))*(.0011/(l+.0009)+.05*exp(-l*16.))*(.5+.6*h)*step(.18,g);}c+=k*uInside.w*smoothstep(.02,.2,d.y);}
#endif
/* a sun that is small, red and close */
 
#ifdef EMBER
if(uOut.w>.01){float l=acos(clamp(dot(d,uSunW),-1.,1.))/.095;vec2 q=vec2(atan(d.x,-d.z),d.y)*30.;if(l<1.1){vec4 m=fbm(vec3(q,uTime*.03),1.,5,.03);c=mix(c,vec3(1.5,.2,.045)*(1.+m.x*1.2)*(.5+.5*sqrt(max(1.-l*l,0.))),uOut.w*smoothstep(1.02,.97,l));}c+=vec3(1.,.3,.1)*uOut.w*exp(-max(l-1.,0.)*.7)*.5*step(1.,l);}
#endif
/* the galaxy seen from outside. Where its light has been put to use, it glows warm instead of white */
 
#ifdef FAR
if(uOut.y>.01){vec3 C=vec3(.1,.62,-2.5),N=normalize(vec3(.22,.78,-.58));float k=dot(C,N)/dot(d,N);if(k>0.){vec3 h=d*k-C,X=normalize(cross(N,vec3(0.,0.,1.))),Y=cross(N,X);vec2 p=vec2(dot(h,X),dot(h,Y));float R=length(p);if(R<2.3){float an=atan(p.y,p.x);vec4 m=fbm(vec3(p*3.,1.),1.,6,.01),f=fbm(vec3(p*9.,4.),1.,4,.02);float arm=.5+.5*cos(2.*(an-log(R+.06)*2.9)+m.x*2.2),lane=smoothstep(.55,.2,arm)*smoothstep(.2,.7,R);float den=(.12+1.1*arm*arm)*exp(-R*1.55)*smoothstep(2.25,1.3,R)*(.75+.8*m.x+.5*f.x);
   float used=clamp(uWarm*1.05+(uWarm<.9?smoothstep(.75,.2,length(p-vec2(-.75,.28)))-.22:0.),0.,1.);vec3 col=mix(vec3(.62,.74,1.),vec3(1.,.86,.62),smoothstep(.75,.1,R));col=mix(col,vec3(1.,.42,.17),used*.86);c+=uOut.y*(col*den*2.1*(1.-.5*lane)*mix(1.,.72,used)+mix(vec3(1.,.9,.7),vec3(1.,.55,.28),used)*exp(-R*R*42.)*1.5+vec3(.9,.95,1.)*step(.988,h13(ivec3(floor(p.x*70.),floor(p.y*70.),2)))*arm*exp(-R)*.6*(1.-used*.7));}}}
#endif
/* a black hole: the disc of glowing gas round it, the far side of which is bent up over the top */
 
#ifdef HOLE
if(uOut.x>.01){vec3 at=normalize(vec3(.1,.27,-.96)),X=normalize(cross(vec3(.2,1.,0.),at)),Y=cross(at,X);if(dot(d,at)>0.){vec2 q=vec2(dot(d,X),dot(d,Y))/.15;float l=length(q),R=length(vec2(q.x,q.y*5.4)),an=atan(q.y*5.4,q.x)-uTime*.5/(.6+R*.5);vec4 m=fbm(vec3(cos(an)*R*.8,sin(an)*R*.8,R*2.6),1.,5,.02);
  float side=1.+.6*q.x/max(R,1.),disk=smoothstep(1.3,1.65,R)*exp(-max(R-1.6,0.)*.55)*smoothstep(9.,5.,R)*max(.35+1.5*m.x,.05);vec3 hot=mix(vec3(1.,.38,.1),vec3(1.,.92,.78),exp(-max(R-1.5,0.)*.45));float up_=smoothstep(-.5,.5,q.y),arch=exp(-pow((l-1.38)*5.,2.))*(.25+.75*up_)*(.75+.8*m.x)+exp(-pow((l-1.1)*20.,2.))*.8;
  c=mix(c,vec3(0.),uOut.x*smoothstep(1.07,1.,l));float seen=max(step(q.y,0.),smoothstep(1.,1.05,l));c+=uOut.x*side*(hot*disk*2.2*seen+vec3(1.,.72,.42)*arch*1.25+vec3(1.,.45,.16)*exp(-l*.55)*.16*step(1.,l));}}
#endif
/* the open sea under a road that has no land beside it */
 
#ifdef SEA
if(uOut.z>.01&&d.y<.004){float k=5./max(-d.y,.004);vec2 q=vec2(uEye.x+d.x*k,uEye.z+d.z*k);float px=k*.0022;vec4 a=fbm(vec3(q.x*.16,uTime*.11,q.y*.16),1.,6,px*.16),b=fbm(vec3(q.x*.9+uTime*.2,3.,q.y*.9),1.,3,px*.9);float calm=1./(1.+px*2.5);vec3 n=normalize(vec3((a.y*.13+b.y*.05)*calm,1.,(a.w*.13+b.w*.05)*calm));float fr=.03+.97*pow(1.-max(dot(n,-d),0.),5.);vec3 r=reflect(d,n);vec3 w=mix(vec3(.006,.06,.085)*(.25+uDay),mix(uHaze,uTop,smoothstep(0.,.6,r.y)),min(fr,.8));w+=vec3(1.,.9,.7)*pow(max(dot(r,uSunW),0.),180.)*uDay*3.;w+=vec3(.75,.85,.88)*smoothstep(.3,.5,a.x+b.x*.4)*calm*.35*uDay;c=mix(c,mix(w,uHaze,smoothstep(120.,900.,k)*.9),uOut.z*smoothstep(.004,-.004,d.y));}
#endif
float r=dot(d,normalize(vec3(.35,-.62,.7)));c+=vec3(.75,.9,1.)*uRing*(smoothstep(.014,.008,abs(r))*.75+smoothstep(.006,.002,abs(r-.026))*.4)*smoothstep(0.,.08,d.y);gl_FragColor=vec4(c,1.);gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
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
 if(kind<.5){for(int k=0;k<5;k++){float s=k==4?0.:mod(float(k),2.)<.5?1.:-1.,y0=-.95+.3*float(k/2)+(k==4?.5:0.);vec2 e=k==4?vec2(.05,1.):normalize(vec2(s*1.1,.75)),v=p-vec2(0.,y0);float a=dot(v,e),b=abs(dot(v,vec2(e.y,-e.x)));if(a>0.&&a<1.&&b<.016){on=1.;sh=.42;}}
  for(int i=0;i<34;i++){float t=float(i),h=lh(vec2(t,id)),g=lh(vec2(id,t+3.)),r=sqrt((t+.6)/34.)*.8,a0=t*2.39996+id;vec2 o=vec2(cos(a0)*r,sin(a0)*r*.92-.02),e=normalize(o*.9+vec2(0.,.55)+(vec2(h,g)-.5)*1.1),d=p-o+e*.14;float L=.3+.12*h,x=dot(d,e)/L,y=dot(d,vec2(e.y,-e.x)),w=.105*sin(3.14159*pow(clamp(x,0.,1.),.75))*(.9+.3*g);if(x>0.&&x<1.&&abs(y)<w){on=1.;sh=.62+.5*g-.16*smoothstep(.014,.0,abs(y))+.13*y/w+.12*x;}}}
 else if(kind<1.5){float w=(1.-q.y*.86)*.98,x=abs(p.x),a=fract(q.y*13.-x*3.6);on=x<w*(.82+.18*lh(vec2(floor(q.y*13.-x*3.6),sign(p.x)+id)))&&abs(a-.5)<.3+.12*(1.-x/w)?1.:0.;sh=.72+.42*x/w;if(x<.05&&q.y<.92){on=1.;sh=.55;}}
 else if(kind<2.5){float w=.96*pow(sin(3.14159*(q.y*.86+.1)),.55),x=abs(p.x),a=fract(q.y*11.-x*1.7);on=x<w&&abs(a-.5)<.33*(1.-.55*x/w)?1.:0.;sh=.78+.3*x;if(x<.04){on=1.;sh=.7;}}
 else{vec2 g=p*3.3+5.,i=floor(g);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 c=i+vec2(float(x),float(y));float h=lh(c+id*7.);vec2 d=g-c-.5-(vec2(h,lh(c.yx+id*3.))-.5)*.9;float a=atan(d.y,d.x),r=length(d),R=kind>3.5?.36+.12*cos(a*5.+h*20.):.3+.17*abs(cos(a*.5+h*12.));if(r<R*(.7+.5*h)&&length(c+.5-5.)<3.5){on=1.;sh=.76+.36*h+(kind>3.5?.3*(1.-r/R):0.);}}}
 return vec2(on,sh);}`;
/* the same from the picture of them (grain.ts). w = how much of a card one point of the screen covers; thin leaves must not vanish in the distance */
const LEAVES = /* glsl */ `uniform sampler2D tLeaf; vec2 leafy(vec2 uv,float id,vec2 w){float kind=floor(uv.x*.5+.1),l=max(log2(max(w.x>1.?0.:w.x,w.y)*256.+.001),0.);vec2 t=textureLod(tLeaf,(vec2(kind,mod(id,3.))+clamp(vec2(uv.x-kind*2.,uv.y),.012,.988))/vec2(5.,3.),min(l,5.)).rg;return vec2(t.x+min(l,5.)*.05,t.y*1.5);}`;
export const THING = /* glsl */ `out vec2 vU; ${GAIT} in vec3 tint; in vec3 mat; in vec3 at; in vec4 form; in vec4 run; out vec3 vN; out vec3 vC; out vec3 vB; out vec3 vP; out vec2 vR; flat out vec3 vS; flat out vec4 vL; flat out float vG; flat out float vG_; flat out vec2 vTurn; out float vD; out float vUp; uniform float uTime; uniform vec3 uEye; ${LAND} ${RUN}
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
 vG=s<1.6?s:1.;vG_=bed(at.z).w;vec3 q=l*vec3(s,s,H);float z=along(at.z,run),x=at.x,y=at.y,rot=form.x;if(run.x!=0.){float g=(rx(z+1.)-rx(z-1.))*.5;bool afloat=run.y>500.;if(afloat){float e=(bed(z+4.).x-bed(z-4.).x)*.125;g+=e;x=rx(z)+bed(z).x+(run.y-1000.)*bed(z).y;y=ry(z)-.8+at.y+sin(uTime*.9+form.w*30.)*.05;}else{x=rx(z)+run.y*sqrt(1.+g*g);y=ry(z)+at.y+vergeAt(abs(run.y),z);}rot-=atan(g);}
 /* what lies on the road or drives on it leans with its slope */ bool lies=run.x!=0.?run.y<500.:mat.x<39.5&&abs(at.x-rx(at.z))<.3;
 float c=cos(rot),k=sin(rot);vTurn=vec2(c,k);q.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c);if(lies)q.z+=ry(z+q.y)-ry(z);m=normalize(m/vec3(1.,1.,form.z));m.xy=vec2(m.x*c-m.y*k,m.x*k+m.y*c);vN=vec3(m.x,m.z,-m.y);vC=tint;vB=l*vec3(s,s,H);vS=vec3(form.w,mat.x,mat.z);vec4 street=age(z,2.);vL=vec4(street.w,age(z,0.).w,street.z*6.,street.y*8.);
 if((mat.x>6.5&&mat.x<7.5)||(mat.x>13.5&&mat.x<14.5)){float w=smoothstep(0.,4.,q.z)*.09;q.x+=sin(uTime*1.3+at.x*.4+at.z*.23+q.z*.5)*w+sin(uTime*4.1+l.x*5.+l.y*7.+form.w*9.)*.018;q.y+=cos(uTime*1.1+at.z*.3)*w*.6;}
 vec3 p=vec3(x+q.x,y+q.z,z+q.y);vD=p.z-uZ;vUp=vB.z;vR=vec2(p.x-rx(p.z),p.z);p.y-=bend(p.z);p.z=-p.z;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 /* nothing drives or walks through the lens */ if(run.x!=0.&&distance(vec2(x,-z),uEye.xz)<(mat.x>39.5?.9:3.6*s))gl_Position=vec4(2.,2.,2.,1.);}`;
export const SHADE_FRAG = /* glsl */ `precision highp float; flat in vec3 vS; in vec2 vU; ${LEAVES} void main(){vec2 w=fwidth(vU);if(vS.y>13.5&&vS.y<14.5&&leafy(vU,floor(vS.x*97.),w).x<.5)discard;gl_FragColor=vec4(1.);}`;
const THING_IN = /* glsl */ `precision highp float; in vec3 vN; in vec3 vC; in vec3 vB; in vec3 vP; in vec2 vR; in vec2 vU; flat in vec3 vS; flat in vec4 vL; flat in float vG; flat in float vG_; flat in vec2 vTurn; in float vD; in float vUp; uniform float uTime; ${AIR} ${PBR}
float hs(float x){return fract(sin(x*127.1)*43758.5453);} float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float tiny(vec2 w){vec2 d=fwidth(w);return smoothstep(.3,.85,max(d.x,d.y));}`;
export const GLASS_FRAG = /* glsl */ `${THING_IN}
/* thin glass: what is behind it stays visible, less at a flat angle, where it mirrors the sky instead */
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;float f=.05+.95*pow(1.-max(dot(N,V),0.),5.),night=1.-uDay;vec3 R=reflect(-V,N);at_=vP;mirrors=1.;f=min(f*1.5+.05,1.);vec3 c=mirror(R,.03)*f*1.25;float s=max(dot(R,uSunW),0.);c+=sunny()*(pow(s,900.)*9.+pow(s,60.)*.12)*shade(vP,N);c+=vC*mix(.012,.06,uDay)*(.4+.6*n2(vB.xz*3.+vB.y*2.));
 float through=(1.-f)*dot(vC,vec3(.33))*1.12;c+=vec3(1.,.7,.38)*vL.x*night*.05;through=clamp(through,0.,.94);c=air(c,vD,vUp);float far=smoothstep(40.,270.,vD)*.95;gl_FragColor=vec4(c,through*(1.-far));gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
const LEAF_LIGHT = /* glsl */ `/* the street lamps light what stands beside the road */
vec3 lamps(vec3 c,vec3 G,float night){if(vL.x*night<.02)return vec3(0.);float gap=vL.w<5.5?15.:18.,lz=abs(fract(vR.y/gap+.5)-.5)*gap,dx=abs(vR.x)-vL.z-.3;float glow=exp(-(dx*dx*.35+lz*lz)*.045)*exp(-max(vUp-4.5,0.)*.4)*vL.x*night;return (c+.02)*vec3(1.,.68,.36)*glow*(.5+.5*clamp(-sign(vR.x)*G.x+.3,0.,1.))*2.;}
/* A crown of leaves: light falls on it from outside, comes through the leaves on the far side, and hardly reaches in between */
vec3 leaves(vec3 N,vec3 V,float id,vec2 lf,float night){vec3 c=vC*(.84+.32*hs(floor(id*53.)+1.))*mix(.5,.95,lf.y);c=mix(c,vec3(dot(c,vec3(.35,.5,.15))),.16);c=mix(c,c*vec3(1.32,1.03,.62),.4*hs(id*17.));c=mix(c,vec3(.44,.49,.56),smoothstep(.25,.7,N.y)*smoothstep(.3,.75,vL.y)*.92);
 float nl=dot(N,uSunW),sh=shade(vP,N),front=max(nl*.8+.2,0.),back=max(-nl,0.)*.32+.3*pow(max(dot(-V,uSunW),0.),4.);vec3 amb=mix(vec3(.05,.065,.12),vec3(.36,.44,.5),uDay)*mix(.34,1.,uAir)*(.52+.5*N.y)+uHaze*.05;float in_=.5+.5*smoothstep(-.8,.5,N.y);
 /* leaves are waxy, and wet: each turns its shine another way */ float wax=max(dot(normalize(N+vec3(lf.y-.8,.0,.8-lf.y)*.9),normalize(uSunW+V)),0.),wag=max(dot(N,normalize(uGlare+V)),0.),edge_=pow(1.-max(dot(N,V),0.),3.);vec3 wax_=sunny()*(vC*1.5+.06)*(pow(wax,26.)*3.4*sh+pow(wag,20.)*1.5*uAir)*smoothstep(.78,1.08,lf.y)*(.4+.6*uWet)+(uHaze+uTop*.5)*(vC*1.2+.02)*edge_*.9*in_;
 return c*((front+back*vec3(1.1,1.,.35))*sunny()*sh*in_*(.7+.3*lf.y)+amb*in_)+wax_+lamps(c,N,night)+vC*pow(lf.y,3.)*vG_*night*2.6*(.5+.5*sin(uTime*.7+vP.x*.6+vP.z*.4));}`;
/** cards of leaves: a small program of their own, because only they have holes, and a card that may have holes cannot hide what is behind it early */
export const LEAF_FRAG = /* glsl */ `
#define FAR
${THING_IN} ${LEAVES} ${LEAF_LIGHT}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float night=1.-uDay,id=vS.x;vec2 w=fwidth(vU);float far=smoothstep(.10,.34,max(w.x>1.?0.:w.x,w.y));vec2 lf=leafy(vU,floor(id*97.),w);lf=mix(lf,vec2(step(h2(floor(gl_FragCoord.xy)+floor(id*91.)),.62),.92),far>h2(gl_FragCoord.yx)?1.:0.);if(lf.x<.5)discard;gl_FragColor=vec4(air(leaves(N,V,id,lf,night),vD,vUp),1.);
 gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
/** what each FINISH (shapes.ts) looks like close by: roughness, metal, which surface of skins.ts lies on it (-1: none), how strongly */
const L = SKIN, MADE: readonly (readonly [number, number, number, number])[] = [[0.62, 0, L.plaster, 0.5], [0.3, 0, L.planks, 1], [0.6, 0, L.ashlar, 1], [0.62, 0, L.brick, 1], [0.34, 0, L.tiles, 1], [0.26, 0, L.slate, 1], [0.7, 0, L.plaster, 1], [0.5, 0, L.concrete, 1], [0.24, 0.9, L.metal, 1], [0.14, 0, L.metal, 0.35], [0.16, 1, L.metal, 0.5], [0.8, 0, L.thatch, 1], [0.07, 0, L.marble, 0.8], [0.16, 0, L.marble, 1], [0.12, 0.15, -1, 0], [0.06, 0, -1, 0], [0.2, 1, L.metal, 0.7], [0.05, 1, -1, 0], [0.62, 0, L.weave, 1], [0.38, 0, -1, 0], [0.62, 0, L.weave, 1], [0.2, 0, -1, 0], [0.66, 0, L.bark, 1], [0.5, 0, L.fur, 1], [0.17, 0.75, L.plates, 1], [0.6, 0, L.rock, 1]];
export const THING_FRAG = /* glsl */ `${THING_IN} ${LEAF_LIGHT} ${SKINS}
const vec4 MADE[${MADE.length}]=vec4[${MADE.length}](${MADE.map(m => `vec4(${m.map(x => x.toFixed(2)).join(',')})`).join(',')});
/* the room behind a window: walls, floor and ceiling where the look really meets them */
vec3 room(vec2 p,vec2 size,vec3 d,float id,float on){vec3 inv=1./max(abs(d),vec3(1e-3));float deep=size.x*1.3;vec3 t=vec3((d.x>0.?size.x*.5-p.x:p.x+size.x*.5)*inv.x,(d.y>0.?size.y*.5-p.y:p.y+size.y*.5)*inv.y,deep*inv.z);float k=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*k;vec3 wall=mix(vec3(.42,.34,.25),mix(vec3(.5,.24,.18),vec3(.25,.34,.36),hs(id*3.1)),.45);vec3 c=k==t.y?(d.y>0.?vec3(.6):vec3(.2,.13,.08)):wall*(k==t.x?.75:1.);
 if(k==t.z){float q=hs(id*7.7)-.5;if(abs(h.x-q*size.x*.5)<size.x*.15&&h.y<size.y*(.02+.2*hs(id*1.7)))c=vec3(.11,.075,.05);if(abs(h.x+q*size.x*.6)<size.x*.09&&abs(h.y-size.y*.12)<size.y*.09)c=vec3(.3,.36,.3);}
 float lamp=1./(1.+2.4*dot(h-vec3(0.,size.y*.3,deep*.5),h-vec3(0.,size.y*.3,deep*.5)));return c*(on*vec3(1.,.72,.42)*(.5+2.2*lamp)+uDay*.22*exp(-h.z*1.1)*mix(vec3(1.),uHaze,.5));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float night=1.-uDay,id=vS.x;int m=int(vS.y+.5),fin=int(vS.z+.5);
 if(!gl_FrontFacing)N=-N;if(m>=40)m=0;vec3 G=N,c=vC*(.84+.32*hs(floor(id*53.)+1.)),e=vec3(0.);
 if(m==7){vec2 q=(abs(N.y)>.6?vB.xy:vec2(vB.x+vB.y,vB.z))*.7;float k=texture(tSkin,vec3(q,0.)).a;vec3 r=texture(tForm,vec3(q,0.)).xyz;N=normalize(N+vec3(r.x*2.-1.,0.,1.-r.y*2.)*1.5);k=k*1.25*r.z;gl_FragColor=vec4(air(leaves(N,V,id,vec2(1.,k),night),vD,vUp),1.);gl_FragColor.rgb=shown(gl_FragColor.rgb);return;}
 vec4 made=MADE[fin];vec2 pbr=made.xy;float self=1.;
 /* which way the wall runs: s along it, v up it (or up the roof), and the same as directions */
 vec3 n0=vec3(N.x*vTurn.x-N.z*vTurn.y,-N.x*vTurn.y-N.z*vTurn.x,N.y),an=abs(n0),bx=dFdx(vB),by=dFdy(vB);float up=step(an.z,.5);vec2 w,gx,gy;vec3 T,U;
 if(an.z>.94){w=vB.xy;gx=bx.xy;gy=by.xy;T=vec3(vTurn.x,0.,-vTurn.y);U=vec3(-vTurn.y,0.,-vTurn.x);}
 else{float lean=1./max(sqrt(1.-an.z*an.z),.3);if(an.z<.2)lean=1.;if(an.x>an.y){w=vec2(vB.y,vB.z*lean);gx=vec2(bx.y,bx.z*lean);gy=vec2(by.y,by.z*lean);T=vec3(-vTurn.y,0.,-vTurn.x);}else{w=vec2(vB.x,vB.z*lean);gx=vec2(bx.x,bx.z*lean);gy=vec2(by.x,by.z*lean);T=vec3(vTurn.x,0.,-vTurn.y);}U=normalize(vec3(0.,1.,0.)-N*N.y);}
 float px=max(length(gx),length(gy)),near=1.-smoothstep(26.,60.,vD),ao=mix(1.,.5+.5*smoothstep(-.2,1.5,vUp),smoothstep(-2.6,-1.4,vUp));
 if(fin==20){float k=hs(floor(id*37.)+1.);vec3 hue=k<.16?vec3(.5,.12,.08):k<.3?vec3(.1,.2,.14):k<.45?vec3(.12,.2,.36):k<.58?vec3(.56,.38,.14):k<.7?vec3(.32,.14,.22):k<.84?vec3(.5,.46,.38):vec3(.16,.28,.3);if(vL.w<3.5)hue=mix(vec3(dot(hue,vec3(.33))),hue,.55)*vec3(1.1,.95,.75);c=hue;}
 if(fin==21){e+=vC*(1.1+3.2*night);c*=.3;}
 if(fin==12)e+=c*uDay*.12;
 if(fin==14){float k=hs(floor(id*97.));vec3 hue=k<.2?vec3(.42,.03,.025):k<.36?vec3(.03,.09,.26):k<.5?vec3(.02,.13,.1):k<.62?vec3(.55,.5,.4):k<.8?vec3(.03,.032,.036):vec3(.62,.63,.64);c=mix(c,hue,.8);}
 /* since people could choose, every house has had a colour of its own */
 if(m==1&&vL.w>3.4&&(fin==6||fin==0||fin==2)){float k=hs(floor(id*61.)+3.);vec3 hue=k<.13?vec3(.62,.36,.12):k<.25?vec3(.5,.16,.1):k<.37?vec3(.2,.31,.2):k<.5?vec3(.16,.27,.4):k<.62?vec3(.66,.58,.42):k<.73?vec3(.58,.27,.24):k<.84?vec3(.68,.5,.2):vec3(.62,.62,.58);float l=dot(c,vec3(.33));c=mix(c,hue*(.55+l*1.25),.8*up*(1.-.35*uSmog));}
 if(m==1&&fin==3){float k=hs(floor(id*61.)+3.);c*=k<.3?vec3(1.12,1.,.86):k<.55?vec3(.82,.86,.95):k<.75?vec3(1.3,1.12,.9):vec3(1.);}
 if(m==12){float k=hs(floor(id*37.)+1.);c*=k<.2?vec3(.62,.07,.05):k<.38?vec3(.05,.22,.13):k<.55?vec3(.05,.13,.36):k<.7?vec3(.72,.42,.06):k<.85?vec3(.3,.08,.22):vec3(.1,.28,.3);if(vS.y<12.5&&vUp<1.7&&vL.w<3.5)c=mix(vec3(dot(c,vec3(.33))),c,.6)*vec3(.95,.8,.62);}
 vec3 wall=c,D=vec3(dot(V,T),dot(V,U),max(dot(V,G),.06)),S=vec3(dot(uSunW,T),dot(uSunW,U),dot(uSunW,G));
 /* the surface it is made of */
 int layer=int(made.z+.5);if(made.z>-.5&&m!=5&&m!=10&&m!=9){vec3 of=MADE_OF[layer];float k=float(layer),far_=1.-smoothstep(.05,.3,px/of.x);vec2 uv=vec2(w.x,-w.y)/of.x+vec2(floor(id*31.)*.37,floor(id*17.)*.21),ux=vec2(gx.x,-gx.y)/of.x,uy=vec2(gy.x,-gy.y)/of.x;
#ifndef FAR
  if(near>.01&&of.y>.018){float h=textureGrad(tSkin,vec3(uv,k),ux,uy).a;uv-=vec2(D.x,-D.y)/max(D.z,.35)*of.y/of.x*(1.-h)*near;}
#endif
  vec4 t=textureGrad(tSkin,vec3(uv,k),ux,uy),f=textureGrad(tForm,vec3(uv,k),ux,uy);c*=mix(vec3(1.),t.rgb*t.rgb*2.,made.w);vec2 l=(f.xy*2.-1.)*made.w*1.35;ao*=mix(1.,f.b,made.w*.9);pbr.x=clamp(pbr.x+(.5-f.a)*.35*made.w,.05,1.);N=normalize(N+T*l.x+U*l.y);
#ifndef FAR
  if(near>.01&&S.z>0.&&of.y>.018){float a=textureGrad(tSkin,vec3(uv+vec2(S.x,-S.y)/max(S.z,.25)*of.y/of.x*.4,k),ux,uy).a-t.a-.25;self=1.-smoothstep(0.,.2,a)*.7*near;}
#endif
 }
 /* rain and feet leave their mark on a wall */
 if(up>.5&&m<4&&vUp>-1.&&fin<9)c*=mix(vec3(.7,.64,.56),vec3(1.),smoothstep(-.1,1.1,vUp+.35*sin(w.x*1.7+id*40.)*sin(w.x*.63)));
 vec2 cell=vec2(0.),pane=vec2(0.);float share=0.,deep=.0;if(up>.5){if(m==1){cell=vec2(1.75,2.35);pane=vec2(.19,.24);share=.5;deep=.24;}else if(m==2){cell=vec2(1.25,1.75);pane=vec2(.27,.3);share=.46;deep=.17;}else if(m==3){cell=vec2(1.5,2.);pane=vec2(.46,.445);share=.42;deep=.09;}}
 if(share>0.){cell*=vG;deep*=vG;vec2 g=w/cell,i=floor(g),q=(fract(g)-.5)*cell,half_=pane*cell,a=abs(q)-half_;float far=smoothstep(.22,.7,px/cell.x*2.),k=h2(i+floor(id*77.)),on=mix(step(1.-share,k),share,far)*vL.x*night,soft=px*.7;bool glazed=vL.w>3.5||vL.x>.2;
  float win=(1.-smoothstep(-soft,soft,a.x))*(1.-smoothstep(-soft,soft,a.y)),edge=max(a.x,a.y);win=mix(win,pane.x*pane.y*4.,far);
  if(m!=3){/* a stone frame, a sill with its shadow, a ledge between the floors */ float fr=(1.-smoothstep(.09,.09+soft,edge))*(1.-win),sill=smoothstep(.12+soft,.12,abs(q.x)-half_.x)*smoothstep(soft,-soft,abs(q.y+half_.y+.1)-.07),under=(1.-smoothstep(0.,.3,-q.y-half_.y-.15))*step(half_.y+.15,-q.y)*smoothstep(.16,.05,abs(q.x)-half_.x);c=mix(c,vC*.4+vec3(.3,.28,.24),max(fr,sill)*(1.-far));N=normalize(mix(N,normalize(G+U*.7),sill*(1.-far)));self*=1.-.7*under*(1.-far);
   float ly=(fract(g.y)-(fract(g.y)>.5?1.:0.))*cell.y;if(m==2||fin!=1&&hs(floor(id*29.))>.35){float led=smoothstep(.09+soft,.09,abs(ly)),shd=smoothstep(-.42,-.1,ly)*step(ly,-.08);c=mix(c,vC*.5+vec3(.26,.24,.2),led*(1.-far)*.85);N=normalize(mix(N,normalize(G+U*.5),led*(1.-far)));self*=1.-.6*shd*(1.-far);}}
  else{c=vec3(.2,.21,.22);pbr=vec2(.35,.7);}
  /* looking into the opening: its sides, or the glass at the back of it */
  if(win>.01){vec2 d=-D.xy/D.z,h=q+d*deep;vec2 out_=abs(h)-half_;vec3 P_=vec3(0.);bool side=max(out_.x,out_.y)>0.&&far<.6;
   if(side){vec2 t=(sign(d)*half_-q)/(d+vec2(1e-5));bool x=t.x<t.y;vec3 n=x?-T*sign(d.x):-U*sign(d.y);c=mix(c,m==3?vec3(.14,.15,.16):wall*.75+vec3(.05),win);N=normalize(mix(N,n,win));pbr=mix(pbr,vec2(.85,0.),win);ao*=mix(1.,.62,win);}
   else{/* the edge above and beside it throws its shadow on the glass */ vec2 z=h+S.xy/max(S.z,.12)*deep;float dim=S.z>0.?smoothstep(-.03,.03,max(abs(z.x)-half_.x,abs(z.y)-half_.y)):1.;float bars=0.;if(m==1&&glazed)bars=smoothstep(.028+soft,.028,min(abs(h.x),abs(h.y-half_.y*.25)))*(1.-far);bars=max(bars,smoothstep(-.07-soft,-.07,max(out_.x,out_.y))*(1.-far)*(m==3?0.:1.));
    vec3 seen=vec3(.02,.025,.03)*(1.-far)+on*mix(vec3(1.,.7,.36),vec3(.8,.88,1.),step(.75,hs(id*31.)))*(m==1?1.1:.9);
#ifndef FAR
    if(near>.01){vec3 in_=room(h,cell,vec3(-D.x,-D.y,D.z),k*91.+id*13.,on);if(hs(k*57.)<.34&&m==1){float fold=.7+.3*sin(h.x*46.);in_=mix(in_,mix(vec3(.5,.42,.32),vec3(.42,.16,.13),step(.5,hs(k*9.)))*fold*(on*.9+uDay*.14),step(.35,abs(h.x)/half_.x));}seen=mix(seen,in_*1.25,near);}
#endif
    if(m==3)seen*=.7;float gl=win*(1.-bars);c=mix(c,vec3(.0),win);c=mix(c,vC*.35+vec3(.3,.28,.25),win*bars);e+=seen*gl*(1.-.35*uDay);/* old panes are never quite flat: each mirrors another piece of the sky */ N=normalize(mix(N,G+T*(k-.5)*.09+U*(hs(k*31.)-.5)*.07,win));pbr=mix(pbr,vec2(glazed?.06:.95,0.),gl);if(m==3){c=mix(c,vC*.45+.12,gl);pbr.y=mix(pbr.y,.62,gl);}self*=1.-.75*dim*win*(m==3?.35:1.);ao*=mix(1.,.8,win);}}}
 else if(m==4){e=vC*(.2+night*3.8)*clamp(vL.x*1.5,.08,1.);} else if(m==5){float fl=.8+.25*sin(uTime*11.+id*40.)+.18*sin(uTime*17.+id*9.+vUp*4.);e=mix(vec3(3.4,.75,.1),vec3(5.,3.1,1.1),smoothstep(1.4,.1,vUp))*fl;c*=0.;} else if(m==6){e=vC*(.3+night*2.7);c*=.45;}
 else if(m==9){vec2 g=vec2(vB.x*1.1,vB.y*1.7),f=abs(fract(g)-.5);float line=step(.46,max(f.x,f.y))*(1.-tiny(g));c=mix(vec3(.012,.02,.05),vec3(.55,.6,.66),line);pbr=vec2(.12,0.);} else if(m==10){vec3 k=.5+.5*cos(6.283*(id+vec3(0.,.33,.67)));vec2 q=w*vec2(1.8,2.1),i=floor(q*vec2(4.,1.)),u=fract(q*vec2(4.,1.));float ink=step(.24,u.y)*step(u.y,.8)*step(.14,u.x)*step(.3,h2(i+id*9.))*(1.-.8*step(.42,u.y)*step(u.y,.58)*step(.5,h2(i.yx+3.))*step(.35,u.x)*step(u.x,.75));e=k*night*vL.x*mix(.7,3.6,ink);c=mix(mix(c,k*.4,.5),vec3(.7),ink*.6);}
 float sn=smoothstep(.25,.7,N.y)*smoothstep(.3,.75,vL.y)*(m==5||m==4||vS.y>39.5?0.:.92);c=mix(c,vec3(.44,.49,.56),sn);pbr=mix(pbr,vec2(.6,0.),sn);
 /* after the rain: a film of water on whatever is hard, most where it looks up */
 at_=vP;mirrors=1.;float hard=m==5||m==4||fin==18||fin==19||fin==20||fin==21||fin==23||fin==11?0.:1.,film_=uWet*hard*(1.-sn)*mix(.55,1.,smoothstep(-.1,.6,G.y));pbr.x*=mix(1.,.62,film_);if(hard>.5&&fin!=14&&fin!=9)c*=mix(1.,.84,film_*(1.-pbr.y));f0_=mix(.05,.085,film_);gleam=1.8;
#ifdef FAR
 gleam=1.8+film_*.5;
#endif

 /* a roof lies so flat to the eye that it would show nothing but sky: it keeps its own colour */ bool roof=m!=9&&pbr.y<.3&&fin<9&&G.y>.22&&G.y<.96;if(roof||m!=9&&(fin==3||fin==4||fin==5||fin==1)){gleam=roof?.5:.75;f0_=.05;pbr.x=max(pbr.x,fin==1?.26:.3);}
 /* a rough wall does not glitter: the further a grain leans, the wider its light spreads */ if(m!=9&&pbr.y<.3&&(fin<10||fin==13||fin==16)&&abs(G.y)<=.22&&abs(id-.37)>.001){flash=.8;mirrors=0.;edge_=max(.04,dot(G,V)*.75);pbr.x=max(pbr.x,min(.63,.3+length(N-G)*1.1));}
 if(m!=9&&pbr.y<.3&&(fin<10||fin==13)&&G.y>=.96&&vUp>.4&&abs(id-.37)>.001){/* sills and slats are thinner than a point of the screen from here */ flash=1.2;edge_=.3;film_*=.3;}
 /* a wall that looks away from a low sun has no bright grains on it, whatever its bumps say */ float sh=fin==19||dot(G,uSunW)>-.2?shade(vP,G)*self:0.;if(fin<10||fin==13||fin==16||fin>23)sh*=smoothstep(.0,.16,dot(G,uSunW));vec3 o=lit(c,N,V,clamp(pbr.x,.05,1.),pbr.y,sh,ao);
 {/* a clear coat over it all: lacquer on cars, paint and porcelain, water on roofs, stone and wood */
#ifdef FAR
  film_=0.;
#endif
  float coat=fin==14?1.:fin==9||fin==12||fin==15?.8:fin==21?.35:film_*(roof?0.:.46)*(1.-pbr.y)*smoothstep(.12,.6,G.y);if(coat>0.){vec3 K=fin==14||fin==9||fin==12||fin==15?G:normalize(mix(G,N,.4));float f0=(fin==14?.18:.1)+.9*pow(1.-max(dot(K,V),0.),fin==14?4.:5.);vec3 q=reflect(-V,K);o=o*(1.-f0*coat)+mirror(q,fin==14?.02:.1)*f0*coat*ao*1.7;float hs_=max(dot(K,normalize(uSunW+V)),0.),hg=max(dot(K,normalize(uGlare+V)),0.);o+=sunny()*coat*(min(pow(hs_,900.)*9.+pow(hs_,80.)*.4,9.)*sh+(pow(hg,300.)*1.1+pow(hg,40.)*.12)*uAir);}}
 /* what stands on a plinth, and the traveller a little, are lit from where one looks */
 {float show=abs(id-.37)<.001?1.:abs(id-.13)<.001?.22:0.;if(show>0.){vec3 K=normalize(V+vec3(.35,.7,0.));float kd=max(dot(N,K),0.),ks=pow(max(dot(N,normalize(K+V)),0.),mix(160.,14.,pbr.x))*mix(1.4,.12,pbr.x);o+=(c*(1.-pbr.y*.55)*kd*(.42+.5*uDay)+mix(vec3(.04),c,pbr.y)*ks*2.4+env(reflect(-V,N),pbr.x)*pow(1.-max(dot(N,V),0.),3.)*(1.-pbr.x)*.5)*vec3(1.,.95,.87)*show;}}
 if(fin==19)o+=c*vec3(.55,.16,.08)*sunny()*max(.45-abs(dot(N,uSunW)),0.)*sh; /* and a little through skin */
 if(fin==18||fin==20||fin==11||fin==23||fin==19){float rim=pow(1.-max(dot(G,V),0.),2.6),hs_=max(dot(N,normalize(uSunW+V)),0.),hg=max(dot(N,normalize(uGlare+V)),0.);o+=(c*1.3+.05)*rim*(uHaze*1.2+sunny()*.4*sh)+(c*.6+.05)*sunny()*(pow(hs_,fin==23?30.:20.)*.95*sh+pow(hg,14.)*.38);}
 o+=lamps(c,G,night)+e;o=air(o,vD,vUp);gl_FragColor=vec4(o,1.);gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
/* grass, reeds and flowers along the road: every blade finds its own place in the land as it comes near */
/* The sun's share goes to the fragments apart (`vSun`), with where to look for shadow (`vAt`): graphics drivers stop when corners ask a shadow map. */
export const TUFT_VERT = /* glsl */ `in float id; uniform float uTime,uWet; uniform vec3 uGlare; uniform vec2 uAt; uniform mat4 uLight; ${LAND} ${AIR} ${GRAIN} ${SHAPE} out vec3 vC,vSun,vAt;
float h1(float x){return fract(sin(x*78.233)*43758.5453);}
void main(){vec2 box=vec2(44.,48.);float a=h1(id),b=h1(id+.37),k=h1(id+.71);vec2 o=vec2(uAt.x-22.,uZ-3.);vec2 q=o+mod(vec2(a,b)*box-o,box);vec4 A=age(q.y,0.),B=age(q.y,1.),C=age(q.y,2.),D=age(q.y,3.);float w=C.z*6.,near_=h1(id+.55);/* half of it grows along the edge of the road and hangs over it */ if(near_<.5){float t=fract(a*2.);q.x=rx(q.y)+(a<.5?-1.:1.)*(w+.12+t*t*3.4+(C.y>.68?.5:0.));}float d=abs(q.x-rx(q.y));gl_Position=vec4(2.,2.,2.,1.);if(D.z>.12||D.w>.3)return;
 float far=q.y-uZ,open=(1.-smoothstep(.12,.55,C.x))*(1.-smoothstep(.25,.6,A.w));if(h1(id+.13)>open*.95+.02||d<w+.1||far<1.||(D.x>.3&&abs(q.x-rx(q.y)+w+8.5)<2.2))return;
 float patchy=.5+.5*sin(q.x*.7+sin(q.y*.5)*2.)*sin(q.y*.43+q.x*.2);if(k>.25+patchy*.9)return;
 float size=(.45+1.05*h1(id+.9)*h1(id+.77))*(1.-smoothstep(30.,44.,far))*smoothstep(1.,2.5,far)*mix(.7,1.25,patchy)*(1.-.5*smoothstep(.0,1.2,w+1.6-d)),r=k*6.283;vec3 p=position*vec3(size,size*(.75+.6*b),size);p.xz=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xz;p.x+=(sin(uTime*1.7+q.x*.5+q.y*.3)*.09+sin(uTime*3.9+id*40.)*.03)*position.y*position.y*size*3.;
 vec3 P=vec3(q.x+p.x,hy(q.x,q.y)+vergeAt(d,q.y)+worn(q.x-rx(q.y),q.y,C,0.,far).x+p.y-.03,q.y+p.z);P.y-=bend(P.z);P.z=-P.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 vAt=(uLight*vec4(P+vec3(0.,.25,0.),1.)).xyz*.5+.5;vAt.z-=.001;
 float gap=C.y*8.<5.5?15.:18.;vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,.25+.75*h1(id+.5))*mix(.55,1.5,position.y*2.);float fl=step(.955,h1(id+.21))*smoothstep(.3,.45,position.y);c=mix(c,h1(id+.3)>.6?vec3(.75,.55,.08):h1(id+.3)>.3?vec3(.72,.7,.66):vec3(.42,.12,.35),fl);
 vec3 sun=mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*smoothstep(.02,.4,uDay);vec3 lit_=c*sun*(.75+position.y*1.6)*mix(.6,1.,uSunW.y)*1.5;c*=mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*.9+vec3(1.,.68,.36)*exp(-(pow(d-w-.3,2.)*.7+pow(abs(fract(q.y/gap+.5)-.5)*gap,2.))*.05)*C.w*(1.-uDay)*2.4;{vec3 V=normalize(cameraPosition-P);lit_+=sun*pow(max(dot(normalize(vec3(p.x*.4,1.,p.z*.4)),normalize(uSunW+V)),0.),16.)*position.y*(1.6+1.6*uWet)*step(.35,h1(id+.61));lit_+=sun*pow(max(dot(normalize(vec3(p.x*.6,1.,p.z*.6)),normalize(uGlare+V)),0.),10.)*position.y*.9;lit_+=lit_*vec3(1.1,1.,.3)*pow(max(dot(-V,uSunW),0.),4.)*position.y*2.4;}vC=air(c,far,0.);vSun=lit_*(air(vec3(1.),far,0.)-air(vec3(0.),far,0.));}`;
export const TUFT_FRAG = /* glsl */ `precision highp float; in vec3 vC,vSun,vAt; uniform highp sampler2DShadow tShade; uniform float uShade; ${SHOW} void main(){vec2 b=abs(vAt.xy-.5);float sh=max(b.x,b.y)<.48?mix(1.,textureLod(tShade,vAt,0.),uShade):1.;gl_FragColor=vec4(vC+vSun*sh,1.);gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
/* smoke, steam and sparks */
export const PUFF_VERT = /* glsl */ `in vec3 at; in vec4 run; in vec2 what; uniform float uTime,uPx; out vec4 vC; ${LAND} ${AIR} ${RUN}
void main(){float k=what.x,t=fract(uTime*(k>2.5?.8:k>1.5?.11:.075)+what.y);float z=along(at.z,run),x=at.x,y=at.y;if(run.x!=0.){x=rx(z)+run.y;y=ry(z)+at.y;z-=run.x*t*6.;}
 float r=what.y*6.283*7.;vec3 p=vec3(x,y,z);p.y+=k>2.5?t*2.4:t*(k>1.5?9.:13.);p.x+=(k>2.5?.25:t*t*9.)+sin(r+t*4.)*(k>2.5?.2:.5+t*1.6);p.z+=cos(r)*(k>2.5?.2:t*1.8);float d=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min((k>2.5?.12:mix(k<.75?.7:1.4,k<.75?3.:k>1.5?6.5:8.,t))*uPx/max(-v.z,.1),260.);
 vec3 c=k>2.5?vec3(3.,1.3,.3):(k>1.5?vec3(.75,.77,.8):k<.75?vec3(.42,.42,.43):vec3(.1,.095,.09))*(.12+uDay*.95);vC=vec4(mix(c,uHaze,k>2.5?0.:smoothstep(40.,270.,d)*.95),k>2.5?1.-t:(k>1.5?.34:k<.75?.1:.42)*smoothstep(0.,.12,t)*(1.-t)*(1.-smoothstep(230.,300.,d)));if(d<1.5)gl_Position=vec4(2.,2.,2.,1.);}`;
export const PUFF_FRAG = /* glsl */ `precision highp float; in vec4 vC; ${SHOW} void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q)*(1.+.35*sin(q.x*5.+vC.a*30.)*sin(q.y*6.+vC.r*40.));if(r>1.)discard;gl_FragColor=vec4(vC.rgb*(1.+.35*(q.x-q.y)*(1.-r)),vC.a*(1.-r)*(1.-r*.4));gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
/* what drifts in the air near the traveller: snow in the cold, seeds, pollen and falling leaves by day, fireflies where the nights are dark */
export const FLAKE_VERT = /* glsl */ `uniform vec3 uEye; uniform float uTime,uPx,uCold,uWild; ${AIR} out vec4 vC; void main(){float k=fract(position.x*91.7+position.y*37.3),night=1.-uDay,cold=smoothstep(.4,.9,uCold);bool snow=k<cold;bool leaf=!snow&&k>.93;vec3 b=vec3(44.,24.,44.),p=position*b;
 if(snow){p.y-=uTime*(1.6+position.x*1.4);p.x+=sin(uTime*.7+position.z*20.)*1.2+uTime*.9;}else if(leaf){p.y-=uTime*(.7+position.x*.5);p.x+=sin(uTime*1.1+position.z*30.)*1.5+uTime*.8;p.z+=cos(uTime*.9+position.x*30.);}else{p.y+=sin(uTime*.3+position.x*40.)*1.4;p.x+=uTime*.35+sin(uTime*.23+position.z*50.)*1.6;p.z+=cos(uTime*.19+position.y*50.)*1.3;}
 p=mod(p-uEye+b*.5,b)-b*.5+uEye;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float near=smoothstep(1.,4.,-v.z)*(1.-smoothstep(17.,22.,-v.z)),up=p.y-uEye.y;
 if(snow){gl_PointSize=clamp(.07*uPx/max(-v.z,.2),1.,9.);vC=vec4(vec3(.35+.75*uDay),cold*near*.8);}
 else if(leaf){gl_PointSize=clamp(.1*uPx/max(-v.z,.2),1.,9.);vC=vec4(mix(vec3(.42,.2,.04),vec3(.3,.3,.07),fract(k*77.))*(.12+uDay*1.5),near*uWild*.9);}
 else if(night>.45){float on=pow(max(sin(uTime*(1.+k)+k*90.),0.),6.);gl_PointSize=clamp(.1*uPx/max(-v.z,.2),1.5,9.);vC=vec4(vec3(1.7,2.6,.45)*2.,on*near*uWild*(1.-uCity)*smoothstep(.45,.75,night)*step(k,.4)*(1.-smoothstep(-1.,2.5,up)));}
 else{/* a mote smaller than a point of the screen is fainter, not a white dot */ float s_=.035*uPx/max(-v.z,.2);gl_PointSize=clamp(s_,1.,5.);float sun=pow(max(dot(normalize(p-uEye),uSunW),0.),2.);vC=vec4(vec3(1.,.93,.75)*(.7+2.2*sun),smoothstep(1.4,3.6,s_)*near*(.25+.75*sun)*.6*smoothstep(.4,.7,uDay)*(.25+.75*uWild));}
 if(vC.a<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
export const FLAKE_FRAG = /* glsl */ `precision highp float; in vec4 vC; ${SHOW} void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC.rgb,vC.a*(1.-r));gl_FragColor.rgb=shown(gl_FragColor.rgb);}`;
