import * as THREE from 'three';
import type { Fx, FxKind } from '../fx';

/* The 3D side of the shared particle list (fx.ts): one instanced quad mesh per shape, per-particle colour and opacity. Leaves and petals
   tumble in three axes; dots, embers, glints and dust always face the camera. */

type Shape = 'leaf' | 'petal' | 'soft' | 'glow' | 'star' | 'chip';
const SHAPE: Record<FxKind, Shape> = { leaf: 'leaf', petal: 'petal', ember: 'glow', dust: 'soft', pollen: 'glow', glint: 'star', chip: 'chip' };
const ADD: Record<Shape, boolean> = { leaf: false, petal: false, soft: false, glow: true, star: true, chip: false };
const MAX = 360;

function shapeTex(shape: Shape): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; x.fillStyle = '#fff';
  if (shape === 'leaf') {
    x.beginPath(); x.moveTo(6, 32); x.quadraticCurveTo(32, 6, 58, 32); x.quadraticCurveTo(32, 58, 6, 32); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(8, 32); x.lineTo(56, 32); x.stroke();
  } else if (shape === 'petal') { x.beginPath(); x.ellipse(32, 32, 17, 25, 0, 0, Math.PI * 2); x.fill(); }
  else if (shape === 'chip') { x.fillRect(14, 22, 36, 20); }
  else if (shape === 'soft' || shape === 'glow') { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
  else { x.beginPath(); x.moveTo(32, 2); x.lineTo(37, 27); x.lineTo(62, 32); x.lineTo(37, 37); x.lineTo(32, 62); x.lineTo(27, 37); x.lineTo(2, 32); x.lineTo(27, 27); x.closePath(); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class FxLayer {
  private meshes = new Map<Shape, { im: THREE.InstancedMesh; alpha: THREE.InstancedBufferAttribute; tex: THREE.Texture }>();
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private p = new THREE.Vector3(); private sv = new THREE.Vector3(); private col = new THREE.Color();
  constructor(private scene: THREE.Scene) {
    const quad = new THREE.PlaneGeometry(1, 1);
    for (const shape of ['leaf', 'petal', 'soft', 'glow', 'star', 'chip'] as Shape[]) {
      const tex = shapeTex(shape); const alpha = new THREE.InstancedBufferAttribute(new Float32Array(MAX).fill(1), 1);
      const geo = quad.clone(); geo.setAttribute('aAlpha', alpha);
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, blending: ADD[shape] ? THREE.AdditiveBlending : THREE.NormalBlending, alphaTest: 0.01 });
      mat.onBeforeCompile = sh => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aAlpha;\nvarying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = aAlpha;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.a *= vA;');
      };
      const im = new THREE.InstancedMesh(geo, mat, MAX); im.count = 0; im.frustumCulled = false; im.renderOrder = 5;
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
      this.scene.add(im); this.meshes.set(shape, { im, alpha, tex });
    }
  }

  /** `tint` is the day-night multiplier the painted sprites use, so leaves darken with the rest of the scene. */
  update(list: Fx[], camera: THREE.Camera, tint: THREE.Color) {
    const n = new Map<Shape, number>();
    for (const f of list) {
      const shape = SHAPE[f.kind]; const slot = this.meshes.get(shape)!; const i = n.get(shape) ?? 0; if (i >= MAX) continue; n.set(shape, i + 1);
      if (shape === 'leaf' || shape === 'petal' || shape === 'chip') this.q.setFromEuler(this.e.set(f.rot * 0.9, f.rot, f.rot * 0.6));
      else this.q.copy(camera.quaternion);
      const sz = f.s * 2;
      this.m.compose(this.p.set(f.x, f.z, f.y), this.q, this.sv.set(sz, sz, sz)); slot.im.setMatrixAt(i, this.m);
      this.col.set(f.c); if (!ADD[shape] && f.kind !== 'ember') this.col.multiply(tint);
      slot.im.setColorAt(i, this.col); slot.alpha.setX(i, f.a);
    }
    for (const [shape, { im, alpha }] of this.meshes) {
      im.count = n.get(shape) ?? 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; alpha.needsUpdate = true; im.visible = im.count > 0;
    }
  }

  dispose() { for (const { im, tex } of this.meshes.values()) { this.scene.remove(im); im.geometry.dispose(); (im.material as THREE.Material).dispose(); tex.dispose(); } this.meshes.clear(); }
}
