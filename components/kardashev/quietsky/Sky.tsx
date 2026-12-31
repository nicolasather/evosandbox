'use client';
import { useEffect, useRef } from 'react';
import type { Show } from '@/lib/kardashev/quiet';
import { createFlatStage, reducedMotion } from '@/components/space/stage';

/* THE GALAXY AS A STAGE: the same spiral of stars under every page, and on it what each answer says, as a small play of lights. Gold is somebody who can be
   seen, blue is us. Drawn with a plain pen: no graphics card is needed. */
export type Play = { kind: 'idea'; show: Show } | { kind: 'count'; n: number } | { kind: 'voice'; ly: number };
const rnd = (a: number) => () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
interface P { x: number; y: number; /** 0..1 */ a: number; b: number; c: number }
const spiral = (n: number, seed: number): P[] => { const r = rnd(seed); return Array.from({ length: n }, () => { const q = Math.min(1, -Math.log(1 - r() * 0.965) * 0.32 + 0.02), arm = Math.floor(r() * 4), t = Math.log(q * 9 + 0.35) * 2.6 + (arm * Math.PI) / 2 + (r() + r() + r() - 1.5) * 0.7; return { x: Math.cos(t) * q, y: Math.sin(t) * q, a: r(), b: r(), c: r() }; }); };
const STARS = spiral(5200, 7), SPOTS = spiral(3000, 21), US = { x: 0.5 * Math.cos(2.2), y: 0.5 * Math.sin(2.2) };
const GOLD = '#ffd27a', BLUE = '#7fd0ff', RED = '#ff7a5a';

export function Sky({ play, className }: { play: Play; className?: string }) {
  const box = useRef<HTMLDivElement>(null), now = useRef(play); useEffect(() => { now.current = play; }, [play]);
  useEffect(() => {
    const el = box.current; if (!el) return; let back: HTMLCanvasElement | null = null, key = '', began = 0, was = '';
    const stage = createFlatStage(el, (t, dt) => draw(t, dt), { label: 'The galaxy, and what this answer says about it' }); if (!stage) return; const { pen: g, size, canvas } = stage, calm = reducedMotion(); canvas.style.pointerEvents = 'none'; canvas.tabIndex = -1;
    let near = 0;
    const draw = (time: number, dt: number) => {
      const { w, h } = size, p = now.current, R = Math.min(w * 0.47, h * 0.8), cx = w / 2, cy = h / 2, id = p.kind === 'idea' ? p.show : p.kind; if (id !== was) { was = id; began = time; } const t = calm ? 9 : time - began;
      /* the page of our own voice goes near to us, for from afar one would not see it */
      near += ((p.kind === 'voice' ? 1 : 0) - near) * Math.min(1, dt * 2.6); const Z = 1 + near ** 2 * 105, tilt = 0.56, X = (x: number) => cx + (x - US.x * near) * R * Z, Y = (y: number) => cy + (y - US.y * near) * R * tilt * Z;
      const kk = `${w}|${h}`; if (kk !== key || !back) { key = kk; back = document.createElement('canvas'); back.width = w; back.height = h; const b = back.getContext('2d')!; const gl = b.createRadialGradient(cx, cy, 0, cx, cy, R); gl.addColorStop(0, 'rgba(255,226,170,.85)'); gl.addColorStop(0.08, 'rgba(255,205,140,.4)'); gl.addColorStop(0.3, 'rgba(130,140,225,.27)'); gl.addColorStop(1, 'rgba(60,70,150,0)'); b.save(); b.translate(0, cy * (1 - tilt)); b.scale(1, tilt); b.fillStyle = gl; b.fillRect(0, -h, w, h * 3); b.restore(); for (const s of STARS) { b.globalAlpha = 0.34 + s.a * 0.62; b.fillStyle = s.b < 0.12 ? '#ffc9a0' : s.b < 0.5 ? '#c9d6ff' : '#fff6e6'; const q = 0.5 + s.c ** 6 * 1.5; b.beginPath(); b.arc(cx + s.x * R, cy + s.y * R * tilt, q, 0, 7); b.fill(); } }
      g.fillStyle = '#07080f'; g.fillRect(0, 0, w, h);
      if (near < 0.03) g.drawImage(back, 0, 0); else { g.globalAlpha = Math.max(0, 1 - near * 2.2); g.drawImage(back, cx - (cx + US.x * R * near) * Z, cy - (cy + US.y * R * tilt * near) * Z, w * Z, h * Z); g.globalAlpha = 1; for (const s of STARS) { const x = X(s.x), y = Y(s.y); if (x < 0 || y < 0 || x > w || y > h) continue; g.globalAlpha = near * (0.3 + s.a * 0.6); g.fillStyle = '#dfe6ff'; g.fillRect(x, y, 1.6, 1.6); } /* the stars that one does not see from afar */ const q = rnd(4); for (let i = 0; i < 1500; i++) { const x = q() * w, y = q() * h; g.globalAlpha = near * (0.25 + q() * 0.7); g.fillStyle = i % 9 === 0 ? '#ffc9a0' : '#cfd8ff'; g.fillRect(x, y, 1.3, 1.3); } }
      g.globalAlpha = 1;
      const dot = (x: number, y: number, r: number, c: string, a = 1) => { if (a <= 0.01) return; const px = X(x), py = Y(y); g.globalAlpha = Math.min(1, a) * 0.34; g.fillStyle = c; g.beginPath(); g.arc(px, py, r * 3.1, 0, 7); g.fill(); g.globalAlpha = Math.min(1, a) * 0.5; g.beginPath(); g.arc(px, py, r * 1.8, 0, 7); g.fill(); g.globalAlpha = Math.min(1, a); g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.globalAlpha = 1; };
      const ring = (x: number, y: number, r: number, c: string, a: number, wide = 1.6, dash?: number[]) => { if (a <= 0.01) return; g.globalAlpha = Math.min(1, a); g.strokeStyle = c; g.lineWidth = wide; g.setLineDash(dash ?? []); g.beginPath(); g.ellipse(X(x), Y(y), r, r * tilt, 0, 0, 7); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; };
      const us = (a = 1) => { dot(US.x, US.y, 4, BLUE, a); };
      const beat = (i: number, long: number) => { const f = (t / long + SPOTS[i].b) % 1; return { f, n: Math.floor(t / long + SPOTS[i].b) }; }, place = (i: number, n: number) => SPOTS[(i * 37 + n * 101) % SPOTS.length];
      if (p.kind === 'count') { const n = Math.min(3000, Math.floor(p.n)); for (let i = 0; i < n; i++) dot(SPOTS[i].x, SPOTS[i].y, n > 400 ? 1.4 : n > 60 ? 2.1 : 3.2, GOLD, Math.min(1, Math.max(0, t * 3 - (i / Math.max(1, n)) * 1.5)) * (0.75 + 0.25 * Math.sin(time * 2 + i))); us(); }
      else if (p.kind === 'voice') { const r = (p.ly / 50000) * R * Z; const gr = g.createRadialGradient(X(US.x), Y(US.y), 0, X(US.x), Y(US.y), Math.max(1, r)); gr.addColorStop(0, 'rgba(127,208,255,.05)'); gr.addColorStop(0.85, 'rgba(127,208,255,.16)'); gr.addColorStop(1, 'rgba(127,208,255,.42)'); g.fillStyle = gr; g.beginPath(); g.ellipse(X(US.x), Y(US.y), r, r, 0, 0, 7); g.fill(); g.strokeStyle = BLUE; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 4; i++) { const f = ((time * 0.12 + i / 4) % 1); g.globalAlpha = (1 - f) * 0.5; g.lineWidth = 1.3; g.beginPath(); g.ellipse(X(US.x), Y(US.y), r * f, r * f, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; us(); }
      else switch (p.show) {
        case 'alone': us(); ring(US.x, US.y, 10 + (t * 16) % 60, BLUE, 1 - ((t * 16) % 60) / 60); break;
        case 'filter': { /* many set out, and at one line nearly all go out */ for (let i = 0; i < 120; i++) { const { f, n } = beat(i, 5.5), s = place(i, n), last = (i * 7 + n) % 60 === 0; const a = f < 0.45 ? f / 0.45 : last ? 1 : Math.max(0, 1 - (f - 0.45) * 12); dot(s.x, s.y, 1.6 + f * (last ? 3 : 1), f > 0.45 && !last ? RED : '#9fe0a8', a * 0.9); } us(); break; }
        case 'early': { for (let i = 0; i < 70; i++) { const s = SPOTS[i]; ring(s.x, s.y, 5, '#cfd6ff', 0.28 + 0.1 * Math.sin(time + i), 1, [2, 3]); } us(); break; }
        case 'brief': for (let i = 0; i < 34; i++) { const { f, n } = beat(i, 6), s = place(i, n), a = f < 0.1 ? f / 0.1 : f < 0.2 ? 1 : Math.max(0, 1 - (f - 0.2) * 14); dot(s.x, s.y, 3.2, f > 0.18 ? RED : GOLD, a); } us(); break;
        case 'reset': { const f = (t % 5) / 5, s = SPOTS[Math.floor(t / 5) * 13 % 200], reach = f * R * 1.2; for (let i = 0; i < 90; i++) { const q = SPOTS[200 + i], d = Math.hypot((q.x - s.x) * R, (q.y - s.y) * R); dot(q.x, q.y, 2, '#9fe0a8', d < reach ? Math.max(0, 1 - (reach - d) / 40) : Math.min(1, f * 5 + 0.2)); } dot(s.x, s.y, 5 * (1 - f) + 1, '#ffffff', 1 - f); ring(s.x, s.y, reach, '#e8c8ff', (1 - f) * 0.9, 3); us(); break; }
        case 'zoo': { for (let i = 0; i < 150; i++) { const s = SPOTS[i], d = Math.hypot(s.x - US.x, s.y - US.y); if (d > 0.27) dot(s.x, s.y, 2.2, GOLD, 0.85); } ring(US.x, US.y, 0.25 * R, GOLD, 0.9, 1.8, [7, 7]); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + time * 0.12; dot(US.x + Math.cos(a) * 0.25, US.y + Math.sin(a) * 0.25, 2.6, GOLD); } us(); break; }
        case 'forest': { for (let i = 0; i < 130; i++) dot(SPOTS[i].x, SPOTS[i].y, 1.5, '#7f86a8', 0.45); const k = Math.floor(t / 4), f = (t % 4) / 4, v = SPOTS[(k * 17) % 130], z = SPOTS[(k * 17 + 53) % 130]; dot(v.x, v.y, 3.6, GOLD, f < 0.62 ? Math.min(1, f * 6) : 0); ring(v.x, v.y, f * 130, GOLD, f < 0.62 ? 0.8 - f : 0); if (f > 0.4 && f < 0.63) { const q = (f - 0.4) / 0.22, x = z.x + (v.x - z.x) * q, y = z.y + (v.y - z.y) * q; g.strokeStyle = RED; g.lineWidth = 2; g.beginPath(); g.moveTo(X(z.x + (v.x - z.x) * Math.max(0, q - 0.25)), Y(z.y + (v.y - z.y) * Math.max(0, q - 0.25))); g.lineTo(X(x), Y(y)); g.stroke(); } if (f > 0.62) { dot(v.x, v.y, 9 * (1 - f) * 2.4, RED, (1 - f) * 2.4); } us(); break; }
        case 'sleep': for (let i = 0; i < 110; i++) { const s = SPOTS[i]; dot(s.x, s.y, 2.2 + Math.sin(time * 0.8 + i) * 0.5, '#6f7fd8', 0.35 + 0.25 * Math.sin(time * 0.8 + i)); } us(); break;
        case 'crowd': { const c = { x: -0.42, y: -0.36 }; for (let i = 0; i < 170; i++) { const s = SPOTS[i], f = Math.min(1, (t * 0.22) % 1.6), e = f * f * (3 - 2 * f), a = i * 2.4, q = Math.sqrt(i / 170) * 0.075; dot(s.x + (c.x + Math.cos(a) * q - s.x) * e, s.y + (c.y + Math.sin(a) * q - s.y) * e, 1.9, GOLD, 0.9); } us(); break; }
        case 'inward': for (let i = 0; i < 60; i++) { const { f, n } = beat(i, 7), s = place(i, n); ring(s.x, s.y, 20 * (1 - f) ** 1.6 + 1, GOLD, 0.8 * Math.min(1, f * 6), 1.4); dot(s.x, s.y, 1 + 2.4 * (1 - f), GOLD, (1 - f) * 0.9); } us(); break;
        case 'far': { for (const i of [3, 11, 20, 42, 77]) { const s = SPOTS[i], f = (t * 0.06 + SPOTS[i].a) % 1; dot(s.x, s.y, 3.4, GOLD); for (let j = 0; j < 3; j++) { const q = (f + j / 3) % 1; ring(s.x, s.y, q * 74, GOLD, (1 - q) * 0.75); } } const q = (t * 0.06) % 1; for (let j = 0; j < 3; j++) { const e = (q + j / 3) % 1; ring(US.x, US.y, e * 74, BLUE, (1 - e) * 0.75); } us(); break; }
        case 'deaf': { for (let i = 0; i < 90; i++) dot(SPOTS[i].x, SPOTS[i].y, 2.4, GOLD, 0.18); const a = time * 0.35, L = 0.3; g.fillStyle = 'rgba(127,208,255,.3)'; g.beginPath(); g.moveTo(X(US.x), Y(US.y)); g.lineTo(X(US.x + Math.cos(a) * L), Y(US.y + Math.sin(a) * L)); g.lineTo(X(US.x + Math.cos(a + 0.05) * L), Y(US.y + Math.sin(a + 0.05) * L)); g.fill(); us(); break; }
        case 'sea': for (let i = 0; i < 80; i++) { const s = SPOTS[i]; dot(s.x, s.y, 2, '#5fd8e8', 0.7 + 0.3 * Math.sin(time * 2 + i)); ring(s.x, s.y, 7.5, '#dfeaff', 0.85, 2.2); } us(); break;
        case 'waves': { for (const i of [3, 11, 42, 77, 90, 130]) { const s = SPOTS[i]; dot(s.x, s.y, 3, '#e08aff'); for (let j = 0; j < 4; j++) { const q = (t * 0.1 + j / 4 + SPOTS[i].a) % 1; ring(s.x, s.y, q * 0.62 * R, '#e08aff', (1 - q) * 0.55, 1.4, [3, 5]); } } us(); ring(US.x, US.y, 13, BLUE, 0.9); break; }
        case 'probe': { for (let i = 0; i < 26; i++) { const s = SPOTS[i * 3], f = Math.min(1, ((t * 0.11 + SPOTS[i].a) % 1) * 1.25), n = SPOTS[i * 3 + 40], x = s.x + (n.x - s.x) * f, y = s.y + (n.y - s.y) * f; g.globalAlpha = 0.5; g.strokeStyle = GOLD; g.lineWidth = 1; g.beginPath(); g.moveTo(X(s.x), Y(s.y)); g.lineTo(X(x), Y(y)); g.stroke(); g.globalAlpha = 1; dot(x, y, 1.7, GOLD); } dot(US.x + 0.025, US.y - 0.03, 2, GOLD, 0.3 + 0.1 * Math.sin(time)); us(); break; }
      }
      const px = X(US.x), py = Y(US.y); g.font = '700 14px system-ui, sans-serif'; g.fillStyle = BLUE; g.strokeStyle = '#07080f'; g.lineWidth = 4; g.strokeText('You', px + 11, py - 9); g.fillText('You', px + 11, py - 9);
    };
    stage.start(); return () => stage.dispose();
  }, []);
  return <div ref={box} className={className} aria-hidden="true" />;
}
