/* The sky of the story: the three worlds from outside, the way in, and the inside of each home, each drawn by one rule per pixel.
   From the draft of 02/01/2027. Every scene is a program of its own (S and W are constants of it), so a program holds only what it shows
   and the browser has one thing at a time to prepare. */
export type SceneId = 'fly' | 'orbit' | 'enter' | 'home' | 'creator';
/** S in the source: 4 the galaxy and the world, 6 the way in, 1 to 3 the homes, 7 the sky over the table at the end. */
const NUMBER: Record<Exclude<SceneId, 'home'>, number> = { fly: 4, orbit: 4, enter: 6, creator: 7 };
export const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
export function fragment(scene: SceneId, world: number): string {
  return `#define S ${scene === 'home' ? world + 1 : NUMBER[scene]}\n#define W ${world}\n#define FLY ${scene === 'fly' ? 1 : 0}\n${SOURCE}`;
}
const SOURCE = `precision highp float;uniform vec2 R;uniform float T,K;uniform vec2 M;uniform float Z,F,E,D,O;uniform vec2 A;uniform vec3 Q;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float rd(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){float v=1.-abs(2.*n(p)-1.);s+=a*v*v*v;p=mat2(1.7,1.1,-1.1,1.7)*p+3.7;a*=.5;}return s;}
vec3 star(vec2 p){vec3 c=vec3(0);for(int i=0;i<3;i++){float z=40.+50.*float(i);vec2 q=p*z,g=floor(q);float r=h(g+float(i)*9.);vec2 o=vec2(h(g+1.7),h(g+5.3))*.7+.15;float d=length(fract(q)-o);float m=smoothstep(.93,1.,r);c+=mix(vec3(1,.82,.62),vec3(.7,.84,1),h(g+3.))*m*(exp(-d*d*130.)*1.3+exp(-d*9.)*.13)*(.8+.2*sin(T*1.3+r*90.));}return c;}
float pul(){float k=K*1.25;return K<0.||k>3.?0.:pow(sin(3.14159*fract(k)),2.);}
vec3 jup(vec2 q){float w=f(q*vec2(2.,6.)+f(q*5.)*.7);float b=sin(q.y*17.+w*3.);return mix(vec3(.55,.33,.2),vec3(.95,.82,.64),.5+.5*b)*(.75+.5*w);}
vec3 kip(vec2 u){vec3 r=normalize(vec3(u.x+M.x*.03,u.y+.16+M.y*.02,1.15));float pu=pul();
 vec3 deep=mix(vec3(.004,.016,.035),vec3(.012,.07,.11),smoothstep(-.5,.5,u.y));vec3 c=deep;
 float g=exp(-length(u-vec2(.34,.5))*2.1);
 if(r.y>.01){float t=.62/r.y;vec2 p=r.xz*t;float a=exp(-t*.2);float cr=rd(p*.9+2.),fine=rd(p*3.1+8.);float body=f(p*1.3);
  vec3 ice=mix(vec3(.02,.15,.22),vec3(.22,.66,.74),body*.9);ice+=vec3(.55,.95,1.)*pow(cr,2.2)*.95;ice+=vec3(.5,.9,1.)*pow(fine,3.)*.35;ice*=.8+.7*body;
  vec2 j=u-vec2(.43,.3);j+=(vec2(f(p*2.4),f(p*2.4+9.))-.5)*.035;float d=length(j)/.155;float jm=smoothstep(1.06,.9,d);vec3 J=jup(j/.155)*(1.-.5*d*d)*(.55+.6*body);ice=mix(ice,J*vec3(.95,.86,.72)+ice*.22,jm*.8);ice+=vec3(1.,.66,.36)*exp(-max(d-1.,0.)*1.9)*.2;
  float cave=smoothstep(.0,.25,r.y);ice*=.35+cave*.95;ice+=vec3(.6,1.,1.)*pu*exp(-abs(length(p-vec2(-.4,1.6))-(.3+fract(K*1.25)*2.4))*5.)*.9;c=mix(deep,ice,a);}
 float sh=0.;for(int i=0;i<3;i++){float k=float(i);float x=(u.x-.45-.1*k)+(.55-u.y)*(.5+.13*k);sh+=exp(-pow(x*(5.+k*3.),2.))*(.6+.4*sin(T*.3+k*2.));}c+=vec3(.16,.42,.46)*sh*.17*smoothstep(-.55,.5,u.y);
 for(int i=0;i<3;i++){float k=float(i);float y=-.1-.085*k+.11*f(vec2(u.x*(1.5+k*.6)+k*7.+M.x*.02*(k+1.),k))-.04;float m=smoothstep(.006,-.006,u.y-y);vec3 b=mix(vec3(.022,.095,.125),vec3(.004,.018,.03),k/2.2);b+=vec3(.03,.1,.11)*f(u*vec2(9.,14.)+k)*(1.-k*.3)*smoothstep(-.2,0.,u.y-y+.06);c=mix(c,b,m);
  vec2 q=vec2(u.x*(22.-k*5.)+k*3.,0.),gg=floor(q);float on=step(.7-k*.06,h(gg+k*3.));float yy=y-(.018+.05*h(gg+2.));vec2 dd=vec2((fract(q.x)-.5)/(22.-k*5.),u.y-yy);float L=length(dd);float lit=on*(.75+.25*sin(T*.8+h(gg)*40.)+pu*1.2);c+=vec3(1.,.66,.28)*lit*(exp(-L*L*60000.)*1.5+exp(-L*95.)*.34)*step(k,1.5);}
 c+=vec3(.6,.9,.95)*pow(n(u*vec2(210.)+vec2(T*.15,-T*1.1)),22.)*.45;
 return c+g*vec3(.03,.1,.11);}
vec3 vex(vec2 u){float pu=pul();vec3 r=normalize(vec3(u.x+M.x*.02,u.y-.02+M.y*.015,.82));vec2 o=vec2(0.,-.56);float A=dot(r.xy,r.xy),B=dot(o,r.xy),C=dot(o,o)-1.;float t=(-B+sqrt(max(B*B-A*C,0.)))/A;vec3 p=vec3(o+r.xy*t,r.z*t);
 float L=8.5;vec2 e=o+r.xy*(L/r.z);float z=p.z;vec3 c;
 if(z<L){float an=atan(p.y,p.x)+T*.012;vec2 q=vec2(an/6.28318*72.,z*9.);vec2 g=floor(q),w=fract(q);float id=h(g),bl=h(floor(q/vec2(6.,7.)));
  float street=min(smoothstep(.0,.09,w.x)*smoothstep(1.,.91,w.x),smoothstep(.0,.09,w.y)*smoothstep(1.,.91,w.y));float ave=min(smoothstep(0.,.03,fract(q.x/6.))*smoothstep(1.,.97,fract(q.x/6.)),smoothstep(0.,.03,fract(q.y/7.))*smoothstep(1.,.97,fract(q.y/7.)));
  vec3 roof=mix(vec3(.3,.13,.1),vec3(.42,.36,.3),id);roof=mix(roof,vec3(.15,.26,.31),step(.72,id));vec3 park=mix(vec3(.03,.12,.075),vec3(.1,.26,.12),f(q*2.2));bool pk=bl>.74;
  float side=.55+.55*smoothstep(.1,.9,w.x)*step(.25,id);vec3 s=pk?park:roof*side*street;s=mix(vec3(.035,.04,.055),s,pk?1.:street*ave);
  s*=.35+.75*exp(-pow(z-7.,2.)*.05);
  if(!pk){vec2 ww=fract(q*vec2(4.,4.));vec2 wi=floor(q*vec2(4.,4.));float win=step(.63,h(wi+3.))*smoothstep(.1,.25,ww.x)*smoothstep(.9,.7,ww.x)*smoothstep(.15,.3,ww.y)*smoothstep(.85,.65,ww.y)*street;s+=mix(vec3(1.,.58,.22),vec3(1.,.85,.6),h(wi))*win*1.05;}
  s+=vec3(1.,.62,.28)*(1.-ave)*.26*(.5+.5*n(q*3.));
  vec2 hv=q-vec2(floor((1.18+T*.012)/6.28318*72.)+.5,25.5);float hd=length(hv*vec2(.8,.35));s+=vec3(1.,.82,.4)*pu*(exp(-hd*hd*2.)*3.+exp(-hd*.7)*.9);
  float fog=1.-exp(-z*.17);c=mix(s*.62,vec3(.44,.25,.2)*.8,fog*.8);c*=.34+.66*smoothstep(-1.5,-.35,p.y)*.0+.5*smoothstep(.25,.0,abs(length(p.xy)-1.)) ;}
 else{float d=length(e);vec3 sky=star(e*.55+2.)*1.4+vec3(.07,.05,.14)+vec3(.35,.14,.26)*pow(f(e*2.2+3.),2.);vec2 su=e-vec2(.16,.1);sky+=vec3(1.,.78,.5)*(exp(-dot(su,su)*60.)*2.6+exp(-length(su)*3.2)*.95);
  float sp=min(abs(sin(atan(e.y,e.x)*4.+T*.05))*d,1.);float fr=max(smoothstep(.035,.02,sp),max(smoothstep(.03,.0,abs(d-.93)-.03),smoothstep(.02,.0,abs(d-.5)-.008)));c=mix(sky,vec3(.15,.1,.1),fr);}
 float ax=length(u-vec2(0.,.27));c+=vec3(1.,.7,.42)*exp(-ax*3.3)*.34;
 for(int i=0;i<4;i++){float k=float(i);vec2 q=u-vec2(-.32+.24*k+.03*sin(T*.05+k),.3-.05*sin(k*2.3));float w=smoothstep(.5,.78,f(q*vec2(5.,16.)+k*9.+T*.01))*exp(-dot(q*vec2(3.2,13.),q*vec2(3.2,13.)));c=mix(c,vec3(.95,.74,.58),w*.28);}
 return c;}
vec3 orra(vec2 u){float pu=pul();float y=u.y;vec3 c=mix(vec3(1.,.66,.3),vec3(.5,.22,.25),smoothstep(-.05,.3,y));c=mix(c,vec3(.085,.06,.15),smoothstep(.16,.58,y));c+=star(u*.8+4.)*smoothstep(.14,.46,y)*.95;
 vec2 su=u-vec2(-.34,.03);c+=vec3(1.,.8,.5)*(exp(-dot(su,su)*900.)*1.6+exp(-length(su)*4.2)*.75);
 vec2 q=u-vec2(.47,.27);float d=length(q)/.2;vec2 N=q/.2;float zz=sqrt(max(1.-dot(N,N),0.));float li=clamp(dot(vec3(N,zz),normalize(vec3(-.85,-.32,.42))),0.,1.);float bd=.5+.5*sin(N.y*15.+N.x*2.+f(N*3.)*2.5);vec3 P=mix(vec3(.62,.4,.34),vec3(.93,.76,.58),bd)*pow(li,.8)*1.15;float rim=pow(1.-zz,3.)*clamp(-N.x*.7+.3,0.,1.);P+=vec3(1.,.6,.3)*rim*.5;
 mat2 ro=mat2(.94,.34,-.34,.94);vec2 rq=ro*q;rq.y*=4.3;float rr=length(rq)/.2;float band=smoothstep(1.28,1.34,rr)*smoothstep(2.25,2.15,rr)*(.45+.55*n(vec2(rr*34.,1.)))*(1.-.85*smoothstep(.03,.0,abs(rr-1.86)-.015));float fr=step(rq.y,0.);vec3 rc=vec3(.98,.8,.6)*(.38+.3*n(vec2(rr*80.,3.)));
 float shd=smoothstep(.0,.25,q.x+.02)*smoothstep(.24,.16,abs(rq.y/4.3));if(fr<.5)c=mix(c,rc,band*.72*(1.-shd*.7));c=mix(c,P,smoothstep(1.006,.99,d));if(fr>.5)c=mix(c,rc,band*.8);
 for(int i=0;i<6;i++){float k=float(i);float s=1.25+k*.55;float yy=.085-.095*k;vec2 m=vec2(u.x*s+k*5.3+T*(.004+.004*k)+M.x*.02*k,k*3.);float top=yy+(.055+.025*k)*(f(m*1.7)*2.-1.)+(.02+.012*k)*(f(m*6.)*2.-1.);float a=smoothstep(-.012-.006*k,.014+.004*k,top-y);float dp=clamp((top-y)*(5.5-k*.4),0.,1.);vec2 cq=vec2(u.x*s*2.6+k*9.+T*.006,y*s*4.2-k*2.);cq=mat2(.82,.57,-.57,.82)*cq;float tx=f(cq+vec2(f(cq*1.3+4.),f(cq*1.3))*.6);
  vec3 hi=mix(vec3(1.,.84,.56),vec3(1.,.66,.38),k/6.),lo=mix(vec3(.84,.44,.25),vec3(.2,.09,.15),k/5.);vec3 cl=mix(hi,lo,smoothstep(.02,.85,dp*.7+(.5-tx)*1.9));cl+=vec3(1.,.75,.4)*exp(-length(vec2(u.x+.34,(y-.02)*1.6))*3.)*.35*(1.-dp);float fl=exp(-pow(length(vec2(u.x-.1,(y+.05)*2.))-fract(K*1.25)*.9,2.)*50.);cl+=vec3(1.,.9,.6)*pu*fl*.5;c=mix(c,cl*vec3(.8,.7,.62),a);}
 return c;}

mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 gal(vec2 u,vec2 c,float z){vec2 p=c+(u-c*exp(-z*1.2))*exp(-z*5.4)+c*(exp(-z*1.2)-1.)*exp(-z*5.4)*0.;p=mix(u,c+(u)*exp(-z*5.4),smoothstep(0.,.22,z));
 vec2 q=rt(-.32)*p;q.y*=2.15;float r=length(q),a=atan(q.y,q.x)+.006*T;float lg=log(r+.012);
 float w=f(q*7.+3.)*1.5+f(q*19.)*.45;float ar=pow(.5+.5*cos(2.*a-7.2*lg+w),1.9);float ar2=pow(.5+.5*cos(4.*a-7.2*lg+w*1.3+1.),3.)*.35;
 float env=exp(-r*3.5)*smoothstep(.95,.35,r);float du=rd(q*6.+w*.25+5.);vec3 c0=star(u*.7+c*z*2.)*.9;
 vec3 col=mix(vec3(1.,.74,.46),vec3(.42,.58,1.),smoothstep(.06,.42,r));vec3 g=col*(ar+ar2)*env*3.1*(1.-.72*smoothstep(.28,.75,du)*smoothstep(.05,.16,r));
 g+=vec3(1.,.38,.5)*pow(n(q*46.+2.),12.)*ar*env*16.;g+=vec3(1.,.82,.58)*(exp(-r*r*150.)*2.1+exp(-r*11.)*.9);g+=col*pow(n(q*190.),9.)*(ar+.25)*env*9.;
 float fa=smoothstep(.75,.2,z);vec2 st=u*rt(z*.5);float sp=pow(n(vec2(atan(st.y,st.x)*46.,length(st)*1.6-z*26.)),9.)*smoothstep(.1,.5,z)*smoothstep(1.,.75,z)*smoothstep(.02,.5,length(u));
 return c0+g*fa+vec3(.03,.035,.07)*fa+mix(col,vec3(.75,.9,1.),.6)*sp*2.2;}
float h3(vec3 p){p=fract(p*vec3(.3183,.3679,.4142)+vec3(.1,.37,.71));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}
float r3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){float v=1.-abs(2.*n3(p)-1.);s+=a*v*v*v;p=p*2.1+3.1;a*=.5;}return s;}
mat3 cam(){float a=A.x,b=A.y;return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));}
float sph(vec3 ro,vec3 rd,float R){float b=dot(ro,rd),c=dot(ro,ro)-R*R,h=b*b-c;return h<0.?-1.:-b-sqrt(h);}
float halo(vec3 ro,vec3 rd,float R){float b=dot(ro,rd);return b>0.?9.:max(length(ro-rd*b)/R-1.,0.);}
vec3 orb(vec2 u){float pu=pul();mat3 m=cam();vec3 ro=m*vec3(0.,0.,D),r=m*normalize(vec3(u,-1.7)),L=m*normalize(vec3(-.68,.44,.58));float near=smoothstep(4.,1.6,D);
 vec2 sk=vec2(atan(r.x,r.z)*.95,r.y*1.25);vec3 c=star(sk*.62+float(W)*3.)*1.2+vec3(.012,.014,.03);float tt=1e5;
 float qd=0.,qk=0.;
 if(W==0){c+=vec3(.16,.09,.2)*pow(f3(r*2.3+2.),2.5);vec3 jc=vec3(8.,1.6,-9.);float tj=sph(ro-jc,r,4.6);vec3 jl=vec3(1.,.72,.48);if(tj>0.){vec3 nn=(ro+r*tj-jc)/4.6;float li=clamp(dot(nn,L),0.,1.);vec2 sp=vec2(atan(nn.x,nn.z)*1.2,nn.y*1.1);vec3 P=jup(sp);P=mix(P,vec3(.72,.27,.16),smoothstep(.2,.1,length((sp-vec2(.25,-.35))*vec2(1.,2.1))));c=P*pow(li,.75)*1.15+jl*pow(1.-clamp(dot(nn,-r),0.,1.),3.)*.3;}else c+=jl*exp(-halo(ro-jc,r,4.6)*9.)*.3;
  float t=sph(ro,r,1.);if(t>0.){vec3 p=ro+r*t;float cr=r3(p*1.7+1.),c2=r3(p*4.6+4.),c3=near>0.?r3(p*13.+2.):0.,c4=near>0.?r3(p*34.+5.):0.;vec3 P=mix(vec3(.86,.91,.94),vec3(.6,.4,.3),clamp(pow(cr,1.5)*1.25,0.,1.)*.85);P=mix(P,vec3(.48,.3,.23),pow(c2,2.4)*.6);P=mix(P,vec3(.3,.55,.63),pow(c3,1.7)*.55*near);P=mix(P,vec3(.2,.4,.5),pow(c4,2.2)*.75*near);P*=.68+.5*f3(p*5.)+.22*near*(f3(p*44.)-.5);
   float li=clamp(dot(normalize(p+.05*near*vec3(c2-c3+c4,cr-c2-c4,c3-cr+c4)),L),0.,1.);P*=pow(li,.75)*1.2+.015;P+=vec3(.55,.86,1.)*pow(1.-clamp(dot(p,-r),0.,1.),2.8)*(li*.9+.06);P+=vec3(1.,.62,.28)*smoothstep(.55,.95,cr)*near*.18;c=P;tt=t;}else c+=vec3(.55,.86,1.)*exp(-halo(ro,r,1.)*22.)*.42;
 }else if(W==1){vec3 sd=normalize(vec3(-.5,.5,-.8));float sa=max(dot(r,sd),0.);c+=vec3(1.,.62,.3)*(pow(sa,900.)*5.+pow(sa,24.)*.55);c+=vec3(.3,.1,.08)*pow(f3(r*2.+7.),2.5);float ra=.8,hl=1.25;
  float a=1.-r.z*r.z,b=dot(ro.xy,r.xy),cc=dot(ro.xy,ro.xy)-ra*ra,hh=b*b-a*cc;if(hh>0.){hh=sqrt(hh);float t=(-b-hh)/a,y=ro.z+t*r.z;if(t>0.&&abs(y)<hl){vec3 p=ro+r*t,nn=vec3(p.xy/ra,0.);float an=atan(nn.x,nn.y);vec2 g=vec2(an*7.64,y*9.),gf=fract(g);float pl=smoothstep(0.,.05,gf.x)*smoothstep(0.,.05,gf.y);vec3 P=mix(vec3(.3,.29,.3),vec3(.52,.47,.43),h(floor(g)))*(.5+.5*pl);vec2 g2=g*6.;P*=1.-.3*near*(1.-smoothstep(0.,.1,fract(g2.x))*smoothstep(0.,.1,fract(g2.y)));float stp=step(.72,fract(an*.955));P=mix(P,vec3(.05,.06,.09),stp);P*=pow(clamp(dot(nn,L),0.,1.),.8)*1.25+.07;
     vec2 wg=g*vec2(3.,5.),wf=fract(wg);float wn=step(.5,h(floor(wg)))*stp*smoothstep(.1,.25,wf.x)*smoothstep(.1,.25,wf.y)*smoothstep(1.,.85,wf.x)*smoothstep(1.,.85,wf.y);P+=mix(vec3(1.,.6,.25),vec3(1.,.85,.6),h(floor(wg)+2.))*wn*(.8+.4*near);P+=vec3(1.,.55,.25)*pow(1.-clamp(dot(nn,-r),0.,1.),3.)*.45;c=P;tt=t;}
   else{float s=ro.z>0.?1.:-1.;float tc=(s*hl-ro.z)/r.z;vec3 p=ro+r*tc;float rr=length(p.xy)/ra;if(tc>0.&&rr<1.){float an=atan(p.x,p.y),dep=1./max(rr,.05);vec2 g=vec2(an*11.46,dep*5.);float bl=h(floor(g/3.)),on=step(.42,h(floor(g*vec2(3.,2.))));vec3 P=mix(vec3(.2,.1,.07),vec3(.08,.2,.09),step(.7,bl))*(.35+rr);P+=vec3(1.,.66,.32)*on*step(bl,.7)*.85*smoothstep(.15,.4,fract(g.x*3.))*smoothstep(.15,.4,fract(g.y*2.))*smoothstep(.12,.4,rr);P+=vec3(1.,.72,.42)*exp(-rr*5.)*1.2;P=mix(P,vec3(.55,.5,.45)*(.5+.5*clamp(dot(vec3(0.,0.,s),L)+.4,0.,1.)),smoothstep(.91,.935,rr));P=mix(P,vec3(.36,.31,.28),smoothstep(.02,.012,abs(sin(an*3.))*rr)*.85);c=P;tt=tc;}}}
 }else{c+=vec3(.3,.16,.07)*pow(f3(r*2.+5.),2.2);vec3 N=normalize(vec3(.42,.86,.28));float t=sph(ro,r,1.);if(t>0.){vec3 p=ro+r*t;float la=dot(p,N);vec3 w=p+.16*vec3(n3(p*3.),n3(p*3.+5.),n3(p*3.+9.));float sw=f3(w*vec3(3.,9.,3.)+f3(w*5.)*1.6);float bd=.5+.5*sin(la*17.+f3(w*3.)*5.);vec3 P=mix(vec3(.7,.36,.16),vec3(1.,.83,.55),bd*.5+sw*.55);P=mix(P,vec3(1.,.95,.82),smoothstep(.6,.85,sw));if(near>0.)P*=1.-near*.45*(f3(w*vec3(14.,26.,14.)+T*.01)-.45);
    vec3 eye=normalize(vec3(-.5,-.28,.82));float ed=length(p-eye);if(ed<.5){float an=f3(vec3(ed*16.-T*.05,atan(dot(p-eye,cross(eye,N)),dot(p-eye,N))*1.2,2.));P=mix(mix(vec3(.55,.22,.12),vec3(.98,.74,.46),an),P,smoothstep(.16,.34,ed));P=mix(vec3(.16,.07,.06),P,smoothstep(.015,.05,ed));}
    float li=clamp(dot(p,L),0.,1.);P*=pow(li,.75)*1.25+.015;P+=vec3(1.,.74,.4)*pow(1.-clamp(dot(p,-r),0.,1.),2.6)*(li*.9+.05);c=P;tt=t;}else c+=vec3(1.,.74,.4)*exp(-halo(ro,r,1.)*20.)*.42;
   vec3 mc=vec3(1.75,.75,1.35);float tm=sph(ro-mc,r,.13);if(tm>0.&&tm<tt){vec3 nn=(ro+r*tm-mc)/.13;float li=clamp(dot(nn,L),0.,1.);c=vec3(.74,.7,.66)*(.55+.6*f3(nn*5.))*li*1.2;tt=tm;}
   float tr=-dot(ro,N)/dot(r,N);if(tr>0.&&tr<tt){vec3 p=ro+r*tr;float rr=length(p);float bn=smoothstep(1.32,1.4,rr)*smoothstep(2.35,2.2,rr)*(.35+.65*n(vec2(rr*38.,1.)))*(1.-.9*smoothstep(.045,.0,abs(rr-1.9)-.02));float gr=.8+near*.5*(n(vec2(rr*260.,atan(p.x,p.z)*90.))-.3);float sd=sph(p,L,1.)>0.?.12:1.;c=mix(c,vec3(1.,.82,.58)*(.45+.4*n(vec2(rr*90.,3.)))*gr*sd,bn*.88);}}
 if(tt<1e4||W>0){vec3 p=ro+r*min(tt,D);float d=length(p-Q);c+=vec3(.75,.94,1.)*pu*(exp(-d*16.)*1.2+exp(-abs(d-fract(K*1.25)*.45)*34.)*.8)*step(tt,1e4);}
 return c;}
vec2 off(){return (R.x>R.y*1.15?vec2(-.23,0.):vec2(0.,-.2))*O;}
vec3 ent(vec2 u){float g=E*E*E;vec3 c=orb(u+off()*smoothstep(.5,0.,E));vec3 t=W==0?vec3(.42,.86,1.):W==1?vec3(1.,.6,.28):vec3(1.,.78,.42);
 float r=length(u),a=atan(u.y,u.x);float st=pow(n(vec2(a*26.,log(r+.04)*2.4-E*17.)),5.)*2.6+pow(n(vec2(a*70.,log(r+.04)*3.-E*26.)),8.)*3.;float k=smoothstep(.28,.72,E);c=mix(c,t*.05+t*st*smoothstep(.0,.45,r),k);
 float hx=0.;for(int i=0;i<5;i++){float z=fract(float(i)/5.-E*2.6);float s=.07/(1.-z*.97+.02);vec2 q=abs(rt(z*.5)*u);float d=max(q.x*.866+q.y*.5,q.y)-s;hx+=smoothstep(.012*s*6.+.003,.0,abs(d))*z*z;}c+=mix(t,vec3(1.),.5)*hx*smoothstep(.15,.45,E)*1.1;
 float cl=f(u*3.*(1.4-E)+T*.1+E*6.);c=mix(c,t*(.35+cl*1.1),smoothstep(.72,1.,E)*smoothstep(.2,.75,cl+E*.4));return mix(c,t*.95,smoothstep(.9,1.,E));}
vec2 wp(){return W==0?vec2(.235,-.115):W==1?vec2(-.235,-.085):vec2(-.2,.205);}
void main(){vec2 u=(gl_FragCoord.xy-.5*R)/R.y;vec3 c;
 if(S==7){vec2 q=u*1.1+T*.0016;c=star(q*.7+5.)*1.25+star(q*1.5+9.)*.5+vec3(.01,.012,.026)+vec3(.1,.15,.3)*pow(f(u*1.5+3.),2.6)+vec3(.3,.16,.07)*exp(-length((u-vec2(0.,-.34))*vec2(1.,2.2))*4.)*.5;}
 else if(S==7){vec2 q=u*1.1+T*.0016;c=star(q*.7+5.)*1.25+star(q*1.5+9.)*.5+vec3(.01,.012,.026)+vec3(.1,.15,.3)*pow(f(u*1.5+3.),2.6)+vec3(.3,.16,.07)*exp(-length((u-vec2(0.,-.34))*vec2(1.,2.2))*4.)*.5;}
 else if(S==1)c=kip(u);else if(S==2)c=vex(u);else if(S==3)c=orra(u);
 else if(S==6)c=ent(u);
 else if(FLY==0)c=orb(u+off());else{c=vec3(0);if(F<1.)c=gal(u,wp(),Z);if(F>0.)c=mix(c,orb(u+off()*F),smoothstep(0.,.35,F));}
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.06;vec2 v=gl_FragCoord.xy/R;c*=.62+.38*pow(16.*v.x*v.y*(1.-v.x)*(1.-v.y),.22);c+=(h(gl_FragCoord.xy+fract(T))-.5)/120.;gl_FragColor=vec4(pow(max(c,0.),vec3(.9)),1);}`;
