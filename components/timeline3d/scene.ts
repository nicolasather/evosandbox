import * as THREE from 'three';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { sstep } from '@/components/kardashev/rig';
import { hash3 } from '@/components/kardashev/ground';
import { NOISE } from '@/components/kardashev/shaders';
import { hillY, roadX, roadY, STEP, yearAtRoad, type Road } from './model';
import { periodAt, type Period } from './periods';
import { SCENERY, type Thing, type Zone } from './scenery';

/* A road through time. The land, the road, the light and everything that stands beside it belong to the year reached: periods.ts says
   what the world looked like, scenery.ts what was built when. The land bends away ahead, so each age rises over the horizon.
   The cards beside the road are ordinary page elements (TimelineView), placed by `project`. */

export interface Placed { x: number; y: number; scale: number; /** from the card down to the ground, px at scale 1 */ stem: number; alpha: number; near: number }
export interface TimeScene {
  setRoad(r: Road): void;
  travel(s: number, instant?: boolean): void;
  project(s: number, side: number, lane: number, up: number, vital: boolean, out: Placed): boolean;
  gate(s: number, out: Placed): boolean;
  readonly at: number;
  start(): void; stop(): void; dispose(): void;
}
const LAND = /* glsl */ `
float rx(float z){return 13.*sin(z*.0083)+8.*sin(z*.0191+1.3);} float ry(float z){return 2.4*sin(z*.0117)+1.3*sin(z*.0273+2.);}
uniform sampler2D tAge; uniform float uLen; vec4 age(float z,float row){return texture(tAge,vec2(z/uLen,(row+.5)/4.));}
float hy(float x,float z){float f=clamp((abs(x-rx(z))-9.)/60.,0.,1.);float e=f*f*(3.-2.*f)*age(z,3.).y;return ry(z)+e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));}
uniform float uZ; float bend(float z){float d=max(z-uZ,0.);return d*d*.00052;}`;
const AIR = /* glsl */ `uniform vec3 uHaze,uSunW; uniform float uDay,uSmog; vec3 air(vec3 c,float d,float up){float f=smoothstep(40.,270.,d)*.95;f*=1.-.55*smoothstep(12.,60.,up);f=max(f,uSmog*.5*smoothstep(10.,120.,d)*(1.-smoothstep(6.,34.,up)));return mix(c,uHaze,f);}
vec3 light(vec3 N){float l=max(dot(N,uSunW),0.);vec3 sun=mix(vec3(1.,.5,.26),vec3(1.,.95,.86),smoothstep(.12,.5,uSunW.y));return sun*l*2.5*smoothstep(.02,.4,uDay)+mix(vec3(.05,.065,.12),vec3(.4,.45,.54),uDay)*(.74+.26*N.y)+uHaze*.12*(1.-abs(N.y));}`;
const GROUND_VERT = /* glsl */ `out vec3 vW; out float vD; ${LAND} uniform vec2 uAt; void main(){vec3 p=vec3(position.x+uAt.x,0.,position.y+uAt.y);p.y=hy(p.x,p.z);vW=p;vD=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const GROUND_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vW; in float vD; uniform float uTime;
${NOISE} ${LAND} ${AIR}
/* paving: cells of a size, their joints dark; x = shade of the stone, y = 1 on the stone */
vec2 pave(vec2 q,float gap,float px,int id){float row=floor(q.y);q.x+=mod(row,2.)*.5+h13(ivec3(int(row),id,3))*.3;vec2 c=floor(q),f=abs(fract(q)-.5);float e=.5-gap;return vec2(h13(ivec3(ivec2(c),id)),1.-smoothstep(e-px,e+px,max(f.x,f.y)));}
vec3 surface(int t,float x,float z,float d,float w,vec3 c,vec4 f,float px){
 if(t<=0)return mix(c,vec3(.2,.155,.1)*(1.+f.x*.5),.62);
 float rut=1.-smoothstep(.12,.34,abs(d-w*.42));
 if(t==1)return mix(vec3(.23,.175,.11)*(1.+f.x*.5),c*.8+vec3(.03,.025,.01),(1.-smoothstep(.1,.45,d+f.x*.3))*.55)*(1.-rut*.35);
 if(t==2){vec2 s=pave(vec2(x*.62+f.x*.05,z*.55),.045,px*.6,7);return mix(vec3(.07,.062,.05),vec3(.33,.3,.26)*(.72+.5*s.x+f.x*.12),s.y);}
 if(t==3)return vec3(.15,.11,.07)*(1.+f.x*.7)*(1.-rut*.45);
 if(t==4){vec2 s=pave(vec2(x*2.6,z*2.2),.1,px*2.4,11);return mix(vec3(.045,.042,.04),vec3(.17,.16,.15)*(.65+.7*s.x),mix(s.y,.75,smoothstep(.2,.7,px*2.)));}
 if(t==5)return vec3(.27,.245,.205)*(1.+f.x*.4)*(1.-rut*.16);
 vec3 tar=vec3(.05,.051,.054)*(1.+f.x*.25);
 if(t==6)return tar*1.25;
 if(t==7){tar=mix(tar,vec3(.62,.6,.54),(1.-smoothstep(.06,.09+px,d))*step(.5,fract(z*.1)));return mix(tar,vec3(.58),(1.-smoothstep(.05,.08+px,abs(d-w+.35)))*.85);}
 return vec3(.075,.085,.095)*(1.+f.x*.1);
}
void main(){vec3 p=vW;float px=length(fwidth(p.xz));vec4 A=age(p.z,0.),B=age(p.z,1.),C=age(p.z,2.),D=age(p.z,3.);float snowy=A.w,field=B.w,yard=C.x,kind=C.y*8.,w=C.z*6.,lamps=C.w,rail=D.x;
 float dx=p.x-rx(p.z),d=abs(dx);vec4 n=fbm(vec3(p.x,0.,p.z),.045,5,px);vec4 f=fbm(vec3(p.x,3.,p.z),.6,4,px);
 vec3 c=mix(B.rgb*B.rgb,A.rgb*A.rgb,smoothstep(-.4,.5,n.x+f.x*.4))*(1.+f.x*.55);
 vec2 q=vec2(p.x*.045+n.x*.12,p.z*.03);ivec2 ci=ivec2(floor(q));float h=h13(ivec3(ci,5));vec3 crop=mix(vec3(.07,.11,.03),vec3(.36,.28,.11),h*h);crop=mix(crop,vec3(.13,.09,.055),step(.82,h13(ivec3(ci,9))));crop*=1.-.3*smoothstep(.3,.5,abs(fract(p.x*(h>.5?1.2:.0)+p.z*(h>.5?.0:1.2))-.5))*(1.-smoothstep(.1,.4,px));vec2 e=abs(fract(q)-.5);crop=mix(crop,vec3(.03,.05,.018),smoothstep(.465,.49,max(e.x,e.y)));
 c=mix(c,crop*(1.+f.x*.25),step(h13(ivec3(ci,13)),field)*smoothstep(12.,20.,d)*(1.-.85*yard*(1.-smoothstep(50.,85.,d))));
 float hard=smoothstep(.55,1.,yard);float court=smoothstep(.1,.6,yard)*(1.-smoothstep(20.+yard*36.,34.+yard*60.,d+n.x*14.));vec3 dirt=mix(vec3(.2,.155,.1),vec3(.12,.118,.115),hard)*(1.+f.x*.3);c=mix(c,dirt,court*.9);
 /* a paved edge for walkers once the streets are paved */
 float walk=hard*smoothstep(3.6,5.,kind+.5)*(1.-smoothstep(w+2.3,w+2.4+px,d))*step(w,d);vec2 fl=pave(vec2(dx*1.1,p.z*1.1),.03,px*1.2,5);c=mix(c,vec3(.25,.24,.225)*(.85+.3*fl.x)*mix(.6,1.,fl.y),walk);c*=1.-.5*walk*(1.-smoothstep(.0,.2+px,d-w));
 vec3 snow=vec3(.62,.68,.76)*(.92+n.x*.14);float sn=smoothstep(.28,.72,snowy+n.x*.25+f.x*.1+smoothstep(6.,16.,p.y)*.2*(snowy+.1));c=mix(c,snow,sn);
 float edge=kind<1.5?.5+f.x*.7:kind<3.5?.35+f.x*.35:.04;float on=1.-smoothstep(w-.12,w+edge+px,d);float t0=floor(kind+.02),bl=smoothstep(.2,.8,fract(kind+.02)-.0);vec3 road=surface(int(t0),dx,p.z,d,w,c,f,px);if(bl>.01)road=mix(road,surface(int(t0)+1,dx,p.z,d,w,c,f,px),bl);road=mix(road,snow*.72,sn*(kind<4.5?.7:.45));c=mix(c,road,on);
 /* rails on the left */
 if(rail>.02){float r=-dx-w-8.5;float bed=(1.-smoothstep(1.5,1.9+f.x*.4,abs(r)))*rail;vec3 bc=vec3(.12,.11,.1)*(1.+f.x*.9);bc=mix(bc,vec3(.09,.06,.04),step(abs(r),1.15)*step(.55,fract(p.z*1.1))*(1.-smoothstep(.25,.6,px)));bc=mix(bc,vec3(.42,.43,.45),1.-smoothstep(.06,.1+px,abs(abs(r)-.75)));c=mix(c,bc,bed);}
 vec3 N=normalize(cross(dFdx(vec3(p.x,p.y,-p.z)),dFdy(vec3(p.x,p.y,-p.z))));if(N.y<0.)N=-N;N=normalize(N-vec3(f.y,0.,-f.w)*.1*(1.-on)*(1.-court*hard));c*=light(N);
 float night=1.-uDay;float gap=kind<5.5?15.:18.;float lz=abs(fract(p.z/gap+.5)-.5)*gap;float lamp=exp(-(pow(d-w-.3,2.)*.7+lz*lz)*.05)*lamps*night;c+=vec3(1.,.68,.36)*(vec3(.02)+dirt*.6)*lamp*4.2;
 float lite=smoothstep(7.2,8.,kind);c+=vec3(.55,.85,1.)*lite*on*(exp(-pow((d-w+.3)*7.,2.))*(.35+night)+exp(-d*d*90.)*step(.5,fract(p.z*.08-uTime*.35))*.8);
 c=air(c,vD,0.);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const SKY_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vP; uniform vec3 uTop; uniform float uTime,uCold,uRing,uCity; ${AIR} ${NOISE}
void main(){vec3 d=normalize(vP);float y=max(d.y,0.),night=1.-uDay;vec3 c=mix(uHaze,uTop,1.-exp(-y*4.6));float s=max(dot(d,uSunW),0.);vec3 warm=mix(vec3(1.,.45,.18),vec3(1.,.86,.62),smoothstep(.2,.6,uSunW.y));c+=warm*(pow(s,7.)*.26+pow(s,60.)*.35+smoothstep(.9994,.9998,s)*4.)*smoothstep(.02,.35,uDay);
 vec4 n=fbm(vec3(d.xz/(y+.13)*1.1+uTime*.006,2.),1.,5,.004);float cl=smoothstep(.02,.62,n.x)*smoothstep(0.,.14,y);vec3 lit=mix(vec3(.05,.06,.09)+uHaze*.35,mix(vec3(1.,.62,.42),vec3(1.,.97,.93),smoothstep(.45,.95,uDay))*(.55+.4*s),smoothstep(.0,.5,uDay));c=mix(c,lit,cl*(1.-y*.55)*(.72+.2*uSmog));
 vec3 g=floor(d*230.);float st=h13(ivec3(g));c+=vec3(.85,.9,1.)*step(.9972,st)*smoothstep(.35,.9,night)*(1.-cl)*smoothstep(.05,.3,y)*(.35+.65*fract(st*911.))*(1.-uCity*.65)*(.75+.25*sin(uTime*2.+st*900.));
 /* the milky way on nights without lamps, and northern lights in the cold ages */
 float band=exp(-pow(dot(d,normalize(vec3(.5,.42,.75)))*4.2,2.));c+=vec3(.16,.17,.23)*band*(.35+.8*max(n.x+.25,0.))*night*(1.-uCity)*(1.-cl);
 float au=sin(d.x*7.+uTime*.12+n.y*.12)*.5+.5;c+=mix(vec3(.08,.5,.28),vec3(.3,.12,.5),smoothstep(.2,.55,y))*pow(au,3.)*smoothstep(.06,.2,y)*(1.-smoothstep(.3,.7,y))*uCold*night*.8;
 float r=dot(d,normalize(vec3(.35,-.62,.7)));c+=vec3(.75,.9,1.)*uRing*(smoothstep(.014,.008,abs(r))*.75+smoothstep(.006,.002,abs(r-.026))*.4)*smoothstep(0.,.08,d.y);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const RUN = /* glsl */ `float along(float z,vec4 r){return r.x==0.?z:r.z+mod(z-r.z+r.x*uTime,max(r.w-r.z,1.));}`;
const THING = /* glsl */ `in vec3 tint; in vec2 mat; in vec3 at; in vec4 form; in vec4 run; out vec3 vN; out vec3 vC; out vec3 vB; flat out float vS; flat out float vM; flat out vec2 vL; out float vD; out float vUp; uniform float uTime; ${LAND} ${RUN}
void main(){float s=form.y,H=form.y*form.z;vec3 l=position,m=normal;if(mat.x>7.5&&mat.x<8.5){float a=uTime*(.55+form.w*.5)+form.w*6.;vec2 r=vec2(l.x,l.z-mat.y);float c=cos(a),q=sin(a);l.x=r.x*c-r.y*q;l.z=mat.y+r.x*q+r.y*c;}
 vec3 q=l*vec3(s,s,H);float z=along(at.z,run),x=at.x,y=at.y,rot=form.x;if(run.x!=0.){float g=(rx(z+1.)-rx(z-1.))*.5;x=rx(z)+run.y*sqrt(1.+g*g);y=ry(z)+at.y;rot-=atan(g);}
 float c=cos(rot),k=sin(rot);q.xy=vec2(q.x*c-q.y*k,q.x*k+q.y*c);m=normalize(m/vec3(1.,1.,form.z));m.xy=vec2(m.x*c-m.y*k,m.x*k+m.y*c);vN=vec3(m.x,m.z,-m.y);vC=tint;vB=l*vec3(s,s,H);vS=form.w;vM=mat.x;vL=vec2(age(z,2.).w,age(z,0.).w);
 vec3 p=vec3(x+q.x,y+q.z,z+q.y);vD=p.z-uZ;vUp=vB.z;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const THING_FRAG = /* glsl */ `precision highp float; in vec3 vN; in vec3 vC; in vec3 vB; flat in float vS; flat in float vM; flat in vec2 vL; in float vD; in float vUp; uniform float uTime; uniform vec3 uTop; ${AIR}
float hs(float x){return fract(sin(x*127.1)*43758.5453);} float side(vec2 b){vec2 w=fwidth(b);return w.x>w.y?b.x:b.y;} float tiny(vec2 w){vec2 d=fwidth(w);return smoothstep(.3,.85,max(d.x,d.y));}
/* a wall with windows: size of a cell, share of the cell that is glass, how many are lit */
vec4 wall(vec3 c,vec2 cell,vec2 pane,float lit,out float glow){vec2 w=vec2(side(vB.xy),vB.z)/cell;vec2 f=abs(fract(w)-.5);float far=tiny(w);float win=mix(step(f.x,pane.x)*step(f.y,pane.y),pane.x*pane.y*4.,far);float on=mix(step(1.-lit,hs(floor(w.x)*3.+floor(w.y)*11.+floor(vS*77.))),lit,far);glow=win*on;return vec4(mix(c,vec3(.035,.045,.06),win),win);}
void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float night=1.-uDay,up=step(abs(N.y),.5);vec3 c=vC*(.84+.32*hs(floor(vS*53.)+1.));vec3 e=vec3(0.);float g=0.;int m=int(vM+.5);
 if(m==1&&up>.5){vec4 w=wall(c,vec2(1.75,2.35),vec2(.19,.24),.5,g);c=w.rgb;e=vec3(1.,.66,.3)*g*vL.x*night*1.5;}
 else if(m==2&&up>.5){vec4 w=wall(c,vec2(1.25,1.75),vec2(.27,.3),.46,g);c=w.rgb;e=mix(vec3(1.,.72,.38),vec3(.9,.92,1.),step(.7,vS))*g*vL.x*night*1.25;}
 else if(m==3){vec3 r=reflect(vec3(0.,0.,-1.),N);vec3 sky=mix(uHaze,uTop,smoothstep(0.,.8,abs(r.y)+.25))*1.15;vec4 w=up>.5?wall(vec3(.16,.17,.18),vec2(1.5,2.),vec2(.455,.44),.42,g):vec4(c,1.);c=mix(w.rgb,vC*.55+sky*.6,w.a*.85);e=mix(vec3(1.,.8,.52),vec3(.62,.82,1.),hs(floor(vS*31.)))*g*vL.x*night*1.05;}
 else if(m==4){e=vC*(.25+night*3.4)*clamp(vL.x*1.5,.08,1.);} else if(m==5){e=vC*(2.6+sin(uTime*11.+vS*40.)*.5+sin(uTime*17.+vS*9.)*.35);} else if(m==6){e=vC*(.5+night*1.5);}
 else if(m==7){c*=.72+.5*hs(floor(vB.x*2.3)+floor(vB.y*2.1)*7.+floor(vB.z*2.6)*13.+vS)*(1.-tiny(vB.xz*2.));c*=.6+.4*smoothstep(-.6,.7,N.y);}
 else if(m==9){vec2 w=vec2(vB.x*1.1,vB.y*1.7);vec2 f=abs(fract(w)-.5);c=mix(c+uTop*.35,vec3(.55,.6,.66),step(.46,max(f.x,f.y))*(1.-tiny(w)));} else if(m==10){vec3 k=.5+.5*cos(6.283*(vS+vec3(0.,.33,.67)));e=k*night*vL.x*2.4;c=mix(c,k*.4,.5);}
 c=mix(c,vec3(.68,.74,.82),smoothstep(.25,.7,N.y)*smoothstep(.3,.75,vL.y)*(m==5||m==4?0.:.92));
 c*=light(N)*(.5+.5*smoothstep(-.3,1.8,vUp));c+=e;c=air(c,vD,vUp);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
/* smoke, steam and sparks */
const PUFF_VERT = /* glsl */ `in vec3 at; in vec4 run; in vec2 what; uniform float uTime,uPx; out vec4 vC; ${LAND} ${AIR} ${RUN}
void main(){float k=what.x,t=fract(uTime*(k>2.5?.8:k>1.5?.11:.075)+what.y);float z=along(at.z,run),x=at.x,y=at.y;if(run.x!=0.){x=rx(z)+run.y;y=ry(z)+at.y;z-=run.x*t*6.;}
 float r=what.y*6.283*7.;vec3 p=vec3(x,y,z);p.y+=k>2.5?t*2.4:t*(k>1.5?9.:13.);p.x+=(k>2.5?.25:t*t*9.)+sin(r+t*4.)*(k>2.5?.2:.5+t*1.6);p.z+=cos(r)*(k>2.5?.2:t*1.8);float d=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min((k>2.5?.12:mix(k<.75?.7:1.4,k<.75?3.:k>1.5?6.5:8.,t))*uPx/max(-v.z,.1),260.);
 vec3 c=k>2.5?vec3(3.,1.3,.3):(k>1.5?vec3(.75,.77,.8):k<.75?vec3(.42,.42,.43):vec3(.1,.095,.09))*(.12+uDay*.95);vC=vec4(mix(c,uHaze,k>2.5?0.:smoothstep(40.,270.,d)*.95),k>2.5?1.-t:(k>1.5?.34:k<.75?.1:.42)*smoothstep(0.,.12,t)*(1.-t)*(1.-smoothstep(230.,300.,d)));if(d<1.5)gl_Position=vec4(2.,2.,2.,1.);}`;
const PUFF_FRAG = /* glsl */ `precision highp float; in vec4 vC; void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC.rgb,vC.a*(1.-r)*(1.-r*.4));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const FLAKE_VERT = /* glsl */ `uniform vec3 uEye; uniform float uTime,uPx,uCold; out float vA; void main(){vec3 b=vec3(44.,24.,44.),p=position*b;p.y-=uTime*(1.6+position.x*1.4);p.x+=sin(uTime*.7+position.z*20.)*1.2+uTime*.9;p=mod(p-uEye+b*.5,b)-b*.5+uEye;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(.07*uPx/max(-v.z,.2),1.,7.);vA=smoothstep(.4,.9,uCold)*smoothstep(1.,4.,-v.z)*.75;if(vA<.01)gl_Position=vec4(2.,2.,2.,1.);}`;

/* ---------- the look of the land at a point of the road ---------- */
type Look = { [K in 'snow' | 'field' | 'yard' | 'road' | 'w' | 'town' | 'tall' | 'trees' | 'day' | 'smog' | 'lamps' | 'rail']: number } & { a: number[]; b: number[]; haze: number[]; sky: number[] };
const hues = new Map<string, number[]>(), hue = (x: string) => { let c = hues.get(x); if (!c) { const k = new THREE.Color(x); hues.set(x, c = [k.r, k.g, k.b]); } return c; };
const lookOf = (p: Period): Look => ({ snow: p.snow ?? 0, field: p.field ?? 0, yard: p.yard ?? 0, road: p.road, w: p.w, town: p.town, tall: p.tall ?? 0, trees: p.trees, day: p.day, smog: p.smog ?? 0, lamps: p.lamps ?? 0, rail: p.rail ?? 0, a: hue(p.a), b: hue(p.b), haze: hue(p.haze), sky: hue(p.sky) });
const blend = (out: Look, to: Look, k: number) => { for (const n of Object.keys(out) as (keyof Look)[]) { const x = out[n], y = to[n]; if (typeof x === 'number') (out[n] as number) = x + ((y as number) - x) * k; else x.forEach((q, i) => { x[i] = q + ((y as number[])[i] - q) * k; }); } };
const copy = (l: Look): Look => ({ ...l, a: [...l.a], b: [...l.b], haze: [...l.haze], sky: [...l.sky] });
const RES = 4; // samples per unit of road

export function createTimeScene(box: HTMLElement, on: { frame(): void; lost(): void; idle(): void }): TimeScene | null {
  const stage = createStage(box, (t, dt) => frame(t, dt), { onLost: on.lost, label: 'A road through time. Scroll or drag to travel.' });
  if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, still = reducedMotion();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.1, 900);
  let road: Road = { stops: [], ahead: [], posts: [], gates: [], marks: [], length: 10, end: 0, years: [], undated: 0 }, looks: Look[] = [lookOf(periodAt(-3e6))], dates: number[] = [-3e6];
  const TW = 2048, tex = keep(new THREE.DataTexture(new Uint8Array(TW * 4 * 4), TW, 4)); tex.magFilter = tex.minFilter = THREE.LinearFilter;
  const u = { uZ: { value: 0 }, uAt: { value: new THREE.Vector2() }, tAge: { value: tex }, uLen: { value: 1 }, uTime: { value: 0 }, uSunW: { value: new THREE.Vector3(0.3, 0.3, -1).normalize() }, uHaze: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uDay: { value: 1 }, uSmog: { value: 0 }, uCold: { value: 0 }, uRing: { value: 0 }, uCity: { value: 0 }, uPx: { value: 500 }, uEye: { value: new THREE.Vector3() } };
  const never = <X extends THREE.Object3D>(x: X): X => { x.frustumCulled = false; scene.add(x); return x; };
  const sky = never(new THREE.Mesh(keep(new THREE.SphereGeometry(700, 32, 20)), keep(new THREE.ShaderMaterial({ vertexShader: 'out vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG, uniforms: u, side: THREE.BackSide, depthWrite: false })))); sky.renderOrder = 1; // after the solid things: only what is left of it is worked out
  // the land under the traveller: rows close together near by, wide apart at the horizon
  { const X = 110, Z = 200, p: number[] = [], ix: number[] = []; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { const a = (i / X) * 2 - 1, b = j / Z; p.push(Math.sign(a) * (Math.abs(a) * 26 + Math.abs(a) ** 3 * 190), b * 60 + b ** 3 * 260 - 14, 0); if (i < X && j < Z) { const k = j * (X + 1) + i; ix.push(k, k + 1, k + X + 1, k + 1, k + X + 2, k + X + 1); } } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, uniforms: u, side: THREE.DoubleSide })))); }

  /* one drawing for each kind of thing; built the first time its years come into sight */
  const mat = keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: THING_FRAG, uniforms: u, side: THREE.DoubleSide }));
  interface Kind { t: Thing; mesh: THREE.Mesh; at: THREE.InstancedBufferAttribute; form: THREE.InstancedBufferAttribute; run: THREE.InstancedBufferAttribute; n: number; max: number; wide: number }
  const kinds = new Map<Thing, Kind>(), MANY: Record<Zone, number> = { house: 420, tall: 260, tree: 900, open: 120, verge: 90, drive: 120, sky: 12, mark: 1 };
  const kind = (t: Thing): Kind => {
    let k = kinds.get(t); if (k) return k; const kit = t.build(), max = t.zone === 'mark' ? 1 : t.max ?? MANY[t.zone], a = (n: number) => { const x = new THREE.InstancedBufferAttribute(new Float32Array(max * n), n); x.setUsage(THREE.DynamicDrawUsage); return x; };
    if (t.zone === 'mark') { const b = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < kit.p.length; i += 3) if (kit.p[i + 2] < 1) { b[0] = Math.min(b[0], kit.p[i]); b[1] = Math.max(b[1], kit.p[i]); b[2] = Math.min(b[2], kit.p[i + 1]); b[3] = Math.max(b[3], kit.p[i + 1]); } kit.box((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, -4, b[1] - b[0] + 1.2, b[3] - b[2] + 1.2, 4.05, '#756b50', 0, 0.97); } // ground of its own, so that it never hangs over a slope
    let wide = 0; for (let i = 0; i < kit.p.length; i += 3) wide = Math.max(wide, Math.abs(kit.p[i]), Math.abs(kit.p[i + 1])); const g = keep(kit.geometry()); k = { t, mesh: never(new THREE.Mesh(g, mat)), at: a(3), form: a(4), run: a(4), n: 0, max, wide }; g.setAttribute('at', k.at); g.setAttribute('form', k.form); g.setAttribute('run', k.run); g.instanceCount = 0; k.mesh.visible = false; kinds.set(t, k); return k;
  };
  const PUFFS = 1400, pg = keep(new THREE.BufferGeometry()), pa = new Float32Array(PUFFS * 3), pr = new Float32Array(PUFFS * 4), pw = new Float32Array(PUFFS * 2); let pn = 0;
  pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); pg.setAttribute('at', new THREE.BufferAttribute(pa, 3)); pg.setAttribute('run', new THREE.BufferAttribute(pr, 4)); pg.setAttribute('what', new THREE.BufferAttribute(pw, 2)); pg.setDrawRange(0, 0);
  const smoke = never(new THREE.Points(pg, keep(new THREE.ShaderMaterial({ vertexShader: PUFF_VERT, fragmentShader: PUFF_FRAG, uniforms: u, transparent: true, depthWrite: false })))); smoke.renderOrder = 3;
  { const n = 700, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = hash3(i, 5, 9); const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const f = never(new THREE.Points(g, keep(new THREE.ShaderMaterial({ vertexShader: FLAKE_VERT, fragmentShader: 'precision highp float; in float vA; uniform float uDay; void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vec3(.35+.6*uDay),vA*(1.-r));}', uniforms: u, transparent: true, depthWrite: false })))); f.renderOrder = 4; }
  // posts for the other things still to be found, and gates where an age begins
  const postG = keep(new THREE.BufferGeometry()), POSTS = 1600; postG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(POSTS * 3), 3)); postG.setAttribute('big', new THREE.BufferAttribute(new Float32Array(POSTS), 1)); postG.setDrawRange(0, 0);
  never(new THREE.Points(postG, keep(new THREE.ShaderMaterial({ uniforms: { ...u, uDpr: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `attribute float big; varying float vA; ${LAND} void main(){vec3 p=position;p.y-=bend(p.z);float d=p.z-uZ;p.z=-p.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(70./-v.z,1.5,7.);vA=smoothstep(-2.,4.,d)*(1.-smoothstep(120.,230.,d))*(big>.5?.95:.5);}`, fragmentShader: 'varying float vA; void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float m=max(q.x,q.y);if(m>.95||m<.45)discard;gl_FragColor=vec4(.93,.9,.84,vA);}' }))));
  const gateMat = keep(new THREE.ShaderMaterial({ uniforms: u, vertexColors: false, vertexShader: `attribute vec3 at; varying vec3 vN; varying float vF; ${LAND} void main(){vec3 p=vec3(at.x+position.x,at.y+position.y-bend(at.z),at.z+position.z);vF=at.z-uZ;vN=normal;p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 vN; varying float vF; uniform vec3 uHaze,uSunW; uniform float uDay; void main(){float l=max(dot(normalize(vec3(vN.x,vN.y,-vN.z)),uSunW),0.);vec3 c=vec3(.5,.46,.39)*(l*1.7*uDay+.05+.17*uDay);c=mix(c,uHaze,smoothstep(60.,250.,vF)*.94);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` }));
  const gateG = keep(new THREE.InstancedBufferGeometry()); { const p: number[] = [], n: number[] = []; for (const [x, y, w, h, d] of [[-6.4, 4.2, 1.3, 8.8, 1.3], [6.4, 4.2, 1.3, 8.8, 1.3], [0, 9.1, 15.4, 1.1, 1.7]] as const) { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(), q = b.getAttribute('position'), m = b.getAttribute('normal'); for (let i = 0; i < q.count; i++) { p.push(q.getX(i) + x, q.getY(i) + y, q.getZ(i)); n.push(m.getX(i), m.getY(i), m.getZ(i)); } } gateG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gateG.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); gateG.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(3 * 40), 3)); gateG.instanceCount = 0; gateMat.side = THREE.DoubleSide; never(new THREE.Mesh(gateG, gateMat)); }

  const go = new Glide(0, 0.34), tilt = new Glide(0, 0.5), mx = new Glide(0, 0.5), my = new Glide(0, 0.5), eye = new THREE.Vector3(), v = new THREE.Vector3(), now = copy(looks[0]); let built = 1e9, cz = 0, fling = 0, ring = 0;
  const lookAt = (s: number): Look => looks[clamp(Math.round(s * RES), 0, looks.length - 1)], yearHere = (s: number): number => dates[clamp(Math.round(s * RES), 0, dates.length - 1)];
  let rises: number[] = [1]; const ground = (x: number, z: number) => { const q = clamp((z / STEP) * RES, 0, rises.length - 1), i = Math.floor(q); return hillY(x, z, rises[i] + ((rises[i + 1] ?? rises[i]) - rises[i]) * (q - i)); };
  const inYears = (t: Thing, y: number) => y >= t.from && y < t.to, of = (z: Zone) => SCENERY.filter(t => t.zone === z), HOUSE = of('house'), TALL = of('tall'), TREE = of('tree'), OPEN = of('open'), VERGE = of('verge'), DRIVE = of('drive'), SKY = of('sky');
  const choose = (list: readonly Thing[], h: number): Thing | null => { let sum = 0; for (const t of list) sum += t.weight ?? 1; let x = h * sum; for (const t of list) { x -= t.weight ?? 1; if (x <= 0) return t; } return list[list.length - 1] ?? null; };
  let marks: { t: Thing; x: number; z: number; r: number }[] = [], lanes: { t: Thing; a: number; b: number }[] = [];

  /** put everything beside the stretch of road in sight */
  function build(z0: number) {
    built = z0; for (const k of kinds.values()) k.n = 0; pn = 0;
    const puff = (t: Thing, x: number, y: number, z: number, size: number, run?: readonly number[]) => {
      if (!t.puff) return; const [kd, px, py, pz] = t.puff, many = kd === 3 || kd < 1 ? 5 : 9;
      for (let i = 0; i < many && pn < PUFFS; i++) { pa.set([x + px * size, y + pz * size, z + py * size], pn * 3); pr.set(run ?? [0, 0, 0, 0], pn * 4); pw.set([kd, (i + hash3(Math.round(x), Math.round(z), i)) / many], pn * 2); pn++; }
    };
    const put = (t: Thing, x: number, y: number, z: number, rot: number, seed: number, tall = 1, run?: readonly number[]) => {
      const k = kind(t); if (k.n >= k.max) return; const size = (t.size ?? 1) * (1 + (t.vary ?? 0) * (hash3(Math.round(seed * 9999), 3, 5) - 0.5));
      k.at.setXYZ(k.n, x, y, z); k.form.setXYZW(k.n, rot, size, tall, seed); if (run) k.run.setXYZW(k.n, run[0], run[1], run[2], run[3]); else k.run.setXYZW(k.n, 0, 0, 0, 0); k.n++; puff(t, x, y, z, size, run);
    };
    const stand = (t: Thing, x: number, z: number, rot: number, seed: number, tall = 1) => put(t, x, ground(x, z) - 0.15, z, t.face ? 0 : rot, seed, tall);
    const near = marks.filter(m => m.z > z0 - 90 && m.z < z0 + 420); for (const m of near) put(m.t, m.x, ground(m.x, m.z) - 0.3, m.z, m.t.face || m.t.at! > 0 ? 0 : Math.PI, 0.5);
    const taken = (x: number, z: number, r: number) => near.some(m => Math.abs(x - m.x) < m.r + r && Math.abs(z - m.z) < m.r + r);
    const C = 6.5, j0 = Math.floor((z0 - 20) / C);
    for (let j = j0; j < j0 + 52; j++) {
      const z = (j + 0.5) * C, l = lookAt(z / STEP), y = yearHere(z / STEP), mid = roadX(z), here = (list: readonly Thing[]) => list.filter(t => inYears(t, y)), homes = here(HOUSE), high = here(TALL), woods = here(TREE), odd = here(OPEN);
      for (let q = 0; q < 35; q++) { // from the road outwards, so that what is near is never the part left out
        const i = q % 2 ? (q + 1) / 2 : -q / 2; if (Math.abs(i) < 2 || (i === -2 && l.rail > 0.3) || (i === 2 && y >= 2055)) continue;
        const h = hash3(i, j, 3), r = hash3(i, j, 7), t = hash3(i, j, 11), g = hash3(i, j, 17), x = mid + i * C + (r - 0.5) * 2.6 + Math.sign(i) * Math.max(0, l.w - 3), zz = z + (t - 0.5) * 2.6, d = Math.abs(i) * C, far = d > 62;
        if (taken(x, zz, 4)) continue;
        let sum = 0, thing: Thing | null = null; for (const o of odd) { if (d < (o.at ?? 15)) continue; sum += (o.share ?? 0.02) * (l.town > 0.7 && d < 30 ? 0.3 : 1); if (h < sum) { thing = o; break; } }
        if (thing) { stand(thing, x, zz, r * 6.28, t); continue; }
        const town = l.town * (1.35 - d / (30 + l.town * 95)), quarter = Math.floor(r * 4) * 1.5708;
        if (town > 0.02 && g < Math.min(0.94, town * 0.95) && homes.length) {
          const up = high.length && d > 17 && hash3(i, j, 23) < l.tall * (0.35 + d / 55) ? choose(high, t) : null;
          if (up) stand(up, x, zz, up.puff ? 0 : quarter, t, up.grow ? 0.5 + up.grow * (0.25 + r * r * 1.15) : 1);
          else { const k = choose(homes, hash3(i, j, 29)); if (k) stand(k, x, zz, l.town > 0.45 ? (i > 0 ? 0 : Math.PI) + (r < 0.3 ? 1.5708 : 0) : r * 6.28, t); }
        } else if (hash3(i, j, 31) < (far ? l.trees * 1.5 : l.trees * (1 - l.yard * 0.45) + 0.008)) { const k = choose(woods, hash3(i, j, 37)); if (k) stand(k, x, zz, r * 6.28, t); }
      }
    }
    for (const t of VERGE) {
      const e = t.every ?? 20, rail = (t.at ?? 1) > 4;
      for (let n = Math.ceil((z0 - 16) / e); n * e < z0 + 300; n++) { const z = n * e; if (!inYears(t, yearHere(z / STEP))) continue; const w = lookAt(z / STEP).w + (t.at ?? 1), g = Math.atan((roadX(z + 1) - roadX(z - 1)) / 2); for (const side of t.both ? [1, -1] : [rail ? 1 : -1]) { const x = roadX(z) + side * w; put(t, x, rail ? roadY(z) - 0.2 : ground(x, z) - 0.1, z, (side > 0 ? 0 : Math.PI) - g, hash3(n, side, 5)); } }
    }
    for (const { t, a, b } of lanes) {
      if (b < z0 - 60 || a > z0 + 420) continue; const e = Math.max(t.every ?? 40, (b - a) / Math.max(1, (t.max ?? 60) / (t.both ? 2 : 1))), many = Math.max(1, Math.floor((b - a) / e)), w = lookAt((a + b) / 2 / STEP).w, at = t.at ?? 0, off = at < -4 ? at - w : w + at, sp = t.speed ?? 0;
      for (const side of t.both ? [1, -1] : [1]) for (let n = 0; n < many; n++) {
        const seed = hash3(n, side, 41), z = a + (n + 0.2 + seed * 0.6) * e;
        if (sp) put(t, 0, t.height ?? 0, z, t.both && side > 0 ? Math.PI : 0, seed, 1, [t.both && side > 0 ? sp : -Math.abs(sp), t.both ? side * off : off, a, b]); // they drive on the right
        else if (z > z0 - 20 && z < z0 + 300) put(t, roadX(z) + (n % 2 ? off : -off), roadY(z), z, n % 2 ? 0.1 : 3.2, seed);
      }
    }
    for (const t of SKY) { const e = t.every ?? 200; for (let n = Math.ceil((z0 - 30) / e - 1); n * e < z0 + 420; n++) { const seed = hash3(n, 7, Math.round(e)), z = (n + seed * 0.7) * e; if (z < 0 || !inYears(t, yearHere(z / STEP))) continue; const side = seed > 0.5 ? 1 : -1; put(t, roadX(z) + side * (16 + 42 * hash3(n, 9, 2)), roadY(z) + (t.height ?? 30) * (0.8 + 0.5 * hash3(n, 3, 8)), z, 0.5 * side, seed); } }
    for (const k of kinds.values()) { k.mesh.visible = k.n > 0; if (!k.n) continue; (k.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount = k.n; for (const x of [k.at, k.form, k.run]) { x.clearUpdateRanges(); x.addUpdateRange(0, k.n * x.itemSize); x.needsUpdate = true; } }
    for (const x of ['at', 'run', 'what']) pg.getAttribute(x).needsUpdate = true; pg.setDrawRange(0, pn);
    const p = postG.getAttribute('position') as THREE.BufferAttribute; let n = 0;
    for (const a of road.posts) { const z = a * STEP; if (z < z0 - 10 || z > z0 + 250 || n >= POSTS) continue; const x = roadX(z) + (n % 2 ? 1 : -1) * (6 + hash3(n, 1, Math.round(a * 50)) * 13); p.setXYZ(n, x, ground(x, z) + 1.1, z); n++; }
    p.needsUpdate = true; postG.setDrawRange(0, n);
  }
  function frame(t: number, dt: number) {
    if (fling && !held) { go.to = clamp(go.to + fling * dt, 0, road.length); fling *= Math.exp(-dt * 2.6); if (Math.abs(fling) < 0.01) fling = 0; }
    go.step(dt); cz = go.x * STEP; u.uZ.value = cz; u.uTime.value = still ? 0 : t; u.uAt.value.set(roadX(cz), cz);
    // the light changes with the year, a little ahead of the traveller, and never all at once
    const e = dt >= 1 ? 1 : 1 - Math.exp(-dt * 1.7); blend(now, lookAt(go.x + 1.5), e); ring += ((yearHere(go.x + 2) >= 2220 ? 1 : 0) - ring) * e; const day = now.day, dim = 0.16 + 0.84 * sstep(0, 0.5, day), top = 0.35 + 0.5 * day;
    u.uDay.value = day; u.uSmog.value = now.smog; u.uCold.value = now.snow; u.uRing.value = ring; u.uCity.value = now.lamps * now.town;
    u.uSunW.value.set(0.44, 0.02 + 0.66 * day * day, -0.8).normalize(); u.uHaze.value.setRGB(now.haze[0] * dim, now.haze[1] * dim, now.haze[2] * dim); u.uTop.value.setRGB(now.sky[0] * top, now.sky[1] * top, now.sky[2] * top);
    if (Math.abs(cz - built) > 12) build(cz);
    const turn = (roadX(cz + 14) - roadX(cz)) / 14; tilt.to = still ? 0 : clamp(-turn * 0.22 - go.v * 0.002, -0.12, 0.12); tilt.step(dt); mx.step(dt); my.step(dt);
    eye.set(roadX(cz) + mx.x * 1.3, roadY(cz) + 3.6 - my.x * 0.7, -cz); camera.position.copy(eye); u.uEye.value.copy(eye); v.set(roadX(cz + 24), roadY(cz + 24) + 3.1, -(cz + 24)); camera.up.set(0, 1, 0); camera.lookAt(v); camera.rotateZ(tilt.x);
    camera.fov = (size.w < size.h ? 74 : 56) + (still ? 0 : clamp(Math.abs(go.v) * 0.8, 0, 16)); camera.aspect = size.w / size.h; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(eye); u.uPx.value = (size.h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
    renderer.render(scene, camera); on.frame();
  }
  const project = (x: number, y: number, z: number, out: Placed): boolean => { const d = z - cz; if (d < 2.4 || d > 175) return false; const g = ground(x, z), b = Math.max(d, 0) ** 2 * 0.00052, px = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); v.set(x, g + y - b, -z).applyMatrix4(camera.matrixWorldInverse); const depth = -v.z; if (depth < 1.5) return false; out.x = size.w / 2 + (v.x * px) / depth; out.y = size.h / 2 - (v.y * px) / depth; out.scale = px / depth / 62; out.stem = y * 62; out.near = depth; out.alpha = sstep(2.4, 6, d) * (1 - sstep(95, 170, d)); return true; };

  /* the hand */
  let held = false, ly = 0, lx = 0, lt = 0;
  const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); fling = 0; go.time = 0.34; const dd = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY; go.to = clamp(go.to + clamp(dd * (e.deltaMode === 1 ? 33 : 1), -240, 240) * 0.02, 0, road.length); on.idle(); };
  const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button,[role=slider]')) return; held = true; fling = 0; const p = local(e); lx = p.x; ly = p.y; lt = performance.now(); canvas.setPointerCapture?.(e.pointerId); on.idle(); };
  const move = (e: PointerEvent) => { const p = local(e); mx.to = (p.x / size.w) * 2 - 1; my.to = (p.y / size.h) * 2 - 1; if (!held) return; const d = ((p.y - ly) + (lx - p.x) * 0.6) * 0.018; go.to = clamp(go.to + d, 0, road.length); const n = performance.now(); fling = fling * 0.6 + (d / Math.max(0.008, (n - lt) / 1000)) * 0.4; lx = p.x; ly = p.y; lt = n; };
  const up = () => { if (held && performance.now() - lt > 90) fling = 0; fling = clamp(fling, -30, 30); held = false; };
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 8, PageDown: -8 }[e.key]; if (d) go.to = clamp(go.to + d, 0, road.length); else if (e.key === 'Home') go.to = 0; else if (e.key === 'End') go.to = road.end; else return; fling = 0; e.preventDefault(); e.stopPropagation(); on.idle(); };
  box.addEventListener('wheel', wheel, { passive: false }); box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);

  const api: TimeScene = {
    setRoad(r) {
      road = r; u.uLen.value = r.length * STEP; const n = Math.ceil(r.length * RES) + 1, raw: Look[] = []; dates = []; for (let i = 0; i < n; i++) { const y = yearAtRoad(r, i / RES); dates.push(y); raw.push(lookOf(periodAt(y))); }
      // open country between the towns, and before each famous building, so that it can be seen: 0 = open, 1 = town
      const country = (x: number): number => { let k = sstep(-0.5, -0.05, Math.sin(x * 0.29 + 0.6) + 0.35 * Math.sin(x * 0.113)); for (const m of r.marks) k = Math.min(k, Math.max(sstep(9, 13, m.s - x), sstep(1.5, 4, x - m.s))); return k; };
      // one land runs into the next over a few steps; only the kind of road changes at once
      looks = raw.map((l, i) => { const o = copy(l); let k = 1; for (let j = Math.max(0, i - 4); j <= Math.min(n - 1, i + 4); j++) if (j !== i) blend(o, raw[j], 1 / ++k); o.road = l.road; const k2 = country(i / RES); o.town *= 0.16 + 0.84 * k2; o.yard *= 0.3 + 0.7 * k2; o.field = Math.min(1, o.field * (1.5 - 0.5 * k2)); return o; });
      marks = r.marks.map(({ thing: t, s: at }) => { const z = at * STEP, w = Math.min(60, kind(t).wide * (t.size ?? 1)); const side = Math.sign(t.at!), bend = [-1, -0.5, 0, 0.5, 1].map(q => side * roadX(z + q * w)); return { t, z, x: side * (Math.max(...bend) + Math.max(Math.abs(t.at!), w * 0.8 + 8)), r: w }; }); // clear of the road where it bends
      rises = dates.map((_, i) => { const z = (i / RES) * STEP; let k = 1; for (const m of marks) k = Math.min(k, 0.05 + 0.95 * sstep(m.r + 6, m.r + 70, Math.abs(z - m.z))); return k; });
      const d = tex.image.data as Uint8Array, B = (x: number) => Math.round(clamp(x, 0, 1) * 255);
      for (let i = 0; i < TW; i++) {
        const x = ((i + 0.5) / TW) * r.length * RES, l = looks[Math.min(n - 1, Math.floor(x))], m = looks[Math.min(n - 1, Math.floor(x) + 1)], f = x % 1, q = (a: number, b: number) => a + (b - a) * f, c = (a: number[], b: number[], k: number) => B(Math.sqrt(q(a[k], b[k])));
        d.set([c(l.a, m.a, 0), c(l.a, m.a, 1), c(l.a, m.a, 2), B(q(l.snow, m.snow))], i * 4); d.set([c(l.b, m.b, 0), c(l.b, m.b, 1), c(l.b, m.b, 2), B(q(l.field, m.field))], (TW + i) * 4);
        d.set([B(q(l.yard, m.yard)), B(l.road / 8), B(q(l.w, m.w) / 6), B(q(l.lamps, m.lamps))], (TW * 2 + i) * 4); d.set([B(q(l.rail, m.rail)), B(rises[Math.min(n - 1, Math.floor(x))]), 0, 255], (TW * 3 + i) * 4);
      }
      tex.needsUpdate = true;
      lanes = DRIVE.flatMap(t => { let a = -1, b = -1; dates.forEach((y, i) => { if (inYears(t, y)) { if (a < 0) a = i; b = i; } }); return a >= 0 && b - a > 8 ? [{ t, a: (a / RES) * STEP, b: (b / RES) * STEP }] : []; });
      const a = gateG.getAttribute('at') as THREE.InstancedBufferAttribute; r.gates.slice(0, 40).forEach((g, i) => { const z = g.s * STEP; a.setXYZ(i, roadX(z), roadY(z), z); }); a.needsUpdate = true; gateG.instanceCount = Math.min(40, r.gates.length); built = 1e9; go.to = clamp(go.to, 0, r.length);
    },
    travel(s, instant) { fling = 0; const far = Math.abs(s - go.x); go.time = clamp(0.3 + far * 0.008, 0.3, 1.1); go.to = clamp(s, 0, road.length); if (instant || still) go.set(go.to); },
    project: (s, side, lane, up2, vital, out) => { const z = s * STEP, x = roadX(z) + side * (vital ? lookAt(s).w + 3.6 : lookAt(s).w + 3.4 + lane * 12); return project(x, vital ? 4.4 : 1.6 + up2 * 5.6, z, out); },
    gate: (s, out) => { const z = s * STEP; const ok = project(roadX(z), 10.6, z, out); return ok; },
    get at() { return go.x; },
    start: stage.start, stop: stage.stop,
    dispose() { box.removeEventListener('wheel', wheel); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); stage.dispose(); },
  };
  if (process.env.NODE_ENV !== 'production') (window as unknown as { __time?: unknown }).__time = Object.assign(api, { toYear: (y: number) => api.travel(Math.max(0, dates.findIndex(x => x >= y) / RES - 2), true), info: () => renderer.info.render });
  return api;
}
