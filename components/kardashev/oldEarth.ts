import * as THREE from 'three';
import { smallCopy } from './quiet';
import type { Look } from '@/lib/kardashev/deep';
import { NOISE, SPHERE_VERT } from './shaders';
import { maskOf, paint, type Mask } from './paleo';

/* The Earth before people: a second skin over the globe with its own simple shader, faded in when the clock goes behind the first humans.
   paleo.ts draws where the land lay; this file makes it a planet, from molten rock to grass and ice. */

const W = 768, H = 384;
interface Style { hot: number; sea: [number, number, number]; rock: [number, number, number]; leaf: [number, number, number]; haze: [number, number, number]; thick: number }
const STYLE: Record<Look, Style> = {
  lava: { hot: 1, sea: [0.05, 0.02, 0.015], rock: [0.07, 0.045, 0.04], leaf: [0.1, 0.1, 0.05], haze: [1, 0.36, 0.12], thick: 0.55 },
  young: { hot: 0.07, sea: [0.014, 0.062, 0.048], rock: [0.13, 0.095, 0.08], leaf: [0.1, 0.1, 0.05], haze: [0.95, 0.52, 0.22], thick: 0.75 },
  bare: { hot: 0, sea: [0.006, 0.034, 0.066], rock: [0.3, 0.17, 0.1], leaf: [0.1, 0.12, 0.05], haze: [0.34, 0.52, 0.86], thick: 0.4 },
  snowball: { hot: 0, sea: [0.01, 0.04, 0.07], rock: [0.24, 0.19, 0.16], leaf: [0.1, 0.12, 0.05], haze: [0.5, 0.66, 0.95], thick: 0.35 },
  moss: { hot: 0, sea: [0.006, 0.034, 0.066], rock: [0.27, 0.18, 0.115], leaf: [0.085, 0.13, 0.035], haze: [0.3, 0.52, 0.9], thick: 0.38 },
  green: { hot: 0, sea: [0.005, 0.04, 0.07], rock: [0.25, 0.185, 0.115], leaf: [0.028, 0.075, 0.02], haze: [0.3, 0.54, 0.86], thick: 0.42 },
  dry: { hot: 0, sea: [0.006, 0.036, 0.062], rock: [0.36, 0.2, 0.105], leaf: [0.085, 0.105, 0.035], haze: [0.55, 0.52, 0.6], thick: 0.42 },
  today: { hot: 0, sea: [0.005, 0.022, 0.05], rock: [0.26, 0.2, 0.12], leaf: [0.045, 0.085, 0.024], haze: [0.27, 0.48, 0.9], thick: 0.36 },
};
const FRAG = /* glsl */ `
precision highp float; precision highp int; in vec3 vP; in vec3 vW;
uniform sampler2D tMap,tWas; uniform float uMix,uAmt,uTime,uHot,uThick; uniform vec3 uSun,uCam,uSea,uRock,uLeaf,uHaze;
${NOISE}
void main(){ vec3 p=normalize(vP); float px=max(length(dFdx(p)),length(dFdy(p))); vec4 n=fbm(p,14.,8,px),n2=fbm(p+4.1,90.,6,px);
 vec3 q=normalize(p+(n.yzw-p*dot(n.yzw,p))*.00045+(n2.yzw-p*dot(n2.yzw,p))*.00004); /* ragged coasts */
 vec2 uv=vec2(atan(-q.z,q.x)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5); vec4 m=mix(textureLod(tWas,uv,0.),textureLod(tMap,uv,0.),uMix);
 float land=smoothstep(.42,.58,m.r+n2.x*.12); float shore=m.r*(1.-m.r)*4.; float sd=dot(p,uSun),day=smoothstep(-.09,.13,sd);
 vec3 rock=uRock*(1.+n.x*.7+n2.x*.5)*(.72+m.b*.55); vec3 leaf=uLeaf*(1.+n2.x*.9+n.x*.4); vec3 g=mix(rock,leaf,smoothstep(.12,.6,m.g+n2.x*.22+n.x*.15));
 vec3 sea=uSea+vec3(.02,.075,.07)*shore*(1.-uHot); float ice=smoothstep(.35,.65,m.a+n2.x*.16+n.x*.1); vec3 iceC=vec3(.76,.81,.86)*(1.+n2.x*.14); iceC=mix(iceC,vec3(.3,.47,.58),smoothstep(.03,.0,abs(n.x+n2.x*.3))*.55*(1.-land));
 vec3 a=mix(mix(sea,g,land),iceC,ice); vec3 nn=normalize(p-(n.yzw-p*dot(n.yzw,p))*.004*land-(n2.yzw-p*dot(n2.yzw,p))*.0011*max(land,uHot*.7));
 float d=max(dot(nn,uSun),0.); vec3 sunC=mix(vec3(1.,.48,.22),vec3(1.,.97,.92),smoothstep(-.02,.32,sd)); vec3 c=a*(sunC*d*2.5*day+vec3(.05,.075,.12)*day+vec3(.018,.024,.04)*(1.-day)*1.6);
 vec3 V=normalize(uCam-p),H=normalize(V+uSun); c+=sunC*(pow(max(dot(nn,H),0.),70.)*.12+pow(max(dot(nn,H),0.),380.)*.22)*(1.-land)*(1.-ice)*(1.-uHot)*day;
 /* molten: a thin dark crust, torn open and closing again */
 if(uHot>0.){ vec4 f=fbm(p+vec3(uTime*.0016,0.,uTime*.001),7.,7,px); vec4 f2=fbm(p+9.3+f.yzw*.006,24.,6,px); float crack=smoothstep(.17,.0,abs(f.x+f2.x*.35)); float pool=smoothstep(.12,.5,f2.x+f.x*.6);
  float e=max(crack,pool*.85)*(uHot>.5?1.:smoothstep(.985,.999,1.-abs(f.x))*land*8.*uHot); c+=mix(vec3(1.,.13,.015),vec3(1.,.62,.18),clamp(crack*crack+pool*.3,0.,1.))*e*(1.4+.35*sin(uTime*.8+f.x*30.)); }
 float vd=max(dot(p,V),0.); c=mix(c,uHaze*max(sd+.14,0.)*1.25,clamp(pow(1.-vd,2.6)*uThick+.05*uThick,0.,.85)*day);
 gl_FragColor=vec4(c,uAmt);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;

export interface OldEarth {
  /** what lies at a spot today; null when the map was not to be read */
  landAt(lat: number, lon: number): 'land' | 'sea' | null;
  mesh: THREE.Mesh;
  /** 0 = the Earth of people, 1 = this one */
  amount: number;
  /** colour of the air, for the shell around the globe */
  haze: THREE.Color; thick: number;
  /** still painting or fading: draw on */
  busy: boolean;
  set(view: { age: number; look: Look } | null, instant?: boolean): void;
  step(dt: number): void;
}
export function createOldEarth(geometry: THREE.BufferGeometry, water: THREE.Texture, u: { uSun: { value: THREE.Vector3 }; uCam: { value: THREE.Vector3 }; uTime: { value: number } }, keep: <X extends { dispose(): void }>(x: X) => X): OldEarth {
  const seas = smallCopy(water, 1024, 512); // now: the page lets go of the map once the card has it. Rows start in the north
  const make = () => { const t = keep(new THREE.DataTexture(new Uint8Array(W * H * 4), W, H)); t.wrapS = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; return t; };
  let now = make(), was = make(), mask: Mask | null = null;
  const v3 = (a: number[]) => new THREE.Vector3(...(a as [number, number, number]));
  const un = { tMap: { value: now as THREE.Texture }, tWas: { value: was as THREE.Texture }, uMix: { value: 1 }, uAmt: { value: 0 }, uHot: { value: 0 }, uThick: { value: 0.4 }, uSea: { value: v3(STYLE.green.sea) }, uRock: { value: v3(STYLE.green.rock) }, uLeaf: { value: v3(STYLE.green.leaf) }, uHaze: { value: v3(STYLE.green.haze) }, ...u };
  const mesh = new THREE.Mesh(geometry, keep(new THREE.ShaderMaterial({ vertexShader: SPHERE_VERT, fragmentShader: FRAG, uniforms: un, transparent: true, depthWrite: false })));
  mesh.scale.setScalar(1.0006); mesh.renderOrder = 1; mesh.visible = false;
  let want: { age: number; look: Look } | null = null, drawn = '', row = 0, job: { age: number; look: Look; key: string } | null = null;
  const V = new THREE.Vector3();
  function ready(): Mask | null {
    if (mask || !seas) return mask;
    const d = seas, land = new Uint8Array(1024 * 512); for (let i = 0; i < land.length; i++) land[i] = d[i * 4] < 128 ? 1 : 0;
    return (mask = maskOf(land, 1024, 512, W, H));
  }
  const api: OldEarth = {
    mesh, amount: 0, haze: new THREE.Color().setRGB(...STYLE.green.haze), thick: 0.4, busy: false,
    set(view, instant) { want = view; if (instant) { api.amount = view ? 1 : 0; if (view) { const s = STYLE[view.look]; un.uHot.value = s.hot; } } },
    landAt: (lat, lon) => (seas ? (seas[(Math.min(511, Math.max(0, Math.floor(((90 - lat) / 180) * 512))) * 1024 + (((Math.floor(((lon + 180) / 360) * 1024) % 1024) + 1024) % 1024)) * 4] < 128 ? 'land' : 'sea') : null),
    step(dt) {
      const go = dt >= 1 ? 1 : 1 - Math.exp(-dt * 3), to = want ? 1 : 0; let moving = Math.abs(api.amount - to) > 0.002;
      if (want) {
        const s = STYLE[want.look], fine = want.age > 700 ? 100 : want.age > 100 ? 5 : 2, key = `${want.look}:${Math.round(want.age / fine)}`;
        if (key !== drawn && !job && un.uMix.value >= 1) { if (ready()) { [now, was] = [was, now]; un.tWas.value = was; un.tMap.value = was; job = { ...want, key }; row = 0; } }
        if (job) { const t0 = performance.now(); while (row < H && (dt >= 1 || performance.now() - t0 < Math.max(7, Math.min(60, dt * 400)))) { paint(job.age, job.look, mask!, now.image.data as Uint8Array, row, Math.min(H, row + 12)); row += 12; } if (row >= H) { now.needsUpdate = true; un.tMap.value = now; un.uMix.value = drawn ? 0 : 1; drawn = job.key; job = null; } }
        for (const [k, c] of [['uSea', s.sea], ['uRock', s.rock], ['uLeaf', s.leaf], ['uHaze', s.haze]] as const) un[k].value.lerp(V.set(...c), go);
        un.uHot.value += (s.hot - un.uHot.value) * go; un.uThick.value += (s.thick - un.uThick.value) * go; moving ||= !!job || key !== drawn || un.uMix.value < 1 || Math.abs(un.uHot.value - s.hot) > 0.01;
      }
      if (un.uMix.value < 1) un.uMix.value = Math.min(1, un.uMix.value + dt / 0.45);
      if (!want || drawn) api.amount += (to - api.amount) * go; if (Math.abs(api.amount - to) < 0.002) api.amount = to;
      un.uAmt.value = api.amount; mesh.visible = api.amount > 0.003; api.haze.setRGB(un.uHaze.value.x, un.uHaze.value.y, un.uHaze.value.z); api.thick = un.uThick.value; api.busy = moving;
    },
  };
  return api;
}
