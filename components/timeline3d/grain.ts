import * as THREE from 'three';
import { LEAF } from './materials';

/* TWO PICTURES MADE ONCE, when the road is opened, so that a small graphics card does not work them out again at every point of every
   picture: the unevenness of the ground (three different ones, and plain chance), and the leaves of the trees. No files. */
const N = 256, CELLS = 16;

/** r, g, b: unevenness between about -0.6 and 0.6, from features of 16 texels down to 2; a: a number between 0 and 1 by chance. It repeats without a seam. */
export function grainTexture(): THREE.DataTexture {
  let seed = 7; const chance = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; let x = seed; x = Math.imul(x ^ (x >>> 15), 2246822519); return ((x ^ (x >>> 13)) >>> 0) / 4294967296; };
  let level = new Float32Array(N * N * 4), size = N;
  for (let ch = 0; ch < 3; ch++) for (let o = 0, many = CELLS, part = 0.5; o < 4; o++, many *= 2, part /= 2) {
    const grid = Float32Array.from({ length: many * many }, () => chance() * 2 - 1), step = N / many, ease = Array.from({ length: step }, (_, i) => { const t = i / step; return t * t * t * (t * (t * 6 - 15) + 10); });
    for (let y = 0; y < N; y++) { const j = Math.floor(y / step), v = ease[y % step], a = j * many, b = ((j + 1) % many) * many; for (let x = 0; x < N; x++) { const i = Math.floor(x / step), h = ease[x % step], k = (i + 1) % many, up = grid[a + i] + (grid[a + k] - grid[a + i]) * h, low = grid[b + i] + (grid[b + k] - grid[b + i]) * h; level[(y * N + x) * 4 + ch] += part * (up + (low - up) * v); } }
  }
  for (let i = 0; i < N * N; i++) level[i * 4 + 3] = chance();
  const maps: { data: Uint16Array<ArrayBuffer>; width: number; height: number }[] = [];
  for (;;) {
    const data = new Uint16Array(level.length); for (let i = 0; i < data.length; i++) data[i] = THREE.DataUtils.toHalfFloat(level[i]); maps.push({ data, width: size, height: size }); if (size === 1) break;
    const half = size / 2, next = new Float32Array(half * half * 4); for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) for (let c = 0; c < 4; c++) { const at = (y * 2 * size + x * 2) * 4 + c; next[(y * half + x) * 4 + c] = (level[at] + level[at + 4] + level[at + size * 4] + level[at + size * 4 + 4]) / 4; }
    level = next; size = half;
  }
  const t = new THREE.DataTexture(maps[0].data, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.mipmaps = maps as unknown as typeof t.mipmaps; t.generateMipmaps = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
}

/** Five kinds of leaves side by side, three of each: red = there is leaf here, green = its shade. */
export function leafTexture(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const to = new THREE.WebGLRenderTarget(1280, 768, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const mat = new THREE.ShaderMaterial({ vertexShader: 'out vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false, toneMapped: false,
    fragmentShader: `precision highp float; in vec2 vUv; ${LEAF} void main(){vec2 g=vUv*vec2(5.,3.),i=floor(g),s=vec2(0.);for(int k=0;k<4;k++){vec2 q=clamp(fract(g)+(vec2(float(k%2),float(k/2))-.5)/512.,0.,1.);vec2 l=leafy(vec2(i.x*2.+q.x,q.y),i.y*31.+5.);s+=vec2(l.x,(l.x>.5?l.y:.9)/1.5);}gl_FragColor=vec4(s*.25,0.,1.);}` });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const sheet = new THREE.Mesh(g, mat), scene = new THREE.Scene(), was = renderer.getRenderTarget(); sheet.frustumCulled = false; scene.add(sheet);
  renderer.setRenderTarget(to); renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)); renderer.setRenderTarget(was); g.dispose(); mat.dispose(); return to;
}
