/* Loader for the isometric diorama sprites (public/assets/civ-iso, cut from the v4 sprite sheets by tools/civ-iso/build.py).
   Same contract as AssetStore: a file that is missing or broken resolves to null and the renderer draws a procedural stand-in,
   so a bad sprite never crashes the game. */

export const ISO_BASE = '/assets/civ-iso';
export const FRAMES_BASE = '/assets/civ-frames';

/** Per-sheet layout and the content box of each cell (relative to the cell inset). */
export interface SheetMeta { cols: number; rows: number; cw: number; ch: number; inset: number; boxes: ([number, number, number, number] | null)[]; ground?: number }
/** Common ground line of a sheet: the median bottom of its content, so every frame keeps its feet at the same height. */
function groundOf(m: SheetMeta): number {
  if (m.ground) return m.ground;
  const b = m.boxes.filter((q): q is [number, number, number, number] => !!q).map(q => q[3]).sort((a, c) => a - c);
  m.ground = Math.min(m.ch, (b.length ? b[Math.floor(b.length / 2)] : m.ch) + m.inset + 1); return m.ground;
}

/** `ax`/`ay`: for ground tiles, the centre of the top diamond inside the sprite (px), so the tile can be pinned to a map cell. */
export interface IsoSize { w: number; h: number; ax?: number; ay?: number }
interface AnimInfo { n: number; night: boolean; w: number; h: number; fps: number }
interface Manifest { sprites: Record<string, IsoSize>; anims?: Record<string, AnimInfo> }
interface Anim extends AnimInfo { strip: HTMLImageElement | null; cuts: (HTMLCanvasElement | null)[]; glossy: (HTMLCanvasElement | null)[] }

export class IsoAssets {
  private images = new Map<string, HTMLImageElement>();
  private glossy = new Map<string, HTMLImageElement>();
  private on = true;
  /** Subtle sheen on the sprites: a soft top-left light and a faint dark underside, painted only where the sprite has pixels. */
  get gloss() { return this.on; }
  setGloss(v: boolean) { if (v !== this.on) { this.on = v; this.version++; } }
  /** Which villager set is drawn: voxel ('blocky') or semi-realistic ('real'). */
  chars: 'blocky' | 'real' = 'blocky';
  setChars(v: 'blocky' | 'real') { if (v !== this.chars) { this.chars = v; this.version++; } }
  /** Bumped whenever an image finishes loading, so cached layers know to rebuild. */
  version = 0;
  ready = false;
  failed = false;
  /** Natural sizes from the manifest, available before the images finish. */
  sizes: Record<string, IsoSize> = {};

  constructor(base = ISO_BASE) {
    if (typeof Image === 'undefined' || typeof fetch === 'undefined') return;
    fetch(`${base}/manifest.json`).then(r => (r.ok ? (r.json() as Promise<Manifest>) : Promise.reject(new Error(String(r.status)))))
      .then(m => {
        this.sizes = m.sprites;
        for (const [key, info] of Object.entries(m.anims ?? {})) {
          const an: Anim = { ...info, strip: null, cuts: [], glossy: [] };
          const img = new Image(); img.onload = () => { an.strip = img; this.anims.set(key, an); this.version++; }; img.src = `${base}/anim_${key}.png`;
        }
        for (const key of Object.keys(m.sprites)) {
          const img = new Image();
          img.onload = () => { this.images.set(key, img); const g = glossCopy(key, img); if (g) this.glossy.set(key, g); this.version++; };
          img.onerror = () => { /* stays absent: placeholder */ };
          img.src = `${base}/${key}.png`;
        }
        this.ready = true;
      })
      .catch(() => { this.failed = true; });
  }

  private anims = new Map<string, Anim>();
  private clockNow = 0; private clockNight = 0;
  /** Time (ms) and darkness (0..1) for animated sprites: set by each renderer once per frame. */
  setClock(now: number, night: number) { this.clockNow = now; this.clockNight = night; }
  get animated() { return this.anims.size; }
  private animFrame(k: string): HTMLCanvasElement | HTMLImageElement | null {
    const an = this.anims.get(k); if (!an || !an.strip) return null;
    const i = an.night && this.clockNight > 0.5 ? an.n : Math.floor(this.clockNow / 1000 * an.fps) % an.n;
    let c = an.cuts[i];
    if (!c) {
      if (typeof document === 'undefined') return null;
      c = document.createElement('canvas'); c.width = an.w; c.height = an.h;
      c.getContext('2d')?.drawImage(an.strip, i * an.w, 0, an.w, an.h, 0, 0, an.w, an.h); an.cuts[i] = c;
      an.glossy[i] = glossCopy(k, c as unknown as HTMLImageElement) as unknown as HTMLCanvasElement | null;
    }
    return (this.on ? an.glossy[i] : null) ?? c;
  }
  private pick(k: string): HTMLImageElement | null {
    if (this.anims.size) { const f = this.animFrame(k); if (f) return f as HTMLImageElement; }
    return (this.on ? this.glossy.get(k) : undefined) ?? this.images.get(k) ?? null;
  }
  get(key: string): HTMLImageElement | null { return this.pick(key); }
  /** First loaded key of a preference list. */
  first(...keys: string[]): HTMLImageElement | null { for (const k of keys) { const i = this.pick(k); if (i) return i; } return null; }
  get loaded() { return this.images.size; }

  /* ---- animation frame sheets (public/assets/civ-frames, cut by tools/civ-frames/clean_sheets.py) ---- */
  private meta: Record<string, SheetMeta> | null = null;
  private metaLoading = false;
  private sheets = new Map<string, HTMLImageElement | 'loading'>();
  private cuts = new Map<string, HTMLCanvasElement>();
  /** Frame `idx` of sheet `sheet` (e.g. 'g01'), cropped to its cell down to the sheet's common ground line. Null until the sheet has loaded. */
  frame(sheet: string, idx: number): HTMLCanvasElement | null {
    const key = `${sheet}:${idx}`; const hit = this.cuts.get(key); if (hit) return hit;
    if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
    if (!this.meta) {
      if (!this.metaLoading && typeof fetch !== 'undefined') {
        this.metaLoading = true;
        fetch(`${FRAMES_BASE}/cells.json`).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
          .then((m: Record<string, SheetMeta>) => { this.meta = m; this.version++; }).catch(() => { this.meta = {}; });
      }
      return null;
    }
    const m = this.meta[sheet]; if (!m) return null;
    const sh = this.sheets.get(sheet);
    if (sh === undefined) {
      this.sheets.set(sheet, 'loading');
      const img = new Image(); img.onload = () => { this.sheets.set(sheet, img); this.version++; }; img.onerror = () => { /* stays absent */ };
      img.src = `${FRAMES_BASE}/${sheet}.png`; return null;
    }
    if (sh === 'loading') return null;
    const col = idx % m.cols; const row = Math.floor(idx / m.cols); if (row >= m.rows) return null;
    const c = document.createElement('canvas'); c.width = m.cw; c.height = groundOf(m);
    const x = c.getContext('2d'); if (!x) return null;
    x.drawImage(sh, col * m.cw, row * m.ch, m.cw, c.height, 0, 0, m.cw, c.height);
    this.cuts.set(key, c); return c;
  }
  /** How many sprites the manifest lists (known once the manifest has arrived). */
  get total() { return Object.keys(this.sizes).length; }
}

const NO_GLOSS = /^(fire|res|bust|smoke|foam|tile|puddle|snow)_?/;
/** A canvas copy of the sprite with a gentle light from the upper left; typed as an image because it is only ever drawn. */
function glossCopy(key: string, img: HTMLImageElement): HTMLImageElement | null {
  if (NO_GLOSS.test(key) || typeof document === 'undefined') return null;
  const w = img.naturalWidth || img.width; const h = img.naturalHeight || img.height; if (!w || !h) return null;
  try {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); if (!x) return null;
    try { x.filter = 'saturate(1.14) contrast(1.07)'; } catch { /* older browsers: no colour boost */ }
    x.drawImage(img, 0, 0); x.filter = 'none';
    x.globalCompositeOperation = 'source-atop';
    // key light from the upper left, a cool bounce from the lower right
    const g = x.createLinearGradient(0, 0, w * 0.8, h * 0.9);
    g.addColorStop(0, 'rgba(255,246,226,0.30)'); g.addColorStop(0.4, 'rgba(255,246,226,0.08)'); g.addColorStop(0.62, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,24,48,0.22)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // wet specular glints: a soft hot spot and a thin streak
    const r = x.createRadialGradient(w * 0.32, h * 0.2, 0, w * 0.32, h * 0.2, Math.max(w, h) * 0.34);
    r.addColorStop(0, 'rgba(255,255,255,0.36)'); r.addColorStop(0.5, 'rgba(255,255,255,0.1)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = r; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w * 0.5, h * 0.5); x.rotate(-0.6);
    const st = x.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    st.addColorStop(0.3, 'rgba(255,255,255,0)'); st.addColorStop(0.42, 'rgba(255,255,255,0.16)'); st.addColorStop(0.5, 'rgba(255,255,255,0)');
    x.fillStyle = st; x.fillRect(-w, -h, w * 2, h * 2); x.restore();
    return c as unknown as HTMLImageElement;
  } catch { return null; }
}
