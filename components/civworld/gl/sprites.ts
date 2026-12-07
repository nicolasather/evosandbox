import * as THREE from 'three';
import { GL_ELEV_DEG } from '@/lib/civ/iso';
import { TILE } from '@/lib/civ/world';

/* Painted v4 sprites inside the real 3D view. A sprite stands upright on the ground and always faces the (fixed-angle) camera, so
   it reads like the concept art while lights, shadows, fog of war, the day-night cycle and picking stay those of the 3D scene.
   Sizes are the diorama's pixel sizes divided by PX_PER_UNIT, so a tree is as tall in 3D as it is in the sprite view. */

/** Diorama pixels per scene unit across the screen (a world tile is 32 px, the camera's horizontal axis is the tile diagonal). */
export const PX_PER_UNIT = TILE * Math.SQRT2;
const EL = (GL_ELEV_DEG * Math.PI) / 180;
export const COS_EL = Math.cos(EL);
export const SIN_EL = Math.sin(EL);
/** Yaw that turns a +Z-facing plane to face the camera (which sits to the +x/+z side of the target). */
export const YAW = Math.PI / 4;
/** A unit plane standing on y = 0, anchored at its bottom centre. */
export const UNIT = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
export const FLAT = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

type Img = HTMLImageElement | HTMLCanvasElement;
const imgSize = (i: Img) => ({ w: (i as HTMLImageElement).naturalWidth || i.width, h: (i as HTMLImageElement).naturalHeight || i.height });

/** Scene units of an upright sprite drawn `size` diorama px wide (or tall when `byHeight`). */
export function unitsOf(img: Img, size: number, byHeight = false): { w: number; h: number } {
  const { w, h } = imgSize(img);
  const pw = byHeight ? (size * w) / h : size; const ph = byHeight ? size : (size * h) / w;
  return { w: pw / PX_PER_UNIT, h: ph / (PX_PER_UNIT * COS_EL) };
}
/** Ground distance towards the camera that moves a point `px` diorama px down the screen. */
export const towardCamera = (px: number) => px / (PX_PER_UNIT * SIN_EL);
/** The same move split into x and z. */
export const TOWARD = Math.SQRT1_2;

interface Pack { tex: THREE.Texture; mat: THREE.MeshBasicMaterial; depth: THREE.MeshDepthMaterial }

/** Textures and materials shared by every billboard that draws the same image. */
export class SpriteKit {
  private packs = new WeakMap<object, Pack>();
  private all: Pack[] = [];
  private aniso = 4;
  setAnisotropy(n: number) { this.aniso = n; }

  /** Seconds, shared by every swaying sprite. */
  private time = { value: 0 };
  setTime(t: number) { this.time.value = t; }

  pack(img: Img, sway = false): Pack {
    let p = this.packs.get(img);
    if (!p) {
      const tex = new THREE.Texture(img); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = this.aniso; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.needsUpdate = true;
      const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.4, alphaToCoverage: true, toneMapped: false, side: THREE.DoubleSide });
      if (sway) { // wind: the top of the sprite leans and eases, the foot stays planted, every instance on its own phase
        const uT = this.time;
        mat.onBeforeCompile = sh => {
          sh.uniforms.uTime = uT;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 swP = instanceMatrix[3].xyz;
#else
  vec3 swP = modelMatrix[3].xyz;
#endif
  float swH = position.y * position.y;
  float swW = sin(uTime * 1.5 + swP.x * 0.85 + swP.z * 0.6) + 0.45 * sin(uTime * 3.3 + swP.x * 2.1 + swP.z * 1.3);
  transformed.x += swW * 0.022 * swH;
  transformed.y -= abs(swW) * 0.006 * swH;`);
        };
      }
      const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
      p = { tex, mat, depth }; this.packs.set(img, p); this.all.push(p);
    }
    return p;
  }

  private extra: THREE.MeshBasicMaterial[] = [];
  /** Register another material (a ground decal) so it follows the day-night tint too. */
  track(m: THREE.MeshBasicMaterial) { m.color.copy(this.cur); this.extra.push(m); return m; }
  /** Day-night tint multiplied into every sprite (white by day). */
  tint(c: THREE.Color) { for (const p of this.all) p.mat.color.copy(c); for (const m of this.extra) m.color.copy(c); this.cur.copy(c); }
  private cur = new THREE.Color(1, 1, 1);
  get color() { return this.cur; }

  dispose() { for (const p of this.all) { p.tex.dispose(); p.mat.dispose(); p.depth.dispose(); } for (const m of this.extra) { m.map?.dispose(); m.dispose(); } this.all = []; this.extra = []; this.packs = new WeakMap(); }
}

/** A soft round contact shadow under walking figures, so they stand on the ground instead of floating over it. */
let blobMat: THREE.MeshBasicMaterial | null = null;
function blobMaterial(): THREE.MeshBasicMaterial {
  if (blobMat) return blobMat;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(27,42,11,0.62)'); g.addColorStop(0.55, 'rgba(27,42,11,0.34)'); g.addColorStop(1, 'rgba(27,42,11,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  blobMat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  return blobMat;
}

/** A single upright sprite. `set` swaps its image, size and facing; it keeps its mesh. */
export class Billboard {
  readonly mesh: THREE.Mesh;
  private blob: THREE.Mesh | null = null;
  constructor(private kit: SpriteKit, readonly shadow = true, withBlob = false) {
    this.mesh = new THREE.Mesh(UNIT, undefined);
    if (withBlob && typeof document !== 'undefined') { this.blob = new THREE.Mesh(FLAT, blobMaterial()); this.blob.renderOrder = -1; this.blob.frustumCulled = false; this.mesh.add(this.blob); }
    this.mesh.rotation.y = YAW; this.mesh.castShadow = shadow; this.mesh.frustumCulled = false; this.mesh.visible = false;
  }
  private img: Img | null = null;
  set(img: Img | null, w: number, h: number, flip = false) {
    const m = this.mesh;
    if (!img) { m.visible = false; return; }
    if (img !== this.img) { const p = this.kit.pack(img); m.material = p.mat; m.customDepthMaterial = p.depth; this.img = img; }
    m.scale.set(flip ? -w : w, h, 1); m.visible = true;
    if (this.blob) { this.blob.position.set(0, 0.03 / h, 0); this.blob.scale.set(0.85, 1, Math.max(0.3, w * 0.55)); }
  }
}

export { decalCanvas, diamondToCell } from '../flatArt';
