/* A picture of an animal, cut free of its background so that it can stand beside a person. Only pictures whose edge is one plain light colour
   (or nothing at all) can be cut; for every other one the answer is null, and the shape is drawn instead (silhouettes.ts). */
export interface Cut { canvas: HTMLCanvasElement; width: number; height: number }
const SIDE = 460;

/** Which points belong to the background: all that can be reached from the edge through its colour. null = the edge is not of one colour. */
export function background(d: Uint8ClampedArray, w: number, h: number): Uint8Array | null {
  const edge: number[] = []; for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x); for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
  const clear = edge.filter(i => d[i * 4 + 3] < 40).length > edge.length * 0.6; let ref = [255, 255, 255];
  if (!clear) { const mid = (k: number) => edge.map(i => d[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1]; ref = [mid(0), mid(1), mid(2)]; if (Math.min(...ref) < 205) return null; }
  const like = (i: number) => d[i * 4 + 3] < 40 || (!clear && Math.abs(d[i * 4] - ref[0]) < 26 && Math.abs(d[i * 4 + 1] - ref[1]) < 26 && Math.abs(d[i * 4 + 2] - ref[2]) < 26);
  if (edge.filter(like).length < edge.length * 0.86) return null;
  const out = new Uint8Array(w * h), todo: number[] = []; for (const i of edge) if (!out[i] && like(i)) { out[i] = 1; todo.push(i); }
  while (todo.length) { const i = todo.pop()!, x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !out[j] && like(j)) { out[j] = 1; todo.push(j); } }
  return out;
}
/** The largest connected thing that is left (captions, scale bars and small second figures fall away), and its box. */
export function subject(bg: Uint8Array, w: number, h: number): { keep: Uint8Array; x0: number; y0: number; x1: number; y1: number; share: number } | null {
  const id = new Int32Array(w * h); let best = 0, most = 0, n = 0; const todo: number[] = [];
  for (let s = 0; s < w * h; s++) { if (bg[s] || id[s]) continue; n++; let size = 0; id[s] = n; todo.push(s); while (todo.length) { const i = todo.pop()!, x = i % w; size++; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && !bg[j] && !id[j]) { id[j] = n; todo.push(j); } } if (size > most) { most = size; best = n; } }
  if (!most) return null; const keep = new Uint8Array(w * h); let x0 = w, y0 = h, x1 = 0, y1 = 0; for (let i = 0; i < w * h; i++) if (id[i] === best) { keep[i] = 1; const x = i % w, y = (i - x) / w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { keep, x0, y0, x1, y1, share: most / (w * h) };
}
export function cutout(img: HTMLImageElement): Cut | null {
  try {
    const k = Math.min(1, SIDE / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k)), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return null; g.drawImage(img, 0, 0, w, h); const px = g.getImageData(0, 0, w, h), bg = background(px.data, w, h); if (!bg) return null;
    const s = subject(bg, w, h); if (!s || s.share < 0.04 || s.share > 0.8) return null; const cw = s.x1 - s.x0 + 1, ch = s.y1 - s.y0 + 1; if (cw * ch > w * h * 0.995 || s.share * w * h > cw * ch * 0.93) return null; // a full rectangle is a photograph, not an animal
    for (let i = 0; i < w * h; i++) if (!s.keep[i]) px.data[i * 4 + 3] = 0; else { const x = i % w; if ((x && !s.keep[i - 1]) || (x < w - 1 && !s.keep[i + 1]) || !s.keep[i - w] || !s.keep[i + w]) px.data[i * 4 + 3] = Math.min(px.data[i * 4 + 3], 120); }
    const out = document.createElement('canvas'); out.width = cw; out.height = ch; out.getContext('2d')!.putImageData(px, -s.x0, -s.y0); return { canvas: out, width: cw, height: ch };
  } catch { return null; } // the picture may not be read
}
