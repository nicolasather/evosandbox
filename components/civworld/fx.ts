import type { CivState } from '@/lib/civ/types';
import { DAY_TICKS, NIGHT_FRACTION } from '@/lib/civ/data/config';
import { activeSeason } from '@/lib/civ/sim';
import { isWater, tileAt, type WorldMap } from '@/lib/civ/world';

/* Ambient particles shared by all three Civilisation views: falling leaves and petals, campfire embers, dust under walking feet,
   wood and stone chips while working, glints on the river and drifting pollen. Every particle is a pure function of the clock
   (nothing is stored or saved), so the 3D, diorama and classic views show the same motion and a paused game just freezes it. */

export type FxKind = 'leaf' | 'petal' | 'ember' | 'dust' | 'chip' | 'glint' | 'pollen';
export interface Fx {
  kind: FxKind;
  /** Tile coordinates (fractions allowed) and height above the ground in tile units. */
  x: number; y: number; z: number;
  /** Size in tile units, rotation in radians, opacity 0..1, CSS colour and a shape variant 0..2. */
  s: number; rot: number; a: number; c: string; v: number;
}
export interface FxBox { x0: number; x1: number; y0: number; y1: number }

const h01 = (a: number, b = 0, c = 0) => { let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; return (h >>> 0) / 4294967296; };
const sid = (id: string) => { let n = 0; for (let i = 0; i < id.length; i++) n = (n * 31 + id.charCodeAt(i)) | 0; return n; };

const AUTUMN = ['#DB8146', '#B84A2E', '#E7B860', '#C49250', '#915B25'];
const PETAL = ['#F2C6D2', '#FFF3E0', '#EFE5D1', '#F7D9A8'];
const GREEN = ['#737523', '#66681C', '#ADA348', '#83812C'];

/** `season`: 'Spring' | 'Summer' | 'Autumn' | 'Winter'. `night` 0..1. `quality` caps the count. */
export function fxList(map: WorldMap, s: CivState, now: number, season: string, night: number, box: FxBox, quality: 'low' | 'medium' | 'high'): Fx[] {
  const out: Fx[] = [];
  if (quality === 'low') return out;
  const t = now / 1000; const hi = quality === 'high'; const day = 1 - night;
  const inBox = (x: number, y: number) => x >= box.x0 - 2 && x <= box.x1 + 2 && y >= box.y0 - 2 && y <= box.y1 + 2;
  const seen = (x: number, y: number) => s.revealed[Math.floor(y) * map.w + Math.floor(x)] === '1';

  // falling leaves (autumn), petals (spring) and the odd green leaf (summer), from the trees that are on screen
  const trees = s.nodes.filter(n => n.kind === 'tree' && n.amount > 0 && inBox(n.x, n.y) && seen(n.x, n.y));
  if (trees.length && season !== 'Winter') {
    const per = season === 'Autumn' ? 5 : season === 'Spring' ? 2 : 1;
    const n = Math.min(season === 'Autumn' ? (hi ? 150 : 70) : hi ? 36 : 18, trees.length * per);
    for (let i = 0; i < n; i++) {
      const tr = trees[Math.floor(h01(i, 1) * trees.length)];
      const L = 6.5 + h01(i, 2) * 6; const age = (t + h01(i, 3) * L) % L; const u = age / L;
      const ph = h01(i, 4) * 6.28; const sway = Math.sin(age * 1.5 + ph);
      const petal = season === 'Spring'; const pal = petal ? PETAL : season === 'Autumn' ? AUTUMN : GREEN;
      out.push({
        kind: petal ? 'petal' : 'leaf',
        x: tr.x + 0.5 + (h01(i, 5) - 0.5) * 1.3 + u * 2.4 + sway * 0.35,
        y: tr.y + 0.5 + (h01(i, 6) - 0.5) * 1.3 - u * 0.9 + Math.cos(age * 1.1 + ph) * 0.25,
        z: Math.max(0.03, 2.1 * (1 - u) + Math.sin(age * 3 + ph) * 0.06),
        s: (petal ? 0.16 : 0.27) + h01(i, 7) * 0.1, rot: age * (1.6 + h01(i, 8) * 2.4) + ph,
        a: Math.min(1, u * 14, (1 - u) * 6) * (0.55 + 0.45 * day), c: pal[Math.floor(h01(i, 9) * pal.length)], v: Math.floor(h01(i, 10) * 3),
      });
    }
  }

  // campfire embers
  const fire = s.buildings.find(b => b.kind === 'campfire' && b.state === 'done');
  if (fire && inBox(fire.x, fire.y)) {
    const n = hi ? 14 : 7;
    for (let i = 0; i < n; i++) {
      const L = 1.6 + h01(i, 11) * 1.6; const age = (t + h01(i, 12) * L) % L; const u = age / L;
      out.push({
        kind: 'ember', x: fire.x + 0.5 + (h01(i, 13) - 0.5) * 0.35 + Math.sin(age * 5 + i) * 0.1 * u + u * 0.5, y: fire.y + 0.5 + (h01(i, 14) - 0.5) * 0.35 - u * 0.2,
        z: 0.35 + u * 2.1, s: 0.1 + (1 - u) * 0.08, rot: 0, a: (1 - u) * (0.65 + 0.35 * night), c: u < 0.4 ? '#FFD27A' : '#FF8A3D', v: 0,
      });
    }
  }

  // dust (snow in winter) kicked up behind walking villagers, chips from chopping, mining and building
  for (const c of s.citizens) {
    const ix = c.px + (c.x - c.px) * 0.5 + 0.5; const iy = c.py + (c.y - c.py) * 0.5 + 0.5;
    if (!inBox(ix, iy)) continue; const k = c.task.kind; const id = sid(c.id);
    if (k === 'walk' && !isWater(tileAt(map, Math.floor(ix), Math.floor(iy)))) {
      const dx = c.x - c.px; const dy = c.y - c.py; const m = Math.hypot(dx, dy) || 1;
      for (let j = 0; j < 3; j++) {
        const age = (t * 2.1 + j / 3 + h01(id, 1)) % 1;
        out.push({ kind: 'dust', x: ix - (dx / m) * age * 0.55 + (h01(id, j) - 0.5) * 0.15, y: iy - (dy / m) * age * 0.55, z: 0.03 + age * 0.22, s: 0.1 + age * 0.2, rot: 0, a: (1 - age) * 0.32, c: season === 'Winter' ? '#EFE5D1' : season === 'Autumn' ? '#B89A6A' : '#C9B48A', v: 0 });
      }
    } else if (k === 'gather' || k === 'build' || k === 'craft') {
      const tgt = c.task.targetId ? s.nodes.find(q => q.id === c.task.targetId) : undefined;
      const stone = tgt?.kind === 'rock';
      for (let j = 0; j < 4; j++) {
        const age = (t * 1.6 + j * 0.13 + h01(id, 2)) % 1; const ang = h01(id, 3 + j) * 6.28;
        out.push({ kind: 'chip', x: ix + 0.3 + Math.cos(ang) * age * 0.5, y: iy + 0.3 + Math.sin(ang) * age * 0.5, z: 0.5 + age * 0.9 - age * age * 1.9, s: 0.1, rot: age * 9 + j, a: Math.min(1, (1 - age) * 3), c: stone ? '#9C8965' : '#AD7A40', v: j % 3 });
      }
    }
  }

  // glints on the river
  if (hi) {
    let n = 0;
    for (let y = Math.max(0, Math.floor(box.y0)); y < Math.min(map.h, Math.ceil(box.y1)) && n < 48; y++) for (let x = Math.max(0, Math.floor(box.x0)); x < Math.min(map.w, Math.ceil(box.x1)) && n < 48; x++) {
      if (!isWater(tileAt(map, x, y)) || !seen(x, y) || h01(x, y, 21) > 0.35) continue;
      const ph = (t / 1.8 + h01(x, y, 22) * 7) % 1; const a = Math.pow(Math.sin(Math.PI * ph), 8); if (a < 0.05) continue;
      out.push({ kind: 'glint', x: x + 0.15 + h01(x, y, 23) * 0.7, y: y + 0.15 + h01(x, y, 24) * 0.7, z: 0, s: 0.12 + h01(x, y, 25) * 0.08, rot: 0, a: a * (0.5 + 0.5 * day), c: '#EFE5D1', v: 0 }); n++;
    }
  }

  // pollen and seeds drifting in warm daylight
  if (hi && (season === 'Summer' || season === 'Spring') && night < 0.4) {
    const w = box.x1 - box.x0 + 4; const hh = box.y1 - box.y0 + 4;
    for (let i = 0; i < 18; i++) {
      const px = box.x0 - 2 + ((h01(i, 31) * w + t * (0.28 + h01(i, 32) * 0.2)) % w); const py = box.y0 - 2 + ((h01(i, 33) * hh - t * 0.12 + hh * 4) % hh);
      out.push({ kind: 'pollen', x: px, y: py, z: 0.5 + h01(i, 34) * 1.3 + Math.sin(t * 0.9 + i) * 0.15, s: 0.05, rot: 0, a: 0.6 * day * (0.6 + 0.4 * Math.sin(t * 2 + i)), c: '#F5E9B0', v: 0 });
    }
  }
  return out;
}

/** Draws one particle into a 2D canvas at (px, py) with `u` pixels per tile unit. The canvas must already be in scene space. */
export function drawFx(ctx: CanvasRenderingContext2D, f: Fx, px: number, py: number, u: number) {
  const r = f.s * u; if (f.a <= 0.01 || r < 0.4) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, f.a); ctx.translate(px, py); ctx.fillStyle = f.c;
  if (f.kind === 'leaf' || f.kind === 'petal') {
    ctx.rotate(f.rot); ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.sin(f.rot * 0.7)));
    ctx.beginPath();
    if (f.kind === 'leaf') { ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.9, r, 0); ctx.quadraticCurveTo(0, r * 0.9, -r, 0); }
    else ctx.ellipse(0, 0, r * 0.55, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.kind === 'dust') { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, f.c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
  else if (f.kind === 'ember' || f.kind === 'pollen') { ctx.shadowColor = f.c; ctx.shadowBlur = f.kind === 'ember' ? r * 2.4 : r * 1.4; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2); ctx.fill(); }
  else if (f.kind === 'chip') { ctx.rotate(f.rot); ctx.fillRect(-r * 0.5, -r * 0.3, r, r * 0.6); }
  else { ctx.fillStyle = f.c; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.18, -r * 0.18); ctx.lineTo(r, 0); ctx.lineTo(r * 0.18, r * 0.18); ctx.lineTo(0, r); ctx.lineTo(-r * 0.18, r * 0.18); ctx.lineTo(-r, 0); ctx.lineTo(-r * 0.18, -r * 0.18); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}

/** The same 0..1 night amount the 3D lights use (cosmetic only). */
export function nightOf(s: CivState): number { const t = (s.tick % DAY_TICKS) / DAY_TICKS; const start = 1 - NIGHT_FRACTION; return t >= start ? Math.min(1, (t - start) / 0.06, (1 - t) / 0.04) : 0; }
/** Particles for the current frame: none when animation is off (reduced motion) or quality is low. */
export function fxFrame(map: WorldMap, s: CivState, now: number, animate: boolean, box: FxBox, quality: 'low' | 'medium' | 'high'): Fx[] {
  return animate ? fxList(map, s, now, activeSeason(s), nightOf(s), box, quality) : [];
}
