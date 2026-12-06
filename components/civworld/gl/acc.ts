import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { hash01 } from './palette';

/* Accumulates coloured primitives into ONE merged, flat-shaded geometry. A whole building or tree is then a single draw call,
   and every triangle gets a small brightness jitter so surfaces look hand-painted rather than plastic. */

const base = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cone: new THREE.ConeGeometry(1, 1, 8),
  cone4: new THREE.ConeGeometry(1, 1, 4),
  ico0: new THREE.IcosahedronGeometry(1, 0),
  ico1: new THREE.IcosahedronGeometry(1, 1),
  dodeca: new THREE.DodecahedronGeometry(1, 0),
  sphere: new THREE.SphereGeometry(1, 10, 8),
  dome: new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
};
export type Prim = keyof typeof base | 'gable';

/** Triangular prism: ridge along X, unit width / height / depth, base at y=0. */
function gableGeo(): THREE.BufferGeometry {
  const hx = 0.5; const hz = 0.5;
  const v = [
    // left slope (toward +z)
    -hx, 0, hz, hx, 0, hz, hx, 1, 0, -hx, 0, hz, hx, 1, 0, -hx, 1, 0,
    // right slope (toward -z)
    hx, 0, -hz, -hx, 0, -hz, -hx, 1, 0, hx, 0, -hz, -hx, 1, 0, hx, 1, 0,
    // end caps
    hx, 0, hz, hx, 0, -hz, hx, 1, 0, -hx, 0, -hz, -hx, 0, hz, -hx, 1, 0,
    // underside
    -hx, 0, -hz, hx, 0, -hz, hx, 0, hz, -hx, 0, -hz, hx, 0, hz, -hx, 0, hz,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}
const GABLE = gableGeo();

export interface Xf { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; sx?: number; sy?: number; sz?: number }

export class Acc {
  private parts: THREE.BufferGeometry[] = [];
  constructor(private seed = 1) {}

  add(kind: Prim, color: string, t: Xf = {}, jitter = 0.07): this {
    const src = (kind === 'gable' ? GABLE : base[kind]).clone(); const g = src.index ? src.toNonIndexed() : src;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(t.x ?? 0, t.y ?? 0, t.z ?? 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(t.rx ?? 0, t.ry ?? 0, t.rz ?? 0)),
      new THREE.Vector3(t.sx ?? 1, t.sy ?? 1, t.sz ?? 1),
    );
    g.applyMatrix4(m);
    g.computeVertexNormals();
    const col = new THREE.Color(color);
    const n = g.attributes.position.count / 3;
    const arr = new Float32Array(n * 9);
    const pos = g.attributes.position;
    for (let i = 0; i < n; i++) {
      const cx = (pos.getX(i * 3) + pos.getX(i * 3 + 1) + pos.getX(i * 3 + 2)) / 3; const cz = (pos.getZ(i * 3) + pos.getZ(i * 3 + 1) + pos.getZ(i * 3 + 2)) / 3;
      const f = 1 + (hash01(Math.round(cx * 40), Math.round(cz * 40), this.seed + i) - 0.5) * 2 * jitter;
      for (let k = 0; k < 3; k++) { arr[i * 9 + k * 3] = col.r * f; arr[i * 9 + k * 3 + 1] = col.g * f; arr[i * 9 + k * 3 + 2] = col.b * f; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    g.deleteAttribute('uv');
    this.parts.push(g);
    return this;
  }

  /** Merged geometry, or null when nothing was added. */
  build(): THREE.BufferGeometry | null {
    if (!this.parts.length) return null;
    const g = mergeGeometries(this.parts, false);
    for (const p of this.parts) p.dispose();
    this.parts = [];
    return g;
  }
}
