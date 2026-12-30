import * as THREE from 'three';

/* THE SURFACES of the road of time, as two stacks of small pictures: `tSkin` = colour and height, `tForm` = which way each point leans, how
   deep it lies in its corner, how much it stands out. The pictures are drawn by tools/road-skins/make.py (same order, same count); here they
   are cut apart and the leaning is worked out from the height. Until they have arrived everything is one plain grey. */
export const SKIN = { turf: 0, path: 1, cart: 2, slabs: 3, mud: 4, setts: 5, gravel: 6, tar: 7, flags: 8, granite: 9, shingle: 10, rock: 11, planks: 12, ashlar: 13, brick: 14, tiles: 15, thatch: 16, plaster: 17, concrete: 18, metal: 19, weave: 20, bark: 21, fur: 22, plates: 23, snow: 24, dust: 25, slate: 26, marble: 27 } as const;
/** how many metres one picture covers, how deep it goes (metres), how rough it is */
const MADE: readonly (readonly [number, number, number])[] = [[2.4, 0.1, 0.95], [3, 0.09, 0.92], [3, 0.12, 0.92], [4.6, 0.11, 0.46], [3, 0.14, 0.55], [2.6, 0.075, 0.4], [2.2, 0.08, 0.78], [3.2, 0.03, 0.58], [2.4, 0.035, 0.58], [1.2, 0.012, 0.5], [2.6, 0.12, 0.72], [5, 0.5, 0.85], [1.4, 0.022, 0.68], [2.6, 0.05, 0.78], [1.92, 0.02, 0.84], [2.2, 0.08, 0.7], [2.4, 0.14, 0.94], [3.4, 0.035, 0.84], [3.6, 0.035, 0.74], [2.5, 0.022, 0.4], [0.42, 0.012, 0.92], [1.1, 0.07, 0.92], [0.8, 0.03, 0.9], [3, 0.035, 0.28], [4, 0.2, 0.66], [6, 0.4, 0.95], [2.2, 0.035, 0.46], [2.4, 0.01, 0.26]];
const COUNT = MADE.length, TILE = 512, ACROSS = 6, FILES = ['/world/road-skins-colour.webp', '/world/road-skins-height.webp'];

export const SKINS = /* glsl */ `uniform highp sampler2DArray tSkin,tForm; const vec3 MADE_OF[${COUNT}]=vec3[${COUNT}](${MADE.map(m => `vec3(${m.map(x => x.toFixed(3)).join(',')})`).join(',')});`;

export interface Skins { tSkin: THREE.IUniform<THREE.DataArrayTexture>; tForm: THREE.IUniform<THREE.DataArrayTexture>; ready: Promise<void>; dispose(): void }

const stack = (data: Uint8Array<ArrayBuffer>, side: number, sharp: number) => { const t = new THREE.DataArrayTexture(data, side, side, COUNT); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = sharp; t.needsUpdate = true; return t; };
const pause = () => new Promise<void>(r => setTimeout(r, 0));

/** both pictures as plain numbers, `side` wide for each surface */
async function fetchPixels(side: number): Promise<[Uint8ClampedArray, Uint8ClampedArray] | null> {
  const given = (globalThis as { __skins?: [Uint8ClampedArray, Uint8ClampedArray] }).__skins; if (given) return given;
  if (typeof createImageBitmap !== 'function') return null;
  const one = async (url: string) => {
    const r = await fetch(url); if (!r.ok) throw new Error(url); const p = await createImageBitmap(await r.blob()), w = side * ACROSS, h = side * Math.ceil(COUNT / ACROSS), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); if (!g) throw new Error('no canvas'); g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, w, h); p.close(); return g.getImageData(0, 0, w, h).data;
  };
  return Promise.all([one(FILES[0]), one(FILES[1])]);
}
/** one surface cut out of the sheets: colour + height, and what follows from the height */
function cut(at: number, side: number, colour: Uint8ClampedArray, height: Uint8ClampedArray, skin: Uint8Array, form: Uint8Array) {
  const wide = side * ACROSS, x0 = (at % ACROSS) * side, y0 = Math.floor(at / ACROSS) * side, base = at * side * side * 4, H = new Float32Array(side * side), m = side - 1, [size, deep] = MADE[at], steep = (deep / (size / side)) * 0.5;
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) { const s = ((y0 + y) * wide + x0 + x) * 4, d = base + (y * side + x) * 4; skin[d] = colour[s]; skin[d + 1] = colour[s + 1]; skin[d + 2] = colour[s + 2]; skin[d + 3] = height[s]; H[y * side + x] = height[s] / 255; }
  // the ground round about, near and wide: what lies lower than it sees less of the sky
  const soft = (r: number): Float32Array => { let a = H; for (let pass = 0; pass < 2; pass++) { const b = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < side; y++) { let sum = 0; for (let k = -r; k <= r; k++) sum += a[y * side + (k & m)]; for (let x = 0; x < side; x++) { b[x * side + y] = sum / n; sum += a[y * side + ((x + r + 1) & m)] - a[y * side + ((x - r) & m)]; } } a = b; } return a; };
  const near = soft(Math.max(2, side >> 7)), far = soft(side >> 5), k = Math.min(3, 0.9 + deep * 22);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const i = y * side + x, h = H[i], gx = (H[y * side + ((x + 1) & m)] - H[y * side + ((x - 1) & m)]) * steep, gy = (H[((y + 1) & m) * side + x] - H[((y - 1) & m) * side + x]) * steep, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), d = base + i * 4;
    form[d] = 127.5 - gx * l * 127.5; form[d + 1] = 127.5 + gy * l * 127.5; const low = Math.max(0, near[i] - h) * 1.5 + Math.max(0, far[i] - h); form[d + 2] = 255 * Math.max(0.12, 1 - low * k * 0.8); form[d + 3] = Math.max(0, Math.min(255, 127.5 + (h - near[i]) * 420));
  }
}
export function createSkins(renderer: THREE.WebGLRenderer, /** half the size, where memory is short */ small: boolean, /** how sharp at a flat angle */ keen: number): Skins {
  const grey = new Uint8Array(COUNT * 4).fill(180), flat = new Uint8Array(COUNT * 4); for (let i = 0; i < COUNT; i++) flat.set([128, 128, 255, 128], i * 4);
  const sharp = Math.min(small ? 2 : keen, renderer.capabilities.getMaxAnisotropy()), tSkin = { value: stack(grey, 1, 1) }, tForm = { value: stack(flat, 1, 1) }; let over = false;
  const ready = (async () => {
    const side = small ? TILE / 2 : TILE, px = await fetchPixels(side).catch(() => null); if (!px || over) return;
    const skin = new Uint8Array(side * side * 4 * COUNT), form = new Uint8Array(side * side * 4 * COUNT); for (let i = 0; i < COUNT; i++) { cut(i, side, px[0], px[1], skin, form); if (i % 2) await pause(); if (over) return; }
    for (const [u, data] of [[tSkin, skin], [tForm, form]] as const) { u.value.dispose(); u.value = stack(data, side, sharp); renderer.initTexture(u.value); await pause(); }
  })();
  return { tSkin, tForm, ready, dispose() { over = true; tSkin.value.dispose(); tForm.value.dispose(); } };
}
