import { NOISE } from '@/components/kardashev/shaders';

/* THE LOOK OF THINGS on the road of time: the programs the graphics card runs. scene.ts decides what stands where, film.ts develops the
   picture (bloom, focus, colour). Lengths are those of model.ts; the year along the road comes from the small picture `tAge`. */

const LAND = /* glsl */ `
float rx(float z){return 13.*sin(z*.0083)+8.*sin(z*.0191+1.3);} float ry(float z){return 2.4*sin(z*.0117)+1.3*sin(z*.0273+2.);}
uniform sampler2D tAge; uniform float uLen; vec4 age(float z,float row){return texture(tAge,vec2(z/uLen,(row+.5)/4.));}
float hy(float x,float z){float f=clamp((abs(x-rx(z))-9.)/60.,0.,1.);float e=f*f*(3.-2.*f)*age(z,3.).y;return ry(z)+e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));}
uniform float uZ; float bend(float z){float d=max(z-uZ,0.);return d*d*.00052;}`;
const AIR = /* glsl */ `uniform vec3 uHaze,uSunW,uTop; uniform float uDay,uSmog,uCity; vec3 air(vec3 c,float d,float up){float f=smoothstep(40.,270.,d)*.95;f*=1.-.55*smoothstep(12.,60.,up);f=max(f,uSmog*.5*smoothstep(10.,120.,d)*(1.-smoothstep(6.,34.,up)));return mix(c,uHaze,f);}
`;
/* What light does. Physically based: a surface has a colour, a roughness and a share of metal; GGX highlights, Fresnel, a sky to mirror, and
   shadows that grow softer the further they fall. Everything is in linear light, brighter than 1 where it is bright (film.ts develops it). */
const PBR = /* glsl */ `
uniform sampler2D tShade; uniform mat4 uLight; uniform float uShade,uTaps;
vec3 sunny(){return mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*2.5*smoothstep(.02,.4,uDay);}
float spin(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;}
/* first how far away the thing is that throws the shadow, then as wide a blur as that asks for */
float shade(vec3 P,vec3 N){
 if(uShade<.01)return 1.;vec3 q=(uLight*vec4(P+N*.14,1.)).xyz*.5+.5;vec2 b=abs(q.xy-.5);float rim=smoothstep(.5,.4,max(b.x,b.y));if(rim<=0.||q.z>1.)return 1.;
 float z=q.z-.0009,a=spin(),sum=0.,n=0.;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*.012;a+=2.39996;float d=textureLod(tShade,q.xy+vec2(cos(a),sin(a))*r,0.).r;if(d<z){sum+=d;n++;}}
 if(n<.5)return 1.;float wide=clamp((z-sum/n)*.16,.0005,.011),lit=0.;for(int i=0;i<16;i++){if(float(i)>=uTaps)break;float r=sqrt((float(i)+.5)/uTaps)*wide;a+=2.39996;lit+=step(z,textureLod(tShade,q.xy+vec2(cos(a),sin(a))*r,0.).r);}
 return mix(1.,lit/uTaps,rim*uShade);}
/* what a mirror would show: sky, haze, ground, the sun, and at night the glow of the town */
vec3 env(vec3 R,float r){vec3 c=mix(uHaze*mix(.34,.16,uCity)+vec3(.012),mix(uHaze,uTop,smoothstep(0.,.75,R.y+r*.1)),smoothstep(-.06-r*.5,.06+r*.5,R.y));float s=max(dot(R,uSunW),0.);c+=sunny()*(pow(s,mix(90.,4.,r))*mix(.7,.05,r));return c+vec3(1.,.66,.36)*uCity*(1.-uDay)*.22*exp(-abs(R.y)*7.);}
vec3 lit(vec3 base,vec3 N,vec3 V,float rough,float metal,float sh,float ao){
 vec3 L=uSunW,H=normalize(L+V);float nl=max(dot(N,L),0.),nv=max(dot(N,V),.04),nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),a=rough*rough,a2=a*a;
 vec3 F0=mix(vec3(.04),base,metal),F=F0+(1.-F0)*pow(1.-vh,5.);float D=a2/pow(nh*nh*(a2-1.)+1.,2.),G=.25/mix(nl*nv,.5*(nl+nv),a+.02);
 vec3 dif=base*(1.-metal),direct=(dif*(1.-F)+min(D*G*F,vec3(12.)))*nl*sunny()*sh;
 vec3 round_=mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*(.74+.26*N.y)+uHaze*.12*(1.-abs(N.y));
 vec3 Fr=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);return direct+(dif*round_+env(reflect(-V,N),rough)*Fr*(1.-rough*.55))*ao;}
/* relief from a height, by how it changes from one point of the screen to the next */
vec3 bump(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
/* the same for the ground, where a road ends: never steeper than a trodden edge */
vec3 bumpG(vec3 P,vec3 N,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);float L=length(g),m=abs(d)*.26;if(L>m)g*=m/L;return normalize(abs(d)*N-g);}`;
export const GROUND_VERT = /* glsl */ `out vec3 vW; out float vD; ${LAND} uniform vec2 uAt; void main(){vec3 p=vec3(position.x+uAt.x,0.,position.y+uAt.y);p.y=hy(p.x,p.z);vW=p;vD=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const GROUND_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vW; in float vD; uniform float uTime;
${NOISE} ${LAND} ${AIR} ${PBR}
/* paving: cells of a size, their joints dark; x = shade of the stone, y = 1 on the stone */
float gH=0.,gR=.9;vec3 gleam=vec3(0.);float n2_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h13(ivec3(ivec2(i),77)),b=h13(ivec3(ivec2(i)+ivec2(1,0),77)),c=h13(ivec3(ivec2(i)+ivec2(0,1),77)),d=h13(ivec3(ivec2(i)+ivec2(1,1),77));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
vec2 pave(vec2 q,float gap,float px,int id){float row=floor(q.y);q.x+=mod(row,2.)*.5+h13(ivec3(int(row),id,3))*.3;vec2 c=floor(q),f=abs(fract(q)-.5);float e=.5-gap;float on=1.-smoothstep(e-px,e+px,max(f.x,f.y));gH=on*(1.-dot(f,f)*1.7);return vec2(h13(ivec3(ivec2(c),id)),on);}
vec3 surface(int t,float x,float z,float d,float w,vec3 c,vec4 f,float px){
 gH=f.x*.08;gR=.92;if(t<=0)return mix(c,vec3(.2,.155,.1)*(1.+f.x*.5),.62);
 float rut=1.-smoothstep(.12,.34,abs(d-w*.42));
 gH-=rut*.05;if(t==1)return mix(vec3(.23,.175,.11)*(1.+f.x*.5),c*.8+vec3(.03,.025,.01),(1.-smoothstep(.1,.45,d+f.x*.3))*.55)*(1.-rut*.35);
 if(t==2){vec2 s=pave(vec2(x*.62+f.x*.05,z*.55),.045,px*.6,7);gH=gH*.09+f.x*.03;gR=mix(.9,.62,s.y);return mix(vec3(.07,.062,.05),vec3(.33,.3,.26)*(.72+.5*s.x+f.x*.12),s.y);}
 if(t==3)return vec3(.15,.11,.07)*(1.+f.x*.7)*(1.-rut*.45);
 if(t==4){vec2 s=pave(vec2(x*2.6,z*2.2),.1,px*2.4,11);gH*=.075;gR=mix(.95,.42+.2*s.x,s.y);return mix(vec3(.045,.042,.04),vec3(.17,.16,.15)*(.65+.7*s.x),mix(s.y,.75,smoothstep(.2,.7,px*2.)));}
 gH=f.x*.03;if(t==5)return vec3(.27,.245,.205)*(1.+f.x*.4)*(1.-rut*.16);
 gH=f.x*.012;gR=.66+f.x*.2;vec3 tar=vec3(.05,.051,.054)*(1.+f.x*.25);
 if(t==6)return tar*1.25;
 if(t==7){tar=mix(tar,vec3(.62,.6,.54),(1.-smoothstep(.06,.09+px,d))*step(.5,fract(z*.1)));return mix(tar,vec3(.58),(1.-smoothstep(.05,.08+px,abs(d-w+.35)))*.85);}
 gR=.3;return vec3(.075,.085,.095)*(1.+f.x*.1);
}
void main(){vec3 p=vW;float px=length(fwidth(p.xz));vec4 A=age(p.z,0.),B=age(p.z,1.),C=age(p.z,2.),D=age(p.z,3.);float snowy=A.w,field=B.w,yard=C.x,kind=C.y*8.,w=C.z*6.,lamps=C.w,rail=D.x;
 float dx=p.x-rx(p.z),d=abs(dx);vec4 n=fbm(vec3(p.x,0.,p.z),.045,5,px);vec4 f=fbm(vec3(p.x,3.,p.z),.6,4,px);
 vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,smoothstep(-.4,.5,n.x+f.x*.4))*(1.+f.x*.55);
 vec2 q=vec2(p.x*.045+n.x*.12,p.z*.03);ivec2 ci=ivec2(floor(q));float h=h13(ivec3(ci,5));vec3 crop=mix(vec3(.07,.11,.03),vec3(.36,.28,.11),h*h);crop=mix(crop,vec3(.13,.09,.055),step(.82,h13(ivec3(ci,9))));crop*=1.-.3*smoothstep(.3,.5,abs(fract(p.x*(h>.5?1.2:.0)+p.z*(h>.5?.0:1.2))-.5))*(1.-smoothstep(.1,.4,px));vec2 e=abs(fract(q)-.5);crop=mix(crop,vec3(.03,.05,.018),smoothstep(.465,.49,max(e.x,e.y)));
 c=mix(c,crop*(1.+f.x*.25),step(h13(ivec3(ci,13)),field)*smoothstep(12.,20.,d)*(1.-.85*yard*(1.-smoothstep(50.,85.,d))));
 float hard=smoothstep(.55,1.,yard);float court=smoothstep(.1,.6,yard)*(1.-smoothstep(20.+yard*36.,34.+yard*60.,d+n.x*14.));vec3 dirt=mix(vec3(.2,.155,.1),vec3(.12,.118,.115),hard)*(1.+f.x*.3);c=mix(c,dirt,court*.9);
 /* a paved edge for walkers once the streets are paved */
 gH=0.;gR=.9;float walk=hard*smoothstep(3.6,5.,kind+.5)*(1.-smoothstep(w+2.3,w+2.4+px,d))*step(w,d);vec2 fl=pave(vec2(dx*1.1,p.z*1.1),.03,px*1.2,5);c=mix(c,vec3(.25,.24,.225)*(.85+.3*fl.x)*mix(.6,1.,fl.y),walk);c*=1.-.5*walk*(1.-smoothstep(.0,.2+px,d-w));float wH=gH*.04*walk;
 vec3 snow=vec3(.4,.45,.52)*(.92+n.x*.14);float sn=smoothstep(.28,.72,snowy+n.x*.25+f.x*.1+smoothstep(6.,16.,p.y)*.2*(snowy+.1));c=mix(c,snow,sn);
 float edge=kind<1.5?.5+f.x*.7:kind<3.5?.35+f.x*.35:.04;float on=1.-smoothstep(w-.12,w+edge+px,d);float t0=floor(kind+.02),bl=smoothstep(.2,.8,fract(kind+.02)-.0);vec3 road=surface(int(t0),dx,p.z,d,w,c,f,px);if(bl>.01)road=mix(road,surface(int(t0)+1,dx,p.z,d,w,c,f,px),bl);road=mix(road,snow*.72,sn*(kind<4.5?.7:.45));c=mix(c,road,on);
 /* water stands in the hollows of old roads */
 float wet=on*(1.-snowy)*smoothstep(.12,.3,-n.x*.8+n.y*.25-f.x*.22)*(kind<.5?0.:kind<3.5?.9:kind<7.5?.55:0.);c*=1.-wet*.55;float rough=mix(mix(.93,.78,walk),gR,on);rough=mix(mix(rough,.55,sn),.06,smoothstep(.35,.9,wet));rough=mix(rough,.95,min(1.,on*(1.-on)*5.));float high=mix(f.x*.1*(1.-court*hard)+wH,gH,on)*(1.-smoothstep(.2,.9,wet))*(1.-smoothstep(.1,.5,px));
 float night=1.-uDay,streak=on*night*lamps*smoothstep(5.2,6.,kind+.5);if(streak>.01){float q=n2_(vec2(p.x*9.,p.z*.22))*.6+n2_(vec2(p.x*23.,p.z*.5))*.4;float s1=exp(-pow((abs(dx)-w*.82)*1.5,2.)),s2=exp(-pow(dx*1.1,2.))*.35;float back=exp(-pow(fract(p.z/20.+.5)*20.-7.,2.)*.02);gleam=vec3(1.,.7,.4)*streak*(s1*back+s2*.25)*smoothstep(.4,.85,q)*.55;rough=mix(rough,.3,streak*.6);}
 /* rails on the left */
 if(rail>.02){float r=-dx-w-8.5;float bed=(1.-smoothstep(1.5,1.9+f.x*.4,abs(r)))*rail;vec3 bc=vec3(.12,.11,.1)*(1.+f.x*.9);bc=mix(bc,vec3(.09,.06,.04),step(abs(r),1.15)*step(.55,fract(p.z*1.1))*(1.-smoothstep(.25,.6,px)));bc=mix(bc,vec3(.42,.43,.45),1.-smoothstep(.06,.1+px,abs(abs(r)-.75)));c=mix(c,bc,bed);}
 vec3 N=normalize(cross(dFdx(vec3(p.x,p.y,-p.z)),dFdy(vec3(p.x,p.y,-p.z))));if(N.y<0.)N=-N;vec3 P=vec3(p.x,p.y-bend(p.z),-p.z),V=normalize(cameraPosition-P);float sh=shade(P,N);N=bumpG(P,N,high);c=lit(c,N,V,clamp(rough,.05,1.),0.,sh,1.);
 float gap=kind<5.5?15.:18.;float lz=abs(fract(p.z/gap+.5)-.5)*gap;float lamp=exp(-(pow(d-w-.3,2.)*.7+lz*lz)*.05)*lamps*night;c+=vec3(1.,.68,.36)*(vec3(.02)+dirt*.6+wet*.12)*lamp*4.6;
 float lite=smoothstep(7.2,8.,kind);c+=vec3(.55,.85,1.)*lite*on*(exp(-pow((d-w+.3)*7.,2.))*(.35+night)+exp(-d*d*90.)*step(.5,fract(p.z*.08-uTime*.35))*.8);
 c+=gleam;c=air(c,vD,0.);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const SKY_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vP; uniform float uTime,uCold,uRing,uZ; ${AIR} ${NOISE}
void main(){vec3 d=normalize(vP);float y=max(d.y,0.),night=1.-uDay;vec3 c=mix(uHaze,uTop,1.-exp(-y*4.6));float s=max(dot(d,uSunW),0.);vec3 warm=mix(vec3(1.,.45,.18),vec3(1.,.86,.62),smoothstep(.2,.6,uSunW.y));c+=warm*(pow(s,7.)*.26+pow(s,60.)*.35+smoothstep(.9994,.9998,s)*4.)*smoothstep(.02,.35,uDay);
 vec4 n=fbm(vec3(d.xz/(y+.13)*1.1+uTime*.006,2.),1.,5,.004);float cl=smoothstep(.02,.62,n.x)*smoothstep(0.,.14,y);vec3 lit=mix(vec3(.05,.06,.09)+uHaze*.35,mix(vec3(1.,.62,.42),vec3(1.,.97,.93),smoothstep(.45,.95,uDay))*(.55+.4*s),smoothstep(.0,.5,uDay));c=mix(c,lit,cl*(1.-y*.55)*(.72+.2*uSmog));
 vec3 g=floor(d*230.);float st=h13(ivec3(g));c+=vec3(.85,.9,1.)*step(.9972,st)*smoothstep(.35,.9,night)*(1.-cl)*smoothstep(.05,.3,y)*(.35+.65*fract(st*911.))*(1.-uCity*.65)*(.75+.25*sin(uTime*2.+st*900.));
 /* the milky way on nights without lamps, and northern lights in the cold ages */
 float band=exp(-pow(dot(d,normalize(vec3(.5,.42,.75)))*4.2,2.));c+=vec3(.16,.17,.23)*band*(.35+.8*max(n.x+.25,0.))*night*(1.-uCity)*(1.-cl);
 float au=sin(d.x*7.+uTime*.12+n.y*.12)*.5+.5;c+=mix(vec3(.08,.5,.28),vec3(.3,.12,.5),smoothstep(.2,.55,y))*pow(au,3.)*smoothstep(.06,.2,y)*(1.-smoothstep(.3,.7,y))*uCold*night*.8;
 /* four ranges of hills, each paler than the one before it: how far the land goes */
 {float a=atan(d.x,-d.z)+uZ*.00006;for(int i=0;i<4;i++){float q=float(3-i),sc=3.2+q*1.6;vec4 m=fbm(vec3(a*sc,q*7.3,uZ*.0004+q),1.,4,.1);float hgt=.012+.03*q*.5+(.03+.028*q)*(m.x*.9+.5)*(.75+.25*sin(a*3.+q*2.));float on=smoothstep(.0016,-.0016,d.y-hgt);vec3 hill=mix(mix(uHaze*.42,uTop*.3+vec3(.012,.014,.02),.45)*(.8+m.y*.5),uHaze,.36+q*.16);hill=mix(hill,mix(uHaze,vec3(1.),.35*uDay),smoothstep(.055,.085,hgt)*smoothstep(-.02,.0,d.y-hgt+.018)*step(1.5,q)*(.35+.65*uCold)*.8);c=mix(c,hill,on*(1.-.35*uSmog));}}
 float r=dot(d,normalize(vec3(.35,-.62,.7)));c+=vec3(.75,.9,1.)*uRing*(smoothstep(.014,.008,abs(r))*.75+smoothstep(.006,.002,abs(r-.026))*.4)*smoothstep(0.,.08,d.y);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const RUN = /* glsl */ `float along(float z,vec4 r){return r.x==0.?z:r.z+mod(z-r.z+r.x*uTime,max(r.w-r.z,1.));}`;
export const THING = /* glsl */ `in vec3 tint; in vec3 mat; in vec3 at; in vec4 form; in vec4 run; out vec3 vN; out vec3 vC; out vec3 vB; out vec3 vP; out vec2 vR; flat out vec3 vS; flat out vec4 vL; flat out float vG; out float vD; out float vUp; uniform float uTime; ${LAND} ${RUN}
void main(){float s=form.y,H=form.y*form.z;vec3 l=position,m=normal;bool see=mat.x>10.5&&mat.x<11.5;
#ifdef GLASS
 if(!see){gl_Position=vec4(2.,2.,2.,1.);return;}
#else
 if(see){gl_Position=vec4(2.,2.,2.,1.);return;}
#endif
 if(mat.x>7.5&&mat.x<8.5){float a=uTime*(.55+form.w*.5)+form.w*6.;vec2 r=vec2(l.x,l.z-mat.y);float c=cos(a),q=sin(a);l.x=r.x*c-r.y*q;l.z=mat.y+r.x*q+r.y*c;}
 if(mat.x>12.5&&mat.x<13.5){float swing=sin(uTime*abs(run.x)*4.2+form.w*40.+(l.x>0.?3.1416:0.)+(l.y>.25?3.1416:0.));l.y+=swing*max(mat.y-l.z,0.)*.42*step(.01,abs(run.x));}
 vG=s<1.6?s:1.;vec3 q=l*vec3(s,s,H);float z=along(at.z,run),x=at.x,y=at.y,rot=form.x;if(run.x!=0.){float g=(rx(z+1.)-rx(z-1.))*.5;x=rx(z)+run.y*sqrt(1.+g*g);y=ry(z)+at.y;rot-=atan(g);}
 float c=cos(rot),k=sin(rot);q.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c);m=normalize(m/vec3(1.,1.,form.z));m.xy=vec2(m.x*c-m.y*k,m.x*k+m.y*c);vN=vec3(m.x,m.z,-m.y);vC=tint;vB=l*vec3(s,s,H);vS=vec3(form.w,mat.x,mat.z);vec4 street=age(z,2.);vL=vec4(street.w,age(z,0.).w,street.z*6.,street.y*8.);
 if(mat.x>6.5&&mat.x<7.5){float w=smoothstep(0.,4.,q.z)*.09;q.x+=sin(uTime*1.3+at.x*.4+at.z*.23+q.z*.5)*w+sin(uTime*4.1+l.x*5.+l.y*7.+form.w*9.)*.018;q.y+=cos(uTime*1.1+at.z*.3)*w*.6;}
 vec3 p=vec3(x+q.x,y+q.z,z+q.y);vD=p.z-uZ;vUp=vB.z;vR=vec2(p.x-rx(p.z),p.z);p.y-=bend(p.z);p.z=-p.z;vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export const SHADE_FRAG = 'void main(){gl_FragColor=vec4(1.);}';
const THING_IN = /* glsl */ `precision highp float; in vec3 vN; in vec3 vC; in vec3 vB; in vec3 vP; in vec2 vR; flat in vec3 vS; flat in vec4 vL; flat in float vG; in float vD; in float vUp; uniform float uTime; ${AIR} ${PBR}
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
export const THING_FRAG = /* glsl */ `${THING_IN}
/* roughness, metal; the order is FINISH in shapes.ts */
const vec2 MADE[15]=vec2[15](vec2(.82,0.),vec2(.72,0.),vec2(.86,0.),vec2(.84,0.),vec2(.62,0.),vec2(.45,0.),vec2(.93,0.),vec2(.8,0.),vec2(.38,.85),vec2(.22,0.),vec2(.26,1.),vec2(.96,0.),vec2(.16,0.),vec2(.5,0.),vec2(.2,.1));
/* stones in a bond: x = shade of the stone, y = relief */
vec2 bond(vec2 q,float gap){float row=floor(q.y);q.x+=mod(row,2.)*.5;vec2 f=abs(fract(q)-.5);float e=max(f.x-.5+gap,(f.y-.5+gap));return vec2(h2(vec2(floor(q.x),row)),1.-smoothstep(-gap*.6,gap*.5,e));}
/* the room behind a window: walls, floor and ceiling where the look really meets them */
vec3 room(vec2 p,vec2 size,vec3 d,float id,float on){vec3 inv=1./max(abs(d),vec3(1e-3));float deep=size.x*1.3;vec3 t=vec3((d.x>0.?size.x*.5-p.x:p.x+size.x*.5)*inv.x,(d.y>0.?size.y*.5-p.y:p.y+size.y*.5)*inv.y,deep*inv.z);float k=min(t.x,min(t.y,t.z));vec3 h=vec3(p,0.)+d*k;vec3 wall=mix(vec3(.42,.34,.25),mix(vec3(.5,.24,.18),vec3(.25,.34,.36),hs(id*3.1)),.45);vec3 c=k==t.y?(d.y>0.?vec3(.6):vec3(.2,.13,.08)):wall*(k==t.x?.75:1.);
 if(k==t.z){float q=hs(id*7.7)-.5;if(abs(h.x-q*size.x*.5)<size.x*.15&&h.y<size.y*(.02+.2*hs(id*1.7)))c=vec3(.11,.075,.05);if(abs(h.x+q*size.x*.6)<size.x*.09&&abs(h.y-size.y*.12)<size.y*.09)c=vec3(.3,.36,.3);}
 float lamp=1./(1.+2.4*dot(h-vec3(0.,size.y*.3,deep*.5),h-vec3(0.,size.y*.3,deep*.5)));return c*(on*vec3(1.,.72,.42)*(.5+2.2*lamp)+uDay*.22*exp(-h.z*1.1)*mix(vec3(1.),uHaze,.5));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(!gl_FrontFacing)N=-N;float night=1.-uDay,up=step(abs(N.y),.5),near=1.-smoothstep(34.,68.,vD),id=vS.x;int m=int(vS.y+.5),fin=int(vS.z+.5);
 vec3 c=vC*(.84+.32*hs(floor(id*53.)+1.)),e=vec3(0.);vec2 pbr=MADE[fin];float high=0.,ao=.45+.55*smoothstep(-.3,1.8,vUp),clear=0.;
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
 else if(m==9){vec2 g=vec2(vB.x*1.1,vB.y*1.7),f=abs(fract(g)-.5);float line=step(.46,max(f.x,f.y))*(1.-tiny(g));c=mix(vec3(.012,.02,.05),vec3(.55,.6,.66),line);pbr=vec2(.12,0.);} else if(m==10){vec3 k=.5+.5*cos(6.283*(id+vec3(0.,.33,.67)));e=k*night*vL.x*3.6;c=mix(c,k*.4,.5);}
 float sn=smoothstep(.25,.7,N.y)*smoothstep(.3,.75,vL.y)*(m==5||m==4?0.:.92);c=mix(c,vec3(.44,.49,.56),sn);pbr=mix(pbr,vec2(.6,0.),sn);
 float sh=shade(vP,N);vec3 G=N;if(near>.01&&high!=0.)N=bump(vP,N,high*(1.-smoothstep(.02,.12,length(fwidth(vP)))));
 vec3 o=lit(c,N,V,clamp(pbr.x,.05,1.),pbr.y,sh,ao);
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
void main(){vec2 box=vec2(44.,48.);float a=h1(id),b=h1(id+.37),k=h1(id+.71);vec2 o=vec2(uAt.x-22.,uZ-3.);vec2 q=o+mod(vec2(a,b)*box-o,box);float d=abs(q.x-rx(q.y));vec4 A=age(q.y,0.),B=age(q.y,1.),C=age(q.y,2.),D=age(q.y,3.);float w=C.z*6.;gl_Position=vec4(2.,2.,2.,1.);
 float far=q.y-uZ,open=(1.-smoothstep(.12,.55,C.x))*(1.-smoothstep(.25,.6,A.w));if(h1(id+.13)>open*.95+.02||d<w+.5||far<1.||(D.x>.3&&abs(q.x-rx(q.y)+w+8.5)<2.2))return;
 float patchy=.5+.5*sin(q.x*.7+sin(q.y*.5)*2.)*sin(q.y*.43+q.x*.2);if(k>.25+patchy*.9)return;
 float size=(.5+.9*h1(id+.9))*(1.-smoothstep(30.,44.,far))*smoothstep(1.,2.5,far)*mix(.7,1.25,patchy)*(1.-.5*smoothstep(.0,1.2,w+1.6-d)),r=k*6.283;vec3 p=position*vec3(size,size*(.75+.6*b),size);p.xz=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xz;p.x+=(sin(uTime*1.7+q.x*.5+q.y*.3)*.09+sin(uTime*3.9+id*40.)*.03)*position.y*position.y*size*3.;
 vec3 P=vec3(q.x+p.x,hy(q.x,q.y)+p.y-.03,q.y+p.z);P.y-=bend(P.z);P.z=-P.z;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 float sh=1.;if(uShade>.01){vec3 s=(uLight*vec4(P+vec3(0.,.25,0.),1.)).xyz*.5+.5;if(max(abs(s.x-.5),abs(s.y-.5))<.48)sh=mix(1.,step(s.z-.002,textureLod(tShade,s.xy,0.).r),uShade);}
 float gap=C.y*8.<5.5?15.:18.;vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,.25+.75*h1(id+.5))*mix(.55,1.5,position.y*2.);float fl=step(.955,h1(id+.21))*smoothstep(.3,.45,position.y);c=mix(c,h1(id+.3)>.6?vec3(.75,.55,.08):h1(id+.3)>.3?vec3(.72,.7,.66):vec3(.42,.12,.35),fl);
 vec3 sun=mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y))*smoothstep(.02,.4,uDay);c*=sun*(.75+position.y*1.6)*sh*mix(.6,1.,uSunW.y)*1.5+mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*.9+vec3(1.,.68,.36)*exp(-(pow(d-w-.3,2.)*.7+pow(abs(fract(q.y/gap+.5)-.5)*gap,2.))*.05)*C.w*(1.-uDay)*2.4;vC=air(c,far,0.);}`;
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
