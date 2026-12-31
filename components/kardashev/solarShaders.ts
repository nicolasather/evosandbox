import { NOISE } from './shaders';

/* GLSL for everything beyond the Earth. */

export const BODY_VERT = /* glsl */ `
out vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

/* Planets and moons. uSun, uCam and uCast are in the body's own turning frame, radius 1.
   uKind 0 = rock or ice from a photograph, 1 = gas giant, 2 = Mars, 3 = small moon with no photograph, 4 = the Moon. */
export const BODY_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP;
uniform sampler2D tMap; uniform vec3 uSun,uCam,uA,uB,uC; uniform vec4 uCast[4]; uniform vec4 uRing; uniform float uTime,uAmt,uRough,uLights,uAmb; uniform int uKind;
/* the past and the future of a planet (lib/planets): molten, seas, cloud, floods of lava | rain of rocks, ice, gone; and the colour of its cloud */
uniform vec4 uPa; uniform vec3 uPb,uFog; uniform float uBare; /* how much of the ground shows where the map is a picture of clouds */
${NOISE}
vec2 ll(vec3 p){return vec2(atan(-p.z,p.x)/6.2831853+.5,asin(clamp(p.y,-1.,1.))/3.14159265+.5);}
vec3 map(vec2 uv,vec2 gx,vec2 gy){return textureGrad(tMap,uv,gx,gy).rgb;}
/* raised rims and sunken floors, large to small */
float craters(vec3 p,float f,float px){float c=0.;for(int i=0;i<4;i++){float k=1.-smoothstep(.12,.4,f*px);if(k<=0.)break;vec3 q=p*f;ivec3 b=ivec3(floor(q-.5));
 for(int j=0;j<8;j++){ivec3 z=b+ivec3(j&1,(j>>1)&1,(j>>2)&1);if(h13(z+70)>.6)continue;vec3 o=vec3(z)+.25+.5*vec3(h13(z),h13(z+9),h13(z+31));float m=length(q-o)/(.16+.32*h13(z+50));if(m<1.35)c+=k*smoothstep(1.35,1.,m)*((m<1.?m*m-1.:0.)*.5+exp(-pow((m-1.)/.13,2.))*.45);}
 f*=2.6;}return c;}
void main(){
 vec3 p=vP; float px=max(length(dFdx(p)),length(dFdy(p))); vec3 V=normalize(uCam-p); vec3 N=p; vec3 c;
 vec2 uv=ll(p),gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
 if(uKind==1){ /* bands that really flow: two copies of the map slide apart and hand over to each other */
  float la=p.y; vec4 n=fbm(p*vec3(1.,2.6,1.),4.,7,px); float fl=(sin(la*21.)+.6*sin(la*47.+1.))*.5; float a=fract(uTime*.012),b=fract(uTime*.012+.5);
  vec2 w=vec2(n.x,n.z*.004)*vec2(.006,.004); vec3 c1=map(uv+vec2(fl*(a-.5)*.05,0.)+w,gx,gy),c2=map(uv+vec2(fl*(b-.5)*.05,0.)+w,gx,gy);
  c=mix(c1,c2,abs(a*2.-1.)); c*=c; float m=clamp(1.-px*160.,0.,1.); c*=1.+n.x*(.08+.3*m); float g=dot(c,vec3(.3,.55,.15)); c=max(mix(vec3(g),c,1.+uRough),0.)*mix(1.,g*1.5+.25,uRough*1.5); c*=uA;
 } else if(uKind==3){
  vec4 n=fbm(p+uB,3.,9,px); c=mix(uA,uB,smoothstep(-.35,.4,n.x)); c=mix(c,uC,smoothstep(.12,.62,fbm(p*1.7+uA*9.,4.,8,px).x)*.8*step(.001,uRough)); c*=1.+craters(p,3.2,px)*.35*step(.001,uRough);
  N=normalize(p-(n.yzw-p*dot(n.yzw,p))*uRough);
 } else {
  c=map(uv,gx,gy); c*=c; vec4 n=fbm(p,90.,8,px); float m=clamp(1.-px*320.,0.,1.); c*=1.+n.x*.55*m;
  /* height read from brightness gives the photograph relief under a low Sun */
  vec3 E=normalize(vec3(p.z,0.,-p.x)+1e-5),U=cross(p,E); float e=max(px*.4,.0009); float h0=map(uv+vec2(e,0.),gx,gy).g-map(uv-vec2(e,0.),gx,gy).g,h1=map(uv+vec2(0.,e*2.),gx,gy).g-map(uv-vec2(0.,e*2.),gx,gy).g;
  N=normalize(p-(-E*h0+U*h1)*uRough*12.*(1.-m*.6)-(n.yzw-p*dot(n.yzw,p))*uRough*.05*m);
  if(uKind==2&&uAmt>0.){ /* Mars, warmed and watered as the work goes on */
   float low=smoothstep(.5,.0,c.r*1.6)+n.x*.3+fbm(p,3.,5,px).x*.5; float g=smoothstep(.95-uAmt*1.05,1.25-uAmt*1.05,low); c=mix(c,vec3(.034,.056,.019)*(1.+n.x*.8+.5*fbm(p,14.,5,px).x),g*.8*uAmt); float w=smoothstep(1.22-uAmt*.75,1.36-uAmt*.75,low); c=mix(c,vec3(.004,.012,.024),w*smoothstep(.35,.6,uAmt)*.97); }
 }
 vec3 glow=vec3(0.); float past=uPa.x+uPa.y+uPa.z+uPa.w+uPb.x+uPb.y+uPb.z;
 if(past>.001&&uKind!=1){
  vec4 b=fbm(p+3.7,2.3,7,px),k=fbm(p*1.3+b.yzw*.05+9.,7.,7,px); float g=dot(c,vec3(.35,.45,.2));
  if(uBare>0.){c=mix(c,vec3(.15,.095,.06)*(1.+b.x*.9+k.x*.5),uBare); N=normalize(N-(k.yzw-p*dot(k.yzw,p))*.03*uBare); g=dot(c,vec3(.35,.45,.2));}
  if(uPb.x>0.){float r=craters(p+2.,2.3,px); c=mix(c,vec3(1.04,.98,.92)*(g*.7+.05),uPb.x*.65); c*=1.+r*.6*uPb.x; N=normalize(N-(k.yzw-p*dot(k.yzw,p))*.05*uPb.x);}
  if(uPa.w>0.){float m=smoothstep(.62-uPa.w*.95,.8-uPa.w*.95,b.x+.12*k.x); c=mix(c,vec3(.035,.03,.03)*(1.+k.x*.8),m*.85); float crack=exp(-abs(k.x+.05)*26.)*smoothstep(.05,.5,b.x+.25*uPa.w); glow+=vec3(1.,.26,.04)*crack*m*uPa.w*1.3;}
  if(uPa.y>0.){float low=b.x+.15*k.x; float w=smoothstep(.36-uPa.y*.55,.30-uPa.y*.55,-low); float shore=smoothstep(.0,.05,abs(low+.33-uPa.y*.55)); c=mix(c,c*vec3(.92,1.,.88),uPa.y*.5); c=mix(c,vec3(.006,.022,.042),w*.96); vec3 H=normalize(uSun+V); N=normalize(mix(N,p,w)); glow+=vec3(1.,.9,.72)*pow(max(dot(p,H),0.),160.)*w*.8*step(0.,dot(p,uSun)); c=mix(c,vec3(.55),smoothstep(.12,.42,fbm(p*vec3(1.,1.8,1.)+uTime*.002,3.4,6,px).x)*.55*uPa.y);}
  if(uPb.y>0.)c=mix(c,vec3(.62,.68,.74)*(1.+k.x*.25),smoothstep(1.02-uPb.y,1.12-uPb.y,abs(p.y)+b.x*.12));
  if(uPa.x>0.){float h=b.x*.7+k.x*.6; float crust=smoothstep(-.3,.34,h+.52-uPa.x*.62); c=mix(c,vec3(.03,.022,.02),smoothstep(0.,.3,uPa.x)); float hot=1.-crust; glow+=mix(vec3(.9,.13,.015),vec3(1.,.72,.28),smoothstep(.5,1.,hot))*pow(hot,1.5)*smoothstep(0.,.25,uPa.x)*1.05*(.4+.6*max(dot(p,V),0.))+vec3(.16,.022,.004)*uPa.x;}
  if(uPa.z>0.){float s=fbm(p*vec3(1.,2.4,1.)+vec3(uTime*.003,0.,0.),2.2,7,px).x; c=mix(c,uFog*(1.+s*.35),uPa.z); glow*=1.-uPa.z*.9; N=normalize(mix(N,p,uPa.z));}
 } else if(past>.001){
  float s=fbm(p*vec3(1.,3.,1.),3.,6,px).x; if(uPa.x>0.){c*=1.-uPa.x*.6; glow+=vec3(1.,.36,.09)*uPa.x*(.42+.5*s+.25*sin(p.y*17.))*(.35+.65*max(dot(p,V),0.));} c=mix(c,uFog*(1.+s*.3),uPa.z*.7);
 }
 c*=1.-uPb.z*.97; glow*=1.-uPb.z;
 float sd=dot(p,uSun); float d=max(dot(N,uSun),0.)*smoothstep(-.06,.08,sd);
 /* shadows of moons, and of the rings */
 float sh=1.; for(int i=0;i<4;i++){if(uCast[i].w<=0.)continue;vec3 o=uCast[i].xyz-p;float t=dot(o,uSun);if(t>0.)sh*=smoothstep(uCast[i].w*.8,uCast[i].w*1.25,length(o-uSun*t));}
 if(uRing.x>0.&&abs(uSun.y)>1e-4){float t=-p.y/uSun.y;if(t>0.){float r=length((p+uSun*t).xz);sh*=1.-.75*smoothstep(uRing.x,uRing.x+.05,r)*smoothstep(uRing.y,uRing.y-.04,r)*(1.-.85*smoothstep(.05,.02,abs(r-1.99)));}}
 vec3 col=c*(d*sh*(uKind==1?1.35:2.25)+uAmb);
 if(uKind==1)col*=.45+.55*pow(max(dot(p,V),0.),.45);
 col+=max(glow,0.);
 /* lights of the people who moved in */
 /* from afar one soft glow where they live; single towns only when one is near enough to see them round */
 if(uLights>0.){float night=1.-smoothstep(-.12,.06,sd);float home=smoothstep(.0,.38,fbm(p,2.4,3,px).x+uLights*.3-.16)*uLights;float web=pow(max(0.,1.-abs(fbm(p+5.,11.,4,px).x)*4.5),3.);
  vec3 q=p*46.;ivec3 z=ivec3(floor(q));vec3 o=normalize((vec3(z)+.35+.3*vec3(h13(z+1),h13(z+2),h13(z+3)))/46.);float near=1.-smoothstep(.0009,.0022,px);float r=distance(p,o);float town=step(h13(z+7),.3)*exp(-pow(r/.0021,2.))*near;
  col+=vec3(1.,.76,.48)*home*(web*.16+.012+town*1.3)*night*smoothstep(.05,.4,dot(p,V));}
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

/* Saturn's rings, with the real gaps (radii in planet radii): C, B, Cassini division, A with the Encke gap. */
export const RING_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vQ; uniform vec3 uSun,uCam; uniform vec2 uSpan; uniform float uFaint,uTime,uHow;
${NOISE}
void main(){ float r=length(vQ.xz); float px=fwidth(r); if(r<uSpan.x||r>uSpan.y)discard;
 float fine=0.,f=14.,a=.5; for(int i=0;i<6;i++){float k=1.-smoothstep(.25,.6,f*px);fine+=a*k*nd(vec3(r*f,float(i)*7.3,1.)).x;f*=2.4;a*=.62;}
 float o; vec3 c;
 if(uFaint>0.){ o=0.; for(int i=0;i<7;i++){float q=1.64+float(i)*.062;o+=smoothstep(.006+px,.0,abs(r-q))*.35;} o+=smoothstep(.012+px,.0,abs(r-2.0))*.7; c=vec3(.42,.45,.48); o*=uFaint; }
 else { float C=smoothstep(1.235,1.27,r)*smoothstep(1.535,1.51,r)*.24,B=smoothstep(1.52,1.56,r)*smoothstep(1.955,1.94,r)*.95,A=smoothstep(2.02,2.035,r)*smoothstep(2.275,2.262,r)*.62*(1.-smoothstep(.006+px,.0,abs(r-2.214))*.95),D=smoothstep(1.95,1.96,r)*smoothstep(2.03,2.02,r)*.1;
  o=(C+B+A+D)*(1.+fine*.85); c=mix(vec3(.34,.27,.19),vec3(.62,.5,.36),B+A*.55)*(1.+fine*.5); }
 /* the planet's shadow across them, and light coming through from behind */
 float t=dot(vQ,uSun); float sh=t<0.?smoothstep(.97,1.03,length(vQ-uSun*t)):1.;
 float side=sign(uSun.y)*sign(uCam.y); float lit=side>0.?.55+.75*abs(uSun.y):.18+.5*(1.-clamp(o,0.,1.));
 float sp=1.; {vec2 q=vec2(atan(vQ.z,vQ.x)*r*220.+uTime*.6/r,r*900.);float k=1.-smoothstep(.2,.5,px*900.);sp=mix(1.,.6+.9*h13(ivec3(ivec2(floor(q)),3)),k);}
 gl_FragColor=vec4(c*lit*sh*sp*1.25+.003,clamp(o,0.,.97)*uHow);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const RING_VERT = /* glsl */ `out vec3 vQ; void main(){ vQ=vec3(position.x,0.,position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(vQ,1.); }`;

export const SUN_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; uniform vec3 uCam; uniform float uTime,uDim,uSwell;
${NOISE}
void main(){vec3 p=vP;float px=max(length(dFdx(p)),length(dFdy(p)));float m=max(dot(p,normalize(uCam-p)),0.);
 vec4 w=fbm(p+uTime*.0016,3.,4,px);vec4 g=fbm(p+w.yzw*.012+uTime*.004,24.,6,px);float spots=smoothstep(.4,.56,fbm(p*vec3(1.,1.7,1.)+3.,2.6,5,px).x)*smoothstep(.75,.3,abs(p.y));
 float b=.72+.38*g.x+.16*w.x; b=mix(b,.22,spots*.75); b*=.42+.58*pow(m,.55);
 vec3 c=mix(vec3(.95,.2,.02),vec3(1.,.62,.2),smoothstep(.15,.6,b));c=mix(c,vec3(1.,.95,.78),smoothstep(.55,1.,b));
 c=mix(c,vec3(1.,.34,.1)*(.55+.6*b),uSwell*.8);
 gl_FragColor=vec4(c*(1.05-.35*uDim),1.);
 #include <colorspace_fragment>
}`;

/* the corona: a card that always faces the eye, rays drawn by noise that streams outward */
export const CORONA_VERT = /* glsl */ `out vec2 vU; uniform float uSize; void main(){vU=position.xy*2.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*2.*uSize;gl_Position=projectionMatrix*c;}`;
export const CORONA_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec2 vU; uniform float uTime,uSize,uDim;
${NOISE}
void main(){float r=length(vU)*uSize/9.;if(length(vU)>1.)discard;float a=atan(vU.y,vU.x);vec3 q=vec3(cos(a),sin(a),0.)*2.2;
 float ray=nd(vec3(q.xy*2.2,r*.5-uTime*.05)).x*.5+nd(vec3(q.xy*5.5,r*.9-uTime*.09)).x*.3+nd(vec3(q.xy*13.,r*1.4-uTime*.13)).x*.2;
 float fall=exp(-max(r-1.,0.)*1.15)*(1.+ray*.7)+.15*exp(-max(r-1.,0.)*.34)*(1.+ray*.35); float edge=smoothstep(1.,.55,length(vU));
 vec3 c=mix(vec3(1.,.45,.13),vec3(1.,.9,.7),exp(-max(r-1.,0.)*1.7)); gl_FragColor=vec4(c*max(fall,0.)*edge*(1.-.78*uDim),1.);
}`;

/* Rocks: thousands of lumps on their own orbits and spins, placed by the vertex shader. */
export const ROCK_VERT = /* glsl */ `
in vec4 orb; in vec4 rock; out vec3 vN; out vec3 vL; out vec3 vO; out float vS; uniform float uT;
mat3 ax(vec3 a,float t){float c=cos(t),s=sin(t);a=normalize(a);return mat3(c+a.x*a.x*(1.-c),a.y*a.x*(1.-c)+a.z*s,a.z*a.x*(1.-c)-a.y*s,a.x*a.y*(1.-c)-a.z*s,c+a.y*a.y*(1.-c),a.z*a.y*(1.-c)+a.x*s,a.x*a.z*(1.-c)+a.y*s,a.y*a.z*(1.-c)-a.x*s,c+a.z*a.z*(1.-c));}
void main(){ float a=orb.y+uT*orb.w; vec3 c=vec3(cos(a)*orb.x,orb.z*sin(a*1.+orb.y*3.),sin(a)*orb.x); mat3 M=ax(vec3(rock.y,rock.z,.4)-.5,uT*rock.w*14.+rock.y*40.);
 vec3 q=M*(position*vec3(1.,.62+.4*rock.y,.7+.4*rock.z))*rock.x; vN=normal; vO=position*(1.+rock.y*.01)+rock.z*9.; vS=rock.z; vL=normalize(-c)*M; gl_Position=projectionMatrix*modelViewMatrix*vec4(c+q,1.); }`;
export const ROCK_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vN; in vec3 vL; in vec3 vO; in float vS;
${NOISE}
void main(){float px=max(length(dFdx(vO)),length(dFdy(vO)));vec4 n=fbm(vO,2.2,7,px);vec3 N=normalize(normalize(vN)-n.yzw*.16);float d=max(dot(N,normalize(vL)),0.);vec3 c=mix(vec3(.15,.13,.11),vec3(.3,.26,.22),vS)*(1.+n.x*.6);gl_FragColor=vec4(c*(d*2.2+.015),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* the same belts from afar: dust-fine points on the same kind of orbits */
export const DUST_VERT = /* glsl */ `
in vec4 orb; in vec2 tone; out vec4 vC; uniform float uT,uDpr,uShow; uniform vec3 uTint;
void main(){float a=orb.y+uT*orb.w;vec3 c=vec3(cos(a)*orb.x,orb.z*sin(a+orb.y*3.),sin(a)*orb.x);vec4 v=modelViewMatrix*vec4(c,1.);gl_Position=projectionMatrix*v;float s=tone.y*uDpr*120./-v.z;gl_PointSize=clamp(s,uDpr,uDpr*2.6);vC=vec4(uTint*(.55+.9*tone.x),uShow*clamp(s/uDpr,.12,1.)*(.35+.65*tone.x));}`;
export const DUST_FRAG = /* glsl */ `precision highp float; in vec4 vC; void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vC;}`;

/* Mist: sunlight on the dust between the planets, thickest near the Sun. Its clouds are worked out once into a picture of the
   whole plane (MIST_BAKE) and then only turned and lit, so it costs almost nothing per frame. */
export const FULL_VERT = /* glsl */ `out vec2 vU; void main(){vU=position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
export const MIST_BAKE = /* glsl */ `
precision highp float; precision highp int; in vec2 vU;
${NOISE}
void main(){vec3 p=vec3(vU.x,0.,vU.y)*770.;float r=length(p.xz);float a=60./(r+30.)*2.6;float c=cos(a),s=sin(a);vec3 q=vec3(p.x*c-p.z*s,0.,p.x*s+p.z*c)/90.;
 vec4 n=fbm(q,1.1,6,.01);vec4 m=fbm(q+n.yzw*.18+4.,2.3,7,.01);float d=max(.62+n.x*.75+m.x*.5,0.);
 float fall=exp(-r/105.)*1.1+exp(-pow((r-232.)/34.,2.))*.42+exp(-pow((r-640.)/80.,2.))*.12;gl_FragColor=vec4(d*fall*smoothstep(760.,560.,r)*smoothstep(9.,24.,r));}`;
export const MIST_VERT = /* glsl */ `out vec3 vQ; void main(){vQ=vec3(position.x,0.,position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(vQ,1.);}`;
export const MIST_FRAG = /* glsl */ `
precision highp float; in vec3 vQ; uniform sampler2D tMist; uniform float uTime,uShow,uLayer; uniform vec3 uEye;
void main(){float r=length(vQ.xz);float a=uTime*(.0035+.0012*uLayer)+uLayer*2.1;float c=cos(a),s=sin(a);vec2 q=vec2(vQ.x*c-vQ.z*s,vQ.x*s+vQ.z*c);float d=texture(tMist,q/1540.+.5).r;
 vec3 V=normalize(uEye-vQ);float graze=clamp(.35+.9*(1.-abs(V.y)),0.,1.); float close=smoothstep(4.,46.,distance(uEye,vQ));
 vec3 col=mix(vec3(1.,.74,.48),vec3(.6,.68,.8),smoothstep(30.,330.,r));gl_FragColor=vec4(col*d*graze*close*uShow*.17+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.,1.);
}`;

/* The Milky Way: a real band with dust lanes, faint enough to leave the sky black. Painted once into a cube, then only looked up. */
export const GALAXY_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; uniform float uShow;
${NOISE}
void main(){vec3 p=vP;float px=max(length(dFdx(p)),length(dFdy(p)));vec3 g=normalize(vec3(.48,.86,.17));float b=dot(p,g);vec3 core=normalize(cross(g,vec3(.2,.1,1.)));float l=dot(p,core)*.5+.5;
 vec4 n=fbm(p,2.4,7,px);vec4 m=fbm(p+n.yzw*.05,7.,7,px);float w=mix(.13,.3,l*l*l);float band=exp(-pow((b+n.x*.05)/w,2.));float lane=smoothstep(-.02,.34,m.x+n.x*.6)*exp(-pow(b/(w*.42),2.));
 float v=band*(.45+.75*m.x+.35)*(1.-lane*.85)*(.35+1.1*l*l*l);vec3 c=mix(vec3(.42,.5,.68),vec3(.86,.7,.52),l*l*l*exp(-pow(b/.16,2.)));gl_FragColor=vec4(c*max(v,0.)*.085*uShow,1.);
}`;

export const SKY_FRAG = /* glsl */ `
precision highp float; in vec3 vP; uniform samplerCube tSky; uniform float uTaken;
void main(){vec3 c=texture(tSky,vP).rgb;c=mix(c,dot(c,vec3(.33))*vec3(.62,.17,.07),uTaken);gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.,1.);}`;

/* The shell being closed around the Sun: hexagonal panels that fill in one by one, seams glowing with waste heat. */
export const SHELL_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; uniform float uCover,uTime; uniform vec3 uCam;
${NOISE}
vec3 hex(vec2 p){vec2 s=vec2(1.,1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 id=p-g;vec2 q=abs(g);float d=max(dot(q,s*.5),q.x);return vec3(id,.5-d);}
void main(){vec3 p=vP;vec3 q=abs(p);vec2 u;float f;if(q.x>q.y&&q.x>q.z){u=p.yz/q.x;f=p.x>0.?1.:2.;}else if(q.y>q.z){u=p.xz/q.y;f=p.y>0.?3.:4.;}else{u=p.xy/q.z;f=p.z>0.?5.:6.;}
 u=atan(u)*1.2732;vec3 h=hex(u*13.);float r=h13(ivec3(ivec2(round(h.xy*4.)),int(f)*17));float px=fwidth(u.x)*13.;
 float grow=smoothstep(.95,-.95,p.y+fbm(p,1.6,3,.001).x*.8);float on=step(r*.55+(1.-grow)*.45,uCover*1.02);if(on<.5)discard;
 float seam=1.-smoothstep(.02,.02+px+.02,h.z);float ribs=1.-smoothstep(.0,.03+px,abs(fract(h.z*7.)-.5)-.44);float face=dot(normalize(uCam-p),p);
 vec3 c;if(gl_FrontFacing){c=vec3(.022,.023,.028)*(1.+r)+vec3(1.,.36,.1)*seam*(.4+.5*uCover)*min(1.,.03/px+.08)+vec3(.05)*ribs*(1.-smoothstep(.2,.6,px));c*=.6+.6*abs(face);}else c=vec3(1.,.62,.28)*(.32+.25*r)+seam*.2;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;

/* Collectors of the Dyson swarm on tilted orbits. */
export const SWARM_VERT = /* glsl */ `
in vec4 orb; in vec3 way; out vec3 vC; uniform float uT,uAmt; uniform vec3 uEye;
void main(){float a=orb.y+uT*orb.w;vec3 c=vec3(cos(a),0.,sin(a))*orb.x;float ci=cos(way.x),si=sin(way.x);c=vec3(c.x,-c.z*si,c.z*ci);float co=cos(way.y),so=sin(way.y);c=vec3(c.x*co+c.z*so,c.y,-c.x*so+c.z*co);
 vec3 n=normalize(c),u=normalize(cross(vec3(.01,1.,.02),n)),v=cross(n,u);float s=step(way.z,uAmt)*orb.z;vec3 w=c+(u*position.x+v*position.y+n*position.z*.06)*s;
 float back=dot(normalize(uEye-c),n);vC=back>0.?vec3(.03,.034,.05)+vec3(.9,.5,.2)*.03:vec3(1.,.72,.4)*.55;vC+=pow(max(dot(reflect(-normalize(uEye-c),n),-n),0.),30.)*.25;gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);}`;
export const SWARM_FRAG = /* glsl */ `precision highp float; in vec3 vC; void main(){gl_FragColor=vec4(vC,1.);
 #include <colorspace_fragment>
}`;

export const RINGWORLD_FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec2 vR; uniform float uTime,uAmt;
${NOISE}
void main(){if(vR.x>uAmt)discard;vec3 p=vec3(cos(vR.x*6.2831853)*9.,vR.y*.9,sin(vR.x*6.2831853)*9.);vec2 fw=fwidth(vR);float px=max(fw.x*56.,fw.y);px=min(px,.4);float e=abs(vR.y);
 vec4 n=fbm(p,1.3,8,px);vec3 c;if(!gl_FrontFacing){c=mix(vec3(.012,.045,.09),mix(vec3(.09,.14,.045),vec3(.3,.25,.14),smoothstep(.1,.45,n.x)),smoothstep(-.02,.04,n.x));float cl=smoothstep(.1,.5,fbm(p+vec3(uTime*.004,0.,0.),2.6,6,px).x);c=mix(c,vec3(.8),cl*.7)*1.5;}else c=vec3(.07,.068,.065)*(1.+.4*step(.5,fract(vR.x*240.)));
 c=mix(c,vec3(.75,.7,.6),smoothstep(.93,.96,e));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
export const RINGWORLD_VERT = /* glsl */ `out vec3 vP; out vec2 vR; void main(){vP=position;vR=vec2(uv.x,uv.y*2.-1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

/* Ships between the worlds: lanes[i] and laneB[i] are the two ends, moved every frame. */
export const SHIP_VERT = /* glsl */ `
in vec3 run; out float vA; uniform vec3 uFrom[10],uTo[10]; uniform float uT,uAmt,uDpr;
void main(){int l=int(run.x);float t=fract(run.y+uT*(.02+.02*run.z));if(run.z>.5)t=1.-t;vec3 a=uFrom[l],b=uTo[l];float L=distance(a,b);vec3 side=normalize(cross(b-a,vec3(0.,1.,0.))+1e-4);vec3 c=mix(a,b,t)+(side*(run.z-.5)*.16+vec3(0.,.05*sin(run.y*40.),0.))*L*sin(3.14159*t);
 vA=step(fract(run.y*17.3),uAmt)*smoothstep(0.,.04,t)*smoothstep(1.,.96,t);vec4 v=modelViewMatrix*vec4(c,1.);gl_Position=projectionMatrix*v;gl_PointSize=uDpr*clamp(60./-v.z,1.4,2.8);}`;
export const SHIP_FRAG = /* glsl */ `precision highp float; in float vA; void main(){float a=vA*.85*smoothstep(1.,.25,length(gl_PointCoord-.5)*2.);if(a<.02)discard;gl_FragColor=vec4(1.,.9,.72,a);}`;

export const COMET_VERT = /* glsl */ `
in vec3 seed; out float vA; out float vI; uniform vec3 uAway,uDrift; uniform float uT,uDpr,uLen;
void main(){float t=fract(seed.x+uT*.05);bool ion=seed.z>.62;vec3 s=normalize(cross(uAway,vec3(.3,1.,.1)));vec3 u=cross(s,uAway);float w=(ion?.012:.06+.1*t)*uLen*t;float a=seed.y*6.2831853;vec3 c=uAway*t*uLen+(s*cos(a)+u*sin(a))*w*fract(seed.y*7.7)+(ion?vec3(0.):uDrift*t*t*uLen*.35);
 vI=ion?1.:0.;vA=pow(1.-t,1.7)*.5*clamp(uLen/8.,0.,1.);vec4 v=modelViewMatrix*vec4(c,1.);gl_Position=projectionMatrix*v;gl_PointSize=uDpr*clamp(90./-v.z,1.2,7.);}`;
export const COMET_FRAG = /* glsl */ `precision highp float; in float vA; in float vI; void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(mix(vec3(.95,.88,.74),vec3(.5,.7,1.),vI),vA*(1.-d));}`;
