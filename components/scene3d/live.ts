import * as THREE from 'three';
import { lookOf } from './looks';
import { PLOTS, marksOf } from './marks';
import { forLines } from '@/components/timeline3d/shapes';
import { placeOf, PLACES, type Place } from './places';
import { Drawer, World, hex, type RGB } from './world';

/* The living background as one thing one can start, dress, point at and take down. It knows nothing of React (Scene3D.tsx does). */
const srgb = (c: string): RGB => { const k = new THREE.Color(c); return [k.r, k.g, k.b].map(v => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)) as unknown as RGB; };
const read = (name: string, or: string) => { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return /^#[0-9a-f]{3,8}$/i.test(v) ? v : or; };

export class Live {
  readonly canvas = document.createElement('canvas'); private gl: THREE.WebGLRenderer; private pen: Drawer; private world: World | null = null; place: Place | null = null; private scale = 1; private w = 1; private h = 1; t = 40;
  /** `lite`: fewer things and a coarser land */
  constructor(readonly lite: boolean, keep = false) {
    const c = this.canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: keep }); if (!c) throw new Error('no webgl2');
    this.gl = new THREE.WebGLRenderer({ canvas: this.canvas, context: c }); this.gl.outputColorSpace = THREE.LinearSRGBColorSpace; this.gl.toneMapping = THREE.NoToneMapping; this.gl.autoClear = false; this.gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production'; this.pen = new Drawer(this.gl); this.gl.sortObjects = true;
  }
  private found: ReadonlySet<string> = new Set(); private up = new Set<string>();
  /** what the player has made: it stands in the land. What is new since the last call is built before the player's eyes. Says whether something was. */
  grow(found: ReadonlySet<string>): boolean { this.found = found; const w = this.world, p = this.place; if (!w || !p) return false; const now = marksOf(p.id, found); if ([...this.up].some(id => !now.some(m => m.id === id))) { this.place = null; this.show(p.id); return true; } // started over: the land is as it was
    let news = false; for (const m of now) if (!this.up.has(m.id)) { this.up.add(m.id); forLines(() => m.make(w, PLOTS[p.id][m.id], true)); news = true; } return news; }
  show(id: string) { const p = placeOf(id) ?? PLACES[0]; if (p === this.place) return; this.world?.dispose(); this.place = p; const w = new World(this.pen.pens, p.air, p.land, this.lite); w.ground(p.color); this.up.clear(); forLines(() => { p.build(w); for (const m of marksOf(p.id, this.found)) { this.up.add(m.id); m.make(w, PLOTS[p.id][m.id], false); } }); this.world = w; this.pen.air(p.air); this.pen.begin(this.t); w.step(this.t, 0.016); }
  dress() { const theme = document.documentElement.dataset.theme ?? 'dark'; this.pen.dress(lookOf(theme), srgb(read('--ink-0', '#0b0b0c')), srgb(read('--bone', '#e9e5dd')), srgb(read('--ochre', '#c9974a'))); this.size(this.w, this.h, this.scale); }
  /** resolves when the first picture can be drawn without a pause (or after a while, whatever the driver says) */
  async warm() { const w = this.world; if (w) await Promise.race([this.pen.warm(w), new Promise(r => setTimeout(r, 9000))]); }
  size(w: number, h: number, scale: number) { this.w = w; this.h = h; this.scale = scale; const dot = lookOf(document.documentElement.dataset.theme ?? 'dark').pixel, r = (dot > 1 ? 1 / dot : Math.min(window.devicePixelRatio || 1, 2)) * scale; this.canvas.style.imageRendering = dot > 1 ? 'pixelated' : ''; this.gl.setPixelRatio(r); this.gl.setSize(w, h, false); this.pen.size(w, h, r); }
  point(x: number, y: number) { this.pen.px = x; this.pen.py = y; }
  frame(dt: number) { if (!this.world || !this.place) return; this.t += dt; this.world.step(this.t, dt); this.pen.aim(this.place.land(0, 0), this.t); this.pen.draw(this.world, this.t); }
  /** the player touches the picture: whoever is there takes fright, water splashes, the ground gives dust. Says what was touched. */
  touch(cx: number, cy: number): 'alive' | 'ground' | 'water' | 'sky' { const w = this.world, p = this.place; if (!w || !p) return 'sky'; const x = (cx / this.w) * 2 - 1, y = 1 - (cy / this.h) * 2; let hit = false, wet = false;
    const at = this.pen.touch(x, y, (a, b) => Math.max(p.land(a, b), -0.55)); let best: { d: number; a: (typeof w.alive)[number] } | null = null;
    for (const a of w.alive) { const q = this.pen.see({ x: a.x, y: a.y, z: a.z + a.tall * 0.5 }); if (q.z > 1) continue; const d = Math.hypot((q.x - x) * this.w * 0.5, (q.y - y) * this.h * 0.5); if (!best || d < best.d) best = { d, a }; }
    if (best && best.d < 70) { hit = true; const b = best.a, from = b.x + (at ? Math.sign(b.x - at.x) * -2 : 1); for (const a of w.alive) if (Math.hypot(a.x - b.x, a.y - b.y) < 13) a.startle(from); }
    if (at) { wet = p.land(at.x, at.y) < -0.4; const c = wet ? hex('#cfe6ee') : p.color(at.x, at.y, at.z); w.kick(at.x, at.y, at.z, c); }
    return hit ? 'alive' : at ? (wet ? 'water' : 'ground') : 'sky'; }
  get sharp() { return this.scale; }
  dispose() { if (this.gl.getContext().isContextLost()) { this.canvas.remove(); return; } this.world?.dispose(); this.pen.dispose(); this.gl.dispose(); this.gl.forceContextLoss(); this.canvas.remove(); }
}
