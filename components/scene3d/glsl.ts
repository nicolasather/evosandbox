/* THE TWO PROGRAMS of the living background. The first lays down light, colour, distance and the way every surface faces. The second reads
   that and DRAWS it: a line wherever a form ends, strokes in the shade, the paper showing through, in the colours of the player's theme.
   That is how a real 3D place still looks as if it belonged to the same book as the drawings of the finds. */

const HASH = /* glsl */ `float h1(float x){return fract(sin(x*127.1)*43758.5453);} float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}`;

/** iPlace: where it stands, and its size. iTurn: which way it faces, its own moment, how fast it walks (0 = stands), how tall it is drawn. */
export const VERT = /* glsl */ `precision highp float;
in vec3 tint,mat; in vec4 limb,iPlace,iTurn; in vec3 iTint; uniform float uTime,uWind; uniform mat4 uSunM; out vec3 vN,vC,vP,vL,vF; out vec4 vQ; flat out vec3 vS; 
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){vec3 l=position,m=normal;float kind=floor(limb.x+.001),ph=fract(limb.x+.001)*1.1111,go=iTurn.z,t=uTime+iTurn.y*7.;
 if(kind==1.){float a=(go>.01?sin((t*go*2.2+ph)*6.2832)*min(.62,.3+go*.16):0.);l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;}
 else if(kind==2.){float a=go>.01?sin(t*go*4.4*3.1416)*.05:-.55*smoothstep(.35,.8,sin(t*.23+iTurn.y*9.))+.05*sin(t*1.7);l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;}
 else if(kind==3.){float a=sin(t*2.1+l.z)*.35;l.xy=rot(a)*(l.xy-limb.yz)+limb.yz;}
 else if(kind==4.){float s=ph>.4?1.:-1.;float beat=sin(t*(6.+go*3.))*smoothstep(-.6,.3,sin(t*.7));float a=s*(.12+beat*.75);l.xz=rot(a)*(l.xz-limb.yw)+limb.yw;}
 else if(kind==5.){float a=-t*go*2.6;l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;}
 else if(kind==6.){float a=.28*sin(t*1.9)-.12;l.yz=rot(a)*(l.yz-limb.zw)+limb.zw;m.yz=rot(a)*m.yz;}
 if(mat.x>7.5&&mat.x<8.5){float a=uTime*(.5+iTurn.y*.3)+iTurn.y*6.;l.xz=rot(a)*(l.xz-vec2(0.,mat.y))+vec2(0.,mat.y);}
 if(mat.x>4.5&&mat.x<5.5){float w=l.z*.5;l.x+=sin(uTime*9.+l.z*5.+iTurn.y*20.)*.12*w;l.y+=cos(uTime*7.+l.z*4.)*.1*w;l.z*=1.+.22*sin(uTime*11.+iTurn.y*30.+l.x*6.);}
 vL=l*iPlace.w; vec3 q=vL; q.z*=iTurn.w; m.z/=max(iTurn.w,.01);
 float bob=go>.01&&mat.x<20.5?abs(sin(t*go*2.2*6.2832))*.03*iPlace.w:0.; q.z+=bob;
 vF=m; q.xy=rot(iTurn.x)*q.xy; m.xy=rot(iTurn.x)*m.xy; vec3 p=iPlace.xyz+q;
 float sway=mat.x>21.5&&mat.x<22.5?1.:mat.x>6.5&&mat.x<7.5?.22:0.; if(sway>0.){float g=sin(uTime*1.15+iPlace.x*.21+iPlace.y*.13)+.45*sin(uTime*3.1+iPlace.x*.9+q.z*2.);p.x+=g*sway*uWind*.16*q.z*(sway>.5?1.:.55);p.y+=cos(uTime*.9+iPlace.x*.4)*sway*.05*q.z;}
 vN=normalize(m); vC=mat.x>20.5&&mat.x<21.5?iTint:tint*mix(vec3(1.),iTint,.0); if(mat.x>23.5&&mat.x<24.5)vC=iTint; vP=p; vS=vec3(mat.x,mat.z,iTurn.y); vQ=uSunM*vec4(p+vN*.12,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;

export const SHADE_FRAG = /* glsl */ `precision mediump float; in vec3 vN,vC,vP,vL; in vec4 vQ; flat in vec3 vS; out vec4 o; void main(){if(vS.x>4.5&&vS.x<5.5||vS.x>10.5&&vS.x<11.5||vS.x>24.5)discard;o=vec4(1.);}`;

export const FORM_FRAG = /* glsl */ `precision highp float; precision highp int;
in vec3 vN,vC,vP,vL,vF; in vec4 vQ; flat in vec3 vS; layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNor;
uniform float uTime,uNight,uFog; uniform vec3 uSun,uKey,uSunCol,uUp,uLow,uHaze,uEye; uniform vec4 uFire[3]; uniform vec3 uFireCol[3]; uniform sampler2D tShade; uniform vec4 uClear; uniform vec4 uPave; uniform vec2 uWet;
${HASH}
float lit(){vec3 q=vQ.xyz/vQ.w*.5+.5;if(q.x<.005||q.x>.995||q.y<.005||q.y>.995||q.z>1.)return 1.;float s=0.,a=h2(gl_FragCoord.xy)*6.28;for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*.0022;a+=2.4;s+=step(q.z-.0016,textureLod(tShade,q.xy+vec2(cos(a),sin(a))*r,0.).r);}return s/6.;}
void main(){float k=vS.x;vec3 N=normalize(vN),c=vC,V=normalize(uEye-vP);float d=length(uEye-vP),line=1.,glow=0.,wet=0.;if(dot(N,V)<0.&&k!=22.)N=-N;
 float grain=mix(n2(vP.xy*3.1+vP.z*2.7),.5,smoothstep(20.,60.,d));
 if(k==1.||k==2.||k==3.){ // windows: rows on the upright faces
  vec2 u=abs(vF.x)>abs(vF.y)?vL.yz:vL.xz;vec2 s=k==1.?vec2(1.7,1.9):k==2.?vec2(1.25,1.5):vec2(1.,1.35);vec2 g=u/s+vec2(.5,.12),f=fract(g),e=k==3.?vec2(.08,.07):vec2(.27,.24);float w=step(abs(N.z),.5)*step(e.x,f.x)*step(f.x,1.-e.x)*step(e.y,f.y)*step(f.y,1.-e.y)*step(.55,u.y);
  float far=smoothstep(60.,170.,d);float on=step(.52,h2(floor(g)+vS.z*31.+floor(uTime*.02+vS.z)))*uNight;vec3 pane=mix(vec3(.05,.07,.09)+uUp*.25,vec3(1.,.7,.34),on);c=mix(c,pane,w*(1.-far*.6));glow=w*on*.9;if(k==3.)c=mix(c,pane,.35);}
 if(k==30.){ // water: the sky lies in it, broken by small waves
  vec2 w=vP.xy*vec2(.5,1.4),fw=fwidth(w);/* waves too small to be seen are left out: they would only shimmer */float see=1.-smoothstep(.25,.9,max(fw.x,fw.y)*2.),z=see/(1.+d*.05);float a=mix(1.,n2(w*1.3+uTime*vec2(.35,.22))+n2(w*2.7-uTime*vec2(.2,.31)),see),r=smoothstep(1.18,1.3,a)-smoothstep(1.32,1.42,a);N=normalize(vec3((a-1.)*.35*z+(n2(w*2.+uTime*.4)-.5)*.3*see,(n2(w*2.+9.-uTime*.3)-.5)*.25*see,1.));vec3 R=reflect(-V,N);/* waves turn their faces up: even far off they show the high sky more than the haze */float f=.1+.62*pow(1.-max(dot(V,N),0.),3.2);c=mix(vC*(.62+.3*a*see),mix(uHaze,uUp,smoothstep(-.22,.42,R.z)),f);c+=uSunCol*pow(max(dot(R,uSun),0.),90.)*1.6;c=mix(c,vec3(.95)*(uHaze+.35),r*.4*(.35+z));for(int i=0;i<3;i++){vec3 L=uFire[i].xyz-vP;c+=uFireCol[i]*exp(-dot(L.xy,L.xy)*.012)*.35*(.5+a*.5);}N=vec3(0.,0.,1.);wet=uWet.y*(.75+.25*see);}
 else {
 if(k==22.){N=normalize(mix(N,vec3(0.,0.,1.),.75));line=-1.;c*=.5+.75*clamp(vL.z,0.,1.);}
 if(k==40.){vec2 fw=fwidth(vP.xy);float see=1.-smoothstep(.2,.8,max(fw.x,fw.y)*1.8);float q=mix(.5,fb(vP.xy*.35)*.6+n2(vP.xy*2.4)*.4,see);c*=.74+.52*q;if(uWet.x>0.){ // after the rain: the street holds more water than the stones beside it, and most where it is worn hollow
   float dry=uPave.z<0.?smoothstep(-.2,.2,abs(vP.x-uPave.y)+uPave.z)*smoothstep(.5,0.,vP.y-uPave.w):0.;wet=uWet.x*(1.-.62*dry)*mix(.5,1.,smoothstep(.42,.58,fb(vP.xy*vec2(.42,.3)+3.)))*smoothstep(-.7,-.5,vP.z);c*=1.-.3*wet;}
  if(uPave.x>0.){ // laid stones, row by row, each with its own tone and a worn edge
   float on=(uPave.z<0.?smoothstep(-.2,.2,abs(vP.x-uPave.y)+uPave.z):smoothstep(.5,0.,abs(vP.x-uPave.y)-uPave.z))*smoothstep(.5,0.,vP.y-uPave.w)*smoothstep(-.7,-.5,vP.z);vec2 g=vP.xy/uPave.x*vec2(1.,1.35);float row=floor(g.y);g.x=g.x*(.8+.5*h1(row*1.7))+h1(row)*7.;vec2 f2=fract(g),wd=max(fwidth(vP.xy/uPave.x)*1.4,vec2(.001));float e=min(min(f2.x,1.-f2.x),min(f2.y,1.-f2.y)),vis=on*(1.-smoothstep(.28,.8,max(wd.x,wd.y)));float gap=1.-smoothstep(.03,.05+max(wd.x,wd.y),e);vec2 id=floor(g);c=mix(c,c*(.84+.36*h2(id))*(1.-.5*gap),vis);N=normalize(N+vec3((h2(id+3.)-.5)*.22+(smoothstep(.16,.04,f2.x)-smoothstep(.84,.96,f2.x))*-.35,(h2(id+8.)-.5)*.22+(smoothstep(.16,.04,f2.y)-smoothstep(.84,.96,f2.y))*-.35,0.)*vis);}N=normalize(N+vec3(n2(vP.xy*1.7)-.5,n2(vP.xy*1.7+7.)-.5,0.)*.28*see);line=1.;}
 float sh=lit(),nl=max(dot(N,uKey),0.);if(k==24.){nl=nl*.6+.4;sh=1.;line=.5;}
 float ao=mix(.55,1.,smoothstep(0.,1.4,vL.z))*(k==40.||k==24.?0.:1.)+(k==40.||k==24.?1.:0.);
 vec3 am=mix(uLow,uUp,N.z*.5+.5)*(.62+.2*grain);vec3 Li=am*ao+uSunCol*nl*sh;
 for(int i=0;i<3;i++){vec3 L=uFire[i].xyz-vP;float q=dot(L,L);Li+=uFireCol[i]*(.35+.65*max(dot(N,L/sqrt(q)),0.))/(1.+q/max(uFire[i].w,.01));}
 float rim=pow(1.-max(dot(N,V),0.),3.);Li+=uSunCol*rim*.35*sh*max(0.,.6+dot(-V,uSun)*.8);
 if(k==4.){glow=uNight;c=mix(c,vec3(1.,.8,.5),uNight);Li=mix(Li,vec3(1.5),uNight);} if(k==6.){glow=.8;Li=vec3(1.2);} if(k==5.||k==25.){glow=1.;Li=vec3(1.7);line=-1.;} if(k==10.){float o=step(.4,h1(floor(uTime*2.+vS.z*9.)));glow=(.5+.5*o)*uNight;Li+=vec3(1.2)*glow;}
 if(k==11.)c=mix(c,uHaze,.45);
 c*=Li;}
 float f=1.-exp(-pow(d/uFog,1.7));f*=1.-.6*smoothstep(8.,46.,vP.z);f*=1.-glow*.6;c=mix(c,uHaze,clamp(f,0.,.97));
 oCol=vec4(c,glow>0.?glow:-wet);oNor=vec4(N,line*d);}`;

export const PAGE_VERT = /* glsl */ `out vec2 vU; void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;
export const PAGE_FRAG = /* glsl */ `precision highp float; precision highp int; in vec2 vU; out vec4 o;
uniform mat4 uFwd; uniform float uFront; uniform sampler2D tCol,tNor; uniform vec2 uRes; uniform float uTime,uNight,uPx; uniform mat4 uInv; uniform vec3 uEye,uSun,uSkyTop,uSkyLow,uSunTint,uPaper,uInk,uAcc; uniform vec4 uCloud; uniform vec3 uTone[5]; uniform float uGrade; /* amount, speed, stars, northern lights */
/* the look: own colour that is kept, light of the picture, strength of the lines, strokes in the shade | grain, steps of colour, size of a pixel, wobble of the line | thickness, glow, veil, contrast */
uniform vec4 uA,uB,uC; uniform float uDuo; /* lines in two colours of light */ uniform float uSunSize;
${HASH}
vec3 toS(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 sky(vec2 u){vec4 q=uInv*vec4(u*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye);float y=max(d.z,0.);vec3 c=mix(uSkyLow,uSkyTop,1.-exp(-y*6.5));float s=dot(d,uSun);
 float disc=smoothstep(cos(uSunSize),cos(uSunSize)+.00012,s);c+=uSunTint*(pow(max(s,0.),14.)*.32+pow(max(s,0.),180.)*.35);
 float L=d.x/(y+.16),D=d.y/(y+.16);float n=fb(vec2(L*.9+uTime*uCloud.y,D*1.7)),e=fb(vec2(L*2.1+uTime*uCloud.y*1.6,D*3.6+4.));float cl=smoothstep(.56-uCloud.x*.22,.7,n*.75+e*.3)*smoothstep(.015,.12,y);float under=smoothstep(.5,.72,fb(vec2(L*.9+uTime*uCloud.y+.06,D*1.7+.12)));
 vec3 cc=mix(uSkyLow*1.1+.1,vec3(1.)*(1.-uNight*.72)*mix(vec3(1.),uSunTint+.35,.45),.62);c=mix(c,mix(cc,uSkyTop*.8+uSkyLow*.2,under*.42),cl*.85*min(1.,uCloud.x*1.6));
 for(int k=0;k<2;k++){ // stars: many small ones, a few large; each is a point of light in its own place, not a square of the grid
  float z=k==0?150.:62.;vec3 q=d*z,g=floor(q);float st=h1(dot(g,vec3(1.,57.,113.))+float(k)*7.3);if(st>(k==0?.93:.975)){vec3 at=vec3(h1(st*91.),h1(st*37.),h1(st*53.))*.5-.25;float e=length(fract(q)-.5-at),r=(k==0?.13:.085)+.12*h1(st*17.);
   c+=mix(vec3(.8,.88,1.),vec3(1.,.9,.74),h1(st*29.))*(smoothstep(r,r*.25,e)+(k==0?0.:.22*exp(-e*9.)))*uCloud.z*(1.-cl)*smoothstep(.02,.2,y)*(.5+.5*sin(uTime*(.8+st*2.6)+st*900.));}}
 float mw=exp(-pow(dot(d,normalize(vec3(.62,.1,-.5)))*4.,2.));c+=vec3(.3,.32,.44)*mw*uCloud.z*.35*(.4+n)*(1.-cl);
 float a=sin(d.x*6.+uTime*.1+n*4.)*.5+.5;c+=mix(vec3(.12,.75,.45),vec3(.45,.2,.75),smoothstep(.1,.42,y))*pow(a,2.5)*smoothstep(.03,.12,y)*(1.-smoothstep(.22,.55,y))*(.55+.45*sin(d.x*60.+uTime*.7))*uCloud.w*.7;
 c=mix(c,uSunTint*1.15+vec3(.12),disc*(1.-cl*.7)*(1.-uNight));if(uNight>.5){float m=disc*(.82+.18*n2(d.xz*90.));c=mix(c,vec3(.98,.96,.88)*m,disc*(1.-cl*.75));}
 return c;}
/* what stands behind a wet street hangs upside down in it. The row of houses at uFront is the mirror's whole world: one step, no search */
vec4 mirror(vec2 u,float dep){vec4 q=uInv*vec4(u*2.-1.,1.,1.);vec3 d=normalize(q.xyz/q.w-uEye),P=uEye+d*dep;float far=uFront-P.y;if(far<=0.||d.y<=0.)return vec4(0.);
 vec2 wave=vec2(n2(P.xy*vec2(2.2,1.1)+uTime*.12)-.5,n2(P.xy*vec2(1.3,2.6)-uTime*.1)-.5);vec3 r=vec3(d.xy,-d.z)*(far/d.y);vec3 sum=vec3(0.);float g=0.;
 for(int i=0;i<5;i++){float k=float(i)-2.;vec3 Q=P+r+vec3(wave.x*.7,0.,(k*.34+wave.y)*(.35+far*.05));vec4 s=uFwd*vec4(Q,1.);vec2 v=clamp(s.xy/s.w*.5+.5,vec2(.002),vec2(.998));vec4 a=texture(tCol,v);bool sk=texture(tNor,v).w==0.;float w=max(a.a,0.);sum+=(sk?uSkyLow*.8:a.rgb)*(1.+w*.9);g+=w;}
 float f=.13+.75*pow(1.-max(-d.z,0.),3.);return vec4(sum/5.,f*(1.+g*.16));}
void main(){vec2 px=1./uRes;vec2 u=vU;if(uB.z>1.5){vec2 g=uB.z*uPx/uRes;u=(floor(u/g)+.5)*g;}
 float beat=floor(uTime*5.);vec2 hand=(vec2(n2(u*uRes/46.+beat*3.7),n2(u*uRes/46.+31.-beat*2.9))-.5)*uB.w*2.2*uPx*px;
 vec4 A=texture(tCol,u),G=texture(tNor,u);float dep=abs(G.w);bool air=dep<.001;vec3 c=air?sky(u):A.rgb;float wet=max(-A.a,0.);A.a=max(A.a,0.);if(wet>.02&&!air){vec4 m=mirror(u,dep);float k=clamp(m.a*wet,0.,.85);c=mix(c,m.rgb,k);A.a=k*.8;}
 /* lines: where the distance jumps, or a surface turns */
 vec2 w=px*uC.x*uPx,v=u+hand;float ln=0.;if(uB.z>1.5)w=uB.z*uPx/uRes;{vec4 a=texture(tNor,v+w*vec2(-.5,-.5)),b=texture(tNor,v+w*vec2(.5,.5)),e=texture(tNor,v+w*vec2(.5,-.5)),f=texture(tNor,v+w*vec2(-.5,.5));/* one over the distance runs straight across any flat thing, however slanted: what bends or jumps is an edge */
  float dc=texture(tNor,v).w,ic=dc==0.?0.:1./abs(dc),ia=a.w==0.?0.:1./abs(a.w),ib=b.w==0.?0.:1./abs(b.w),ie=e.w==0.?0.:1./abs(e.w),jf=f.w==0.?0.:1./abs(f.w),m=1./max(max(max(ia,ib),max(ie,jf)),.0012);
  float jump=(abs(ia+ib-2.*ic)+abs(ie+jf-2.*ic))*m;float turn=(1.-dot(a.xyz,b.xyz))+(1.-dot(e.xyz,f.xyz));float quiet=min(min(a.w,b.w),min(min(e.w,f.w),dc))<0.?0.:1.;float thin=1.-smoothstep(35.,150.,m)*.75;ln=max(smoothstep(.05,.16,jump),smoothstep(.32,.8,turn)*.72*quiet*step(m,120.))*thin*quiet;}
 vec3 s=toS(c);float lum=dot(s,vec3(.3,.59,.11));s=mix(vec3(lum),s,uA.x>1.?uA.x:1.);s=(s-.5)*uC.w+.5;
 if(uGrade>0.){ // the theme's own light: five colours from the deepest shade to the brightest place; what is blue (sky, water) leans to the accent; what glows keeps its colour
  float q=clamp(lum*lum*(1.6-.6*lum),0.,1.);vec3 n=mix(uTone[0],uTone[1],smoothstep(0.,.22,q));n=mix(n,uTone[2],smoothstep(.16,.5,q));n=mix(n,uTone[3],smoothstep(.46,.78,q));n=mix(n,uTone[4],smoothstep(.76,1.,q));float blue=clamp((s.b-max(s.r,s.g)*.9)*3.,0.,1.);n=mix(n,uAcc*(.12+q*1.1),blue*.6);s=mix(s,n,uGrade*(1.-A.a*.85));lum=dot(s,vec3(.3,.59,.11));}
 if(uB.y>1.5){float b=uB.y;vec2 cell=floor(gl_FragCoord.xy/max(uB.z*uPx,1.));float di=uB.z>1.5?(mod(cell.x,2.)*2.+mod(cell.x+cell.y,2.))/4.-.375:0.;s=floor(s*b+.5+di*.5)/b;lum=dot(s,vec3(.3,.59,.11));}
 /* the page takes the colour: on light paper a wash, on dark paper a night view */
 float pl=dot(uPaper,vec3(.333));vec3 wash=pl>.5?uPaper*mix(vec3(lum*.6+.4),s*.92+.17,min(uA.x,1.)):uPaper+mix(vec3(lum)*mix(vec3(1.),uInk,.6),s,min(uA.x,1.))*uA.y;if(pl<.5){vec3 q=pow(s,vec3(1.32));wash=uPaper+mix(vec3(dot(q,vec3(.3,.59,.11)))*mix(vec3(1.),uInk,.6),q,min(uA.x,1.))*uA.y;}vec3 pic=mix(uPaper,wash,pl>.5?uA.y:1.);
 /* strokes of the pen in the shade */
 if(uA.w>.01&&!air&&uB.z<1.5){vec2 q=gl_FragCoord.xy/uPx;float jit=n2(q/19.)*2.2;float a=abs(fract((q.x+q.y)/6.5+jit*.35)-.5),b=abs(fract((q.x-q.y)/7.5+jit*.35)-.5);float t1=smoothstep(.46,.3,lum),t2=smoothstep(.26,.12,lum);float st=(1.-smoothstep(.05,.13,a))*t1+(1.-smoothstep(.05,.12,b))*t2;pic=mix(pic,pl>.5?uInk:uPaper*.55,clamp(st,0.,1.)*uA.w*(1.-uNight*.6)*(1.-smoothstep(50.,160.,dep)*.8)*(1.-A.a));}
 vec3 pen=mix(uInk,mix(uAcc,vec3(1.,.25,.7),smoothstep(.35,.65,n2(vec2(vU.x*2.6+dep*.05,dep*.04)))),uDuo);pic=mix(pic,pen,clamp(ln,0.,1.)*uA.z);
 float glow=wet>.02?0.:A.a;if(uC.y>0.){float r=0.;for(int i=0;i<8;i++){float a=float(i)*.785;vec2 o=vec2(cos(a),sin(a))*px*uPx;r+=max(texture(tCol,u+o*7.).a,0.)+max(texture(tCol,u+o*17.).a,0.)*.7;}pic+=mix(vec3(1.,.62,.28),uAcc,.35)*r/16.*uC.y*(pl>.5?.25:.8);}
 if(glow>.05)pic=mix(pic,pl>.5?s*.85+.15:s,glow*.75);
 pic=mix(pic,uPaper,uC.z*(1.-smoothstep(.0,.75,length((vU-vec2(.56,.42))*vec2(1.,1.25)))));
 pic+=(h2(gl_FragCoord.xy+fract(uTime)*0.)-.5)*uB.x;
 o=vec4(pic,1.);}`;
