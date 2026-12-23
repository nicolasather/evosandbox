/* GLSL for the Kardashev Earth. Everything is computed from the unit position on the sphere, so detail keeps appearing as the camera
   comes closer: the photographs give the real shapes down to ~10 km, noise gives plausible (NOT real) ground below that. */

const NOISE = /* glsl */ `
float h13(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673U,3812015801U,2798796415U);uint n=(q.x^q.y^q.z)*1597334673U;n^=n>>15;n*=2246822519U;n^=n>>13;return float(n)*(1./4294967295.);}
vec4 nd(vec3 x){ivec3 i=ivec3(floor(x));vec3 w=fract(x);vec3 u=w*w*w*(w*(w*6.-15.)+10.);vec3 du=30.*w*w*(w*(w-2.)+1.);
 float a=h13(i),b=h13(i+ivec3(1,0,0)),c=h13(i+ivec3(0,1,0)),d=h13(i+ivec3(1,1,0)),e=h13(i+ivec3(0,0,1)),f=h13(i+ivec3(1,0,1)),g=h13(i+ivec3(0,1,1)),h=h13(i+ivec3(1,1,1));
 float k0=a,k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;
 return vec4(-1.+2.*(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z),
  2.*du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
const mat3 RM=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
/* x = value, yzw = gradient. Octaves thinner than a pixel are left out, so it never shimmers. */
vec4 fbm(vec3 p,float f,int oct,float px){vec4 s=vec4(0.);float a=.5;mat3 R=mat3(1.);
 for(int i=0;i<oct;i++){float k=1.-smoothstep(.22,.55,f*px);if(k<=0.)break;vec4 n=nd((R*p)*f+float(i)*17.3);s.x+=a*k*n.x;s.yzw+=a*k*f*(transpose(R)*n.yzw);R=RM*R;f*=2.03;a*=.5;}return s;}
`;

export const SPHERE_VERT = /* glsl */ `
out vec3 vP; out vec3 vW;
void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;

export const EARTH_FRAG = /* glsl */ `
precision highp float; precision highp int;
in vec3 vP; in vec3 vW; 
uniform sampler2D tDay,tWater,tElev,tLights; uniform vec3 uSun,uCam; uniform float uTime;
uniform float uIce,uFire,uFarm,uCity,uInd,uElec,uNet,uFut; uniform vec4 uPulse;
${NOISE}
/* smooth enlargement: a plain texture shows its squares once zoomed past its own detail */
vec4 bic(sampler2D t,vec2 uv){vec2 z=vec2(4096.,2048.);vec2 q=uv*z-.5,f=fract(q);q-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3;vec2 a=w0+w1,b=w2+w3;vec2 u0=(q-.5+w1/a)/z,u1=(q+1.5+w3/b)/z;
 return mix(mix(textureLod(t,vec2(u0.x,u0.y),0.),textureLod(t,vec2(u1.x,u0.y),0.),b.x),mix(textureLod(t,vec2(u0.x,u1.y),0.),textureLod(t,vec2(u1.x,u1.y),0.),b.x),b.y);}
vec4 tap(sampler2D t,vec2 uv,vec2 gx,vec2 gy,float m){vec4 c=textureGrad(t,uv,gx,gy);return m>.02?mix(c,bic(t,uv),smoothstep(.02,.4,m)):c;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float line(float x,float w,float aa){float d=abs(fract(x-.5)-.5);return 1.-smoothstep(w,w+aa,d);}
void main(){
 vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p)));
 float lat=asin(clamp(p.y,-1.,1.)),lon=atan(-p.z,p.x),cl=max(cos(lat),.02);
 vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5);
 vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
 float tx=px/.001534; float mag=clamp(1.-tx,0.,1.); /* 0 = photograph is sharp, 1 = far past its detail */
 vec4 n1=fbm(p,260.,11,px); vec4 n0=fbm(p+3.7,34.,4,px);
 vec3 N=normalize(vec3(0.,1.,0.)-p*p.y),E=cross(N,p); /* local north and east */

 /* land and sea: the real mask, its edge broken up by noise once it is enlarged */
 float w0=tap(tWater,uv,gx,gy,mag).r; float edge=4.*w0*(1.-w0);
 float w=w0+n1.x*.55*edge*smoothstep(.2,1.,mag); float q=clamp(tx*.5,.012,.5); float land=1.-smoothstep(.5-q,.5+q,w);

 /* relief */
 float ts=1./4096.; float e0=textureGrad(tElev,uv,gx,gy).r;
 float s2=max(1.,tx)*1.5*ts; float dE=textureGrad(tElev,uv+vec2(s2,0.),gx,gy).r-textureGrad(tElev,uv-vec2(s2,0.),gx,gy).r;
 float dN=textureGrad(tElev,uv+vec2(0.,s2*2.),gx,gy).r-textureGrad(tElev,uv-vec2(0.,s2*2.),gx,gy).r;
 float mount=smoothstep(.12,.55,e0);
 vec3 g=(E*dE/cl+N*dN)*(3.2-1.9*mag); vec3 gd=n1.yzw-p*dot(n1.yzw,p);
 vec3 nL=normalize(p-g-gd*(.0005+.0004*n0.x+.0023*mount)*(.3+.7*mag));

 /* ground colour */
 vec3 day=tap(tDay,uv,gx,gy,mag).rgb;
 float blue=clamp((day.b-max(day.r,day.g)*.92)*9.,0.,1.);
 day=pow(day,vec3(1.2))*.68; vec3 ground=mix(day,vec3(.075,.088,.04),blue);
 float dry=smoothstep(.10,.34,ground.r)*(1.-smoothstep(.55,.8,ground.b));
 float bare=smoothstep(-.1,.45,n1.x+n0.x*.5+mount*.3);
 ground*=1.+n1.x*.55*mag+n0.x*.16;
 ground=mix(ground,ground*vec3(1.35,1.16,.86),bare*mag*.6);
 ground*=mix(vec3(1.),vec3(1.,.93,.77),dry*.85);
 ground=mix(ground,vec3(.62,.64,.66),smoothstep(.62,.8,e0+n1.x*.1*mag)*.55);

 /* people */
 float nl=smoothstep(.16,.95,tap(tLights,uv,gx,gy,mag).r); float nb=textureLod(tLights,uv,3.).r+textureLod(tLights,uv,5.).r;
 float suit=smoothstep(.03,.32,nb)*(1.-dry*.6)*(1.-mount*.7);
 float reach=smoothstep(1.05-uFarm*1.1,1.35-uFarm*1.1,suit+n0.x*.22+.12);
 vec2 pl=vec2(lon*cl,lat); vec2 rg=pl*210.+vec2(n1.x,n1.y*.004)*.55+vec2(n0.x,-n0.x)*1.4; ivec3 ri=ivec3(floor(rg),40); float ra=h13(ri)*1.57;
 vec2 fq=rot(ra)*pl*2300.; float fpx=px*2300.; vec2 id=floor(fq); if(h13(ivec3(id,2))>.45){fq.x*=2.;id=vec2(floor(fq.x)+.0,id.y+7000.);}else if(h13(ivec3(id,4))>.5){fq.y*=3.;id=vec2(id.x+9000.,floor(fq.y));}
 float r1=h13(ivec3(id,7)),r2=h13(ivec3(id,9)); vec3 crop=mix(vec3(.07,.1,.026),vec3(.21,.165,.072),r1*r1); crop=mix(crop,vec3(.12,.085,.05),step(.76,r2)); crop*=.86+.28*h13(ivec3(id,13));
 float fw=clamp(fpx,0.,.5); float hedge=max(line(fq.x,.02,fw*1.5),line(fq.y,.02,fw*1.5))*(1.-smoothstep(.1,.5,fpx));
 crop*=1.-.45*hedge; crop=mix(crop,vec3(.115,.118,.04),smoothstep(.25,1.,fpx));
 ground=mix(ground,crop*(1.+n1.x*.25),reach*.62*uFarm*(1.-dry*.5));

 float bf=17000.; vec2 bq=rot(ra*.6)*pl*bf; float bpx=px*bf; float near=1.-smoothstep(.16,.5,bpx); vec2 bid=floor(bq); float br=h13(ivec3(bid,3));
 float st=max(line(bq.x,.055,bpx*1.2+.01),line(bq.y,.055,bpx*1.2+.01)); float ave=max(line(bq.x*.125,.022,bpx*.2+.004),line(bq.y*.125,.022,bpx*.2+.004))*(1.-smoothstep(1.2,3.6,bpx)); float mid=1.-smoothstep(1.4,4.,bpx);
 float cth=1.02-uCity*.86; float ur=nl+n1.x*.42*mag+(h13(ivec3(floor(bq*.125),17))-.5)*.2*mid; float urban=smoothstep(cth,cth+.3,ur)*step(.01,uCity);
 vec3 block=mix(vec3(.075,.072,.07),vec3(.2,.188,.176),br*br); block=mix(block,vec3(.07,.1,.035),step(.86,h13(ivec3(bid,5))));
 vec3 cityC=mix(vec3(.125,.12,.114)*(1.+n1.x*.5),mix(block,vec3(.04),st),near); cityC=mix(cityC,vec3(.05),ave*.7);
 ground=mix(ground,cityC,urban*.82);

 /* future: solar fields in the deserts */
 vec2 sq=vec2(lon*cl,lat)*150.; vec2 sid=floor(sq); vec2 sf=fract(sq); float son=step(h13(ivec3(sid,21)),uFut*.75)*step(.45,dry)*step(.02,uFut);
 float pan=son*step(.12,sf.x)*step(.12,sf.y); float pf=line(sq.x*16.,.05,px*2400.*1.3)*.5+line(sq.y*16.,.05,px*2400.*1.3)*.5;
 ground=mix(ground,vec3(.018,.026,.055)+pf*.1*(1.-smoothstep(.2,.8,px*2400.)),pan*.9);

 /* sea */
 float shelf=smoothstep(.02,.2,day.g-day.r); vec3 sea=mix(vec3(.004,.013,.032),day*vec3(.30,.34,.34),.55)+vec3(.0,.014,.017)*edge*shelf;
 vec4 wv=fbm(p+vec3(uTime*2e-6),5200.,6,px); vec3 nW=normalize(p-(wv.yzw-p*dot(wv.yzw,p))*.000035);

 /* ice age: sheets over North America and northern Europe, wider sea ice */
 float ld=degrees(lat),lo=degrees(lon); float am=exp(-pow((lo+91.)/37.,4.)),eu=exp(-pow((lo-24.)/33.,4.)),gr=exp(-pow((lo+42.)/21.,2.));
 float south=75.-max(max(am*31.,eu*22.),gr*16.); float iceN=smoothstep(-2.5,2.5,ld+n0.x*8.+n1.x*5.-mix(97.,south,uIce)); float iceS=smoothstep(-2.,2.,-ld+n0.x*4.-mix(94.,61.,uIce));
 float ice=max(iceN,iceS)*step(.01,uIce); vec3 iceC=vec3(.74,.79,.84)*(1.+n1.x*.16);
 vec3 alb=mix(mix(sea,ground,land),iceC,ice); vec3 nn=mix(nW,nL,land); nn=normalize(mix(nn,p,ice*.4));

 vec3 V=normalize(uCam-p); float sd=dot(p,uSun); float dl=max(dot(nn,uSun),0.); float dayA=smoothstep(-.09,.13,sd);
 vec3 sunC=mix(vec3(1.,.48,.22),vec3(1.,.97,.92),smoothstep(-.02,.32,sd));
 vec3 c=alb*(sunC*dl*2.35*dayA+mix(vec3(.05,.075,.12),vec3(.3,.34,.4),mag*.55)*dayA*.9*clamp(sd*2.+.3,.2,1.));
 vec3 H=normalize(V+uSun); float nh=max(dot(nW,H),0.); float sp=(pow(nh,60.)*.09+pow(nh,420.)*.2)*(1.+n0.x*.5)*(1.-land)*(1.-ice); c+=sunC*sp*dayA; c+=alb*vec3(.018,.024,.04)*(1.-dayA)*1.6;

 /* night side */
 float nightA=1.-smoothstep(-.12,.06,sd);
 vec3 fp=p*92.; ivec3 fc=ivec3(floor(fp)); float fh=h13(fc); vec3 fj=vec3(h13(fc+11),h13(fc+23),h13(fc+37))*.5+.25; vec3 fpos=normalize((vec3(fc)+fj)/92.);
 float camps=step(fh,uFire*.26*smoothstep(.0,.22,nb+(1.-dry)*.035*smoothstep(1.05,.3,abs(lat))))*exp(-pow(distance(p,fpos)/max(px*1.25,.00075),2.))*land;
 float fl=.75+.25*sin(uTime*7.+fh*90.); c+=vec3(1.,.36,.09)*camps*fl*(nightA*1.7+.05)*(1.-uElec)*(1.-ice);
 float tw=h13(ivec3(floor(bq*.5),29)); float grid=mix(1.,.16+ave*1.5+pow(tw,5.)*2.2*(1.-near),mid)+near*(st*1.1+step(.86,br)*.6); float lit=smoothstep(1.03-uElec*.98,1.18-uElec*.72,nl+n1.x*.4*mag+.02)*step(.004,uElec);
 vec3 lampC=mix(vec3(1.,.56,.21),vec3(.92,.93,.95),uFut*.75+.12*uNet);
 float glowN=pow(nl,2.1)*1.35+nl*.12; c+=lampC*lit*glowN*grid*nightA*(.35+.65*uElec)*(1.-ice);
 float grow=smoothstep(1.-uFut*.8,1.35-uFut*.8,suit*.75+n0.x*.3+.1)*land*uFut; float gl=max(line(fq.x*.05,.012,px*130.*1.4),line(fq.y*.05,.012,px*130.*1.4));
 c+=vec3(.85,.88,.92)*grow*(.05+.5*gl)*nightA;
 /* future: sea cities along the shelves */
 vec3 op=p*70.; ivec3 oc=ivec3(floor(op)); vec3 oj=normalize((vec3(oc)+.5)/70.); float oh=h13(oc+5); float od=distance(p,oj)/.0032;
 float osea=step(oh,uFut*.09)*(1.-land)*step(.004,uFut); float hexr=smoothstep(1.,.92,od)*(.35+.65*smoothstep(.07,.0,abs(fract(od*4.)-.5)-.35)); c=mix(c,vec3(.45,.44,.42)*(dl*2.6*dayA+.02)+vec3(.95,.9,.8)*nightA*.7,osea*hexr*.9);

 /* industrial haze */
 c=mix(c,vec3(.36,.31,.25)*dayA*max(sd,.0)*1.5,clamp(nb*.8,0.,1.)*uInd*.16*land);
 /* air between the eye and the ground */
 float vd=max(dot(p,V),0.); float air=pow(1.-vd,3.2); float alt=length(uCam)-1.; float ha=smoothstep(.0,.35,alt);
 c=mix(c,vec3(.24,.45,.85)*max(sd+.12,0.)*1.25,clamp(air*(.3+.4*ha)+.02,0.,.8)*dayA);
 c+=vec3(1.,.36,.12)*exp(-pow((sd-.015)/.055,2.))*air*.35;
 /* the ripple of a new discovery */
 if(uPulse.w>0.){float a=acos(clamp(dot(p,uPulse.xyz),-1.,1.)); float t=uPulse.w; c+=vec3(.93,.9,.84)*(exp(-pow((a-t*1.5)/.013,2.))*.75+exp(-pow(a/.03,2.))*.9)*(1.-t);}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export const CLOUD_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vW; 
uniform sampler2D tClouds; uniform vec3 uSun; uniform float uFade,uTime;
${NOISE}
void main(){ vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p)));
 vec2 uv=vec2(atan(-p.z,p.x)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5); vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
 float mag=clamp(1.-px/.001534,0.,1.); float c=textureGrad(tClouds,uv,gx,gy).r; vec4 n=fbm(p+vec3(uTime*4e-6,0.,0.),180.,7,px);
 float a=smoothstep(.1,.95,c*1.35+n.x*(.12+.75*mag)*smoothstep(0.,.35,c)); vec3 nn=normalize(p-(n.yzw-p*dot(n.yzw,p))*.0011*mag);
 float sd=dot(p,uSun); float d=smoothstep(-.1,.16,sd); vec3 col=mix(vec3(1.,.5,.27),vec3(1.),smoothstep(-.02,.28,sd))*(max(dot(nn,uSun),0.)*1.45+.1)*d+vec3(.006,.008,.012);
 gl_FragColor=vec4(col,a*.93*uFade);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export const AIR_FRAG = /* glsl */ `
precision highp float; in vec3 vP; in vec3 vW;  uniform vec3 uSun,uCam;
void main(){ vec3 d=normalize(vW-uCam); float t=max(-dot(uCam,d),0.); vec3 c=uCam+d*t; float b=length(c); vec3 n=c/b; float sd=dot(n,uSun);
 float dens=exp(-max(b-1.,0.)/.0075); float lit=smoothstep(-.28,.22,sd);
 vec3 col=mix(vec3(1.,.42,.16),vec3(.27,.52,1.),smoothstep(-.12,.2,sd)); float fwd=pow(max(dot(d,uSun),0.),18.);
 gl_FragColor=vec4(col*(1.+fwd*2.5),dens*lit*.95);
 #include <colorspace_fragment>
}`;

export const PLANET_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vL;
uniform vec3 uA,uB,uC; uniform float uBands,uAmt; uniform int uKind;
${NOISE}
void main(){ vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p))); vec4 n=fbm(p*vec3(1.,uBands>0.?3.:1.,1.),uBands>0.?3.:4.,8,px); vec3 c;
 if(uBands>0.){float b=sin((p.y+n.x*.05)*uBands+n.x*1.4);c=mix(uA,uB,b*.5+.5);c=mix(c,uC,smoothstep(.35,.8,n.x));}
 else c=mix(uA,uB,smoothstep(-.35,.45,n.x));
 vec3 N=normalize(p-(n.yzw-p*dot(n.yzw,p))*(uBands>0.?0.:.035)); vec3 L=normalize(vL);
 if(uKind==1){for(int i=0;i<3;i++){float f=5.*pow(2.3,float(i));vec3 q=p*f;ivec3 cc=ivec3(floor(q));for(int k=0;k<8;k++){ivec3 z=cc+ivec3(k&1,(k>>1)&1,(k>>2)&1)-ivec3(step(fract(q),vec3(.5)));vec3 ctr=(vec3(z)+.2+.6*vec3(h13(z),h13(z+9),h13(z+31)));float r=.18+.3*h13(z+50);float dd=distance(q,ctr)/r;float w=step(h13(z+70),.55);c*=1.+w*(smoothstep(1.,.86,dd)*-.16+exp(-pow((dd-1.)/.12,2.))*.24);}}
  c=mix(c,uC,smoothstep(.12,.5,n.x)*.7);}
 if(uKind==2){float w=smoothstep(.02,.1,-n.x+uAmt*.32-.22)*uAmt; vec3 gr=mix(vec3(.09,.16,.05),vec3(.34,.24,.12),smoothstep(-.1,.4,n.x)); c=mix(c,gr,uAmt*.85); c=mix(c,vec3(.015,.05,.11),w); c=mix(c,vec3(.85),smoothstep(.86,.93,abs(p.y)+n.x*.05));}
 float d=max(dot(N,L),0.); vec3 col=c*(d*2.6+.012);
 if(uKind==1&&uAmt>0.){vec3 q=p*34.;ivec3 z=ivec3(floor(q));vec3 ctr=normalize((vec3(z)+.5)/34.);float on=step(h13(z+3),.13*uAmt);col+=vec3(1.,.85,.62)*on*exp(-pow(distance(p,ctr)/max(px*1.3,.0035),2.))*(1.-smoothstep(-.05,.15,dot(p,L)))*1.6;}
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export const SUN_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vW;  uniform float uTime; uniform vec3 uCam;
${NOISE}
void main(){vec3 p=normalize(vP);float px=max(length(dFdx(p)),length(dFdy(p)));vec4 n=fbm(p+uTime*.004,7.,7,px);float m=max(dot(p,normalize(uCam-vW)),0.);vec3 c=mix(vec3(1.,.42,.09),vec3(1.,.9,.66),clamp(m*.9+n.x*.35,0.,1.));gl_FragColor=vec4(c*(.55+.6*m),1.);
 #include <colorspace_fragment>
}`;

export const PLANET_VERT = /* glsl */ `
out vec3 vP; out vec3 vL; uniform vec3 uSunPos;
void main(){ vP=position; vec4 w=modelMatrix*vec4(position,1.); vL=transpose(mat3(modelMatrix))*(uSunPos-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`;
