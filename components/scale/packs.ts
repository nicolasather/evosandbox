import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '@/components/kardashev/animals/meshoptDecoder';
import type { Stock } from './kit';

/* What the journey brings in from outside, and a counter for it. Everything else is made by code on the player's own computer (small.ts, large.ts). The
   files stay in the browser's own store, so the second visit begins at once. */
export interface Pack { id: 'photos' | 'animals'; n: string; files: readonly (readonly [string, number])[] }
const A = (id: string, glb: number, ...pics: (readonly [string, number])[]): (readonly [string, number])[] => [[`/animals/${id}.glb`, glb], ...pics.map(([n, b]) => [`/animals/${id}-${n}`, b] as const)];
export const PACKS: readonly Pack[] = [
  { id: 'photos', n: 'Pictures of the Earth, the Moon and Jupiter, from space probes', files: [['/kardashev/day.jpg', 1052995], ['/kardashev/clouds.jpg', 1200393], ['/kardashev/solar/moon.jpg', 596460], ['/kardashev/solar/jupiter.jpg', 273595]] },
  { id: 'animals', n: 'A butterfly, an elephant, a whale and a Tyrannosaurus', files: [...A('monarch', 609540, ['0.webp', 97308], ['1.webp', 32356], ['2.webp', 10312], ['3.webp', 13156], ['4.webp', 6558]), ...A('elephant', 632996, ['0.webp', 229002], ['1.webp', 843638], ['2.webp', 3586]), ...A('humpback', 582236, ['0.webp', 309982], ['1.webp', 714144], ['2.webp', 4524]), ...A('trex', 1334784, ['0.webp', 127300], ['1.webp', 260206], ['2.webp', 49390], ['3.png', 73259], ['4.png', 1013237])] },
];
export const bytesOf = (p: Pack): number => p.files.reduce((s, f) => s + f[1], 0);
export const megabytes = (b: number): string => `${(b / 1048576).toFixed(1)} MB`;
const STORE = 'evo-scale-1';
const store = async (): Promise<Cache | null> => { try { return typeof caches === 'undefined' ? null : await caches.open(STORE); } catch { return null; } };
/** is it all here already? */
export async function haveAll(): Promise<boolean> { const s = await store(); if (!s) return false; try { for (const p of PACKS) for (const [u] of p.files) if (!(await s.match(u))) return false; return true; } catch { return false; } }

async function bring(url: string, size: number, on: (more: number) => void, stop: AbortSignal): Promise<Blob> {
  const s = await store(), old = await s?.match(url).catch(() => undefined); if (old) { on(size); return old.blob(); }
  const res = await fetch(url, { signal: stop }); if (!res.ok) throw new Error(`${url}: ${res.status}`); const type = res.headers.get('content-type') ?? '';
  let blob: Blob; if (res.body) { const rd = res.body.getReader(), parts: BlobPart[] = []; let got = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value as BlobPart); const now = Math.min(size, got + value.length); on(now - got); got = now; } on(size - got); blob = new Blob(parts, { type }); } else { blob = await res.blob(); on(size); }
  try { await s?.put(url, new Response(blob, { headers: { 'content-type': type } })); } catch { /* the store is full or shut: it works without */ } return blob;
}
const picture = async (b: Blob, flip: boolean): Promise<THREE.Texture> => { const im = await createImageBitmap(b, { imageOrientation: flip ? 'flipY' : 'none', colorSpaceConversion: 'none', premultiplyAlpha: 'none' }), t = new THREE.Texture(im as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true; return t; };

/** Bring everything. A file that does not come leaves a hole in the journey, not an end to it. */
export async function fetchStock(on: (pack: Pack['id'], done: number) => void, stop: AbortSignal): Promise<Stock & { dispose(): void }> {
  const got = new Map<string, Blob>(), pics = new Map<string, THREE.Texture>(), beasts = new Map<string, THREE.Group>();
  await Promise.all(PACKS.map(async p => { let n = 0; const queue = [...p.files]; await Promise.all([0, 1, 2].map(async () => { for (let f = queue.shift(); f; f = queue.shift()) { const [u, size] = f; try { got.set(u, await bring(u, size, m => { n += m; on(p.id, n); }, stop)); } catch (e) { if (stop.aborted) throw e; } } })); }));
  for (const [u, b] of got) if (u.startsWith('/kardashev/')) { try { const t = await picture(b, true); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; pics.set(u.slice(11, -4), t); } catch { /* the model has a plain face for this */ } }
  // the pictures of an animal are handed to the loader by name; it does not have to ask the network again
  class Own extends THREE.Loader<THREE.Texture> { override load(url: string, done: (t: THREE.Texture) => void, _: unknown, bad?: (e: unknown) => void) { const t = new THREE.Texture(), key = url.replace(/^https?:\/\/[^/]+/, ''), b = got.get(key); void (b ? Promise.resolve(b) : fetch(key).then(r => r.blob())).then(q => createImageBitmap(q, { imageOrientation: 'none', colorSpaceConversion: 'none', premultiplyAlpha: 'none' })).then(im => { t.image = im as unknown as HTMLImageElement; t.flipY = false; t.needsUpdate = true; done(t); }, e => bad?.(e)); return t; } }
  const man = new THREE.LoadingManager(); man.addHandler(/\.(webp|png)$/, new Own());
  for (const id of ['monarch', 'elephant', 'humpback', 'trex']) { const b = got.get(`/animals/${id}.glb`); if (!b) continue; try {
    const g = await new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder).parseAsync(await b.arrayBuffer(), '/animals/'), root = new THREE.Group(); root.add(g.scene); if (g.animations.length) { const mix = new THREE.AnimationMixer(g.scene); mix.clipAction(g.animations[0]).play(); mix.setTime(0.4); }
    root.updateMatrixWorld(true); const box = new THREE.Box3(); root.traverse(o => { const m = o as THREE.SkinnedMesh; if (!m.isMesh) return; m.frustumCulled = false; const t = m.material as THREE.MeshStandardMaterial; if (t.map) t.map.anisotropy = 8; if (m.isSkinnedMesh) { m.computeBoundingBox(); box.union(m.boundingBox!.clone().applyMatrix4(m.matrixWorld)); } else box.expandByObject(m, true); });
    const z = box.getSize(new THREE.Vector3()), k = 1 / Math.max(z.x, z.y, z.z), c = box.getCenter(new THREE.Vector3()); g.scene.scale.multiplyScalar(k); g.scene.position.set(-c.x * k, -c.y * k, -c.z * k); beasts.set(id, root);
  } catch { /* a grey stand-in is there */ } }
  return { pic: n => pics.get(n) ?? null, animal: n => beasts.get(n) ?? null, dispose() { for (const t of pics.values()) { (t.image as ImageBitmap).close?.(); t.dispose(); } for (const b of beasts.values()) b.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const x of [m.material].flat()) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) { (v.image as ImageBitmap | undefined)?.close?.(); v.dispose(); } x.dispose(); } }); } };
}
