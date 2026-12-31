import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '@/components/kardashev/animals/meshoptDecoder';

/* SOMEBODY SEEN FROM CLOSE BY: a man or a woman of today, with skin, cloth and hair from pictures (tools/people, MakeHuman, CC0). In metres, standing on
   the ground, looking to +z. Every caller gets his own; `free` gives it back. */
export type Who = 'man' | 'woman';
export const TALL: Record<Who, number> = { man: 1.75, woman: 1.62 };
export async function bringPerson(who: Who): Promise<THREE.Group> {
  const g = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`/people/${who}.glb`)).scene;
  g.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; const t = m.material as THREE.MeshStandardMaterial; if (t.map) t.map.anisotropy = 8; if (t.transparent || t.alphaTest) { t.transparent = false; t.alphaTest = 0.42; t.depthWrite = true; t.side = THREE.DoubleSide; } m.castShadow = true; });
  return g;
}
export function free(o: THREE.Object3D): void { o.traverse(q => { const m = q as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const x of [m.material].flat()) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose(); } }); }
