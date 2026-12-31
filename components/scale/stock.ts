import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '@/components/kardashev/animals/meshoptDecoder';
import { unpack, type Body } from '@/components/people/folk';
import { bring } from './files';
import type { Stock } from './kit';

/** What a thing needs from outside before it can be built: 'pic:day', 'animal:trex', 'body:skull'. */
export function needs(model: string): string[] {
  const [kind, rest = ''] = model.split(/:(.*)/s), a = rest.split(',')[0];
  switch (kind) {
    case 'land': case 'isle': return ['pic:day', 'pic:elevation'];
    case 'planet': return ['mercury', 'mars', 'venus', 'neptune', 'uranus', 'saturn'].filter(p => a.startsWith(p)).map(p => `pic:solar/${p}`);
    case 'gap': return a === 'moon' ? ['pic:day', 'pic:clouds', 'pic:solar/moon'] : [];
    case 'real': case 'own': return ['body:models'];
    case 'person': return ({ you: ['jacketF', 'jacketM'], tall: ['suitM', 'jacketF'], ape: ['ape'], early: ['early'], clay: ['tunicM'] } as Record<string, string[]>)[a].map(p => `body:${p}`);
    case 'first': return a === 'earth' ? ['pic:day', 'pic:clouds'] : a === 'moon' || a === 'jupiter' ? [`pic:solar/${a}`] : ['monarch', 'elephant', 'humpback', 'trex'].includes(a) ? [`animal:${a}`] : [];
    default: return [];
  }
}
const decode = async (b: Blob, flip: boolean, wide?: number): Promise<THREE.Texture> => { const o: ImageBitmapOptions = { imageOrientation: flip ? 'flipY' : 'none', colorSpaceConversion: 'none', premultiplyAlpha: 'none' }, im = await createImageBitmap(b, wide ? { ...o, resizeWidth: wide, resizeQuality: 'high' } : o), t = new THREE.Texture(im as unknown as HTMLImageElement); t.flipY = false; t.needsUpdate = true; return t; };
/** the pictures and shapes that are here; each comes when it is asked for, once. One that does not come leaves a plainer model, not an end */
export class Store implements Stock {
  private readonly pics = new Map<string, THREE.Texture>(); private readonly beasts = new Map<string, THREE.Group>(); private readonly bodies = new Map<string, Body>(); private readonly asked = new Map<string, Promise<void>>(); private gone = false;
  constructor(readonly low: boolean) {}
  pic(n: string): THREE.Texture | null { return this.pics.get(n) ?? null; }
  animal(n: string): THREE.Group | null { return this.beasts.get(n) ?? null; }
  body(n: string): Body | null { return this.bodies.get(n) ?? null; }
  has(model: string): boolean { return needs(model).every(n => { const [k, v] = n.split(/:(.*)/s); return k === 'pic' ? this.pics.has(v) : k === 'animal' ? this.beasts.has(v) : v === 'models' ? this.bodies.has('skull') : this.bodies.has(v); }); }
  async ready(model: string): Promise<void> { await Promise.all(needs(model).map(n => { let q = this.asked.get(n); if (!q) this.asked.set(n, q = this.get(n).catch(() => { this.asked.delete(n); })); return q; })); }
  private async get(what: string): Promise<void> {
    const [k, n] = what.split(/:(.*)/s);
    if (k === 'pic') { const t = await decode(await bring(`/kardashev/${n}.jpg`), true, this.low ? 1024 : undefined); if (this.gone) { t.dispose(); return; } t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; this.pics.set(n, t); }
    else if (k === 'body') { const b = await bring(n === 'models' ? '/scale/models.bin' : `/people/close/${n}.bin`); for (const [a, v] of await unpack(new Response(b))) this.bodies.set(a, v); }
    else await this.beast(n);
  }
  private async beast(id: string): Promise<void> {
    // the pictures of an animal are handed to the loader by name, from the same store
    class Own extends THREE.Loader<THREE.Texture> { override load(url: string, done: (t: THREE.Texture) => void, _: unknown, bad?: (e: unknown) => void) { const t = new THREE.Texture(); bring(url.replace(/^https?:\/\/[^/]+/, '')).then(q => decode(q, false)).then(d => { t.image = d.image; t.flipY = false; t.needsUpdate = true; done(t); }, e => bad?.(e)); return t; } }
    const man = new THREE.LoadingManager(); man.addHandler(/\.(webp|png)$/, new Own()); const g = await new GLTFLoader(man).setMeshoptDecoder(MeshoptDecoder).parseAsync(await (await bring(`/animals/${id}.glb`)).arrayBuffer(), '/animals/'), root = new THREE.Group(); root.add(g.scene); if (g.animations.length) { const mix = new THREE.AnimationMixer(g.scene); mix.clipAction(g.animations[0]).play(); mix.setTime(0.4); }
    root.updateMatrixWorld(true); const box = new THREE.Box3(); root.traverse(o => { const m = o as THREE.SkinnedMesh; if (!m.isMesh) return; m.frustumCulled = false; const t = m.material as THREE.MeshStandardMaterial; if (t.map) t.map.anisotropy = 8; if (m.isSkinnedMesh) { m.computeBoundingBox(); box.union(m.boundingBox!.clone().applyMatrix4(m.matrixWorld)); } else box.expandByObject(m, true); });
    const z = box.getSize(new THREE.Vector3()), k = 1 / Math.max(z.x, z.y, z.z), c = box.getCenter(new THREE.Vector3()); g.scene.scale.multiplyScalar(k); g.scene.position.set(-c.x * k, -c.y * k, -c.z * k); this.beasts.set(id, root);
  }
  dispose(): void { this.gone = true; for (const t of this.pics.values()) { (t.image as ImageBitmap).close?.(); t.dispose(); } for (const b of this.beasts.values()) b.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const x of [m.material].flat()) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) { (v.image as ImageBitmap | undefined)?.close?.(); v.dispose(); } x.dispose(); } }); this.bodies.clear(); }
}
