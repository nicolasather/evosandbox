import * as THREE from 'three';
import type { Body } from '@/components/people/folk';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { NOISE } from '@/components/kardashev/shaders';

/* THE WORKSHOP of the scale journey and of the homes in space: surfaces, bodies and swarms that the models are put together from. Everything is made
   by code; pictures and animals come in from outside (packs.ts). A model is about one unit large and stands round the middle. */
export interface Tick { t: number; dt: number; /** where the eye is, seen from the model */ eye: THREE.Vector3; /** where the light comes from, seen from the model */ sun: THREE.Vector3 }
export interface Model { root: THREE.Group; tick?: (q: Tick) => void }
export type V3 = readonly [number, number, number];
export interface Stock { pic(name: string): THREE.Texture | null; animal(name: string): THREE.Group | null; /** a shape from outside: 'hubble', 'skull', or a person: 'ape' */ body?(name: string): Body | null }

export const rng = (a: number) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hash = (x: number, y: number, z: number) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; };
export function noise(x: number, y: number, z: number): number {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (q: number) => q * q * (3 - 2 * q), u = f(x - i), v = f(y - j), w = f(z - k), L = (a: number, b: number, q: number) => a + (b - a) * q;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w);
}
export const rough = (x: number, y: number, z: number, oct = 4): number => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < oct; i++) { s += a * noise(x * f + i * 7.1, y * f, z * f); a *= 0.5; f *= 2.03; } return s; };
export const onBall = (r: () => number): THREE.Vector3 => { const z = r() * 2 - 1, a = r() * 6.2832, q = Math.sqrt(1 - z * z); return new THREE.Vector3(Math.cos(a) * q, z, Math.sin(a) * q); };
export const evenBall = (n: number): THREE.Vector3[] => Array.from({ length: n }, (_, i) => { const y = 1 - ((i + 0.5) / n) * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996; return new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q); });
const UP = new THREE.Vector3(0, 1, 0);

export class Kit {
  readonly trash: { dispose(): void }[] = [];
  /** pixels that one unit covers at a distance of one */ readonly px: { value: number };
  readonly time: { value: number };
  /** `of`: a workshop whose clock and sharpness this one shares */
  constructor(readonly low: boolean, readonly stock: Stock, of?: Kit) { this.px = of?.px ?? { value: 800 }; this.time = of?.time ?? { value: 0 }; }
  keep = <X extends { dispose(): void }>(x: X): X => { this.trash.push(x); return x; };
  dispose(): void { for (const x of this.trash) x.dispose(); this.trash.length = 0; }
  n(high: number): number { return Math.round(this.low ? high * 0.45 : high); }

  /** A solid surface with grain: noise in the colour and in the way it catches the light. */
  solid(color: THREE.ColorRepresentation, o: { rough?: number; metal?: number; grain?: number; bump?: number; tint?: number; glow?: THREE.ColorRepresentation; power?: number; vertex?: boolean; both?: boolean; flat?: boolean; clear?: number; /** a plane that cuts it open: direction and distance */ cut?: readonly [number, number, number, number] } = {}): THREE.MeshStandardMaterial {
    const m = this.keep(new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, vertexColors: o.vertex, side: o.both ? THREE.DoubleSide : THREE.FrontSide, flatShading: o.flat, transparent: o.clear !== undefined, opacity: o.clear ?? 1, depthWrite: o.clear === undefined }));
    if (o.glow) { m.emissive.set(o.glow); m.emissiveIntensity = o.power ?? 1; }
    if (o.grain) {
      const g = o.grain.toFixed(3), b = (o.bump ?? 0.25).toFixed(3), c = (o.tint ?? 0.35).toFixed(3), cut = o.cut ? ` if(dot(vOb,vec3(${o.cut.slice(0, 3).map(v => v.toFixed(3)).join(',')}))>${o.cut[3].toFixed(4)})discard;` : ''; m.customProgramCacheKey = () => `grain${g}|${b}|${c}|${cut}`;
      m.onBeforeCompile = s => {
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vOb=position;\n#ifdef USE_INSTANCING\n vOb+=instanceMatrix[3].xyz*3.1;\n#endif');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vOb; uniform mat3 normalMatrix;\n${NOISE}\nvec4 gGr;`)
          .replace('#include <color_fragment>', `#include <color_fragment>\n${cut} float gpx=max(length(dFdx(vOb)),length(dFdy(vOb))); gGr=fbm(vOb,${g},6,gpx); diffuseColor.rgb*=max(.1,1.+gGr.x*${c}*2.);`)
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n normal=normalize(normal-normalMatrix*gGr.yzw*${b}/${g});`);
      };
    }
    return m;
  }
  /** Skin that one can look through: clear in the middle, bright at the edge. */
  skin(color: THREE.ColorRepresentation, edge: THREE.ColorRepresentation, o: { body?: number; rim?: number; pow?: number; wob?: number; freq?: number; both?: boolean; add?: boolean } = {}): THREE.ShaderMaterial {
    return this.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: o.both ? THREE.DoubleSide : THREE.FrontSide, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { a: { value: new THREE.Color(color) }, b: { value: new THREE.Color(edge) }, k: { value: new THREE.Vector4(o.body ?? 0.12, o.rim ?? 0.85, o.pow ?? 2.2, o.wob ?? 0) }, f: { value: o.freq ?? 5 }, t: this.time },
      vertexShader: `uniform vec4 k; uniform float t,f; varying vec3 vN,vE,vO; varying float vS;\n${NOISE}\nvoid main(){vec3 p=position;float s=0.;if(k.w>0.){s=nd(p*f+t*.25).x;p+=normal*s*k.w;}vS=s;vO=p;mat4 m=modelViewMatrix;\n#ifdef USE_INSTANCING\n m=m*instanceMatrix;\n#endif\n vec4 q=m*vec4(p,1.);vN=normalize(mat3(m)*normal);vE=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
      fragmentShader: `uniform vec3 a,b; uniform vec4 k; uniform float t,f; varying vec3 vN,vE,vO; varying float vS;\n${NOISE}\nvoid main(){float d=abs(dot(normalize(vN),normalize(vE)));float r=pow(1.-d,k.z);float px=length(fwidth(vO));float n=fbm(vO+3.,f*2.,4,px).x;vec3 h=normalize(vec3(.45,.8,.55));float sp=pow(max(dot(normalize(vN),h),0.),42.);gl_FragColor=vec4(mix(a*(1.+n*.7),b,r)+sp*.6,clamp(k.x*(1.+n)+r*k.y+sp*.5,0.,1.));\n#include <colorspace_fragment>\n}` }));
  }
  /** Points of light or dust that keep their size in the world. `pos` xyz, `tone` rgb and size. */
  dust(n: number, put: (i: number, p: THREE.Vector3, c: THREE.Color) => number, o: { add?: boolean; soft?: number; twinkle?: number; dim?: number; spin?: number; min?: number } = {}): THREE.Points {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), p = new THREE.Vector3(), c = new THREE.Color(); for (let i = 0; i < n; i++) { p.set(0, 0, 0); c.set('#ffffff'); const s = put(i, p, c); pos.set([p.x, p.y, p.z], i * 3); col.set([c.r, c.g, c.b, s], i * 4); }
    const g = this.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('tone', new THREE.BufferAttribute(col, 4));
    const m = this.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: { px: this.px, t: this.time, tw: { value: o.twinkle ?? 0 }, dim: { value: o.dim ?? 1 }, sf: { value: o.soft ?? 1 }, sp: { value: o.spin ?? 0 }, mn: { value: o.min ?? 1.1 } },
      vertexShader: 'attribute vec4 tone; uniform float px,t,tw,sp,mn; varying vec4 vC; void main(){vec3 p=position;if(sp!=0.){float r=length(p.xz)+.03;float a=sp*t/r;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;}vec4 q=modelViewMatrix*vec4(p,1.);float s=tone.w*length(modelViewMatrix[0].xyz)*px/max(.02,-q.z);float k=1.;if(tw>0.)k=1.-tw+tw*(.5+.5*sin(t*(2.+fract(position.x*91.7)*5.)+position.y*77.));gl_PointSize=clamp(s,mn,160.);vC=vec4(tone.rgb,clamp(s/mn,.05,1.)*k);gl_Position=projectionMatrix*q;}',
      fragmentShader: 'uniform float dim,sf; varying vec4 vC; void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(vC.rgb,vC.a*dim*pow(1.-r,sf));\n#include <colorspace_fragment>\n}' }));
    const o_ = new THREE.Points(g, m); o_.frustumCulled = false; return o_;
  }
  /** A round glow that always faces the eye. */
  glow(color: THREE.ColorRepresentation, size: number, power = 1, fall = 2.4): THREE.Mesh {
    const m = new THREE.Mesh(this.quad, this.keep(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, s: { value: size }, p: { value: new THREE.Vector2(power, fall) } }, vertexShader: 'uniform float s; varying vec2 u; void main(){u=position.xy*2.;vec4 q=modelViewMatrix*vec4(0.,0.,0.,1.);q.xy+=position.xy*s*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c; uniform vec2 p; varying vec2 u; void main(){float r=length(u);if(r>1.)discard;gl_FragColor=vec4(c,p.x*pow(1.-r,p.y));\n#include <colorspace_fragment>\n}' }))); m.frustumCulled = false; return m;
  }
  readonly quad = this.keep(new THREE.PlaneGeometry(1, 1));
  private balls_ = new Map<number, THREE.BufferGeometry>();
  /** a ball of radius 1 */
  ball(seg = 24): THREE.BufferGeometry { let g = this.balls_.get(seg); if (!g) { g = this.keep(new THREE.SphereGeometry(1, seg, Math.max(6, Math.round(seg * 0.7)))); this.balls_.set(seg, g); } return g; }
  /** a rod of radius 1 from 0 to 1 */
  readonly rod = this.keep(new THREE.CylinderGeometry(1, 1, 1, 10, 1).translate(0, 0.5, 0));
  readonly cone = this.keep(new THREE.CylinderGeometry(0.12, 1, 1, 8, 1).translate(0, 0.5, 0));
  mesh(g: THREE.BufferGeometry, m: THREE.Material, p?: V3, s?: number | V3): THREE.Mesh { const o = new THREE.Mesh(g, m); if (p) o.position.set(p[0], p[1], p[2]); if (s !== undefined) { if (typeof s === 'number') o.scale.setScalar(s); else o.scale.set(s[0], s[1], s[2]); } return o; }
  /** many of the same form; `at` sets place, size and turn of each, and may give a colour */
  many(g: THREE.BufferGeometry, m: THREE.Material, n: number, at: (i: number, o: THREE.Object3D) => THREE.ColorRepresentation | void): THREE.InstancedMesh {
    const q = new THREE.InstancedMesh(g, m, Math.max(1, n)), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); const k = at(i, o); o.updateMatrix(); q.setMatrixAt(i, o.matrix); if (k !== undefined && k !== null) q.setColorAt(i, c.set(k as THREE.ColorRepresentation)); } q.frustumCulled = false; this.keep(q); return q;
  }
  /** rods between pairs of points */
  rods(list: readonly { a: THREE.Vector3; b: THREE.Vector3; r: number; c?: THREE.ColorRepresentation }[], m: THREE.Material, g: THREE.BufferGeometry = this.rod): THREE.InstancedMesh {
    return this.many(g, m, list.length, (i, o) => { const { a, b, r, c } = list[i], d = b.clone().sub(a), l = d.length() || 1e-6; o.position.copy(a); o.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l)); o.scale.set(r, l, r); return c; });
  }
  tube(pts: readonly THREE.Vector3[], r: number, m: THREE.Material, o: { seg?: number; round?: number; closed?: boolean } = {}): THREE.Mesh { return new THREE.Mesh(this.keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts as THREE.Vector3[], o.closed ?? false, 'centripetal'), o.seg ?? pts.length * 6, r, o.round ?? 10, o.closed ?? false)), m); }
  /** a lumpy ball: `h` gives how far out each direction lies */
  lump(detail: number, h: (p: THREE.Vector3) => number): THREE.BufferGeometry {
    const raw = new THREE.IcosahedronGeometry(1, detail); raw.deleteAttribute('uv'); raw.deleteAttribute('normal'); const g = this.keep(mergeVertices(raw, 1e-5)); raw.dispose(); const a = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).normalize(); const r = h(v); a.setXYZ(i, v.x * r, v.y * r, v.z * r); } g.computeVertexNormals(); return g;
  }
  /** The skin of a body that is given by how far away it is from each point (surface nets). `box` half sizes, `n` cells along the longest side. */
  body(f: (x: number, y: number, z: number) => number, box: V3, n: number): THREE.BufferGeometry {
    const L = Math.max(...box) * 2, h = L / n, N = box.map(b => Math.ceil((b * 2) / h) + 2), [X, Y, Z] = N, val = new Float32Array(X * Y * Z), o = N.map(q => (-(q - 1) * h) / 2), id = new Int32Array(X * Y * Z).fill(-1), pos: number[] = [], ix: number[] = [], at = (i: number, j: number, k: number) => i + X * (j + Y * k);
    for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) val[at(i, j, k)] = f(o[0] + i * h, o[1] + j * h, o[2] + k * h);
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) { const c = [0, 1, 2, 3, 4, 5, 6, 7].map(q => val[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]); let m = 0; for (const q of c) if (q < 0) m++; if (!m || m === 8) continue; let x = 0, y = 0, z = 0, e = 0; for (const [a, b] of E) { if (c[a] < 0 === c[b] < 0) continue; const t = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; e++; } id[at(i, j, k)] = pos.length / 3; pos.push(o[0] + (i + x / e) * h, o[1] + (j + y / e) * h, o[2] + (k + z / e) * h); }
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c); };
    for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const v = val[at(i, j, k)] < 0; if (v !== val[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j - 1, k)], id[at(i, j, k)], !v); if (v !== val[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], v); if (v !== val[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i - 1, j, k)], id[at(i, j, k)], !v); }
    const g = this.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  /** a shape seen from above (an outline in kilometres), as a plate of one unit */
  plate(d: string, w: number, h: number, thick: number, m: THREE.Material): THREE.Mesh {
    const L = Math.max(w, h), pts = d.slice(1, -1).split('L').map(q => { const [x, y] = q.split(' ').map(Number); return new THREE.Vector2((x - w / 2) / L, (h / 2 - y) / L); }), g = this.keep(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: thick, bevelEnabled: true, bevelSize: 0.0025, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 1 })); return new THREE.Mesh(g, m);
  }
  shader(vert: string, frag: string, uniforms: Record<string, THREE.IUniform>, o: THREE.ShaderMaterialParameters = {}): THREE.ShaderMaterial { return this.keep(new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, ...o })); }
}
/** distance to a rod with round ends that may be thicker at one end; and the soft joining of two bodies */
export const cap = (x: number, y: number, z: number, a: V3, b: V3, ra: number, rb = ra): number => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1))); return Math.hypot(x - a[0] - dx * q, y - a[1] - dy * q, z - a[2] - dz * q) - ra - (rb - ra) * q; };
export const blend = (a: number, b: number, k: number): number => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const group = (...o: THREE.Object3D[]): THREE.Group => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
export const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
