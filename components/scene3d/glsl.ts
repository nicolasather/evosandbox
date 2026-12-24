/* THE THREE PROGRAMS of the living background. It is a line drawing that happens to be three-dimensional: thin strokes on the player's page,
   a sky like an old star chart, and nothing filled in but the faintest tone, so that what is in front hides what is behind.
     SKY      the page itself: rings about the sun, planets on them, stars, cloud strokes
     FILL     the bodies: almost the colour of the page. What is drawn ON a surface (contours, waves, windows, hatching) is drawn here
     STROKE   the lines (lines.ts): each one a strip as wide as the pen, soft at its edges, so nothing is ever stepped or blocky */

const HASH = /* glsl */ `float h1(float x){return fract(sin(x*127.1)*43758.5453);} float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}`;

/** the colour of the page at a point of the picture: what is far away dissolves into it */
const PAGE = /* glsl */ `uniform vec2 uRes; uniform vec3 uPaper,uInk,uAcc,uSkyTop,uSkyLow; uniform float uWash,uTime,uNight,uPx;
vec3 page(vec2 u){float lo=exp(-pow((u.y-.5)*3.1,2.));vec3 t=mix(uSkyLow,uSkyTop,smoothstep(.42,1.,u.y));float dark=step(dot(uPaper,vec3(.333)),.5);vec3 c=mix(uPaper,t,uWash*mix(1.,.62,dark)*smoothstep(-.1,.75,u.y));return mix(c,mix(uPaper,uSkyLow,.5),lo*uWash*.9);}
float aa(float d,float w){return 1.-smoothstep(w-.6,w+.6,d);} /* a line w wide at the distance d, both in points of the picture */`;

/* how a thing is put into the place, and how its limbs, leaves and flames move */
const POSE = /* glsl */ `in vec4 limb,iPlace,iTurn; in vec3 iTint; uniform float uWind; uniform mat4 projectionMatrix,viewMatrix;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 pose(vec3 l,inout vec3 m,inout vec3 m2,float mk,float hub){float kind=floor(limb.x+.001),ph=fract(limb.x+.001)*1.1111,go=iTurn.z,t=uTime+iTurn.y*7.;
 if(mk>25.5&&mk<26.5){ // a wisp of smoke: x drift, z how high, w how wide
  float u=l.z,s=hub+iTurn.y*9.;vec3 p=iPlace.xyz;p.x+=(sin(u*6.4-uTime*.8+s*2.1)*(.2+u*2.3)+sin(u*14.-uTime*1.35+s*3.7)*.75*u+(fract(s*.37)-.5)*(.6+u*2.6))*iPlace.w+iTurn.x*u*u*uWind;p.z+=iTurn.z*pow(u,.86)*(.82+.3*fract(s*.61));return p;}
 if(kind==1.){float a=(go>.01?sin((t*go*2.2+ph)*6.2832)*min(.62,.3+go*.16):0.);l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;m2.yz=rot(a)*m2.yz;}
 else if(kind==2.){float a=go>.01?sin(t*go*4.4*3.1416)*.05:-.55*smoothstep(.35,.8,sin(t*.23+iTurn.y*9.))+.05*sin(t*1.7);l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;m2.yz=rot(a)*m2.yz;}
 else if(kind==3.){float a=sin(t*2.1+l.z)*.35;l.xy=rot(a)*(l.xy-limb.yz)+limb.yz;}
 else if(kind==4.){float s=ph>.4?1.:-1.;float beat=sin(t*(6.+go*3.))*smoothstep(-.6,.3,sin(t*.7));float a=s*(.12+beat*.75);l.xz=rot(a)*(l.xz-limb.yw)+limb.yw;}
 else if(kind==5.){float a=-t*go*2.6;l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;m2.yz=rot(a)*m2.yz;}
 else if(kind==6.){float a=.28*sin(t*1.9)-.12;l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;m2.yz=rot(a)*m2.yz;}
 if(mk>7.5&&mk<8.5){float a=uTime*(.5+iTurn.y*.3)+iTurn.y*6.;mat2 r=rot(a);l.xz=r*(l.xz-vec2(0.,hub))+vec2(0.,hub);m.xz=r*m.xz;m2.xz=r*m2.xz;}
 if(mk>4.5&&mk<5.5){float w=l.z*.5;l.x+=sin(uTime*9.+l.z*5.+iTurn.y*20.)*.12*w;l.y+=cos(uTime*7.+l.z*4.)*.1*w;l.z*=1.+.22*sin(uTime*11.+iTurn.y*30.+l.x*6.);}
 vec3 q=l*iPlace.w;q.z*=iTurn.w;m.z/=max(iTurn.w,.01);m2.z/=max(iTurn.w,.01);
 q.z+=go>.01&&mk<20.5?abs(sin(t*go*2.2*6.2832))*.03*iPlace.w:0.;
 mat2 y=rot(iTurn.x);q.xy=y*q.xy;m.xy=y*m.xy;m2.xy=y*m2.xy;vec3 p=iPlace.xyz+q;
 float sway=mk>21.5&&mk<22.5?1.:mk>6.5&&mk<7.5?.22:0.;if(sway>0.){float g=sin(uTime*1.15+iPlace.x*.21+iPlace.y*.13)+.45*sin(uTime*3.1+iPlace.x*.9+q.z*2.);p.x+=g*sway*uWind*.16*q.z*(sway>.5?1.:.55);p.y+=cos(uTime*.9+iPlace.x*.4)*sway*.05*q.z;}
 return p;}`;

export const FILL_VERT = /* glsl */ `precision highp float; in vec3 position,normal,tint,mat; uniform float uTime; ${POSE}
out vec3 vN,vC,vP,vL,vF; flat out vec2 vS;
void main(){vec3 m=normal,m2=m;vF=normal;vec3 p=pose(position,m,m2,mat.x,mat.y);vL=position*iPlace.w;vN=normalize(m);vC=(mat.x>20.5&&mat.x<21.5)||(mat.x>23.5&&mat.x<24.5)?iTint:tint;vP=p;vS=vec2(mat.x,iTurn.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

export const FILL_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vN,vC,vP,vL,vF; flat in vec2 vS; out vec4 o;
uniform vec3 uKey,uEye; uniform vec4 uFire[3],uPave,uB; uniform vec3 uFireCol[3]; uniform float uFog,uDraw; uniform vec4 uA; /* line, tone, own colour, hatching */
${HASH}${PAGE}
/* lines at every whole x, w points wide, never closer than about nine points: the finer ones fade before they would run together */
float rows(float x,float w){float f=max(fwidth(x),1e-6),l=log2(f*9.*uPx),k=max(floor(l),0.),b=l>0.?fract(l):0.;float a=exp2(k),c=a*2.;float p=aa(abs(fract(x/a+.5)-.5)*a/f,w*uPx),q=aa(abs(fract(x/c+.5)-.5)*c/f,w*uPx);return max(q,p*(1.-b));}
void main(){float k=vS.x,d=length(uEye-vP);vec3 N=normalize(vN),V=normalize(uEye-vP);if(dot(N,V)<0.)N=-N;vec2 u=gl_FragCoord.xy/uRes;vec3 pg=page(u);float light=step(.5,dot(uPaper,vec3(.333)));
 float lit=dot(N,uKey)*.5+.5,near=1.-smoothstep(.25,1.15,d/uFog);vec3 c=mix(pg,uInk,uA.y*mix(lit*lit,1.05-lit,light));c=mix(c,mix(uPaper,vC,light>.5?.75:.6)*(light>.5?1.:.35+.65*lit),uA.z*near);
 float pen=0.,warm=0.; /* what is drawn on the surface, and what shines */
 if(k==1.||k==2.||k==3.){vec2 w=abs(vF.x)>abs(vF.y)?vL.yz:vL.xz,s=k==1.?vec2(1.7,1.9):k==2.?vec2(1.25,1.5):vec2(1.,1.35),g=w/s+vec2(.5,.12),f=fract(g),e=k==3.?vec2(.07,.06):vec2(.27,.24);vec2 q=(abs(f-.5)-(.5-e))*s;float r=max(q.x,q.y),fw=max(fwidth(w.x)+fwidth(w.y),1e-4),face=step(abs(N.z),.5)*step(.9,w.y),big=smoothstep(.12,.03,fw);
  pen=aa(abs(r)/fw*2.,.55*uPx)*face*big*.75;if(k<3.)pen=max(pen,aa(abs(f.x-.5)*s.x/fw*2.,.4*uPx)*step(r,0.)*face*big*.4);float on=step(.6,h2(floor(g)+vS.y*31.+floor(uTime*.015+vS.y)))*uNight;warm=step(r,0.)*face*on*.6*(1.-smoothstep(.1,.5,fw)*.6);}
 else if(k==30.){ /* water: strokes that come and go, closer together the farther off they lie */
  float y=230./vP.y+sin(vP.x*.35+uTime*.35)*.10+sin(vP.x*.13-uTime*.22)*.16,i=floor(y),fy=fwidth(y),dash=n2(vec2(vP.x*(.16+2./vP.y)+uTime*(.18+.1*h1(i)),i*7.3));pen=aa(abs(fract(y)-.5)/fy,.55*uPx)*smoothstep(.55,.72,dash)*(1.-smoothstep(.12,.3,fy))*.8;c=mix(c,pg,.6);}
 else if(k==40.){ /* the land: lines of equal height, as on a map, over the plain a very quiet version of them */
  float h=vP.z,flat_=1.-smoothstep(1.,4.,h);pen=rows(h*.62,.5)*(1.-flat_)*.42+rows((h*.8+fb(vP.xy*.085)*3.4)*1.7,.45)*flat_*.12;c=mix(c,pg,.5);
  /* near by one sees how it lies: close lines of height, so that a bank or a hollow shows as a bundle of them, strokes on the side away from the light, and here and there a scratch in the soil */
  float by=(1.-smoothstep(34.,78.,vP.y))*flat_,tilt=smoothstep(.02,.34,1.-N.z*N.z),wob=(fb(vP.xy*.7)-.5)*.16;pen=max(pen,rows((h+wob)*9.,.45)*by*mix(.28,.7,tilt));
  float sh2=smoothstep(.0,.2,-dot(N.xy,normalize(uKey.xy)))*tilt;pen=max(pen,rows((vP.x*.8+vP.y*.45+wob)*5.,.42)*sh2*by*.6);c=mix(c,uInk,by*tilt*sh2*.05);
  float gr=n2(vec2(vP.x*.9,vP.y*1.6)+31.),dash=smoothstep(.6,.68,n2(vec2(vP.x*2.1,vP.y*7.)));pen=max(pen,rows(vP.y*6.+wob*9.,.42)*dash*smoothstep(.56,.72,gr)*by*.42);
  if(uPave.x>0.){float on=(uPave.z<0.?smoothstep(-.2,.2,abs(vP.x-uPave.y)+uPave.z):smoothstep(.5,0.,abs(vP.x-uPave.y)-uPave.z))*smoothstep(.5,0.,vP.y-uPave.w)*smoothstep(-.7,-.5,vP.z);vec2 g=vP.xy/uPave.x*vec2(1.,1.35);float row=floor(g.y);vec2 fw=max(fwidth(g),vec2(1e-4));g.x=g.x*(.8+.5*h1(row*1.7))+h1(row)*7.;vec2 f=abs(fract(g)-.5);float gap=max(aa((.5-f.x)/fw.x,.45*uPx),aa((.5-f.y)/fw.y,.45*uPx));pen=mix(pen,gap*.38*(1.-smoothstep(.1,.35,max(fw.x,fw.y))),on);}}
 if(k==7.){ /* leaves: small loops of the pen */vec2 q=vec2(vL.x+vL.y*.6,vL.z*1.3+vL.y*.35)*2.6;float n=n2(q)+.5*n2(q*2.1+9.),f=max(fwidth(n),1e-5);pen=max(pen,aa(abs(n-.82)/f,.42*uPx)*(.35+.4*(1.-lit))*(1.-smoothstep(.12,.4,f)));}
 if(k==4.)warm=.25+.6*uNight; if(k==5.)warm=.3; if(k==25.)warm=1.; if(k==6.)warm=.5; if(k==10.)warm=.25+.5*step(.35,h1(floor(uTime*1.3+vS.y*9.)));
 if(k<20.5&&k!=5.&&k!=7.||k==21.){ /* the shade is hatched: strokes that lie on the thing itself and keep their distance on the page */
  float sh=smoothstep(.5,.2,lit);if(sh>0.&&uA.w>0.){float x=dot(vL,vec3(.62,.41,.67))*6.;pen=max(pen,rows(x,.42)*sh*uA.w*near);}}
 vec3 ink=uInk;for(int i=0;i<3;i++){vec3 L=uFire[i].xyz-vP;float q=dot(L,L),g=(.45+.55*max(dot(N,L/sqrt(q)),0.))/(1.+q/max(uFire[i].w*.5,.01));c+=uFireCol[i]*g*mix(.16,.05,light);ink=mix(ink,uFireCol[i]/max(uFire[i].w/9.,.5),min(.7,g*1.1));}
 c=mix(c,ink,clamp(pen*uA.x,0.,1.));c=mix(c,mix(uAcc,uInk,.22),warm*.72);
 float fog=1.-exp(-pow(d/uFog,1.5));c=mix(c,pg,clamp(fog*(k==40.||k==30.?1.:.92),0.,1.));c=mix(pg,c,smoothstep(0.,.25,uDraw*1.35-d/420.));
 if(uB.y>1.5){float b=uB.y;c=floor(c*b+.5)/b;}
 o=vec4(c,1.);}`;

export const STROKE_VERT = /* glsl */ `precision highp float; in vec3 aA,aB,kind; in vec4 nA,nB,corner; uniform float uTime; ${POSE}
uniform vec2 uRes; uniform float uPx,uFog,uDraw,uNight; uniform vec3 uEye,uKey,uInk,uAcc,uPaper; uniform vec4 uFire[3],uB; /* pen, steps, wobble, glow */ uniform vec3 uFireCol[3]; uniform vec4 uA;
out vec3 vD; /* across, half width, along */ out vec4 vCol; flat out vec2 vR; out float vFar;
void main(){vec3 a1=nA.xyz,b1=nB.xyz,a2=a1,b2=b1;vec3 A=pose(aA,a1,b1,kind.x,kind.y),B=pose(aB,a2,b2,kind.x,kind.y);
 vec3 V=uEye-(A+B)*.5;float d=length(V);V/=d;float fa=dot(a1,V),fb_=dot(b1,V);bool turn=fa*fb_<=0.;
 gl_Position=vec4(2.,2.,2.,1.);vD=vec3(0.);vCol=vec4(0.);vR=vec2(0.);vFar=0.;if(kind.z<.5&&!turn)return;
 mat4 M=projectionMatrix*viewMatrix;vec4 a=M*vec4(A,1.),b=M*vec4(B,1.);if(a.w<1.1&&b.w<1.1)return;if(a.w<1.1)a=mix(a,b,(1.1-a.w)/(b.w-a.w));if(b.w<1.1)b=mix(b,a,(1.1-b.w)/(a.w-b.w));
 vec2 half_=uRes*.5,p=a.xy/a.w*half_,q=b.xy/b.w*half_,t=q-p;float L=length(t);if(L<.35*uPx&&kind.x<25.)return;t=L>1e-4?t/L:vec2(1.,0.);
 float weight=(turn?1.2:.78)*mix(1.45,.72,smoothstep(14.,95.,d));if(kind.x>21.5&&kind.x<22.5)weight*=.8;float w=uB.x*.5*uPx*weight,thin=min(1.,w/(.5*uPx));w=max(w,.5*uPx);
 float reach=w+uPx*(1.+uB.w*7.)+uB.z*uPx;vec2 off=vec2(-t.y,t.x)*corner.y*reach+t*(corner.x*2.-1.)*w*.6;vec4 e=corner.x>.5?b:a;e.xy+=off/half_*e.w;e.z-=.0006*e.w;gl_Position=e;
 vD=vec3(corner.y*reach,w,corner.x*length(aB-aA)*iPlace.w*3.+corner.z*40.);vR=vec2(corner.z,L/uPx);
 float lit=dot(normalize(a1+b1+vec3(0.,0.,.001)),uKey)*.5+.5,far=exp(-pow(d/uFog,1.35)),al=thin*mix(.2,1.,far)*mix(.62,1.,lit)*(turn?1.:.82);if(kind.x>21.5&&kind.x<22.5)al*=mix(.7,.3,smoothstep(20.,60.,d));if(kind.x>39.5&&kind.x<40.5)al*=.55;
 vec3 c=uInk;for(int i=0;i<3;i++){vec3 F=uFire[i].xyz-(A+B)*.5;float g=1./(1.+dot(F,F)/max(uFire[i].w*.6,.01));c=mix(c,uFireCol[i]/max(uFire[i].w/9.,.5),min(.85,g*1.3));al=min(1.,al*(1.+g*.6));}
 if(kind.x>4.5&&kind.x<5.5)c=mix(uAcc,vec3(1.,.72,.3),.35); if(kind.x>3.5&&kind.x<4.5)c=mix(c,uAcc,uNight);
 if(kind.x>25.5&&kind.x<26.5){float u=mix(aA.z,aB.z,corner.x);al=.8*smoothstep(0.,.1,u)*pow(1.-u,1.15)*mix(.4,1.,far);c=mix(c,uInk,smoothstep(.0,.3,u));}
 vFar=d;vCol=vec4(c,al);}`;

export const STROKE_FRAG = /* glsl */ `precision highp float; in vec3 vD; in vec4 vCol; flat in vec2 vR; in float vFar; out vec4 o;
uniform vec3 uAcc; uniform vec4 uA,uB; uniform vec2 uRes; uniform float uPx,uDuo,uDraw,uVeil;
${HASH}
void main(){float s=vD.z;float bend=(n2(vec2(s*.55,vR.x*50.))-.5)*2.*uB.z*uPx*smoothstep(14.,60.,vR.y);float d=abs(vD.x-bend),press=.82+.36*n2(vec2(s*.8+9.,vR.x*31.));float w=vD.y*press,l=1.-smoothstep(w-.5*uPx,w+.6*uPx,d);
 float a=l;if(uB.w>0.)a=max(a,exp(-max(d-w,0.)/(uPx*2.4))*.34*min(1.,uB.w));
 vec2 u=gl_FragCoord.xy/uRes;a*=1.-uVeil*(1.-smoothstep(.0,.6,length((u-vec2(.56,.46))*vec2(1.,1.3))));
 a*=smoothstep(0.,.2,uDraw*1.5-vFar/330.-vR.x*.22);
 vec3 c=mix(vCol.rgb,mix(uAcc,vec3(1.,.28,.72),smoothstep(.35,.65,n2(vec2(u.x*2.6+vFar*.05,vFar*.04)))),uDuo);
 o=vec4(c,a*vCol.a*uA.x);if(o.a<.004)discard;}`;

export const SKY_VERT = /* glsl */ `in vec3 position; void main(){gl_Position=vec4(position.xy,1.,1.);}`;
export const SKY_FRAG = /* glsl */ `precision highp float; out vec4 o; uniform mat4 uInv; uniform vec3 uEye,uSun; uniform vec4 uCloud,uA,uB; uniform float uSunSize,uDuo,uDraw;
${HASH}${PAGE}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/dot(r,r),0.,1.));}
void main(){vec2 u=gl_FragCoord.xy/uRes;vec4 q=uInv*vec4(u*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);vec3 c=page(u);float y=max(d.z,0.),up=smoothstep(.0,.07,d.z),W=uPx*uB.x;
 /* about the sun: rings, a wheel of rays, a scale of degrees, and planets that go round */
 vec3 X=normalize(cross(uSun,vec3(0.,0.,1.))),Y=cross(X,uSun);vec2 s=vec2(dot(d,X),dot(d,Y));float th=length(s),fw=max(fwidth(th),1e-5),ph=atan(s.y,s.x),ahead=step(0.,dot(d,uSun));float pen=0.,acc=0.;
 float R=uSunSize;pen=max(pen,aa(abs(th-R)/fw,.55*W)*.95);pen=max(pen,aa(abs(th-R*1.32)/fw,.3*W)*.4);
 float ray=fract(ph*24./6.28318+uTime*.012),long_=step(.5,fract(ph*12./6.28318+uTime*.006));pen=max(pen,aa(abs(ray-.5)*6.28318/24.*th/fw,.32*W)*step(R*1.62,th)*step(th,R*mix(2.05,2.7,long_))*.6*(1.-uNight*.65));
 if(uNight>.5){/* the moon: its dark side is hatched */float in_=step(th,R),side=smoothstep(-.1,.25,(s.x*.8-s.y*.35)/R+.12);pen=max(pen,aa(abs(fract((s.x+s.y)/(fw*7.*uPx))-.5)*7.*uPx,.35*W)*in_*side*.45);c=mix(c,uInk,in_*(1.-side)*.13);}
 else c=mix(c,uAcc,step(th,R)*.16);
 for(int i=0;i<6;i++){float r=R*2.9+.10*float(i)+.017*float(i*i),k=float(i);vec2 e=vec2(1.,.93+.012*k);float t2=length(s/e),f2=max(fwidth(t2),1e-5);pen=max(pen,aa(abs(t2-r)/f2,.36*W)*(.6-.05*k));
  float a=k*2.4+.7+uTime*(.021/(1.+k*.6))*(mod(k,2.)<.5?1.:-1.);vec2 at=vec2(cos(a),sin(a))*r*e;float z=length(s-at),pr=.0062+.0044*h1(k*3.1);acc=max(acc,(i==2?1.:0.)*step(z,pr));pen=max(pen,aa(abs(z-pr)/fw,.4*W)*.8);c=mix(c,page(u),step(z,pr)*.9);
  if(i==3||i==5){vec2 v=s-at;v=mat2(.94,.34,-.34,.94)*v;float g=length(v*vec2(1.,3.4)),fg=max(fwidth(g),1e-5);pen=max(pen,aa(abs(g-pr*2.15)/fg,.35*W)*.7*step(0.,max(pr*.9-abs(v.x)*0.,abs(v.y)*0.+step(v.y,0.)+step(pr,z)-.5)));}}
 float rr=R*2.9+.352+.10;float tick=fract(ph*120./6.28318),big=step(.9,fract(ph*12./6.28318+.05));pen=max(pen,aa(abs(tick-.5)*6.28318/120.*th/fw,.3*W)*step(rr,th)*step(th,rr+.012+.012*big)*.3);
 pen*=ahead*smoothstep(-.005,.03,d.z);
 /* stars: points, a few with four arms; here and there they are joined into figures */
 float turn=uTime*.0016;vec2 g=vec2(atan(d.x,d.y)+turn,asin(d.z));float st=0.;float F=max(fwidth(g.y),1e-5);
 for(int k=0;k<2;k++){float z=k==0?34.:11.;vec2 p=g*z,i=floor(p);float r=h2(i+float(k)*71.);if(r>(k==0?.55:.5)){vec2 at=i+.2+.6*vec2(h2(i+3.1),h2(i+7.7));vec2 v=(p-at)/z/F;float tw=.55+.45*sin(uTime*(.5+r*1.7)+r*400.),l=length(v)/uPx;if(k==0)st=max(st,smoothstep(1.5,.4,l)*(.35+.65*h2(i+9.))*tw);else{float arm=max(smoothstep(.8,.1,abs(v.x)/uPx)*smoothstep(7.5,0.,abs(v.y)/uPx),smoothstep(.8,.1,abs(v.y)/uPx)*smoothstep(7.5,0.,abs(v.x)/uPx));st=max(st,max(arm,smoothstep(1.6,.4,l))*tw);}}}
 {float z=8.5;vec2 p=g*z,i=floor(p);float m=1e3;for(int x=-1;x<=1;x++)for(int w=-1;w<=1;w++){vec2 a=i+vec2(x,w);if(n2(a*.34+40.)<.56)continue;vec2 pa=a+.15+.7*vec2(h2(a+1.3),h2(a+5.9));for(int e=0;e<2;e++){vec2 b=a+(e==0?vec2(1.,0.):vec2(0.,1.));if(h2(a*1.7+float(e)*13.)<.42||n2(b*.34+40.)<.56)continue;vec2 pb=b+.15+.7*vec2(h2(b+1.3),h2(b+5.9));float l=seg(p,pa,pb)/z/F;m=min(m,l);}float dot_=length(p-pa)/z/F;st=max(st,smoothstep(2.1*uPx,.7*uPx,dot_)*.8);}st=max(st,aa(m,.35*W)*.34);}
 st*=up*mix(.62,1.,clamp(uCloud.z,0.,1.));
 /* a shooting star, now and then */{float n=floor(uTime/19.),f=fract(uTime/19.)*19.;vec2 a=vec2(-.5+h1(n)*.9,.16+.16*h1(n+5.)),v=normalize(vec2(h1(n+9.)>.5?1.:-1.,-.32));vec2 G=vec2(atan(d.x,d.y),asin(d.z));float go=f*.55;if(f<1.1){float l=seg(G,a+v*max(0.,go-.16),a+v*go)/F;st=max(st,aa(l,.5*W)*sin(f/1.1*3.1416)*up);}}
 pen=max(pen,st*.95);
 /* clouds: a few strokes along their edges */
 float Lx=d.x/(y+.16),D=d.y/(y+.16),n=fb(vec2(Lx*.9+uTime*uCloud.y,D*1.7))*.75+fb(vec2(Lx*2.1+uTime*uCloud.y*1.6,D*3.6+4.))*.3,nf=max(fwidth(n),1e-5);float cl=0.;for(int i=0;i<3;i++)cl=max(cl,aa(abs(n-(.6-.1*uCloud.x+.045*float(i)))/nf,.32*W)*(.42-.11*float(i)));pen=max(pen,cl*up*smoothstep(.02,.1,y)*(1.-smoothstep(.02,.06,nf*4.))*min(1.,uCloud.x*1.4)*(.35+.65*n2(vec2(Lx*3.,D*2.+7.))));
 /* northern lights: curtains of fine upright strokes */
 if(uCloud.w>0.){float a=sin(d.x*6.+uTime*.1+n*4.)*.5+.5,k=d.x*95.+sin(d.x*9.+uTime*.2)*3.,f=max(fwidth(k),1e-5);float hem=.06+.05*sin(d.x*7.+uTime*.13)+.02*sin(d.x*19.-uTime*.2);float v=aa(abs(fract(k)-.5)/f,.5*W)*pow(a,2.)*smoothstep(hem,hem+.012,y)*(1.-smoothstep(hem+.05,hem+.2+.09*h1(floor(k)),y))*uCloud.w;c=mix(c,mix(vec3(.25,.85,.6),vec3(.5,.35,.9),smoothstep(.1,.35,y)),v*.5*(.6+.4*sin(k*.7+uTime*1.3)));}
 vec3 ink=mix(uInk,mix(uAcc,vec3(1.,.28,.72),n2(u*3.)),uDuo);c=mix(c,ink,clamp(pen,0.,1.)*uA.x*smoothstep(0.,.3,uDraw));c=mix(c,uAcc,acc*.8*ahead*up);
 if(uB.y>1.5){float b=uB.y;c=floor(c*b+.5)/b;}
 o=vec4(c,1.);}`;
