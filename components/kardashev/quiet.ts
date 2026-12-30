import * as THREE from 'three';

/* Building the Earth is a second or two of work. When it is built ahead of time, while the player is doing something else, the work is
   cut into small pieces with room for the page between them, and nothing makes the page wait for the graphics card. As soon as
   somebody is waiting for the Earth (`calm.on` goes false) the rest is done in one go. */

export interface Calm { on: boolean }
/** `card`: the graphics card was just given work; go on when it is done with it. */
export type Rest = (card?: boolean) => Promise<void>;

/** Longest piece of work in one go, ms. */
const PIECE = 5;

const breath = () => new Promise<void>(go => {
  const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  if (ric) ric(() => go(), { timeout: 150 }); else requestAnimationFrame(() => setTimeout(go));
});

export function rests(calm: Calm, gl: WebGL2RenderingContext): Rest {
  let since = performance.now();
  /** Until the card has done what it was given. Asked now and then: waiting for the answer would hold up the page. */
  const done = async () => {
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); if (!sync) return;
    gl.flush();
    for (const from = performance.now(); calm.on && !gl.isContextLost() && performance.now() - from < 3000;) {
      await new Promise(r => setTimeout(r, 12));
      if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) break;
    }
    gl.deleteSync(sync);
  };
  return async (card = false) => {
    if (!calm.on || (!card && performance.now() - since < PIECE)) return;
    if (card) await done();
    await breath();
    since = performance.now();
  };
}

/** A map as a texture, unpacked away from the page's own thread where the browser can. It comes turned over already, as the card wants it. */
export async function loadMap(url: string): Promise<THREE.Texture> {
  try {
    const answer = await fetch(url); if (!answer.ok) throw new Error(`${answer.status}`);
    const map = await createImageBitmap(await answer.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(map as unknown as HTMLImageElement);
    t.flipY = false; t.needsUpdate = true;
    return t;
  } catch { return new THREE.TextureLoader().loadAsync(url); }
}
/** Once the card has the picture the page need not keep it (33 MB each). */
export function letGo(t: THREE.Texture): void { (t.image as Partial<ImageBitmap> | undefined)?.close?.(); }

/** A map as a small picture the processor can look at, north at the top. */
export function smallCopy(t: THREE.Texture, w: number, h: number): Uint8ClampedArray | null {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true }); if (!x || !t.image) return null;
  if (!t.flipY) { x.translate(0, h); x.scale(1, -1); } // came turned over (loadMap)
  x.drawImage(t.image as CanvasImageSource, 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
}
