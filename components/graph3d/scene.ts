import * as THREE from 'three';
import { clamp, createFlatStage, createStage, Glide, reducedMotion } from '@/components/space/stage';
import { sstep, wrap } from '@/components/kardashev/rig';
import { drawFlat } from './flat';
import { bowl, GAP, LIT_DOWN, type Space, type Trace } from './model';
import { Lines, Near } from './near';

/* The graph as a place: a bowl of rings you can fly into. Far away only the great inventions and the lines between them show; the
   closer you come, the more lines light up around the point you look at. */

export interface GraphTag { id: string; kind: 'item' | 'era'; x: number; y: number; /** size of the drawing, px; 0 = name only */ tile: number; tone: 'plain' | 'major' | 'up' | 'down' | 'focus'; dim: number }
/** Where the eye is: handed on when the picture has to be made anew, so the player stays where they were. */
export type GraphEye = readonly number[];
export interface GraphScene {
  eye(): GraphEye; look(at: GraphEye): void;
  setFound(found: ReadonlySet<string>, routes: ReadonlyMap<string, readonly string[]>, ready: ReadonlySet<string>): void;
  setTrace(id: string | null, t: Trace | null): void;
  /** show what is not found yet, as points without a name */ setStars(on: boolean): void;
  flyTo(id: string): void;
  /** The whole of it. `near`: only as far away as two neighbours stay well apart on the screen, however much is found. */
  fit(all?: boolean, instant?: boolean, near?: boolean): void;
  frame(t: number, dt: number): void;
  start(): void; stop(): void; dispose(): void;
}
const SEG = 18;
/** how much wider things stand than when the distances below were chosen */
const WIDE = GAP / 1.6;
/** the first look: so many px between two neighbours in the middle of the picture. The rest lies outside, a drag away. */
const FIRST = 100;
/** what is not found yet is a sprinkle, not a carpet: about so many px from one to the next, however far away one is */
const SPRINKLE = 40;
/** so many lines and stems at once at most; with fewer than that in the whole graph all are drawn, always */
const MOST_LINES = 7000, MOST_STEMS = 2200, MANY = 5000;
/* every age has the colour of what it was made of: ochre, ember, hide, grain, clay, gold, bronze, ink, iron, copper wire, phosphor, glass */
const TINTS: Readonly<Record<string, string>> = { origins: '#d9b88f', fire: '#f08a4b', settlement: '#c99a6b', agriculture: '#b9c46a', civilization: '#e0c48a', trade: '#f0cf5e', metallurgy: '#d98d5a', science: '#8fb3d9', industry: '#b7a9a0', electric: '#f2dc8c', computing: '#7fd1b0', network: '#79b8ee', games: '#d58ac0', simulation: '#a99cf0' };
const NODE_VERT = `attribute vec4 look; attribute float mark; attribute vec3 tint; uniform float uDpr,uPx,uTrace,uStars,uT,uWave,uDot; varying vec4 vC; varying float vK; varying float vS; varying float vG;
void main(){ vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; float known=look.x,major=look.y,seed=fract(position.x*12.98+position.z*78.23); float tr=step(.5,mark);
 float w=known>.5?(major>.5?1.5:.86):.26+.07*look.w; float px=max(w*uPx/-v.z,known>.5?(major>.5?6.:uDot):mix(1.3,look.w>.5?4.2:3.2,uStars))*(1.+.35*tr*uTrace); px=min(px,64.); vG=known>.5?(px<3.?1.5:2.3):1.; vS=px; gl_PointSize=px*vG*uDpr;
 float wave=exp(-pow((length(position.xz)-uWave)*.22,2.)); float tw=.72+.28*sin(uT*(.6+seed)+seed*40.);
 vec3 c=known>.5?mix(tint,vec3(1.,.93,.82),major*.35):mix(tint,vec3(1.),.34)*(look.w>.5?1.35:1.12); if(mark>2.5)c=vec3(1.);
 float a=known>.5?1.:mix(.1,(look.w>.5?1.:.85)*tw,uStars)+wave*mix(.12,.5,uStars); a*=mix(1.,known>.5?mix(.18,1.,tr):.3,uTrace); /* thinned out by how close they would stand; what can be made now always stays */ if(known<.5&&look.w<.5){float gap=${GAP.toFixed(2)}*uPx/-v.z;a*=smoothstep(look.z-.04,look.z+.04,clamp(gap*gap/${(SPRINKLE * SPRINKLE).toFixed(1)},.012,1.1));} vC=vec4(c*(1.+wave*.35),min(a,1.)); vK=known>.5?(major>.5?2.:1.):(look.w>.5?3.:0.); }`;
/* finds are small lit solids: a cut gem for a great invention, a bead for the rest; what is still to be found is a point of light */
const NODE_FRAG = `varying vec4 vC; varying float vK; varying float vS; varying float vG; void main(){ vec2 q=(gl_PointCoord*2.-1.)*vG; q.y=-q.y; float gem=step(1.5,vK)*step(vK,2.5); float r=mix(length(q),(abs(q.x)+abs(q.y)*.82)*.95,gem); float e=2.2/max(vS,2.2); float o=1.-smoothstep(1.-e,1.,r);
 if(vK<.5||vK>2.5){ float ring=vK>2.5?smoothstep(.45,.45+e,r):1.; float a=vC.a*o*mix(1.,ring,step(5.,vS)); if(a<.01)discard; gl_FragColor=vec4(vC.rgb,a); return; }
 float z=sqrt(max(0.,1.-min(1.,dot(q,q)))); vec3 n=normalize(vec3(q,z+.05)); if(gem>.5){ vec2 s=sign(q+1e-4); n=normalize(vec3(s.x*.62,s.y*(q.y>.0?.72:.5),.62)); }
 float l=max(dot(n,normalize(vec3(-.5,.75,.6))),0.); vec3 c=vC.rgb*(.2+.95*l)+vec3(1.,.97,.9)*pow(l,gem>.5?7.:22.)*(gem>.5?.35:.6)+vC.rgb*.22*pow(1.-z,2.)*(1.-gem);
 float halo=exp(-max(r-1.,0.)*(gem>.5?2.6:3.4))*(gem>.5?.34:.2)*(1.-smoothstep(1.7,vG,length(q))); float a=max(o,halo)*vC.a; if(a<.008)discard; gl_FragColor=vec4(mix(vC.rgb,c,o),a); }`;
/* a crafting line: a ribbon as wide on screen as we like, rising between the two things it joins, in the colours of both */
const LINE_VERT = `attribute vec3 a; attribute vec3 b; attribute vec2 kind; attribute float mark; attribute vec3 ca; attribute vec3 cb; uniform vec3 uAt; uniform vec2 uView; uniform float uReach,uNear,uCalm,uTrace,uDpr,uFar,uOpen,uR; varying vec4 vC; varying float vD; varying float vT; varying float vM; varying float vV; varying float vP;
vec3 P(float t){ float l=distance(a,b); vec3 m=(a+b)*.5+vec3(0.,l*.2+.3,0.); return mix(mix(a,m,t),mix(m,b,t),t); }
void main(){ float t=position.x; vec3 p=P(t); vec4 c0=projectionMatrix*modelViewMatrix*vec4(p,1.),c1=projectionMatrix*modelViewMatrix*vec4(P(t+.02),1.);
 float ends=1.-smoothstep(uReach*.3,uReach*.8,min(distance(a,uAt),distance(b,uAt))); /* lines that only pass by stay faint */ float near=uNear*(1.-smoothstep(uReach*.35,uReach,distance(p,uAt)))*(.1+.9*ends)*uCalm*mix(1.,.1,smoothstep(26.,120.,distance(a,b))); /* a long thread is only hinted at, or a stone with a thousand children hides them all */ float base=max(near*.7,kind.x*.42*uFar); float tr=step(.5,mark); float al=mix(base,mix(base*.05,mark<1.5?.95:.62,tr),uTrace);
 vec3 c=mix(mix(ca,cb,t),vec3(.85,.82,.76),.12); if(mark>.5)c=mix(c,mark<1.5?vec3(1.,.66,.33):mix(vec3(.74,.84,.97),cb,.3),uTrace); vC=vec4(c,al); vT=t; vM=tr*uTrace; vV=position.y; vP=fract(a.x*3.17+b.z*1.73);
 /* when the tab opens the lines run out from the first fire, one after the other, in the order of the ages */ vD=clamp((uOpen-length(b.xz)/uR*2.6-vP*.5)/.9,0.,1.); vC.a=al=max(al,.55*smoothstep(0.,.1,vD)*(1.-smoothstep(.9,2.6,uOpen-length(b.xz)/uR*2.6-vP*.5))); if(vD<=0.)al=0.;
 if(al<.012){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 d=(c1.xy/c1.w-c0.xy/c0.w)*uView; d=normalize(d+1e-6); float w=mix(1.35+near*.6,3.4,tr*uTrace); c0.xy+=vec2(-d.y,d.x)*position.y*w/uView*2.*c0.w; gl_Position=c0; }`;
const LINE_FRAG = `varying vec4 vC; varying float vT; varying float vM; varying float vV; varying float vP; varying float vD; uniform float uT; void main(){ if(vT>vD)discard; float tip=vD<1.?exp(-(vD-vT)*14.):0.; float v=abs(vV); float body=mix(1.-smoothstep(.35,1.,v),exp(-v*v*5.)*.42+(1.-smoothstep(.16,.36,v))*.75,vM);
 float f=fract(uT*.22+vP-vT*.9); float head=exp(-f*9.); /* one spark runs along each traced line, from what it was made of to what it became */ gl_FragColor=vec4(vC.rgb*(1.+head*1.6*vM)+head*vM*.25+vec3(1.,.86,.6)*tip,max(vC.a,tip*.9)*body*mix(.6+.4*vT,.62+.5*head,vM)); }`;
/* the disc they stand on: dust in the colours of the ages, turning slowly, brighter towards the first fire in the middle */
const DUST_VERT = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const DUST_FRAG = `varying vec3 vP; uniform sampler2D tRing; uniform float uT,uR,uStars,uTrace,uWave,uClose,uK; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);} float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){ float r=length(vP.xz),q=r/uR,th=atan(vP.z,vP.x)-uT*.006; if(q>1.12)discard; vec2 s=vec2(cos(th-r*uK*.022),sin(th-r*uK*.022))*r*uK; float c=fb(s*.05+7.),d=fb(s*.16+c*2.2); float arm=.5+.5*cos(3.*(th-r*uK*.022)+c*5.); float a=smoothstep(.24,.78,d*.62+c*.5)*(.4+.6*arm); vec3 k=texture2D(tRing,vec2(clamp(q,0.,1.),.5)).rgb;
 a*=(1.-smoothstep(.82,1.1,q))*(.6+.6*exp(-q*3.)); vec3 col=k*a*.46+vec3(1.,.62,.3)*exp(-q*q*70.)*.2; col*=(1.-.42*uStars)*(1.-.55*uTrace)*(1.-.72*uClose); col+=k*exp(-pow((r-uWave)*.3,2.))*.07*(1.-uClose); gl_FragColor=vec4(col,1.); }`;

export function createGraphScene(box: HTMLElement, space: Space, isMajor: (id: string) => boolean, on: { tags(t: GraphTag[]): void; hover(id: string | null, x: number, y: number): void; pick(id: string | null): void; lost(): void }, /** without the graphics card: the same graph, drawn with a pen */ byHand = false): GraphScene | null {
  const frame = (t: number, dt: number) => api.frame(t, dt), label = '3D graph of your discoveries. Drag to turn, scroll to fly in, click a thing to see what it was made from.';
  const solid = byHand ? null : createStage(box, frame, { onLost: on.lost, name: 'graph', label }), plain = byHand ? createFlatStage(box, frame, { label }) : null, stage = solid ?? plain;
  if (!stage) return null;
  const { canvas, size, keep } = stage, still = reducedMotion();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 0.05, Math.max(900, space.radius * 8)), N = space.spots.length;
  const u = { uDot: { value: 3.2 }, uK: { value: Math.min(1, 420 / Math.max(12, space.radius)) }, uDpr: { value: 1 }, uPx: { value: 1 }, uTrace: { value: 0 }, uStars: { value: 0 }, uWave: { value: 0 }, uClose: { value: 0 }, uR: { value: Math.max(12, space.radius) }, uT: { value: 0 }, uAt: { value: new THREE.Vector3() }, uView: { value: new THREE.Vector2(1, 1) }, uReach: { value: 1 }, uCalm: { value: 1 }, uNear: { value: 0 }, uFar: { value: 1 }, uOpen: { value: still ? 99 : 0 } };

  /* things */
  const pos = new Float32Array(N * 3); space.spots.forEach((s, i) => { pos[i * 3] = s.x; pos[i * 3 + 1] = s.y; pos[i * 3 + 2] = s.z; });
  const look = new Float32Array(N * 4), mark = new Float32Array(N), ng = keep(new THREE.BufferGeometry());
  ng.setAttribute('position', new THREE.BufferAttribute(pos, 3)); ng.setAttribute('look', new THREE.BufferAttribute(look, 4)); ng.setAttribute('mark', new THREE.BufferAttribute(mark, 1));
  const hue = (era: string) => new THREE.Color().setStyle(TINTS[era] ?? '#cfc8ba', THREE.LinearSRGBColorSpace), tint = new Float32Array(N * 3), hues = new Map<string, number[]>(); space.nodes.forEach((n, i) => { const c = hues.get(n.era) ?? hue(n.era).toArray(); hues.set(n.era, c); tint.set(c, i * 3); }); ng.setAttribute('tint', new THREE.BufferAttribute(tint, 3));
  const dots = keep(new THREE.ShaderMaterial({ vertexShader: NODE_VERT, fragmentShader: NODE_FRAG, uniforms: u, transparent: true, depthWrite: false })), near = new Near(pos, N, space.radius);
  /* The things lie in fields. A field that is out of sight is not drawn at all, and of one that is far away only some: its list is shuffled, so any
     beginning of it is an even sample. The great inventions and what is traced have a list of their own, which is always drawn whole. */
  const fields: { p: THREE.Points; n: number; x: number; y: number; z: number; r: number }[] = [];
  { const side = Math.max(1, Math.min(12, Math.round(Math.sqrt(N / 1500)))), cell = (space.radius * 2 + 1) / side, lists: number[][] = Array.from({ length: side * side }, () => []), mix = (i: number) => Math.imul(i ^ 0x5bd1e995, 2654435761) >>> 0;
    for (let i = 0; i < N; i++) lists[Math.min(side - 1, Math.floor((pos[i * 3 + 2] + space.radius) / cell)) * side + Math.min(side - 1, Math.floor((pos[i * 3] + space.radius) / cell))]?.push(i);
    for (const l of lists) { if (!l.length) continue; l.sort((a, b) => mix(a) - mix(b)); const g = keep(new THREE.BufferGeometry()), ball = new THREE.Box3(), q = new THREE.Vector3(); for (const i of l) ball.expandByPoint(q.fromArray(pos, i * 3)); for (const k of ['position', 'look', 'mark', 'tint']) g.setAttribute(k, ng.getAttribute(k)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(l), 1)); g.boundingSphere = ball.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 6; const p = new THREE.Points(g, dots), c = g.boundingSphere; p.renderOrder = 3; scene.add(p); fields.push({ p, n: l.length, x: c.center.x, y: c.center.y, z: c.center.z, r: c.radius }); }
  }
  const first = new Uint32Array(6000), pts = new THREE.Points(ng, dots); ng.setIndex(new THREE.BufferAttribute(first, 1).setUsage(THREE.DynamicDrawUsage)); ng.setDrawRange(0, 0); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);

  /* lines */
  const strip = new Float32Array((SEG + 1) * 6), si: number[] = []; for (let i = 0; i <= SEG; i++) { strip.set([i / SEG, -1, 0, i / SEG, 1, 0], i * 6); if (i < SEG) { const k = i * 2; si.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const lg = keep(new THREE.InstancedBufferGeometry()); lg.setAttribute('position', new THREE.BufferAttribute(strip, 3)); lg.setIndex(si); lg.instanceCount = 0;
  const lines = new THREE.Mesh(lg, keep(new THREE.ShaderMaterial({ vertexShader: LINE_VERT, fragmentShader: LINE_FRAG, uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); lines.frustumCulled = false; lines.renderOrder = 2; scene.add(lines);
  const LA = ['a', 'b', 'ca', 'cb', 'kind', 'mark'] as const, buf = Object.fromEntries(LA.map((k, i) => [k, new THREE.InstancedBufferAttribute(new Float32Array(MOST_LINES * (i < 4 ? 3 : i < 5 ? 2 : 1)), i < 4 ? 3 : i < 5 ? 2 : 1).setUsage(THREE.DynamicDrawUsage)])) as Record<(typeof LA)[number], THREE.InstancedBufferAttribute>; for (const k of LA) lg.setAttribute(k, buf[k]);
  let dressed = false, net = new Lines([], N), /** what is being drawn just now */ shown: [number, number][] = [], shownMark = new Float32Array(0), shownThings: number[] = [], stamp = new Uint32Array(0), turn = 0, majors: number[] = [], sample: number[] = [], /** what is traced, and its lines */ lit: number[] = [], litLines: [number, 1 | 2][] = [];

  /* rings: one for each age, where most of it lies, in its colour */
  for (const e of space.eras) { const p: number[] = []; for (let i = 0; i <= 200; i++) { const a = (i / 200) * Math.PI * 2; p.push(Math.cos(a) * e.r, bowl(e.r) - 1.6, Math.sin(a) * e.r); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const l = new THREE.Line(g, keep(new THREE.LineBasicMaterial({ color: hue(e.id), transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false }))); l.frustumCulled = false; l.renderOrder = 1; scene.add(l); }
  { // the dust: the mean colour of each ring, from the middle outwards
    const W = 128, d = new Uint8Array(W * 4), sum = new Float32Array(W * 4), R = u.uR.value; space.spots.forEach((s, i) => { const k = Math.min(W - 1, Math.floor((s.r / R) * W)); for (let c = 0; c < 3; c++) sum[k * 4 + c] += tint[i * 3 + c]; sum[k * 4 + 3]++; }); let last = [0.8, 0.6, 0.4]; for (let k = 0; k < W; k++) { if (sum[k * 4 + 3]) last = [0, 1, 2].map(c => sum[k * 4 + c] / sum[k * 4 + 3]); d.set([...last.map(x => x * 255), 255], k * 4); }
    const t = keep(new THREE.DataTexture(d, W, 1)); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    const p: number[] = [], ix: number[] = [], A = 96, B = 30; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const r = (j / B) * R * 1.12, a = (i / A) * Math.PI * 2; p.push(Math.cos(a) * r, bowl(r) - 1.8, Math.sin(a) * r); if (i < A && j < B) { const q = j * (A + 1) + i; ix.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1); } }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: { ...u, tRing: { value: t } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }))); m.frustumCulled = false; scene.add(m);
  }
  /* a thin stem under every find, down to the disc: it shows how high it stands */
  const sp = new Float32Array(MOST_STEMS * 6), sc = new Float32Array(MOST_STEMS * 6), sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3).setUsage(THREE.DynamicDrawUsage)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3).setUsage(THREE.DynamicDrawUsage)); sg.setDrawRange(0, 0); const stems = new THREE.LineSegments(sg, keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }))); stems.frustumCulled = false; stems.renderOrder = 1; scene.add(stems);
  const sky = new THREE.Group(); scene.add(sky); // it goes along with the eye: nobody flies out of the stars
  { const n = 1600, p = new Float32Array(n * 3); let s = 9; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; for (let i = 0; i < n; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(camera.far * 0.66); p.set([v.x, v.y, v.z], i * 3); } const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const st = new THREE.Points(g, keep(new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, color: '#77736c', transparent: true, opacity: 0.55, depthWrite: false }))); st.frustumCulled = false; sky.add(st); }

  /* for the pen */
  const rings = space.eras.map(e => ({ r: e.r, y: bowl(e.r) - 1.6, colour: hue(e.id).getStyle(THREE.LinearSRGBColorSpace) })), floor = (i: number) => bowl(space.spots[i].r) - 1.7;

  /* the eye */
  const az = new Glide(0.9, 0.14), el = new Glide(0.72, 0.14), ld = new Glide(Math.log(150), 0.2), cx = new Glide(0, 0.24), cy = new Glide(0, 0.24), cz = new Glide(0, 0.24), trace = new Glide(0, 0.2), side = new Glide(0, 0.3), stars = new Glide(0, 0.35);
  const eye = new THREE.Vector3(), target = new THREE.Vector3(), v = new THREE.Vector3(), all = [az, el, ld, cx, cy, cz];
  let found: number[] = [], isFound = new Uint8Array(N), focus = -1, hover = -1, few = 1, many = false, touched = 0, spin = { a: 0, e: 0 }, now = 0;
  /** as far out as the whole of it is a disc in the sky */ const MIN = 2.2, MAX = Math.max(420, space.radius * 4), lim = (x: number) => clamp(x, Math.log(MIN), Math.log(MAX));
  const place = () => { target.set(cx.x, cy.x, cz.x); const d = Math.exp(ld.x); eye.set(Math.cos(el.x) * Math.cos(az.x), Math.sin(el.x), Math.cos(el.x) * Math.sin(az.x)).multiplyScalar(d).add(target); camera.position.copy(eye); camera.lookAt(target); camera.aspect = size.w / size.h; camera.setViewOffset(size.w, size.h, side.x * size.w, 0, size.w, size.h); camera.fov = size.w < size.h ? 58 : 42; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return d; };

  function tags() {
    const w = size.w, h = size.h, px = h / (2 * Math.tan((camera.fov * Math.PI) / 360)), out: GraphTag[] = [], wide = w > 760, taken: [number, number, number, number][] = wide ? [[0, 0, 400, 210], [0, h - 100, 290, h]] : []; // room for the words and the buttons
    const free = (x0: number, y0: number, x1: number, y1: number) => { for (const t of taken) if (x0 < t[2] && x1 > t[0] && y0 < t[3] && y1 > t[1]) return false; taken.push([x0, y0, x1, y1]); return true; };
    const tr = trace.to > 0.5, cand: { i: number; x: number; y: number; z: number; s: number }[] = [], step = Math.exp(ld.x);
    if (many && !tr) { closeBy = majors.slice(); near.around(eye.x, eye.z, 26 * WIDE, i => { if (isFound[i] && look[i * 4 + 1] < 0.5) closeBy.push(i); }); if (hover >= 0) closeBy.push(hover); }
    for (const i of tr ? (hover >= 0 && mark[hover] < 0.5 ? [...lit, hover] : lit) : many ? closeBy : found) {
      if (!isFound[i]) continue; const m = tr ? mark[i] : 0; if (tr && m < 0.5 && i !== hover) continue;
      v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(camera.matrixWorldInverse); const z = -v.z; if (z < 0.4) continue;
      const major = look[i * 4 + 1] > 0.5; if (!tr && !major && i !== hover && z > 26 * WIDE && few < 0.5) continue;
      const x = w / 2 + (v.x * px) / z - side.x * w, y = h / 2 - ((v.y * px) / z); if (x < -20 || x > w + 20 || y < 30 || y > h - 30) continue;
      const c = Math.hypot(x - w / 2, y - h / 2) / w;
      cand.push({ i, x, y, z, s: (i === hover ? 9 : 0) + (m > 2.5 ? 8 : tr && direct.has(i) ? 5 : 0) + (major ? 1.6 : 0) + 3 / (1 + z / (step * 0.5)) - c * 1.2 });
    }
    cand.sort((p, q) => q.s - p.s);
    for (const e of space.eras) { // the names of the ages stand on their rings, on the near side
      if (step < 30) break; const a = az.x + 0.34 * (space.eras.indexOf(e) % 2 ? 1 : -1); v.set(Math.cos(a) * e.r, bowl(e.r) - 1.6, Math.sin(a) * e.r).project(camera);
      const x = (v.x * 0.5 + 0.5) * w, y = (0.5 - v.y * 0.5) * h, tw = e.name.length * 9 + 14; if (v.z < 1 && x > 20 && x < w - tw / 2 && y > 60 && y < h - 40 && free(x - tw / 2, y - 12, x + tw / 2, y + 12)) out.push({ id: e.id, kind: 'era', x, y, tile: 0, tone: 'plain', dim: tr ? 0.35 : 1 });
    }
    for (const c of cand) {
      if (out.length > 64) break; const m = tr ? mark[c.i] : 0, id = space.spots[c.i].id, big = (GAP * 0.5 * px) / c.z, tile = big > 26 || m > 2.5 ? clamp(big, 36, 104) : 0, tw = space.nodes[c.i].n.length * 7 + 10;
      const ok = tile ? free(c.x - Math.max(tile, tw) / 2, c.y - tile / 2, c.x + Math.max(tile, tw) / 2, c.y + tile / 2 + 19) : free(c.x - 6, c.y - 9, c.x + tw + 10, c.y + 9);
      if (ok || c.i === hover || m > 2.5) out.push({ id, kind: 'item', x: c.x, y: c.y, tile, tone: m > 2.5 ? 'focus' : tr && m > 1.5 ? 'down' : tr && m > 0.5 ? 'up' : look[c.i * 4 + 1] > 0.5 ? 'major' : 'plain', dim: tr && m > 0.5 && m < 2.5 && !direct.has(c.i) ? 0.62 : 1 });
    }
    on.tags(out);
  }
  let direct = new Set<number>(), made: number[] = [], closeBy: number[] = [];
  const pickAt = (x: number, y: number, reach: number): number => {
    const w = size.w, h = size.h, px = h / (2 * Math.tan((camera.fov * Math.PI) / 360)); let best = -1, bs = 1e9;
    const all = stars.to >= 0.5, look1 = (i: number) => { v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).applyMatrix4(camera.matrixWorldInverse); const z = -v.z; if (z < 0.4) return; const r = Math.max(reach, ((isFound[i] ? 0.7 : 0.13) * px) / z), dd = Math.hypot(w / 2 - side.x * w + (v.x * px) / z - x, h / 2 - (v.y * px) / z - y); if (dd > r) return; if (!isFound[i] && look[i * 4 + 3] < 0.5 && look[i * 4 + 2] > ((GAP * px) / z) ** 2 / SPRINKLE ** 2) return; /* thinned out: nothing is there to point at */ const s = dd / r + (isFound[i] ? 0 : 1.2) + z * 0.002; if (s < bs) { bs = s; best = i; } };
    // of a great many only those round the point of the bowl under the hand, and what is lit
    const p = N > MANY ? under(x, y) : null;
    if (p) { const z = eye.distanceTo(p), wide = (Math.max(reach, 26) * z) / px + 4 + 4 / Math.max(0.1, Math.sin(el.x)); near.around(p.x, p.z, wide, i => { if (all || isFound[i]) look1(i); }); for (const i of trace.to > 0.5 ? lit : majors) look1(i); }
    else if (N > MANY && found.length > MANY) for (const i of trace.to > 0.5 ? lit : majors) look1(i);
    else for (let j = 0, n = all && N <= MANY ? N : found.length; j < n; j++) look1(all && N <= MANY ? j : found[j]);
    return best;
  };
  /** the point of the bowl under the hand */
  const ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), ndc = new THREE.Vector2();
  const under = (x: number, y: number): THREE.Vector3 | null => { ndc.set((x / size.w) * 2 - 1, 1 - (y / size.h) * 2); camera.updateMatrixWorld(); ray.setFromCamera(ndc, camera); flat.constant = -cy.x; let p = ray.ray.intersectPlane(flat, new THREE.Vector3()); for (let k = 0; p && k < 5; k++) { flat.constant = -(flat.constant * -0.4 + bowl(Math.min(space.radius, Math.hypot(p.x, p.z))) * 0.6); p = ray.ray.intersectPlane(flat, p) ?? p; } return p && Math.hypot(p.x, p.z) < space.radius * 1.4 ? p : null; };
  /** flying in never ends in empty space: the nearest find draws the eye to itself */
  function pull(p: THREE.Vector3, d: number) { const best = found.length ? near.nearest(p.x, p.z, space.radius * 3, i => isFound[i] > 0) : -1; if (best < 0) return; const bd = Math.hypot(pos[best * 3] - p.x, pos[best * 3 + 2] - p.z), k = sstep(0.12, 0.45, bd / d); p.x += (pos[best * 3] - p.x) * k; p.z += (pos[best * 3 + 2] - p.z) * k; }
  function zoom(f: number, x: number, y: number) { touched = now; const a = ld.to; ld.to = lim(ld.to - Math.log(f)); const k = 1 - Math.exp(ld.to - a), p = f > 1 ? under(x, y) : null; if (p) { pull(p, Math.exp(ld.to)); cx.to += (p.x - cx.to) * k; cz.to += (p.z - cz.to) * k; const r = Math.hypot(cx.to, cz.to); cy.to += (bowl(r) - cy.to) * k; } else if (f < 1) { const q = sstep(60 * WIDE, Math.max(200, space.radius * 2), Math.exp(ld.to)) * 0.25; cx.to *= 1 - q; cz.to *= 1 - q; cy.to *= 1 - q; } }
  function pan(dx: number, dy: number) { const k = (Math.exp(ld.x) * 2 * Math.tan((camera.fov * Math.PI) / 360)) / size.h, s = Math.sin(az.x), c = Math.cos(az.x); cx.to += (s * dx - c * dy / Math.max(0.35, Math.sin(el.x))) * k; cz.to += (-c * dx - s * dy / Math.max(0.35, Math.sin(el.x))) * k; }

  /* the hand */
  const ptr = new Map<number, { x: number; y: number }>(); let moved = 0, pinch = 0, downId = 0, looked = -1;
  const local = (e: { clientX: number; clientY: number }) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const down = (e: PointerEvent) => { const p = local(e); ptr.set(e.pointerId, p); canvas.setPointerCapture?.(e.pointerId); spin = { a: 0, e: 0 }; if (ptr.size === 1) { moved = 0; downId = e.button; } else moved = 99; pinch = 0; };
  const move = (e: PointerEvent) => {
    const p = local(e), o = ptr.get(e.pointerId);
    if (!o) { if (now === looked) return; looked = now; /* once for each picture is enough */ const i = e.pointerType === 'mouse' ? pickAt(p.x, p.y, 13) : -1; if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; } on.hover(i >= 0 ? space.spots[i].id : null, p.x, p.y); return; }
    const dx = p.x - o.x, dy = p.y - o.y; moved += Math.abs(dx) + Math.abs(dy); touched = now;
    if (ptr.size === 2) { const q = [...ptr.entries()].find(([k]) => k !== e.pointerId)![1], d = Math.hypot(p.x - q.x, p.y - q.y); if (pinch) zoom(d / pinch, (p.x + q.x) / 2, (p.y + q.y) / 2); pinch = d; pan(dx / 2, dy / 2); }
    else if (moved > 5) { if (downId === 2 || e.shiftKey) pan(dx, dy); else { az.to += dx * 0.0052; el.to = clamp(el.to + dy * 0.0042, 0.12, 1.5); spin = { a: dx * 0.0052, e: dy * 0.0042 }; } }
    ptr.set(e.pointerId, p);
  };
  const up = (e: PointerEvent) => { const p = local(e); if (!ptr.delete(e.pointerId)) return; pinch = 0; if (moved < 6 && e.type === 'pointerup') { spin = { a: 0, e: 0 }; const i = pickAt(p.x, p.y, e.pointerType === 'mouse' ? 14 : 26); on.pick(i >= 0 && isFound[i] ? space.spots[i].id : null); } };
  const wheel = (e: WheelEvent) => { e.preventDefault(); const p = local(e); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 33 : 1), -160, 160) * (e.ctrlKey ? 0.009 : 0.0028)), p.x, p.y); };
  const key = (e: KeyboardEvent) => { const k = { ArrowLeft: [-0.16, 0], ArrowRight: [0.16, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }[e.key]; if (k) { az.to += k[0]; el.to = clamp(el.to + k[1], 0.12, 1.5); } else if (e.key === '+' || e.key === '=') zoom(1.5, size.w / 2, size.h / 2); else if (e.key === '-') zoom(1 / 1.5, 0, 0); else if (e.key === '0') api.fit(); else return; touched = now; e.preventDefault(); e.stopPropagation(); };
  const menu = (e: Event) => e.preventDefault(), twice = (e: MouseEvent) => { const p = local(e); if (pickAt(p.x, p.y, 14) < 0) api.fit(); }, leave = () => { if (hover >= 0) { hover = -1; on.hover(null, 0, 0); } };
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('wheel', wheel, { passive: false }); canvas.addEventListener('keydown', key); canvas.addEventListener('contextmenu', menu); canvas.addEventListener('dblclick', twice); canvas.addEventListener('pointerleave', leave); // the canvas goes away with the stage, and its listeners with it

  /* Which lines, stems and names there are to draw: all of them in a small graph, in a great one those round the point one looks at, those of the
     great inventions, and what is traced. Asked again only when the eye has moved on by a good step. */
  let asked: { x: number; z: number; d: number } | null = null;
  function gather(d: number) {
    const reach = Math.max(8, u.uReach.value * 0.85); if (asked && (!many || (Math.hypot(asked.x - target.x, asked.z - target.z) < reach * 0.16 && Math.abs(Math.log(asked.d / d)) < 0.12))) return; asked = { x: target.x, z: target.z, d };
    const lines: number[] = [], add = (l: number) => { if (stamp[l] !== turn && lines.length < MOST_LINES) { stamp[l] = turn; lines.push(l); } }; turn++;
    shownThings = [...new Set([...lit, ...majors])]; for (const [l] of litLines) add(l);
    let stem: number[] = found;
    if (net.n <= MOST_LINES) for (let l = 0; l < net.n; l++) add(l); else for (const i of majors) net.of(i, l => { if (net.b[l] === i) add(l); });
    if (many) {
      const by: [number, number][] = []; if (d < 125 * WIDE) near.around(target.x, target.z, reach * 1.2, (i, q) => { if (isFound[i]) by.push([q, i]); });
      by.sort((p, q) => p[0] - q[0]); for (const [q, i] of by) { if (q < reach * reach) net.of(i, add); if (lines.length >= MOST_LINES) break; } stem = by.map(q => q[1]); shownThings = [...new Set([...shownThings, ...stem, ...(byHand ? sample : [])])];
    }
    shown = lines.map(l => [net.a[l], net.b[l]]); shownMark = new Float32Array(lines.length); const at = new Map(lines.map((l, i) => [l, i])); for (const [l, m] of litLines) { const i = at.get(l); if (i !== undefined) shownMark[i] = m; }
    if (plain) return;
    const put = (k: 'a' | 'b' | 'ca' | 'cb', i: number, from: Float32Array, t: number) => { const o = buf[k].array as Float32Array; o[i * 3] = from[t * 3]; o[i * 3 + 1] = from[t * 3 + 1]; o[i * 3 + 2] = from[t * 3 + 2]; }, kind = buf.kind.array as Float32Array; (buf.mark.array as Float32Array).set(shownMark);
    shown.forEach(([a, b], i) => { put('a', i, pos, a); put('b', i, pos, b); put('ca', i, tint, a); put('cb', i, tint, b); kind[i * 2] = look[a * 4 + 1] && look[b * 4 + 1] ? 1 : look[b * 4 + 1] ? 0.45 : 0; }); lg.instanceCount = shown.length; for (const k of LA) buf[k].needsUpdate = true;
    const n = Math.min(MOST_STEMS, stem.length), far = reach * 1.2; for (let k = 0; k < n; k++) { const i = stem[k], r = space.spots[i].r, fade = many ? 1 - sstep(far * 0.6, far, Math.hypot(pos[i * 3] - target.x, pos[i * 3 + 2] - target.z)) : 1; sp.set([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], pos[i * 3], bowl(r) - 1.7, pos[i * 3 + 2]], k * 6); sc.set([tint[i * 3] * fade, tint[i * 3 + 1] * fade, tint[i * 3 + 2] * fade, 0, 0, 0], k * 6); } sg.setDrawRange(0, n * 2); sg.getAttribute('position').needsUpdate = sg.getAttribute('color').needsUpdate = true;
    const m = Math.min(first.length, lit.length + majors.length); lit.slice(0, m).forEach((i, k) => { first[k] = i; }); for (let k = lit.length; k < m; k++) first[k] = majors[k - lit.length]; ng.setDrawRange(0, m); ng.getIndex()!.needsUpdate = true;
  }
  /** how much of each field is drawn: all of it near by, some of it far away */
  function thin() { if (N <= MANY * 2) return; for (const f of fields) { const z = Math.max(1, Math.hypot(f.x - eye.x, f.y - eye.y, f.z - eye.z) - f.r); f.p.geometry.setDrawRange(0, Math.ceil(f.n * clamp((420 / z) ** 1.6, 0.14, 1))); } }

  const api: GraphScene = {
    eye: () => all.map(g => g.to),
    look(at) { at.forEach((x, i) => all[i]?.set(x)); u.uOpen.value = 99; }, // it was open already: the lines do not grow again
    setFound(ids, routes, ready) {
      found = []; isFound = new Uint8Array(N);
      space.spots.forEach((s, i) => { const k = ids.has(s.id); if (k) { found.push(i); isFound[i] = 1; } const q = i * 4; look[q] = k ? 1 : 0; look[q + 3] = ready.has(s.id) ? 1 : 0; if (!dressed) { look[q + 1] = isMajor(s.id) ? 1 : 0; look[q + 2] = (Math.imul(i ^ 0x5bd1e995, 2654435761) >>> 0) / 4294967296; } }); dressed = true;
      ng.getAttribute('look').needsUpdate = true; few = 1 - sstep(140, 420, found.length); many = found.length > MANY; u.uCalm.value = 1 - 0.78 * sstep(150, 3000, found.length); u.uDot.value = 3.2;
      majors = found.filter(i => look[i * 4 + 1] > 0.5); { const k = Math.ceil(found.length / 2500); sample = many ? found.filter((_, i) => i % k === 0) : []; }
      const pairs: number[] = []; for (const [r, from] of routes) { const b = space.at.get(r); if (b === undefined) continue; for (const f of from) { const a = space.at.get(f); if (a !== undefined && a !== b) pairs.push(a, b); } }
      net = new Lines(pairs, N); stamp = new Uint32Array(net.n); turn = 0; litLines = []; asked = null; // whoever sets the finds sets the trace after them
    },
    setTrace(id, t) {
      focus = id ? space.at.get(id) ?? -1 : -1; trace.to = t && focus >= 0 ? 1 : 0; side.to = trace.to && size.w > 900 ? 0.15 : 0; // the open exhibit takes the right-hand side
      if (!t || focus < 0) return; // the marks stay until the next trace: the old one fades away in its own time
      for (const i of lit) mark[i] = 0; lit = []; litLines = [];
      const pair = new Set([...t.from, ...t.into].map(x => space.at.get(x) ?? -1)); direct = pair; made = t.from.map(x => space.at.get(x) ?? -1).filter(x => x >= 0);
      // a very useful thing leads to thousands: then only what is made of it directly is lit forwards, and of that the first ones
      const all = t.down.size > 260, down = (all ? t.into.slice(0, LIT_DOWN) : [...t.down]).map(x => space.at.get(x) ?? -1), up = [...t.up].map(x => space.at.get(x) ?? -1);
      for (const i of down) if (i >= 0) { mark[i] = 2; lit.push(i); } for (const i of up) if (i >= 0) { if (!mark[i]) lit.push(i); mark[i] = 1; } mark[focus] = 3; lit.push(focus);
      const inUp = (i: number) => mark[i] === 1 || i === focus, inDown = (i: number) => mark[i] === 2 || i === focus;
      for (const b of lit) net.of(b, l => { if (net.b[l] !== b) return; const a = net.a[l]; if (inUp(a) && inUp(b)) litLines.push([l, 1]); else if (inDown(a) && inDown(b) && (!all || a === focus)) litLines.push([l, 2]); });
      ng.getAttribute('mark').needsUpdate = true; asked = null;
    },
    setStars(on2) { stars.to = on2 ? 1 : 0; if (still) stars.set(stars.to); },
    flyTo(id) { leave(); const i = space.at.get(id); if (i === undefined) return; touched = now + 6; cx.to = pos[i * 3]; cy.to = pos[i * 3 + 1]; cz.to = pos[i * 3 + 2]; for (const g of [cx, cy, cz, ld]) g.time = 0.5; { let far = 0; if (i === focus) for (const j of made) far = Math.max(far, Math.hypot(pos[j * 3] - pos[i * 3], pos[j * 3 + 2] - pos[i * 3 + 2])); ld.to = lim(Math.log(far ? clamp(far * 2.7, 11 * WIDE, 64 * WIDE) : Math.min(Math.exp(ld.to), 17 * WIDE))); } // near enough to read it, far enough to see what it was made from
      el.to = clamp(el.to, 0.35, 0.9); if (still) for (const g of all) g.set(g.to); },
    fit(everything, instant, close) {
      leave(); const most = close ? (GAP * (size.h || box.clientHeight || 900)) / (2 * Math.tan((camera.fov * Math.PI) / 360)) / FIRST : Infinity;
      const n = everything || !found.length ? N : found.length, k = Math.min(n - 1, Math.floor(n * 0.97)), r = Math.max(5 * WIDE, space.spots[n === N ? k : found[k]]?.r ?? space.radius); // they stand in order, the middle first
      cx.to = cz.to = 0; cy.to = bowl(Math.min(r, most / 2.15)) * 0.35; ld.to = lim(Math.log(Math.min(r * 2.15, most))); el.to = 0.68; for (const g of [cx, cy, cz, ld]) g.time = 0.4; if (instant || still) for (const g of all) g.set(g.to); touched = 0;
    },
    frame(t, dt) {
      now = t; u.uT.value = still ? 0 : t; if (u.uOpen.value < 99) u.uOpen.value += Math.min(dt, 0.05); // slow machines see the lines grow too
      if (!ptr.size && (spin.a || spin.e)) { az.to += spin.a * dt * 60; el.to = clamp(el.to + spin.e * dt * 60, 0.12, 1.5); const k = Math.exp(-dt * 4); spin.a *= k; spin.e *= k; if (Math.abs(spin.a) + Math.abs(spin.e) < 1e-5) spin = { a: 0, e: 0 }; }
      if (!still && t - touched > 6 && !ptr.size) az.to += dt * 0.02 * (trace.to > 0.5 ? 0.5 : 1);
      for (const g of all) { g.step(dt); if (g.time > 0.24 && g.still) g.time = g === ld ? 0.2 : 0.24; } trace.step(dt); side.step(dt); stars.step(dt); u.uStars.value = stars.x; u.uWave.value = still ? -99 : ((t * 9) % (space.radius * 1.5)) - 10; /* a slow ring of light runs outwards, as time does */ if (Math.abs(az.x) > 50) { const k = az.x - wrap(az.x); az.x -= k; az.to -= k; }
      const d = place(); u.uTrace.value = trace.x; u.uDpr.value = solid?.renderer.getPixelRatio() ?? 1; u.uPx.value = size.h / (2 * Math.tan((camera.fov * Math.PI) / 360)); u.uView.value.set(size.w, size.h); u.uAt.value.copy(target); u.uReach.value = Math.max(5 * WIDE, d * 0.62) + few * 200 * WIDE; u.uClose.value = sstep(64 * WIDE, 20 * WIDE, d); u.uDot.value = many ? 3.2 - 1.6 * sstep(250, 1500, d) : 3.2; sky.position.copy(eye); gather(d); thin(); u.uNear.value = Math.max(u.uClose.value, few * (1 - 0.68 * stars.x)); u.uFar.value = 0.55 + 0.45 * sstep(20 * WIDE, 70 * WIDE, d);
      if (solid) solid.renderer.render(scene, camera);
      else if (plain) drawFlat({ pen: plain.pen, w: size.w, h: size.h, camera, side: side.x, pos, look, tint, mark, found: many ? shownThings : found, isFound, ends: shown, lineMark: shownMark, rings, at: target, reach: u.uReach.value, near: u.uNear.value, far: u.uFar.value, trace: trace.x, stars: stars.x, open: u.uOpen.value, R: u.uR.value, floor });
      tags();
    },
    start: stage.start, stop: stage.stop, dispose: stage.dispose,
  };
  return api;
}
