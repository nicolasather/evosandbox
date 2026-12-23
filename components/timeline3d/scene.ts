import * as THREE from 'three';
import { clamp, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { sstep } from '@/components/kardashev/rig';
import { hash3, houseShape, towerShape, treeShape } from '@/components/kardashev/ground';
import { THING_FRAG } from '@/components/kardashev/earthShader';
import { NOISE } from '@/components/kardashev/shaders';
import type { Levels } from '@/lib/kardashev/features';
import { hillY, landIn, roadX, roadY, STEP, yearAtRoad, type Road } from './model';

/* A road through time: ice, then grass, fields, towns, lamps and towers, as the years go by. The land bends away ahead, so each
   age rises over the horizon. The cards beside the road are ordinary page elements (TimelineView), placed by `project`. */

export interface Placed { x: number; y: number; scale: number; /** from the card down to the ground, px at scale 1 */ stem: number; alpha: number; near: number }
export interface TimeScene {
  setRoad(r: Road): void;
  travel(s: number, instant?: boolean): void;
  project(s: number, side: number, lane: number, up: number, major: boolean, out: Placed): boolean;
  gate(s: number, out: Placed): boolean;
  readonly at: number;
  start(): void; stop(): void; dispose(): void;
}
const LAND = /* glsl */ `
float rx(float z){return 13.*sin(z*.0083)+8.*sin(z*.0191+1.3);} float ry(float z){return 2.4*sin(z*.0117)+1.3*sin(z*.0273+2.);}
float hy(float x,float z){float f=clamp((abs(x-rx(z))-9.)/60.,0.,1.);float e=f*f*(3.-2.*f);return ry(z)+e*(9.+8.*sin(x*.031+z*.017)+6.*sin(x*.053-z*.041+1.)+3.*sin(x*.11+z*.09));}
uniform float uZ; float bend(float z){float d=max(z-uZ,0.);return d*d*.00052;}`;
const GROUND_VERT = /* glsl */ `out vec3 vW; out float vD; ${LAND} uniform vec2 uAt; void main(){vec3 p=vec3(position.x+uAt.x,0.,position.y+uAt.y);p.y=hy(p.x,p.z);vW=p;vD=p.z-uZ;p.y-=bend(p.z);p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const GROUND_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vW; in float vD; uniform sampler2D tAge; uniform float uLen,uTime; uniform vec3 uSunW,uHaze; uniform float uDay;
${NOISE} ${LAND}
float bx(vec2 q,float w,float a){vec2 d=abs(fract(q)-.5);return 1.-smoothstep(.5-w-a,.5-w,max(d.x,d.y));}
void main(){vec3 p=vW;float px=length(fwidth(p.xz));vec4 A=texture(tAge,vec2(p.z/uLen,.25)),B=texture(tAge,vec2(p.z/uLen,.75));float ice=A.x,farm=A.y,city=A.z,elec=A.w,ind=B.x,fut=B.y;
 float d=abs(p.x-rx(p.z));vec4 n=fbm(vec3(p.x,0.,p.z),.045,6,px);vec4 f=fbm(vec3(p.x,3.,p.z),.6,5,px);
 vec3 grass=mix(vec3(.05,.068,.024),vec3(.115,.105,.05),smoothstep(-.4,.5,n.x+f.x*.4));vec3 c=grass*(1.+f.x*.5);
 vec2 q=vec2(p.x*.045+n.x*.12,p.z*.03);ivec2 ci=ivec2(floor(q));float h=h13(ivec3(ci,5));vec3 crop=mix(vec3(.06,.095,.025),vec3(.27,.21,.085),h*h);crop*=1.-.25*smoothstep(.3,.5,abs(fract(p.x*(h>.5?1.2:.0)+p.z*(h>.5?.0:1.2))-.5))*(1.-smoothstep(.1,.4,px));vec2 e=abs(fract(q)-.5);crop=mix(crop,vec3(.03,.045,.016),smoothstep(.46,.49,max(e.x,e.y)));
 c=mix(c,crop*(1.+f.x*.2),farm*smoothstep(8.,14.,d)*(1.-smoothstep(.3,.8,city)*(1.-smoothstep(40.,80.,d))));
 float yard=smoothstep(.12,.6,city)*(1.-smoothstep(26.+city*40.,60.+city*50.,d));c=mix(c,mix(vec3(.13,.11,.085),vec3(.085,.084,.084),clamp(ind+elec,0.,1.))*(1.+f.x*.25),yard);
 vec3 snow=vec3(.6,.65,.72)*(.9+n.x*.12);c=mix(c,snow,smoothstep(.25,.75,ice+n.x*.25+smoothstep(6.,16.,p.y)*.25*(ice+.15)));
 /* the road: a trodden path, paving stones, asphalt, a line of light */
 float w=mix(1.5,3.6,smoothstep(.1,.8,city));float on=1.-smoothstep(w-.15,w+.2+max(0.,.5+f.x)*.8*(1.-city),d);vec3 path=mix(vec3(.17,.13,.085)*(1.+f.x*.4),vec3(.2,.18,.15)*(.75+.4*bx(vec2(p.x*.9,p.z*.9+floor(p.x*.9)*.5),.44,px)),smoothstep(.15,.4,city));path=mix(path,snow*.8,ice*.7);
 vec3 tar=vec3(.045,.046,.05)*(1.+f.x*.2);float mid=(1.-smoothstep(.07,.1+px,d))*step(.45,fract(p.z*.16));tar=mix(tar,vec3(.5,.47,.4),mid);tar=mix(tar,vec3(.45),(1.-smoothstep(.05,.08+px,abs(d-w+.35)))*.8);path=mix(path,tar,smoothstep(.25,.6,ind+elec*.5));c=mix(c,path,on);
 vec3 N=normalize(cross(dFdx(vec3(p.x,p.y,-p.z)),dFdy(vec3(p.x,p.y,-p.z))));if(N.y<0.)N=-N;N=normalize(N-vec3(f.y,0.,-f.w)*.1*(1.-on));float l=max(dot(N,uSunW),0.);
 vec3 sun=mix(vec3(1.,.55,.3),vec3(1.,.95,.86),smoothstep(.05,.5,uSunW.y));c=c*(sun*l*2.6*uDay+mix(vec3(.05,.065,.11),vec3(.34,.4,.5),uDay)*.7);
 /* lamps along the road once there is electricity */
 float lz=abs(fract(p.z/14.)-.5)*14.;float lamp=exp(-(pow(d-w-.6,2.)+lz*lz)*.05)*elec*(1.-uDay*.85);c+=vec3(1.,.72,.4)*lamp*.4;c+=vec3(.7,.85,1.)*fut*on*exp(-pow((d-w+.3)*6.,2.))*.8;
 c=mix(c,uHaze,smoothstep(60.,250.,vD)*.94);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const SKY_FRAG = /* glsl */ `precision highp float; precision highp int; in vec3 vP; uniform vec3 uHaze,uSunW; uniform float uDay,uTime; ${NOISE}
void main(){vec3 d=normalize(vP);float y=max(d.y,0.);vec3 top=mix(vec3(.004,.006,.014),vec3(.06,.13,.27),uDay);vec3 c=mix(uHaze,top,1.-exp(-y*5.5));float s=max(dot(d,uSunW),0.);c+=vec3(1.,.55,.25)*(pow(s,9.)*.22+pow(s,180.)*1.4)*(.25+uDay*.75);
 vec4 n=fbm(vec3(d.xz/(y+.13)*1.1+uTime*.006,2.),1.,5,.004);c+=mix(vec3(.05,.06,.09),vec3(1.,.78,.6)*.55,uDay)*smoothstep(.05,.7,n.x)*smoothstep(0.,.16,y)*(1.-y)*.7;
 float st=h13(ivec3(floor(d*210.)));c+=vec3(.8,.85,1.)*step(.9975,st)*(1.-uDay)*smoothstep(.05,.3,y)*st*.6;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const THING = /* glsl */ `in vec3 at; in vec4 form; in vec4 look; out vec3 vN; out vec3 vC; out vec3 vB; flat out float vSeed; flat out float vKind; out float vFar; ${LAND}
void main(){float c=cos(form.x),s=sin(form.x);vec3 q=position*vec3(form.y,form.y,form.z);q.xy=vec2(q.x*c-q.y*s,q.x*s+q.y*c);vec3 n=normalize(normal/vec3(form.y,form.y,form.z));vN=vec3(n.x*c-n.y*s,n.x*s+n.y*c,n.z);vC=color;vB=position;vSeed=look.x;vKind=0.;
 vec3 p=vec3(at.x+q.x,at.y+q.z-bend(at.z),-(at.z+q.y));vFar=at.z-uZ;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const THING_F = THING_FRAG.replace('void main(){', 'in float vFar; uniform vec3 uHaze; void main(){').replace('gl_FragColor=vec4(c,1.);', 'c=mix(c,uHaze,smoothstep(60.,250.,vFar)*.94);gl_FragColor=vec4(c,1.);');

export function createTimeScene(box: HTMLElement, on: { frame(): void; lost(): void; idle(): void }): TimeScene | null {
  const stage = createStage(box, (t, dt) => frame(t, dt), { onLost: on.lost, label: 'A road through time. Scroll or drag to travel.' });
  if (!stage) return null;
  const { renderer, canvas, size, keep } = stage, still = reducedMotion();
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(58, 1, 0.1, 700);
  let road: Road = { stops: [], ahead: [], gates: [], length: 10, end: 0, years: [] };
  const TW = 512, age = keep(new THREE.DataTexture(new Uint8Array(TW * 2 * 4), TW, 2)); age.magFilter = age.minFilter = THREE.LinearFilter;
  const u = { uZ: { value: 0 }, uAt: { value: new THREE.Vector2() }, tAge: { value: age }, uLen: { value: 1 }, uTime: { value: 0 }, uSunW: { value: new THREE.Vector3(0.3, 0.3, -1).normalize() }, uSunL: { value: new THREE.Vector3() }, uHaze: { value: new THREE.Color() }, uDay: { value: 1 }, uTint: { value: new THREE.Vector3() }, uElec: { value: 0 }, uInd: { value: 0 }, uCity: { value: 0 }, uFut: { value: 0 }, uNet: { value: 0 }, uDry: { value: 0 }, uCold: { value: 0 }, uFine: { value: 0.3 } };
  const never = <X extends THREE.Object3D>(x: X): X => { x.frustumCulled = false; scene.add(x); return x; };
  const sky = never(new THREE.Mesh(keep(new THREE.SphereGeometry(500, 32, 20)), keep(new THREE.ShaderMaterial({ vertexShader: 'out vec3 vP; void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SKY_FRAG, uniforms: u, side: THREE.BackSide, depthWrite: false })))); sky.renderOrder = -2;
  // the land under the traveller: rows close together near by, wide apart at the horizon
  { const X = 110, Z = 200, p: number[] = [], ix: number[] = []; for (let j = 0; j <= Z; j++) for (let i = 0; i <= X; i++) { const a = (i / X) * 2 - 1, b = j / Z; p.push(Math.sign(a) * (Math.abs(a) * 26 + Math.abs(a) ** 3 * 190), b * 60 + b ** 3 * 230 - 14, 0); if (i < X && j < Z) { const k = j * (X + 1) + i; ix.push(k, k + 1, k + X + 1, k + 1, k + X + 2, k + X + 1); } } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: GROUND_VERT, fragmentShader: GROUND_FRAG, uniforms: u, side: THREE.DoubleSide })))); }
  const make = (kind: number, g: THREE.InstancedBufferGeometry, max: number) => { keep(g); const at = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3), form = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), look = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('at', at); g.setAttribute('form', form); g.setAttribute('look', look); g.instanceCount = 0; never(new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: THING, fragmentShader: THING_F, vertexColors: true, uniforms: { ...u, uKind: { value: kind } } })))); return { g, at, form, look, n: 0, max }; };
  const kinds = [make(0, treeShape(1), 3600), make(1, houseShape(), 1500), make(2, towerShape(), 700)] as const;
  // posts for what is not found yet, and gates where an age begins
  const postG = keep(new THREE.BufferGeometry()), POSTS = 1600; postG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(POSTS * 3), 3)); postG.setAttribute('big', new THREE.BufferAttribute(new Float32Array(POSTS), 1)); postG.setDrawRange(0, 0);
  never(new THREE.Points(postG, keep(new THREE.ShaderMaterial({ uniforms: { ...u, uDpr: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: `attribute float big; varying float vA; ${LAND} void main(){vec3 p=position;p.y-=bend(p.z);float d=p.z-uZ;p.z=-p.z;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((big>.5?150.:70.)/-v.z,1.5,big>.5?14.:7.);vA=smoothstep(-2.,4.,d)*(1.-smoothstep(120.,230.,d))*(big>.5?.95:.5);}`, fragmentShader: 'varying float vA; void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float m=max(q.x,q.y);if(m>.95||m<.45)discard;gl_FragColor=vec4(.93,.9,.84,vA);}' }))));
  const gateMat = keep(new THREE.ShaderMaterial({ uniforms: u, vertexColors: false, vertexShader: `attribute vec3 at; varying vec3 vN; varying float vF; ${LAND} void main(){vec3 p=vec3(at.x+position.x,at.y+position.y-bend(at.z),at.z+position.z);vF=at.z-uZ;vN=normal;p.z=-p.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`, fragmentShader: `varying vec3 vN; varying float vF; uniform vec3 uHaze,uSunW; uniform float uDay; void main(){float l=max(dot(normalize(vec3(vN.x,vN.y,-vN.z)),uSunW),0.);vec3 c=vec3(.5,.46,.39)*(l*1.7*uDay+.22);c=mix(c,uHaze,smoothstep(60.,250.,vF)*.94);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` }));
  const gateG = keep(new THREE.InstancedBufferGeometry()); { const p: number[] = [], n: number[] = []; for (const [x, y, w, h, d] of [[-6.4, 4.2, 1.3, 8.8, 1.3], [6.4, 4.2, 1.3, 8.8, 1.3], [0, 9.1, 15.4, 1.1, 1.7]] as const) { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(), q = b.getAttribute('position'), m = b.getAttribute('normal'); for (let i = 0; i < q.count; i++) { p.push(q.getX(i) + x, q.getY(i) + y, q.getZ(i)); n.push(m.getX(i), m.getY(i), m.getZ(i)); } } gateG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gateG.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); gateG.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(3 * 40), 3)); gateG.instanceCount = 0; gateMat.side = THREE.DoubleSide; never(new THREE.Mesh(gateG, gateMat)); }

  const go = new Glide(0, 0.34), tilt = new Glide(0, 0.5), mx = new Glide(0, 0.5), my = new Glide(0, 0.5), lv: Levels = { ...landIn(-3e6) }, eye = new THREE.Vector3(), v = new THREE.Vector3(); let built = 1e9, cz = 0, fling = 0;
  const memo = new Map<number, Levels>(), landAt = (s: number): Levels => { const k = Math.round(s * 2); let l = memo.get(k); if (!l) memo.set(k, l = landIn(yearAtRoad(road, k / 2))); return l; };

  /** put trees, houses and towers beside the stretch of road in sight */
  function build(z0: number) {
    built = z0; for (const k of kinds) k.n = 0;
    const put = (k: (typeof kinds)[number], x: number, z: number, rot: number, w: number, h: number, seed: number) => { if (k.n >= k.max) return; k.at.setXYZ(k.n, x, hillY(x, z) - 0.15, z); k.form.setXYZW(k.n, rot, w, h, 0); k.look.setXYZW(k.n, seed, 0, 0, 0); k.n++; };
    const C = 6.5, j0 = Math.floor((z0 - 20) / C);
    for (let j = j0; j < j0 + 46; j++) { const z = (j + 0.5) * C, l = landAt(z / STEP), mid = roadX(z); for (let i = -17; i <= 17; i++) { if (Math.abs(i) < 2) continue; const h = hash3(i, j, 3), r = hash3(i, j, 7), t = hash3(i, j, 11), x = mid + i * C + (r - 0.5) * 3, zz = z + (t - 0.5) * 3, d = Math.abs(i) * C;
      const town = l.city * 1.25 - d / 110, green = 1 - l.ice * 0.72;
      if (town > 0.1 && h < 0.25 + town * 0.7) { if (h < (l.electric + l.future * 0.4) * 0.42 && d > 24) put(kinds[2], x, zz, 0, C * 0.92, 9 + 25 * r * r * (0.35 + l.electric + l.future * 0.5), t); else put(kinds[1], x, zz, r < 0.5 ? 0 : Math.PI / 2, C * 0.92, 3.4 + 1.8 * t, t); }
      else if (l.fire > 0.55 && h < 0.05 && d < 40) put(kinds[1], x, zz, r * 6, C * 0.6, 2.4, t);
      else if (d > 11 && h > 1 - green * (0.42 - l.farm * 0.24)) put(kinds[0], x, zz, r * 6.28, C * (0.85 + t * 0.4), 3.6 + 3.4 * r, t);
    } }
    for (const k of kinds) { k.g.instanceCount = k.n; k.at.needsUpdate = k.form.needsUpdate = k.look.needsUpdate = true; }
    const p = postG.getAttribute('position') as THREE.BufferAttribute, b = postG.getAttribute('big') as THREE.BufferAttribute; let n = 0;
    for (const a of road.ahead) { const z = a.s * STEP; if (z < z0 - 10 || z > z0 + 250 || n >= POSTS) continue; const side = n % 2 ? 1 : -1, x = roadX(z) + side * (5 + hash3(n, 1, Math.round(a.s * 50)) * 13); p.setXYZ(n, x, hillY(x, z) + (a.major ? 2.4 : 1.1), z); b.setX(n, a.major ? 1 : 0); n++; }
    p.needsUpdate = b.needsUpdate = true; postG.setDrawRange(0, n);
  }
  function frame(t: number, dt: number) {
    if (fling && !held) { go.to = clamp(go.to + fling * dt, 0, road.length); fling *= Math.exp(-dt * 2.6); if (Math.abs(fling) < 0.01) fling = 0; }
    go.step(dt); cz = go.x * STEP; u.uZ.value = cz; u.uTime.value = still ? 0 : t; u.uAt.value.set(roadX(cz), cz);
    const want = landAt(go.x + 1.5), e = dt >= 1 ? 1 : 1 - Math.exp(-dt * 2.2); for (const k of Object.keys(lv) as (keyof Levels)[]) lv[k] += (want[k] - lv[k]) * e;
    const night = sstep(0.12, 0.75, lv.electric) * (1 - sstep(0.15, 0.8, lv.future) * 0.55), day = 1 - night * 0.93; u.uDay.value = day; u.uElec.value = lv.electric; u.uInd.value = lv.industry; u.uCity.value = Math.max(lv.city, lv.farm * 0.2); u.uFut.value = lv.future; u.uNet.value = lv.network; u.uCold.value = lv.ice; u.uDry.value = 0.15;
    u.uSunW.value.set(0.42, 0.62 * day - 0.12 + 0.05, -0.8).normalize(); u.uSunL.value.set(u.uSunW.value.x, -u.uSunW.value.z, u.uSunW.value.y);
    u.uHaze.value.setRGB(0.012 + 0.27 * day + 0.045 * night, 0.014 + 0.265 * day + 0.028 * night, 0.026 + 0.29 * day * (0.75 + 0.35 * lv.ice) + 0.012 * night);
    if (Math.abs(cz - built) > 12) build(cz);
    const turn = (roadX(cz + 14) - roadX(cz)) / 14; tilt.to = still ? 0 : clamp(-turn * 0.22 - go.v * 0.002, -0.12, 0.12); tilt.step(dt); mx.step(dt); my.step(dt);
    eye.set(roadX(cz) + mx.x * 1.3, roadY(cz) + 3.3 - my.x * 0.7, -cz); camera.position.copy(eye); v.set(roadX(cz + 24), roadY(cz + 24) + 2.6 - 0.3, -(cz + 24)); camera.up.set(0, 1, 0); camera.lookAt(v); camera.rotateZ(tilt.x);
    camera.fov = (size.w < size.h ? 74 : 56) + (still ? 0 : clamp(Math.abs(go.v) * 1.1, 0, 16)); camera.aspect = size.w / size.h; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); sky.position.copy(eye);
    renderer.render(scene, camera); on.frame();
  }
  const project = (x: number, y: number, z: number, out: Placed): boolean => { const d = z - cz; if (d < 2.4 || d > 175) return false; const g = hillY(x, z), b = Math.max(d, 0) ** 2 * 0.00052, px = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); v.set(x, g + y - b, -z).applyMatrix4(camera.matrixWorldInverse); const depth = -v.z; if (depth < 1.5) return false; out.x = size.w / 2 + (v.x * px) / depth; out.y = size.h / 2 - (v.y * px) / depth; out.scale = px / depth / 62; out.stem = y * 62; out.near = depth; out.alpha = sstep(2.4, 6, d) * (1 - sstep(95, 170, d)); return true; };

  /* the hand */
  let held = false, ly = 0, lx = 0, lt = 0;
  const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const wheel = (e: WheelEvent) => { e.preventDefault(); fling = 0; go.time = 0.34; const dd = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : -e.deltaY; go.to = clamp(go.to + clamp(dd * (e.deltaMode === 1 ? 33 : 1), -240, 240) * 0.011, 0, road.length); on.idle(); };
  const down = (e: PointerEvent) => { if ((e.target as HTMLElement).closest('button,[role=slider]')) return; held = true; fling = 0; const p = local(e); lx = p.x; ly = p.y; lt = performance.now(); canvas.setPointerCapture?.(e.pointerId); on.idle(); };
  const move = (e: PointerEvent) => { const p = local(e); mx.to = (p.x / size.w) * 2 - 1; my.to = (p.y / size.h) * 2 - 1; if (!held) return; const d = ((p.y - ly) + (lx - p.x) * 0.6) * 0.018; go.to = clamp(go.to + d, 0, road.length); const n = performance.now(); fling = fling * 0.6 + (d / Math.max(0.008, (n - lt) / 1000)) * 0.4; lx = p.x; ly = p.y; lt = n; };
  const up = () => { if (held && performance.now() - lt > 90) fling = 0; fling = clamp(fling, -30, 30); held = false; };
  const key = (e: KeyboardEvent) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 8, PageDown: -8 }[e.key]; if (d) go.to = clamp(go.to + d, 0, road.length); else if (e.key === 'Home') go.to = 0; else if (e.key === 'End') go.to = road.end; else return; fling = 0; e.preventDefault(); e.stopPropagation(); on.idle(); };
  box.addEventListener('wheel', wheel, { passive: false }); box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); canvas.addEventListener('keydown', key);

  const api: TimeScene = {
    setRoad(r) {
      road = r; memo.clear(); u.uLen.value = r.length * STEP; const d = age.image.data as Uint8Array; for (let i = 0; i < TW; i++) { const l = landAt(((i + 0.5) / TW) * r.length); d.set([l.ice, l.farm, l.city, l.electric].map(x => x * 255), i * 4); d.set([l.industry, l.future, 0, 1].map(x => x * 255), (TW + i) * 4); } age.needsUpdate = true;
      const a = gateG.getAttribute('at') as THREE.InstancedBufferAttribute; r.gates.slice(0, 40).forEach((g, i) => { const z = g.s * STEP; a.setXYZ(i, roadX(z), roadY(z), z); }); a.needsUpdate = true; gateG.instanceCount = Math.min(40, r.gates.length); built = 1e9; go.to = clamp(go.to, 0, r.length);
    },
    travel(s, instant) { fling = 0; const far = Math.abs(s - go.x); go.time = clamp(0.3 + far * 0.008, 0.3, 1.1); go.to = clamp(s, 0, road.length); if (instant || still) go.set(go.to); },
    project: (s, side, lane, up2, major, out) => { const z = s * STEP, x = roadX(z) + side * (major ? 6.2 : 6.4 + lane * 13); return project(x, major ? 4.2 : 1.6 + up2 * 5.6, z, out); },
    gate: (s, out) => { const z = s * STEP; const ok = project(roadX(z), 10.6, z, out); return ok; },
    get at() { return go.x; },
    start: stage.start, stop: stage.stop,
    dispose() { box.removeEventListener('wheel', wheel); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); stage.dispose(); },
  };
  if (process.env.NODE_ENV !== 'production') (window as unknown as { __time?: unknown }).__time = api;
  return api;
}
