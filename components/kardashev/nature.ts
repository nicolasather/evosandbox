import * as THREE from 'three';
import type { WorldEvent } from '@/lib/kardashev/deep';
import { NOISE, SPHERE_VERT } from './shaders';

/* What the Earth does by itself, shown on the globe: a volcano's column of ash, a comet coming in, waves running out, ice creeping down.
   Much larger than life, or nobody would see it from up here. One at a time; it plays once and then goes on quietly until it is put away. */

export type NatureKind = WorldEvent['k'];
export interface Nature { group: THREE.Group; active: boolean; play(e: { k: NatureKind; at: THREE.Vector3; z: number } | null): void; step(dt: number, dpr: number): void }
const KIND: Record<NatureKind, number> = { eruption: 0, impact: 1, wave: 2, quake: 3, flood: 4, lava: 5, freeze: 6, storm: 7, drought: 8, fire: 9, field: 10 };
const SKIN = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vW; uniform vec3 uAt,uSun; uniform float uT,uKind,uSize,uTime,uOn;
${NOISE}
float ring(float a,float r,float w){return exp(-pow((a-r)/w,2.));}
void main(){ vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p))); float a=acos(clamp(dot(p,uAt),-1.,1.)); vec4 n=fbm(p+uAt*2.,9.,6,px); float day=.35+.65*smoothstep(-.1,.2,dot(p,uSun)); vec3 c=vec3(0.); float o=0.; int k=int(uKind+.5);
 float mark=ring(a,.035+.012*sin(uTime*2.4),.004)*.9; /* where it was */
 if(k==0){ float r=(.05+.16*uSize)*smoothstep(0.,9.,uT)*(1.+n.x*.7); float w=dot(p-uAt,normalize(cross(vec3(0.,1.,0.),uAt)+1e-4)); float f=smoothstep(r*1.5,r*.2,a-w*.55); c=vec3(.17,.155,.145)*day; o=f*.78*smoothstep(-.35,.25,n.x+f*.5); c+=vec3(1.,.32,.06)*exp(-pow(a/.014,2.))*2.; o=max(o,exp(-pow(a/.016,2.))); }
 else if(k==1){ float t=max(uT-2.4,0.); float R=.05+.10*uSize; float fl=exp(-t*1.1)*step(2.4,uT); c=vec3(1.,.72,.42)*fl*3.*exp(-pow(a/(R*(1.+t)),2.)); o=min(1.,fl*1.4*exp(-pow(a/(R*(1.+t*.8)),2.)));
  float s=ring(a,t*.33,.03+t*.012)*exp(-t*.34)*step(2.4,uT); c+=vec3(1.,.5,.2)*s; o=max(o,s); float soot=smoothstep(0.,1.,t/9.)*uSize*smoothstep(3.2*min(1.,t/7.)+.02,.0,a)*smoothstep(-.5,.4,n.x); c=mix(c,vec3(.13,.11,.1)*day,soot*(1.-o)); o=max(o,soot*.74);
  float hole=smoothstep(R*.62,R*.4,a+n.x*.01)*step(2.6,uT); c=mix(c,vec3(1.,.26,.05)*(.8+.5*n.x)*(.35+exp(-t*.12)),hole); o=max(o,hole*.92); }
 else if(k==2||k==3||k==4){ float sp=k==3?.12:.075; float m=.55+.75*uSize; float s=0.; for(int i=0;i<4;i++){float t=mod(uT-float(i)*1.6,6.4+float(i)*0.);if(uT>float(i)*1.6)s+=ring(a,t*sp*m,.006+t*.0022)*exp(-t*.42);} c=k==3?vec3(.96,.62,.32):vec3(.72,.9,1.); o=min(1.,s*.95); if(k==4){float f=smoothstep(.16*uSize*min(1.,uT/6.)+.03,.0,a+n.x*.05);c=mix(vec3(.05,.22,.34)*day*1.7,c,o);o=max(o,f*.72);} }
 else if(k==5){ float r=(.05+.11*uSize)*smoothstep(0.,8.,uT); float f=smoothstep(r*1.3,r*.7,a+n.x*r*.9); float cr=smoothstep(.16,.0,abs(fbm(p+4.,46.,5,px).x)); c=mix(vec3(.07,.05,.045)*day,mix(vec3(1.,.16,.02),vec3(1.,.6,.2),cr)*(1.3+.3*sin(uTime+n.x*20.)),cr*.9+exp(-pow((a-r)/.012,2.))*.6); o=f*.94; }
 else if(k==6){ float e=mix(1.5,uSize>.8?-.05:.62,smoothstep(0.,9.,uT)); float f=smoothstep(e-.05,e+.05,abs(p.y)*1.35+n.x*.13); c=vec3(.8,.86,.93)*(day+.05)*(1.+n.x*.12); o=f*.9; mark=0.; }
 else if(k==7||k==10){ float la=abs(p.y); float band=ring(la,k==7?.72:.45+.25*sin(p.x*3.+p.z*2.+uTime*.12),k==7?.17:.12); vec4 v=fbm(p*vec3(1.,.25,1.)+vec3(uTime*.012,0.,0.),16.,5,px); float cur=smoothstep(-.12,.5,v.x)*band; c=mix(vec3(.16,1.,.5),vec3(.85,.2,.75),smoothstep(.6,.95,la))*1.5; o=cur*smoothstep(0.,3.,uT)*(1.05-.65*smoothstep(-.1,.3,dot(p,uSun))); mark=0.; }
 else { float r=(k==9?.42:.3)*uSize*smoothstep(0.,8.,uT); float f=smoothstep(r*1.25,r*.3,a+n.x*.2); c=k==8?vec3(.62,.44,.23)*day:mix(vec3(.5,.24,.1)*day,vec3(1.,.36,.08),smoothstep(.3,.6,fbm(p+2.,60.,4,px).x)); o=f*.6; }
 c=mix(c,vec3(1.,.82,.56),mark*(1.-o*.5)); o=max(o,mark); o*=uOn; if(o<.004)discard; gl_FragColor=vec4(c,o);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const N = 900;
export function createNature(ball: THREE.BufferGeometry, u: { uSun: { value: THREE.Vector3 }; uTime: { value: number } }, keep: <X extends { dispose(): void }>(x: X) => X): Nature {
  const group = new THREE.Group(); group.visible = false;
  const uAt = { value: new THREE.Vector3(0, 1, 0) }, uT = { value: 0 }, uKind = { value: 0 }, uSize = { value: 1 }, uOn = { value: 0 }, uDpr = { value: 1 };
  const skin = new THREE.Mesh(ball, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: SKIN, transparent: true, depthWrite: false, uniforms: { uAt, uT, uKind, uSize, uOn, ...u } }))); skin.scale.setScalar(1.0042); skin.renderOrder = 6;
  const seed = new Float32Array(N * 4); for (let i = 0; i < N * 4; i++) seed[i] = Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1;
  const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  /* kind 0: a column that spreads out on top; kind 1: a head with a tail coming down, then sparks thrown up and falling back */
  const puffs = new THREE.Points(g, keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uAt, uT, uKind, uSize, uOn, uDpr, ...u },
    vertexShader: `in vec4 seed; uniform vec3 uAt,uSun; uniform float uT,uKind,uSize,uOn,uDpr,uTime; out vec4 vC;
     void main(){ vec3 up=uAt,e=normalize(cross(vec3(0.,1.,0.001),up)),n=cross(up,e); float an=seed.x*6.2832; vec3 side=e*cos(an)+n*sin(an); vec3 q; float s; float lit=.4+.6*smoothstep(-.1,.25,dot(up,uSun));
      if(uKind<.5){ float H=.055+.085*uSize; float life=fract(seed.y+uT*(.10+.05*seed.z)); float born=step(seed.y,uT*.55); float h=1.-pow(1.-life,2.6); float cap=smoothstep(.72,1.,h); q=up*(1.004+H*h)+side*(.004+.012*h*seed.w+cap*(.03+.085*uSize)*life*seed.w)+e*cap*life*.05*uSize; s=(4.+15.*h+13.*cap)*(.6+seed.z*.8); float hot=smoothstep(.2,.0,h); vC=vec4(mix(vec3(.3,.28,.265)*(.6+.7*seed.z)*lit,vec3(1.,.42,.1)*1.6,hot),born*(1.-smoothstep(.82,1.,life))*.62); }
      else { vec3 from=normalize(up*1.1+e*.95+n*.45); float t0=uT/2.4; if(t0<1.){ float k=seed.y*seed.y*.5; float d=(1.-t0)*1.7+k*1.05; q=up*1.+from*d+side*k*.09*seed.w; s=(1.-k*1.7)*15.*(.5+seed.z)+2.; vC=vec4(mix(vec3(1.,.95,.86),vec3(1.,.5,.2),k*2.),(1.-k*1.9)*.9); }
       else { float t=uT-2.4; float v=.10+.30*seed.y; float h=max(0.,v*t-.052*t*t); float out_=t*(.03+.15*seed.w)*uSize; q=normalize(up+side*out_)*(1.003+h*(.35+.75*uSize)); s=(3.+8.*seed.z)*exp(-t*.08); vC=vec4(mix(vec3(1.,.7,.35),vec3(.9,.2,.05),min(1.,t*.25)),step(.0005,h)*exp(-t*.22)); } }
      vec4 m=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(90.,uDpr*s*(1.1/-m.z)); vC.a*=uOn; }`,
    fragmentShader: 'in vec4 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=vC.a*smoothstep(1.,.15,d); if(a<.01)discard; gl_FragColor=vec4(vC.rgb,a); }' })));
  puffs.frustumCulled = false; puffs.renderOrder = 7; group.add(skin, puffs);
  let on = 0;
  const api: Nature = {
    group, active: false,
    play(e) { if (!e) { on = 0; return; } uAt.value.copy(e.at).normalize(); uKind.value = KIND[e.k]; uSize.value = e.z / 3; uT.value = 0; uOn.value = 0; on = 1; api.active = true; },
    step(dt, dpr) { uDpr.value = dpr; if (!api.active) { group.visible = false; return; } uT.value += dt; uOn.value += (on - uOn.value) * Math.min(1, dt * 3); if (!on && uOn.value < 0.01) api.active = false; group.visible = api.active; puffs.visible = uKind.value < 1.5; },
  };
  return api;
}
