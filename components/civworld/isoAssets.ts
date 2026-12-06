/* Loader for the isometric diorama sprites (public/assets/civ-iso, cut from the v3 visual bundle by tools/civ-iso/build.py).
   Same contract as AssetStore: a file that is missing or broken resolves to null and the renderer draws a procedural stand-in,
   so a bad sprite never crashes the game. */

export const ISO_BASE = '/assets/civ-iso';

interface Manifest { sprites: Record<string, { w: number; h: number }> }

export class IsoAssets {
  private images = new Map<string, HTMLImageElement>();
  /** Bumped whenever an image finishes loading, so cached layers know to rebuild. */
  version = 0;
  ready = false;
  failed = false;
  /** Natural sizes from the manifest, available before the images finish. */
  sizes: Record<string, { w: number; h: number }> = {};

  constructor(base = ISO_BASE) {
    if (typeof Image === 'undefined' || typeof fetch === 'undefined') return;
    fetch(`${base}/manifest.json`).then(r => (r.ok ? (r.json() as Promise<Manifest>) : Promise.reject(new Error(String(r.status)))))
      .then(m => {
        this.sizes = m.sprites;
        for (const key of Object.keys(m.sprites)) {
          const img = new Image();
          img.onload = () => { this.images.set(key, img); this.version++; };
          img.onerror = () => { /* stays absent: placeholder */ };
          img.src = `${base}/${key}.png`;
        }
        this.ready = true;
      })
      .catch(() => { this.failed = true; });
  }

  get(key: string): HTMLImageElement | null { return this.images.get(key) ?? null; }
  /** First loaded key of a preference list. */
  first(...keys: string[]): HTMLImageElement | null { for (const k of keys) { const i = this.images.get(k); if (i) return i; } return null; }
  get loaded() { return this.images.size; }
}
