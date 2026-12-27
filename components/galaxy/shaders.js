/* GLSL for the Milky Way. Lengths are light-years. Positions are measured from the Sun unless a name says otherwise:
   the centre of the galaxy lies at (0, 0, -26000), +y points to the galactic north, and seen from there the disc turns clockwise. */

export const NOISE = /* glsl */ `
float h11(float n){return fract(sin(n*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
/* whole-number hashes for the corners of the grid: with fractions some graphics cards give the same corner two values, and clouds break into shards */
float c2(ivec2 p){uvec2 q=uvec2(p)*uvec2(1597334673U,3812015801U);uint n=(q.x^q.y)*1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n)*(1./4294967295.);}
float c3(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673U,3812015801U,2798796415U);uint n=(q.x^q.y^q.z)*1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n)*(1./4294967295.);}
float n2(vec2 p){vec2 g=floor(p),f=p-g;ivec2 i=ivec2(g);f=f*f*(3.-2.*f);return mix(mix(c2(i),c2(i+ivec2(1,0)),f.x),mix(c2(i+ivec2(0,1)),c2(i+ivec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 g=floor(p),f=p-g;ivec3 i=ivec3(g);f=f*f*(3.-2.*f);
 return mix(mix(mix(c3(i),c3(i+ivec3(1,0,0)),f.x),mix(c3(i+ivec3(0,1,0)),c3(i+ivec3(1,1,0)),f.x),f.y),mix(mix(c3(i+ivec3(0,0,1)),c3(i+ivec3(1,0,1)),f.x),mix(c3(i+ivec3(0,1,1)),c3(i+ivec3(1,1,1)),f.x),f.y),f.z);}
float fbm2(vec2 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float fbm3(vec3 p,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*n3(p);p=p.zxy*2.03+3.1;a*=.5;}return s;}
`;

export const FULL = /* glsl */ `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;

/* The map of the disc, painted once: r = old stars, g = young stars in the arms, b = dust, a = glowing gas.
   The arms follow the log-spirals of Reid et al. 2019 (ApJ 885:131), one pitch for each arm. */
export const MAP = /* glsl */ `
precision highp float;varying vec2 vUv;
${NOISE}
const float PI=3.14159265;
/** distance in light-years to the nearest turn of an arm that passes radius rk at angle bk with pitch psi */
float arm(float r,float b,float rk,float bk,float psi,float r0,float r1){
 float t=tan(psi),best=1e6;
 for(int n=-2;n<=2;n++){float d=b-bk+float(n)*2.*PI;float ra=rk*exp(-d*t);if(ra<r0||ra>r1)continue;best=min(best,abs(r-ra)*cos(psi));}
 return best;}
void main(){
 vec2 p=(vUv-.5)*130000.;float r=length(p);float b=atan(-p.x,p.y);
 vec2 q=p/9000.;float w1=fbm2(q*1.3+3.,4)-.47,w2=fbm2(q*3.1+11.,4)-.47;
 float rr=r+w1*3600.+w2*1500.;float bb=b+w2*.05;
 float D=PI/180.;
 float sc=arm(rr,bb,16000.,23.*D,13.1*D,11500.,52000.), pe=arm(rr,bb,28900.,40.*D,9.8*D,12500.,56000.);
 float sg=arm(rr,bb,19700.,24.*D,12.5*D,13000.,44000.), no=arm(rr,bb,14500.,18.*D,10.4*D,11500.,58000.);
 float lo=arm(rr,bb,26900.,9.*D,11.4*D,23500.,29500.); // the Orion spur, a short one
 float loc=exp(-lo*lo/(2.*700.*700.))*smoothstep(1.5,.55,abs(b-.12));
 float W=1000.+r*.026;float g=0.;
 g+=1.*exp(-sc*sc/(2.*W*W));g+=1.*exp(-pe*pe/(2.*W*W));g+=.62*exp(-sg*sg/(1.6*W*W));g+=.55*exp(-no*no/(1.6*W*W));g+=.5*loc;
 vec2 wp=vec2(fbm2(p/2600.+5.,4),fbm2(p/2600.+17.,4))-.47;
 // clouds are drawn out along the arms by the turning of the disc
 vec2 al=vec2(rr/900.,b*r/2600.);float knots=fbm2(p/1300.+wp*3.,6)*.55+fbm2(al+wp*2.,5)*.45;float fine=fbm2(p/300.+wp*5.+9.,5);float thread=pow(1.-abs(2.*fbm2(p/1500.+wp*4.+40.,6)-1.),4.);
 float env=smoothstep(9000.,15500.,r)*exp(-max(r-21000.,0.)/15500.)*smoothstep(54000.,34000.,r);
 float young=g*env*(.5+.95*smoothstep(.34,.7,knots))*(.62+.7*smoothstep(.2,.75,fine))+g*env*thread*.4+env*.10*smoothstep(.4,.7,knots);
 float old=exp(-r/12500.)*(.8+.42*g)*(1.+.3*w1);old*=smoothstep(64000.,40000.,r);
 // the bar, 27 degrees off the line to the Sun
 float c=cos(27.*D),s=sin(27.*D);vec2 e=vec2(p.x*c+p.y*s,-p.x*s+p.y*c);float bar=exp(-pow(length(vec2(e.x/4300.,e.y/15500.)),2.4)*1.3);
 old+=bar*.42;
 // dust sits on the inner side of each arm and runs along the bar
 float lane=0.;float di=W*.95;
 float sc2=arm(rr+di,bb,16000.,23.*D,13.1*D,11500.,52000.),pe2=arm(rr+di,bb,28900.,40.*D,9.8*D,12500.,56000.),sg2=arm(rr+di,bb,19700.,24.*D,12.5*D,13000.,44000.),no2=arm(rr+di,bb,14500.,18.*D,10.4*D,11500.,58000.);
 float w3=W*.5;lane+=exp(-sc2*sc2/(2.*w3*w3))+exp(-pe2*pe2/(2.*w3*w3))+.8*exp(-sg2*sg2/(2.*w3*w3))+.7*exp(-no2*no2/(2.*w3*w3));
 float feather=pow(1.-abs(2.*fbm2(vec2(rr/1700.+b*3.,b*r/3600.)+wp*5.,6)-1.),5.);
 float dust=(lane*(.25+1.5*smoothstep(.34,.66,fbm2(p/1500.+wp*4.+21.,6)))+.95*feather*smoothstep(8000.,14000.,r))*env*1.15;
 float bl=exp(-pow((abs(e.x-sign(e.y)*1500.))/520.,2.))*smoothstep(1500.,4000.,abs(e.y))*smoothstep(15500.,11000.,abs(e.y));dust+=bl*.8*(.5+fine);
 float gas=young*smoothstep(.6,.78,fbm2(p/800.+31.,4))*1.6;
 gl_FragColor=vec4(clamp(old,0.,1.),clamp(young*.62,0.,1.),clamp(dust*.55,0.,1.),clamp(gas,0.,1.));
}`;

/* Light and dust of the whole disc, added up along the line of sight. Works from above, from the side and from inside. */
export const VOLUME = /* glsl */ `
precision highp float;varying vec2 vUv;
uniform sampler2D tMap;uniform vec3 uEye;uniform mat4 uInv;uniform float uReach,uKeep,uTime,uGain;
${NOISE}
const float H=11000.,RAD=64000.;
/* the disc is bent: up on one side, down on the other, more so towards the rim (Skowron et al. 2019) */
float warp(vec2 q){float r=length(q),x=max(r-13700.,0.)/3261.56;float b=atan(-q.x,q.y);return 18.6*x*x*sin(b-.237)*smoothstep(64000.,52000.,r)*1.0;}
void main(){
 vec4 v=uInv*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(v.xyz);
 vec3 o=uEye+vec3(0.,0.,26000.); // from the centre
 if(abs(d.y)<1e-5)d.y=1e-5;float a=(-H-o.y)/d.y,b=(H-o.y)/d.y;float t0=max(min(a,b),0.),t1=max(a,b);
 float A=dot(d.xz,d.xz),B=dot(o.xz,d.xz),C=dot(o.xz,o.xz)-RAD*RAD,Q=B*B-A*C;
 if(Q<0.||t1<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}Q=sqrt(Q);t0=max(t0,(-B-Q)/A);t1=min(t1,(-B+Q)/A);
 if(t1<=t0){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 L=vec3(0.);vec3 T=vec3(1.);float j=h21(gl_FragCoord.xy+fract(uTime)*61.);
 float tp=-o.y/d.y;bool cross_=tp>t0&&tp<t1;float inside=t0<=0.?1.:0.;const int N=60;float last=t0;
 for(int i=0;i<N;i++){float s=(float(i)+j)/float(N);float t;
  if(inside>.5)t=t1*s*s*s*.35+t1*s*s*.65;
  else if(cross_){float x=s*2.-1.;t=x<0.?tp+(tp-t0)*x*abs(x):tp+(t1-tp)*x*abs(x);}else t=mix(t0,t1,s);
  float ds=max(t-last,1.);last=t;vec3 p=o+d*t;vec2 uv=p.xz/130000.+.5;float lod=clamp(log2(ds/220.),0.,5.);vec4 m=textureLod(tMap,uv,lod);
  float r=length(p.xz),flare=1.+max(r-26000.,0.)/26000.*1.1;float y=abs(p.y-warp(p.xz))/flare;
  // thin disc 980 light-years, thick disc 2,900: the height at which the stars have thinned out to a third
  float smooth_=exp(-r/11500.)*smoothstep(60000.,36000.,r);float disc=m.r*exp(-y/980.)*(1.-exp(-r/2600.)*.35)+smooth_*exp(-y/2900.)*.13,yg=m.g*exp(-y/300.),du=m.b*exp(-y/330.),gs=m.a*exp(-y/260.);
  float c=.891,s2=.454;vec3 e=vec3(p.x*c+p.z*s2,p.y,-p.x*s2+p.z*c);
  // the bulge is a bar seen from its side as a peanut: thicker some way out than in the very middle
  float hz=2100.+1500.*exp(-pow((abs(e.z)-5200.)/2600.,2.));float bu=length(vec3(e.x/3300.,e.y/hz,e.z/6300.));float bulge=exp(-bu*2.)*2.5+.9*exp(-length(p)/620.)*4.;
  float halo=.0035*pow(1.+dot(p,p)/3.6e7,-1.3);
  float ds0=length(p-vec3(0.,0.,26000.));float edge=max(uReach*(1.+.3*(n2(p.xz/max(uReach*.16,1.))-.5)+.14*(n2(p.xz/max(uReach*.05,1.)+4.)-.5)),1.);
  float x0=ds0/edge;float hot=pow(max(1.-x0*x0*x0*x0,0.),.55)*uKeep*smoothstep(0.,.25,n2(p.xz/270.)+max(1.-x0,0.));
  vec3 oldc=vec3(1.,.80,.57),yc=vec3(.56,.74,1.),gc=vec3(1.,.42,.46),heat=vec3(.9,.27,.09);
  vec3 em=oldc*(disc*2.4+bulge+halo)+yc*yg*3.9+gc*gs*1.9;float lum=dot(em,vec3(.3,.6,.1));
  em=mix(em,heat*lum*(.34+.5*n2(p.xz/310.)),hot);em+=vec3(1.,.55,.25)*exp(-pow((x0-.985)/.03,2.))*(disc+yg*1.5)*.5*step(900.,uReach)*exp(-y/400.);
  L+=T*em*ds*uGain;vec3 k=vec3(.62,.86,1.25)*du*.0021;T*=exp(-k*ds);
  if(T.x<.01)break;}
 gl_FragColor=vec4(L,1.);
}`;

/* Volume, stars and glow come together here. */
export const FINISH = /* glsl */ `
precision highp float;varying vec2 vUv;uniform sampler2D tVol;uniform vec2 uPx;uniform float uDim;
${NOISE}
void main(){vec3 c=texture2D(tVol,vUv).rgb*.36;c+=texture2D(tVol,vUv+vec2(uPx.x,0.)).rgb*.16+texture2D(tVol,vUv-vec2(uPx.x,0.)).rgb*.16+texture2D(tVol,vUv+vec2(0.,uPx.y)).rgb*.16+texture2D(tVol,vUv-vec2(0.,uPx.y)).rgb*.16;
 c=1.-exp(-c*uDim);c=pow(c,vec3(.92,.94,.98));c+=(h21(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(max(c,vec3(0.)),1.);}`;

/* Bright stars of the disc: one point each, picked from the same map. */
export const STARS_V = /* glsl */ `
attribute vec3 aCol;attribute float aMag;uniform vec3 uFocus;uniform float uScale,uFade,uReach,uKeep;varying vec3 vC;varying float vA;
void main(){vec3 q=position-uFocus;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;float d=length(v.xyz);
 float s=aMag*uScale*clamp(15000./d,.35,5.);float x0=length(position)/max(uReach,1.);float held=step(fract(aMag*917.3),.95*(1.-x0*x0*x0*x0))*uKeep;
 vC=mix(aCol,vec3(1.,.3,.09)*.8,held);vA=min(1.,s*s*.5)*uFade*mix(1.,.62,held)*smoothstep(1800.,4200.,length(position));gl_PointSize=max(s,1.15);}`;
export const STARS_F = /* glsl */ `
precision highp float;varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;gl_FragColor=vec4(vC*vA*(exp(-r*3.2)+.5*exp(-r*18.)),1.);}`;

/* Stars round about, at four sizes of neighbourhood. The box goes round with the eye, but every star keeps its place. */
export const NEAR_V = /* glsl */ `
attribute vec3 aCol;attribute float aMag;uniform vec3 uMod,uFocus;uniform float uFrom,uR,uFade,uReach,uKeep,uScale;varying vec3 vC;varying float vA;
void main(){vec3 p=mod(position*2.*uR-uMod+uR,2.*uR)-uR;vec3 w=p+uFocus;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=length(v.xyz);
 float edge=1.-smoothstep(.62,1.,length(p)/uR);float thick=exp(-max(abs(w.y)-300.,0.)/700.);float rc=length(w.xz+vec2(0.,26000.));edge*=thick*smoothstep(60000.,40000.,rc)*smoothstep(uFrom*.6,uFrom,length(w));
 float x0=length(w)/max(uReach,.01);float held=step(fract(aMag*917.3),.95*(1.-x0*x0*x0*x0))*uKeep;float s=aMag*uScale*clamp(uR*.75/d,.35,4.5);
 vC=mix(aCol,vec3(1.,.3,.09),held);vA=min(1.,s*s*.45)*edge*uFade*mix(1.,.7,held);gl_PointSize=max(s,1.2);if(vA<.004)gl_Position=vec4(2.,2.,2.,1.);}`;

/* The roads between settled stars, drawn as the border reaches them. */
export const ROAD_V = /* glsl */ `
attribute float aFrom,aTo,aEnd;uniform vec3 uFocus;uniform float uReach;varying float vT,vIn,vD;
void main(){vec3 q=position-uFocus;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;vT=aEnd;vIn=(uReach-aFrom)/max(aTo-aFrom,.001);vD=length(v.xyz)/max(aTo,1.);}`;
export const ROAD_F = /* glsl */ `
precision highp float;varying float vT,vIn,vD;uniform float uTime,uFade;
void main(){if(vT>vIn)discard;float f=exp(-abs(vT-vIn)*14.)*step(vIn,1.05);float run=smoothstep(.965,1.,fract(vT*1.3-uTime*.09))*.55;
 float far=smoothstep(34.,5.,vD)*smoothstep(.02,.4,vD);gl_FragColor=vec4((vec3(.95,.72,.46)*(.2+run)+vec3(1.,.85,.6)*f)*far*uFade,1.);}`;

/* ── close by ── */
export const SPHERE_V = /* glsl */ `varying vec3 vN,vP,vW;void main(){vP=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const STAR_F = /* glsl */ `
precision highp float;varying vec3 vN,vP,vW;uniform vec3 uCol;uniform float uTime,uCover,uGrain;
${NOISE}
void main(){vec3 n=normalize(vN),e=normalize(cameraPosition-vW);float m=max(dot(n,e),0.);vec3 q=normalize(vP);
 float g=fbm3(q*uGrain+vec3(0.,uTime*.03,uTime*.02),5);float big=fbm3(q*uGrain*.28-uTime*.008,3);float spot=smoothstep(.27,.2,big);
 float l=(.42+.58*pow(m,.55))*(.72+.62*g)*(1.-spot*.22*step(4.,uGrain));vec3 c=mix(uCol,uCol*uCol*uCol,.6)*l*(uGrain<3.?2.1:2.7);c=mix(c,c*vec3(1.,.78,.55),1.-m);gl_FragColor=vec4(1.-exp(-c*1.7),1.);}`;
export const GLOW_V = /* glsl */ `varying vec2 vQ;uniform float uSize;void main(){vQ=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*uSize;gl_Position=projectionMatrix*c;}`;
export const GLOW_F = /* glsl */ `
precision highp float;varying vec2 vQ;uniform vec3 uCol;uniform float uIn,uTime,uAmt;
${NOISE}
void main(){float r=length(vQ);if(r>1.)discard;float x=max(r-uIn,0.)/(1.-uIn);float a=atan(vQ.y,vQ.x);float ray=.7+.6*n2(vec2(a*5.,uTime*.05))*n2(vec2(a*13.+3.,r*2.-uTime*.06));
 float g=(exp(-x*13.)*1.1+exp(-x*4.6)*.24*ray)*(1.-r);gl_FragColor=vec4(uCol*g*uAmt,1.);}`;
/* The hole: light is bent step by step round it, so the far side of the disc shows above and below. Units: Schwarzschild radii. */
export const HOLE_V = /* glsl */ `varying vec3 vW;uniform float uBox;void main(){vec4 w=modelMatrix*vec4(position*uBox,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const HOLE_F = /* glsl */ `
precision highp float;varying vec3 vW;uniform float uTime,uBox,uHot,uIn,uOut,uTake,uSky;uniform samplerCube tSky;uniform vec3 uTint;
${NOISE}
vec3 disc(vec3 p,vec3 d,out float al){float r=length(p.xz);al=0.;if(r<uIn||r>uOut)return vec3(0.);float x=(r-uIn)/(uOut-uIn);
 float w=pow(r,-1.5)*7.;float a=atan(p.z,p.x)-uTime*w;float a2=atan(p.z,p.x);
 float s=fbm2(vec2(r*2.6,(a)*1.9),4)*.55+fbm2(vec2(r*7.,a*3.8+4.),3)*.45;float seam=smoothstep(3.14159,2.5,abs(a2));
 float ring=.55+.45*sin(r*9.+s*5.);float den=smoothstep(0.,.05,x)*pow(1.-x,1.4)*(.35+1.35*s)*(.75+.25*ring);
 vec3 v=normalize(vec3(-p.z,0.,p.x));float beta=.62/sqrt(max(r-1.,.6)*.55+.4);float dop=1./(1.+beta*dot(v,d));dop*=dop*dop;
 float temp=pow(uIn/r,.72)*mix(1.,dop,.32);vec3 c=mix(vec3(.75,.16,.03),vec3(1.,.55,.2),smoothstep(.2,.62,temp));c=mix(c,vec3(1.,.93,.84),smoothstep(.6,1.05,temp));c=mix(c,c*uTint,.6);
 al=clamp(den*1.25,0.,1.);return c*den*dop*uHot*(1.4*temp+.25);}
void main(){vec3 o=cameraPosition,d=normalize(vW-cameraPosition);
 float b=dot(o,d),c=dot(o,o)-uBox*uBox,h=b*b-c;if(h<0.)discard;h=sqrt(h);float t=max(-b-h,0.);vec3 p=o+d*t,v=d;vec3 L=vec3(0.);float T=1.;
 vec3 hv=cross(p,v);float h2=dot(hv,hv);bool in_=false;float minr=1e3;
 for(int i=0;i<150;i++){float r2=dot(p,p),r=sqrt(r2);minr=min(minr,r);if(r<1.){in_=true;break;}if(r>uBox*1.02&&dot(p,v)>0.)break;
  float dt=clamp(r*.11,.035,1.1);if(abs(p.y)<.5&&r<uOut*1.1)dt=min(dt,max(abs(p.y)*.7,.05)+.03);
  vec3 a=-1.5*h2*p/(r2*r2*r);vec3 v2=v+a*dt;vec3 q=p+v2*dt;
  if(p.y*q.y<0.){float k=p.y/(p.y-q.y);float al;vec3 e=disc(mix(p,q,k),normalize(v2),al);L+=T*e;T*=1.-al*.82;}
  p=q;v=v2;if(T<.02)break;}
 vec3 sky=in_?vec3(0.):textureCube(tSky,normalize(v)*vec3(-1.,1.,1.)).rgb;sky=1.-exp(-sky*uSky);float ph=exp(-pow((minr-1.5)*5.,2.))*.16;
 vec3 col=1.-exp(-(L+T*(in_?vec3(0.):vec3(1.,.72,.42)*ph*uHot))*1.25)+T*sky;gl_FragColor=vec4(col,1.);}`;

export const LINE_V = /* glsl */ `varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const BEAM_F = /* glsl */ `
precision highp float;varying vec3 vP;varying vec3 vN,vW;uniform vec3 uCol;void main(){float a=1.-abs(vP.y)/60.;vec3 e=normalize(cameraPosition-vW);float s=pow(abs(dot(normalize(vN),e)),1.6);gl_FragColor=vec4(uCol*a*a*s*.42,1.);}`;

/* Stars of a close-up model: a cluster, or gas on its way into a hole. */
export const LOCAL_V = /* glsl */ `
attribute vec3 aCol;attribute float aMag;uniform float uScale,uSoft,uHeld,uFade;varying vec3 vC;varying float vA;
void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float s=aMag*uScale*clamp(uSoft/length(v.xyz),.4,4.);float h=step(fract(position.x*917.+position.y*331.),uHeld*.8);vC=mix(aCol,vec3(.75,.2,.05),h);vA=min(1.,s*s*.5)*mix(1.,.6,h)*uFade;gl_PointSize=max(s,1.35);}`;

/* ── the catalogue: every point is a star that somebody has measured ── */
export const CAT_V = /* glsl */ `
attribute float aM,aCi,aH;uniform vec3 uFocus;uniform float uReach,uD,uScale,uFade,uHide,uKeep;varying vec3 vC;varying float vA;
vec3 tone(float t){return t<.35?mix(vec3(.60,.73,1.),vec3(.80,.88,1.),t/.35):t<.6?mix(vec3(.80,.88,1.),vec3(1.,.97,.91),(t-.35)/.25):t<1.05?mix(vec3(1.,.97,.91),vec3(1.,.83,.60),(t-.6)/.45):mix(vec3(1.,.83,.60),vec3(1.,.56,.32),min((t-1.05)/.7,1.));}
void main(){vec3 q=position-uFocus;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;float d=max(length(v.xyz),1e-4);float M=aM*255.*.125-12.;
 float map=clamp(2.35-.17*M,.8,3.6)*clamp(1.15*uD/d,.18,2.3);float m=M+5.*log(d/32.6156)/2.302585;map*=1.+.75*smoothstep(260.,20.,uD);float sky=clamp(3.3-.36*m,0.,4.6);float s=mix(sky,map,smoothstep(.03,1.5,uD)*smoothstep(9.,2.5,d/uD))*uScale*1.05;
 // from far off only the great stars stand out; the others come up as one goes nearer
 float lim=3.5-2.6*log(uD/300.)+9.*smoothstep(110.,45.,uD);float clear_=smoothstep(lim+1.5,lim-1.,M);float dense=mix(mix(.035,.004,smoothstep(1200.,5000.,uD)),1.,clear_);bool haze=clear_<.04;
 if(haze){dense*=5.*s*s;s=1.2;}
 float x0=length(position)/max(uReach,1e-3);float held=smoothstep(aH,aH+.12,.95*(1.-x0*x0*x0*x0))*uKeep;vC=mix(tone(aCi*255./80.-.5+.15),vec3(1.,.27,.07),held*.94);
 vA=min(1.,s*s*.55)*uFade*mix(1.,.72,held)*dense;gl_PointSize=max(s,1.2);if(vA<.006||(haze&&aH>.2)||length(q)<uHide)gl_Position=vec4(2.,2.,2.,1.);}`;

/* Clouds, clusters and remnants at their true size. Kind: 0 glowing gas, 1 reflection, 2 shell of a dying star, 3 remnant of an explosion, 4 open cluster, 5 globular cluster, 6 dark cloud, 7 small galaxy */
export const THING_V = /* glsl */ `
attribute vec3 iPos;attribute vec3 iX;uniform vec3 uFocus;uniform float uSkip,uOut,uDark,uReach,uKeep,uFade;varying vec2 vQ;varying vec3 vI;varying float vA,vH;
void main(){vQ=position.xy*1.3;vI=iX;vec4 v=modelViewMatrix*vec4(iPos-uFocus,1.);float d=length(v.xyz);float an=iX.x/d;v.xy+=position.xy*iX.x*1.3;gl_Position=projectionMatrix*v;
 float x0=length(iPos)/max(uReach,1.);vH=smoothstep(iX.z,iX.z+.12,.95*(1.-x0*x0*x0*x0))*uKeep;vA=smoothstep(.0011,.0045,an)*(1.-smoothstep(.45,1.2,an))*uFade;if(abs(float(gl_InstanceID)-uSkip)<.5)vA*=1.-uOut;if((iX.y>5.5&&iX.y<6.5)!=(uDark>.5)||vA<.004)gl_Position=vec4(2.,2.,2.,1.);}`;
export const THING_F = /* glsl */ `
precision highp float;varying vec2 vQ;varying vec3 vI;varying float vA,vH;uniform float uDark;
${NOISE}
float dots(vec2 p,float n,float s){vec2 g=p*n,q=floor(g),f=g-q-.5;ivec2 i=ivec2(q)+int(s)*ivec2(131,57);float r=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=vec2(x,y);ivec2 j=i+ivec2(x,y);float h=c2(j);vec2 c=o+vec2(c2(j+ivec2(9001,17)),c2(j+ivec2(31,7717)))-.5-f;float w=step(.35,h);r+=w*(.3+h)*exp(-dot(c,c)*30.);}return r;}
void main(){float r=length(vQ),k=floor(vI.y+.5),s=floor(vI.z*255.+.5);if(r>1.28)discard;vec3 c=vec3(0.);float a=0.;
 if(k<1.5||k>5.5&&k<6.5){float w=fbm2(vQ*1.6+s,4);float f=fbm2(vQ*2.3+w*2.2+s,6);a=max(0.,f*1.65-.42-r*r*.42)*smoothstep(1.25,.55,r);c=k<.5?mix(vec3(.86,.3,.3),vec3(.75,.62,.58),smoothstep(.45,.05,r)):vec3(.42,.58,.9);a*=1.5;}
 else if(k<2.5){float el=length(vQ*vec2(1.,0.72+.5*fract(s*.31)));float ring=exp(-pow((el-.62)*5.5,2.))*(.6+.6*fbm2(vQ*4.+s,4));a=ring+exp(-r*26.)*1.6+.16*smoothstep(.8,.1,el);c=mix(vec3(.38,.78,.74),vec3(.95,.42,.32),smoothstep(.5,.85,el));}
 else if(k<3.5){float f=pow(1.-abs(2.*fbm2(vQ*3.4+s+fbm2(vQ*2.+s,3),6)-1.),7.);a=f*smoothstep(.25,.85,r)*smoothstep(1.12,.9,r)*1.7+.05*smoothstep(1.,.6,r);c=mix(vec3(.45,.68,.78),vec3(.95,.46,.34),fbm2(vQ*2.+s+9.,3)*1.3);}
 else if(k<4.5){float g=exp(-r*r*3.4);a=dots(vQ,7.,s)*g*1.5+dots(vQ,13.,s+5.)*g*g*.8;c=mix(vec3(.74,.84,1.),vec3(1.,.86,.66),fract(s*.137));}
 else if(k<5.5){float g=1./(1.+r*r*30.);a=dots(vQ,17.,s)*(g*1.6+.12*smoothstep(1.2,.3,r))+dots(vQ,34.,s+2.)*g*1.6+g*g*.95;c=vec3(1.,.86,.64);}
 else{float f=fbm2(vQ*3.+s,5);a=exp(-dot(vQ*vec2(1.,1.9),vQ)*2.6)*(.45+f*.9);c=vec3(.82,.82,.88);}
 if(uDark>.5){gl_FragColor=vec4(.012,.008,.006,clamp(a*1.1,0.,.86)*vA);return;}
 c=mix(c,vec3(.9,.25,.07)*.75,vH*.85);gl_FragColor=vec4(c*a*vA*.62,1.);}`;

/* The same things from close by, with depth. uKind as above, uSeed gives each its own shape. */
export const DEEP_F = /* glsl */ `
precision highp float;varying vec3 vW;uniform float uTime,uBox,uKind,uSeed,uTake,uFade;
${NOISE}
float den(vec3 p,out vec3 c){float r=length(p);vec3 q=p*1.7+uSeed*vec3(7.,3.,11.);float w=fbm3(q*.9+4.,3);c=vec3(1.);
 if(uKind<1.5||uKind>5.5){float f=fbm3(q+w*1.7,5);float hole=uKind<.5?smoothstep(.1,.45,length(p-vec3(.12,.1,.2))):1.;return max(0.,f-.36-.24*r*r)*smoothstep(1.,.62,r)*hole*3.4;}
 if(uKind<2.5){float e=length(p*vec3(1.,.72+.5*fract(uSeed*9.),1.));c=mix(vec3(.3,.75,.72),vec3(.95,.38,.28),smoothstep(.52,.8,e));return (exp(-pow((e-.62)*8.,2.))*(.35+1.1*fbm3(q*2.2,4))+.05*smoothstep(.62,.3,e))*1.5;}
 float f=pow(1.-abs(2.*fbm3(q*1.9+w,5)-1.),7.);c=mix(vec3(.4,.66,.78),vec3(.95,.42,.3),fbm3(q+9.,2)*1.3);return f*exp(-pow((r-.8)*6.,2.))*4.2;}
void main(){vec3 o=cameraPosition,d=normalize(vW-cameraPosition);float b=dot(o,d),cc=dot(o,o)-1.,h=b*b-cc;if(h<0.)discard;h=sqrt(h);float t0=max(-b-h,0.),t1=-b+h;const int N=48;float ds=(t1-t0)/float(N);float t=t0+ds*h21(gl_FragCoord.xy);
 vec3 L=vec3(0.);float T=1.;vec3 s=uKind<.5?vec3(.12,.1,.2):vec3(0.),c,c2;for(int i=0;i<N;i++){vec3 p=o+d*t;float n=den(p,c);if(n>.003){float r=length(p-s);vec3 e;float lit;float ab=3.4;
   if(uKind<.5){lit=(exp(-r*2.1)*1.5+.06)*exp(-den(mix(p,s,.18),c2)*1.6);e=mix(vec3(.74,.27,.27),vec3(.45,.62,.66),smoothstep(.5,.12,r));e=mix(e,vec3(.5,.3,.2),smoothstep(.45,.95,r)*.6);}
   else if(uKind<1.5){lit=(exp(-r*1.7)*1.3+.05)*exp(-den(mix(p,s,.18),c2)*1.4);e=vec3(.32,.5,.86);}
   else if(uKind>5.5){lit=.035+.05*smoothstep(.5,1.,r);e=vec3(.6,.42,.3);ab=9.;}
   else{lit=uKind<2.5?.085:.12;e=c;ab=.5;}
   L+=T*e*n*lit*ds*9.;T*=exp(-n*ds*ab);}t+=ds;}
 L=mix(L,vec3(.8,.22,.06)*dot(L,vec3(.4)),uTake*.35);gl_FragColor=vec4(1.-exp(-L*1.5),1.-T)*uFade;}`;

/* ── the Dyson shell and swarm of the game (components/kardashev/solarShaders.ts), unchanged but for the frame they stand in ── */
const GAME = /* glsl */ `
float h13(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673U,3812015801U,2798796415U);uint n=(q.x^q.y^q.z)*1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n)*(1./4294967295.);}
float vn(vec3 x){ivec3 i=ivec3(floor(x));vec3 w=fract(x);w=w*w*w*(w*(w*6.-15.)+10.);
 return -1.+2.*mix(mix(mix(h13(i),h13(i+ivec3(1,0,0)),w.x),mix(h13(i+ivec3(0,1,0)),h13(i+ivec3(1,1,0)),w.x),w.y),mix(mix(h13(i+ivec3(0,0,1)),h13(i+ivec3(1,0,1)),w.x),mix(h13(i+ivec3(0,1,1)),h13(i+ivec3(1,1,1)),w.x),w.y),w.z);}
const mat3 RM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float gfbm(vec3 p,float f){float s=0.,a=.5;mat3 R=mat3(1.);for(int i=0;i<3;i++){s+=a*vn((R*p)*f+float(i)*17.3);R=RM*R;f*=2.03;a*=.5;}return s;}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}`;
export const SHELL_F = /* glsl */ `
precision highp float;precision highp int;varying vec3 vP;uniform float uCover,uTime,uHeat;uniform vec3 uCam;
${GAME}
vec3 hex(vec2 p){vec2 s=vec2(1.,1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 id=p-g;vec2 q=abs(g);float d=max(dot(q,s*.5),q.x);return vec3(id,.5-d);}
void main(){vec3 p=normalize(vP);vec3 q=abs(p);vec2 u;float f;if(q.x>q.y&&q.x>q.z){u=p.yz/q.x;f=p.x>0.?1.:2.;}else if(q.y>q.z){u=p.xz/q.y;f=p.y>0.?3.:4.;}else{u=p.xy/q.z;f=p.z>0.?5.:6.;}
 u=atan(u)*1.2732;vec3 h=hex(u*13.);float r=h13(ivec3(ivec2(round(h.xy*4.)),int(f)*17));float px=fwidth(u.x)*13.;
 float grow=smoothstep(.95,-.95,p.y+gfbm(p,1.6)*.8);float on=step(r*.55+(1.-grow)*.45,uCover*1.02);if(on<.5)discard;
 float seam=1.-smoothstep(.02,.02+px+.02,h.z);float ribs=1.-smoothstep(.0,.03+px,abs(fract(h.z*7.)-.5)-.44);float face=dot(normalize(uCam-p),p);
 vec3 c;if(gl_FrontFacing){c=vec3(.022,.023,.028)*(1.+r)+vec3(1.,.36,.1)*seam*(.4+.5*uCover)*min(1.,.03/px+.08)+vec3(.05)*ribs*(1.-smoothstep(.2,.6,px));c*=.6+.6*abs(face);}else c=vec3(1.,.62,.28)*(.32+.25*r)+seam*.2;
 gl_FragColor=vec4(srgb(c),1.);}`;
export const SWARM_V = /* glsl */ `
attribute vec4 orb;attribute vec3 way;varying vec3 vC;uniform float uTime,uAmt;uniform vec3 uCam;
void main(){float a=orb.y+uTime*orb.w;vec3 c=vec3(cos(a),0.,sin(a))*orb.x;float ci=cos(way.x),si=sin(way.x);c=vec3(c.x,-c.z*si,c.z*ci);float co=cos(way.y),so=sin(way.y);c=vec3(c.x*co+c.z*so,c.y,-c.x*so+c.z*co);
 vec3 n=normalize(c),u=normalize(cross(vec3(.01,1.,.02),n)),v=cross(n,u);float s=step(way.z,uAmt)*orb.z;vec3 w=c+(u*position.x+v*position.y+n*position.z*.06)*s;
 float back=dot(normalize(uCam-c),n);vC=back>0.?vec3(.03,.034,.05)+vec3(.9,.5,.2)*.03:vec3(1.,.72,.4)*.55;vC+=pow(max(dot(reflect(-normalize(uCam-c),n),-n),0.),30.)*.25;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`;
export const SWARM_F = /* glsl */ `precision highp float;varying vec3 vC;${GAME.slice(GAME.indexOf('vec3 srgb'))}void main(){gl_FragColor=vec4(srgb(vC),1.);}`;

/* A planet: a photograph where there is one, otherwise a guess from its size and warmth. */
export const WORLD_F = /* glsl */ `
precision highp float;varying vec3 vN,vP,vW;uniform vec3 uA,uB,uLight;uniform float uBand,uSeed,uCity,uMap,uRing;uniform sampler2D tMap,tLights;
${NOISE}
void main(){vec3 n=normalize(vN),l=normalize(uLight-vW),e=normalize(cameraPosition-vW);vec3 q=normalize(vP);vec3 c;vec2 uv=vec2(atan(q.z,-q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);
 if(uMap>.5){vec2 g=vec2(uv.x>.5?uv.x-1.:uv.x,uv.y);c=textureGrad(tMap,uv,abs(dFdx(uv.x))<.5?dFdx(uv):dFdx(g),abs(dFdy(uv.x))<.5?dFdy(uv):dFdy(g)).rgb;}
 else{float f=uBand>.5?fbm3(vec3(q.x*1.2,q.y*8.+fbm3(q*3.+uSeed,3)*1.4,q.z*1.2)+uSeed,4):fbm3(q*2.6+uSeed,6);c=mix(uA,uB,smoothstep(.32,.66,f));}
 float d=dot(n,l);float day=smoothstep(-.1,.3,d);vec3 o=c*(day*1.08+.02);
 float t=uMap>1.5?texture2D(tLights,uv).r*1.6:smoothstep(.56,.72,fbm3(q*9.+uSeed*2.,4))*smoothstep(.5,.72,n3(q*46.));o+=vec3(1.,.74,.42)*t*uCity*(1.-day)*1.3;
 if(uMap<.5||uMap>1.5)o+=vec3(.5,.68,1.)*pow(1.-max(dot(n,e),0.),3.5)*(day*.8+.03)*.5*step(uSeed,8.);
 gl_FragColor=vec4(o,1.);}`;
export const RINGS_F = /* glsl */ `
precision highp float;varying vec3 vP,vN,vW;uniform vec3 uLight;
${NOISE}
void main(){float r=length(vP.xy);float x=(r-1.24)/(2.27-1.24);float n=n2(vec2(r*70.,1.))*.5+n2(vec2(r*190.,3.))*.5;float a=smoothstep(0.,.02,x)*smoothstep(1.,.985,x)*(.25+.75*smoothstep(.22,.3,x))*(1.-.92*smoothstep(.0,.012,.028-abs(x-.735)))*(.55+.6*n);if(a<.01)discard;
 vec3 L=normalize(uLight);float s=dot(vW,L);float sh=smoothstep(.98,1.04,length(vW-L*s));sh=max(sh,step(0.,s));gl_FragColor=vec4(mix(vec3(.5,.43,.33),vec3(.86,.78,.64),n)*sh*(.35+.65*abs(L.y)+.2),a*.92);}`;
