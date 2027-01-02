'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { play, unlockAudio } from '@/lib/craft/audio';
import { prefersReducedMotion } from '@/lib/perf';
import { feed, FULL, newNight, NIGHT, nightStars, step, wind, type Night, type Side } from '@/lib/story/games/fire';
import { GameFrame, Round } from './GameFrame';
import s from './games.module.css';

/* KEEP THE FIRE. The mouth of a cave, seen from inside: the night is the only clock. Everything is drawn in a room of 1600 x 900 that is
   scaled to cover the screen. The rock, the hills and the stars are drawn once; what moves every frame is light, grass, fire and wind. */

const W = 1600, H = 900, FX = W / 2, FY = 690;
const DEMO_AFTER = 4000;
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
const ease = (k: number) => k * k * (3 - 2 * k);
const seeded = (n: number) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296; };

const TOP = [[9, 8, 30], [22, 18, 58], [84, 74, 138]], MID = [[24, 18, 58], [74, 42, 98], [226, 128, 132]], LOW = [[46, 30, 82], [132, 66, 110], [255, 188, 138]];
const three = (c: number[][], k: number) => (k < 0.6 ? mix(c[0], c[1], k / 0.6) : mix(c[1], c[2], (k - 0.6) / 0.4));

/** A soft round light in one colour, to be laid on top of each other. */
function spark(colour: string): HTMLCanvasElement {
  const c = canvas(64, 64), g = c.getContext('2d')!, w = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  w.addColorStop(0, colour); w.addColorStop(0.35, colour.replace(/[\d.]+\)$/, '0.42)')); w.addColorStop(1, colour.replace(/[\d.]+\)$/, '0)'));
  g.fillStyle = w; g.fillRect(0, 0, 64, 64); return c;
}

/** The edge of the cave mouth, from the left foot over the roof to the right foot. */
function mouth(rnd: () => number): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i <= 46; i++) {
    const a = Math.PI + (i / 46) * Math.PI, j = 1 + (rnd() - 0.5) * 0.075;
    p.push([FX + Math.cos(a) * 655 * j, 742 + Math.sin(a) * 640 * j * (1 - 0.06 * Math.cos(a * 2))]);
  }
  return p;
}

/** The rock round the mouth: dark, in facets, each edge scratched in with a pencil. `lit` is the same rock with the light of a fire on it. */
function rock(edge: [number, number][], rnd: () => number, lit: boolean): HTMLCanvasElement {
  const c = canvas(W, H), g = c.getContext('2d')!;
  const whole = () => { g.beginPath(); g.rect(0, 0, W, H); g.moveTo(edge[0][0], 800); for (const [x, y] of edge) g.lineTo(x, y); g.lineTo(edge[edge.length - 1][0], 800); g.closePath(); };
  whole(); g.fillStyle = lit ? '#a24f20' : '#0d0908'; g.fill('evenodd');
  g.save(); whole(); g.clip('evenodd');
  // broken rock, not masonry: the corners are shared and pushed about, and every second face is split in two
  const N = edge.length, RINGS = 5, at = (ring: number, i: number) => corners[ring * N + i];
  const corners: [number, number][] = []; for (let ring = 0; ring <= RINGS; ring++) edge.forEach(([x, y], i) => { const k = ring ? 1 + ring * 0.15 + (rnd() - 0.5) * 0.13 : 1, a = ring && i && i < N - 1 ? (rnd() - 0.5) * 0.06 : 0, dx = (x - FX) * k, dy = (y - 742) * k; corners.push([FX + dx * Math.cos(a) - dy * Math.sin(a), 742 + dx * Math.sin(a) + dy * Math.cos(a)]); });
  for (let ring = 0; ring < RINGS; ring++) for (let i = 0; i < N - 1; i++) {
    const q = [at(ring, i), at(ring, i + 1), at(ring + 1, i + 1), at(ring + 1, i)], near = Math.max(0, 1 - ring * 0.2), cut = rnd();
    const parts = cut < 0.3 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : cut < 0.6 ? [[q[0], q[1], q[3]], [q[1], q[2], q[3]]] : [q];
    for (const part of parts) {
      const facing = 0.5 + rnd() * 0.42; g.beginPath(); part.forEach(([x, y], n) => (n ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
      g.fillStyle = lit ? `rgba(${Math.round(226 * facing)},${Math.round(118 * facing * near + 26)},${Math.round(58 * facing * near + 8)},${0.5 + near * 0.4})` : `rgba(${30 + facing * 16},${22 + facing * 11},${19 + facing * 9},.8)`; g.fill();
      g.strokeStyle = lit ? 'rgba(60,22,8,.5)' : 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.stroke();
    }
    for (let h = 0; h < 9; h++) { const u = rnd(), w = rnd(), x = q[0][0] + (q[1][0] - q[0][0]) * u + (q[3][0] - q[0][0]) * w, y = q[0][1] + (q[1][1] - q[0][1]) * u + (q[3][1] - q[0][1]) * w; g.strokeStyle = lit ? `rgba(40,14,4,${0.2 + rnd() * 0.3})` : `rgba(120,98,82,${0.05 + rnd() * 0.1})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + rnd() * 16, y + 6 + rnd() * 12); g.stroke(); }
  }
  g.restore();
  // the floor of the cave
  const f = g.createLinearGradient(0, 730, 0, H); f.addColorStop(0, lit ? '#c9672c' : '#17100d'); f.addColorStop(1, lit ? '#4b1e0c' : '#080504');
  g.fillStyle = f; g.beginPath(); g.moveTo(0, 790); for (let x = 0; x <= W; x += 50) g.lineTo(x, 742 + Math.sin(x / 130) * 7 + (rnd() - 0.5) * 9 + Math.abs(x - FX) * 0.03); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  for (let i = 0; i < 420; i++) { const x = rnd() * W, y = 760 + rnd() * 140; g.strokeStyle = lit ? `rgba(50,18,6,${0.2 + rnd() * 0.4})` : `rgba(150,120,98,${0.04 + rnd() * 0.09})`; g.lineWidth = 1 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12 + rnd() * 30, y + (rnd() - 0.5) * 5); g.stroke(); }
  return c;
}

/** Hills far away, as one dark shape. */
function hills(rnd: () => number, base: number, tall: number): [number, number][] {
  const p: [number, number][] = []; let y = base;
  for (let x = 0; x <= W; x += 32) { y += (rnd() - 0.5) * tall * 0.5; y = Math.max(base - tall, Math.min(base + tall * 0.3, y)); p.push([x, y]); }
  return p;
}

interface Tuft { x: number; y: number; h: number; k: number; w: number }
interface Flame { x: number; y: number; vx: number; vy: number; life: number; all: number; size: number }
interface Ember { x: number; y: number; vx: number; vy: number; life: number }

/** A hand held up against the wind, in the dark, with the fire on its inner side. It comes from the left; the right one is its mirror. */
function drawHand(g: CanvasRenderingContext2D, side: Side, up: number, light: number, ghost: boolean) {
  const d = side === 'left' ? 1 : -1;
  g.save(); g.translate(FX - d * 190, FY - 20 + (1 - up) * 260); g.scale(d, 1); g.globalAlpha = (ghost ? 0.34 : 1) * up; g.lineCap = 'round'; g.lineJoin = 'round';
  const fingers: [number, number, number, number, number][] = [[-22, -70, -20, -190, 25], [6, -76, 18, -212, 27], [33, -68, 52, -192, 26], [54, -48, 82, -152, 22]];
  const shape = (grow: number) => {
    for (const [ax, ay, bx, by, w] of fingers) { g.lineWidth = w + grow; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 - 5, (ay + by) / 2, bx, by); g.stroke(); }
    g.lineWidth = 28 + grow; g.beginPath(); g.moveTo(-18, -2); g.quadraticCurveTo(-62, -40, -60, -92); g.stroke();
    g.beginPath(); g.moveTo(-34, -74); g.quadraticCurveTo(14, -104, 64, -56); g.quadraticCurveTo(66, 6, 42, 52); g.lineTo(58, 320); g.lineTo(-48, 320); g.lineTo(-26, 52); g.quadraticCurveTo(-50, 0, -34, -74); g.closePath(); if (grow) { g.lineWidth = grow; g.stroke(); } g.fill();
  };
  // the lit edge first, shifted toward the fire, then the dark hand over it
  g.strokeStyle = g.fillStyle = `rgb(${Math.round(150 + 105 * light)},${Math.round(70 + 90 * light)},${Math.round(30 + 50 * light)})`; g.save(); g.translate(5, 1); shape(2); g.restore();
  g.strokeStyle = g.fillStyle = '#2a150d'; shape(0);
  g.strokeStyle = 'rgba(255,170,96,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -30); g.quadraticCurveTo(20, -42, 50, -22); g.moveTo(-10, 2); g.quadraticCurveTo(16, -14, 34, -12); g.stroke();
  g.restore();
}

function Log({ wet, k }: { wet: boolean; k: number }) {
  const t = (k * 37) % 9;
  return (
    <svg viewBox="0 0 84 78" aria-hidden="true">
      <g transform={`rotate(${-62 + t} 42 39)`}>
        <rect x="4" y="27" width="76" height="24" rx="10" fill={wet ? '#33403f' : '#6d4526'} stroke={wet ? '#0f1716' : '#2a170a'} strokeWidth="2" />
        <path d={`M14 33h${26 + t}M${30 + t} 39h34M12 45h22M${44 - t} 45h22M56 33h10`} stroke={wet ? '#54686a' : '#9a683c'} strokeWidth="1.8" strokeLinecap="round" fill="none" />
        <ellipse cx="74" cy="39" rx="6.5" ry="11.4" fill={wet ? '#56696a' : '#d09a5c'} stroke={wet ? '#0f1716' : '#2a170a'} strokeWidth="2" /><ellipse cx="74" cy="39" rx="3" ry="5.6" fill="none" stroke={wet ? '#263331' : '#8b5a2e'} strokeWidth="1.4" />
      </g>
      {wet && <g fill="#8fd0ee" stroke="#16384a" strokeWidth="1.3">{[[22, 50], [45, 22], [60, 46]].map(([x, y]) => <path key={x} d={`M${x} ${y}c5 7 6 9 6 12a6 6 0 0 1-12 0c0-3 1-5 6-12z`} />)}</g>}
    </svg>
  );
}

export function KeepFire({ best, onEnd, onClose }: { best: number; onEnd: (stars: number) => void; onClose: () => void }) {
  const view = useRef<HTMLCanvasElement>(null), night = useRef<Night | null>(null), hand = useRef<Side | null>(null), acted = useRef(false);
  const thrown = useRef<{ at: number; from: number; wet: boolean }[]>([]);
  const [turn, setTurn] = useState(0);
  const [logs, setLogs] = useState<{ wet: boolean; used: boolean }[]>([]);
  const [end, setEnd] = useState<Night['end']>(null);
  const [got, setGot] = useState<number | null>(null);
  const [show, setShow] = useState(false);
  const calm = useMemo(() => prefersReducedMotion(), []);

  const again = useCallback(() => { setEnd(null); setGot(null); setShow(false); setTurn(t => t + 1); }, []);

  const put = useCallback((k: number) => {
    const n = night.current; if (!n) return;
    unlockAudio();
    const what = feed(n, k); if (!what) return;
    acted.current = true; setShow(false);
    thrown.current.push({ at: performance.now(), from: (k + 0.5) / n.logs.length, wet: what === 'wet' });
    setLogs(n.logs.map(l => ({ ...l })));
    window.setTimeout(() => { play(what === 'wet' ? 'hiss' : 'crackle', { vol: 0.7 }); if (what === 'dry') play('knock', { vol: 0.35, rate: 0.8 }); }, 300);
  }, []);

  useEffect(() => {
    const cv = view.current; if (!cv) return;
    const g = cv.getContext('2d')!, rnd = Math.random, fixed = seeded(77);
    const n = newNight(rnd); night.current = n; acted.current = false; hand.current = null; thrown.current = [];
    const first = window.setTimeout(() => setLogs(n.logs.map(l => ({ ...l }))), 0);
    const edge = mouth(fixed), dark = rock(edge, seeded(5), false), lit = rock(edge, seeded(5), true), far = hills(fixed, 560, 90), near = hills(fixed, 640, 46);
    const stars = Array.from({ length: 230 }, () => ({ x: fixed() * W, y: fixed() * 560, r: 0.5 + fixed() * fixed() * 1.9, k: fixed() * 6 }));
    const tufts: Tuft[] = Array.from({ length: 150 }, () => ({ x: 170 + fixed() * 1260, y: 724 + fixed() * 26, h: 26 + fixed() * 52, k: fixed() * 6, w: 1.4 + fixed() * 1.8 })).filter(t => Math.abs(t.x - FX) > 150);
    const hot = spark('rgba(255,206,110,1)'), warm = spark('rgba(255,138,40,1)'), red = spark('rgba(196,44,12,1)'), smoke = spark('rgba(150,140,140,1)');
    const flames: Flame[] = [], embers: Ember[] = [], puffs: Flame[] = [];
    const up = { left: 0, right: 0 };
    let raf = 0, before = performance.now(), born = before, bend = 0, flick = 1, crack = 0, blew = -1, told = false, view2 = { k: 1, x: 0, y: 0 }, ended = 0, lastFire = FULL;

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(1.5, window.devicePixelRatio || 1);
      cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
      // cover the screen; on a tall phone keep the fire and the mouth in view rather than the walls
      const k = Math.max(cv.width / W, cv.height / H); view2 = { k, x: (cv.width - W * k) / 2, y: cv.height - H * k };
    };
    size(); const ro = new ResizeObserver(size); ro.observe(cv);

    const sideOf = (e: PointerEvent): Side => { const r = cv.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? 'left' : 'right'; };
    const pd = (e: PointerEvent) => { if (e.button) return; unlockAudio(); cv.setPointerCapture?.(e.pointerId); hand.current = sideOf(e); acted.current = true; };
    const pm = (e: PointerEvent) => { if (hand.current) hand.current = sideOf(e); };
    const pu = () => { hand.current = null; };
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); hand.current = e.key === 'ArrowLeft' ? 'left' : 'right'; acted.current = true; }
      if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); const k = n.logs.findIndex(l => !l.used); if (!e.repeat && k >= 0) put(k); }
    };
    const ku = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') hand.current = null; };
    cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); window.addEventListener('blur', pu);
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - before) / 1000); before = now;
      if (!n.end) {
        step(n, dt, hand.current);
        if (n.end) {
          ended = now; setEnd(n.end); hand.current = null;
          const st = nightStars(n); play(n.end === 'dawn' ? 'chime' : 'hiss', { vol: 0.6 });
          window.setTimeout(() => { if (night.current === n) { setGot(st); onEnd(st); } }, n.end === 'dawn' ? 1500 : 1000);
        }
      }
      const w = n.end ? null : wind(n), blow = w && w.at >= 0 ? Math.sin(Math.min(1, w.at) * Math.PI) : 0, dir = w ? (w.side === 'left' ? 1 : -1) : 0;
      if (w && w.at >= 0 && blew !== w.i) { blew = w.i; play('whoosh', { vol: 0.8, rate: 0.7, pan: -dir * 0.6 }); }
      const held = w && hand.current === w.side;
      // the grass lies down first: that is the warning
      const lie = w ? dir * (w.at < 0 ? 0.35 + 0.65 * ease(1 + w.at) : 1.25) : 0; bend += (lie - bend) * Math.min(1, dt * 7);
      for (const k of ['left', 'right'] as const) up[k] += ((hand.current === k ? 1 : 0) - up[k]) * Math.min(1, dt * 13);
      const p = n.end === 'dawn' ? 1 : n.t / NIGHT, sky = ease(p), glowUp = n.end === 'dawn' ? Math.min(1, (now - ended) / 1400) : 0;
      if (n.fire < lastFire - 1) for (let i = 0; i < 16; i++) embers.push({ x: FX + (rnd() - 0.5) * 60, y: FY - 30, vx: dir * (160 + rnd() * 380), vy: -40 - rnd() * 130, life: 0.5 + rnd() * 0.7 });
      lastFire = n.fire;
      const alive = n.end === 'out' ? 0 : Math.min(1.35, n.fire / FULL), power = Math.pow(alive, 0.7);
      flick += ((0.86 + rnd() * 0.28) - flick) * Math.min(1, dt * 14);
      const light = power * (calm ? 1 : flick) * (held ? 1 : 1 - blow * 0.25);

      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#050303'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(view2.k, 0, 0, view2.k, view2.x, view2.y);
      const grad = g.createLinearGradient(0, 80, 0, 730); grad.addColorStop(0, three(TOP, sky)); grad.addColorStop(0.6, three(MID, sky)); grad.addColorStop(1, three(LOW, sky));
      g.fillStyle = grad; g.fillRect(100, 60, 1400, 720);
      g.fillStyle = '#fff'; for (const q of stars) { const a = Math.max(0, 1 - sky * 1.5) * (0.55 + 0.45 * Math.sin(now / 900 + q.k)); if (a > 0.02) { g.globalAlpha = a; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); } }
      // the moon goes down on the left while the light comes up on the right
      const mx = 1010 - p * 560, my = 240 + p * p * 330; g.globalAlpha = Math.max(0, 1 - sky * 0.75);
      g.drawImage(smoke, mx - 120, my - 120, 240, 240); g.fillStyle = '#f2ead6'; g.beginPath(); g.arc(mx, my, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(160,150,150,.35)'; for (const [a, b, r] of [[-10, -8, 8], [9, 6, 6], [-4, 14, 5]]) { g.beginPath(); g.arc(mx + a, my + b, r, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      if (sky > 0.55 || glowUp) { const a = Math.max((sky - 0.55) / 0.45, glowUp), sx = 1120, sy = 600 - glowUp * 60, sg = g.createRadialGradient(sx, sy, 10, sx, sy, 560); sg.addColorStop(0, `rgba(255,226,170,${0.75 * a})`); sg.addColorStop(1, 'rgba(255,170,120,0)'); g.fillStyle = sg; g.fillRect(100, 60, 1400, 720); if (glowUp) { g.fillStyle = '#fff3d2'; g.beginPath(); g.arc(sx, sy, 40, 0, 7); g.fill(); } }
      const range = (pts: [number, number][], c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 800); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(W, 800); g.closePath(); g.fill(); };
      range(far, mix([20, 15, 44], [150, 88, 116], sky)); range(near, mix([12, 9, 28], [84, 52, 70], sky));

      // wind in the air
      if (blow && !calm) { g.strokeStyle = 'rgba(214,214,240,.5)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const y = 400 + i * 27 + Math.sin(i * 9) * 14, x = ((i * 313 + w!.at * 1900) % 1500) * dir + (dir > 0 ? 60 : 1540), stop = held ? FX - dir * 190 : null; if (stop !== null && (x - stop) * dir > 0) continue; g.globalAlpha = blow * 0.7; g.beginPath(); g.moveTo(x - dir * 130, y); g.quadraticCurveTo(x - dir * 40, y - 9, x, y + 5); g.stroke(); } g.globalAlpha = 1; }

      // the rock, and the same rock in the light of the fire
      g.drawImage(dark, 0, 0);
      if (light > 0.01) {
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(0.62, 0.5 * light); g.drawImage(lit, 0, 0); g.restore();
        const fog = g.createRadialGradient(FX, FY - 40, 20, FX, FY - 40, 250 + 430 * light); fog.addColorStop(0, `rgba(255,150,60,${0.5 * light})`); fog.addColorStop(0.45, `rgba(255,98,30,${0.15 * light})`); fog.addColorStop(1, 'rgba(255,80,20,0)');
        g.globalCompositeOperation = 'lighter'; g.fillStyle = fog; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
      }
      if (sky > 0.5) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (sky - 0.5) * 0.3 + glowUp * 0.22; g.drawImage(lit, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

      // grass at the mouth
      g.lineCap = 'round';
      for (const q of tufts) { const sway = calm ? 0 : bend * (0.9 + 0.2 * Math.sin(now / 60 + q.k)) + Math.sin(now / 900 + q.k) * 0.08, hx = q.x + Math.sin(sway) * q.h * 1.15, hy = q.y - Math.cos(sway) * q.h, close = Math.max(0, 1 - Math.abs(q.x - FX) / 560) * light; g.strokeStyle = mix([22, 20, 24], [214, 132, 58], Math.min(1, close * 0.8 + sky * 0.25)); g.lineWidth = q.w; g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + (hx - q.x) * 0.25, q.y - q.h * 0.6, hx, hy); g.stroke(); }
      // with motion turned down the grass stays still, and an arrow says where the wind comes from
      if (calm && w) { const ax = FX - dir * 360; g.fillStyle = '#f0e3c8'; g.beginPath(); g.moveTo(ax + dir * 70, 560); g.lineTo(ax, 515); g.lineTo(ax, 542); g.lineTo(ax - dir * 80, 542); g.lineTo(ax - dir * 80, 578); g.lineTo(ax, 578); g.lineTo(ax, 605); g.closePath(); g.fill(); }

      // the hearth: stones behind, wood, fire, stones in front
      const stones = (front: boolean) => { for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, y = FY + 26 + Math.sin(a) * 24, x = FX + Math.cos(a) * 112; if ((Math.sin(a) > 0) !== front) continue; const q = 20 + ((i * 7) % 9); g.fillStyle = mix([26, 20, 18], [120, 66, 38], Math.min(1, light * (front ? 0.45 : 0.95))); g.strokeStyle = '#0a0605'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, q, q * 0.72, i, 0, 7); g.fill(); g.stroke(); g.strokeStyle = `rgba(255,170,90,${0.55 * light})`; g.beginPath(); g.arc(x - (x - FX) * 0.05, y - 3, q * 0.6, 3.6, 5.6); g.stroke(); } };
      stones(false);
      const bed = g.createRadialGradient(FX, FY + 20, 4, FX, FY + 20, 86), e0 = n.end === 'out' ? Math.max(0, 0.35 - (now - ended) / 3000) : 0.3 + 0.7 * power; bed.addColorStop(0, `rgba(255,120,30,${e0})`); bed.addColorStop(1, 'rgba(90,16,4,0)'); g.fillStyle = bed; g.beginPath(); g.ellipse(FX, FY + 20, 92, 26, 0, 0, 7); g.fill();
      for (const [x, y, a] of [[-44, 12, 0.28], [44, 12, -0.28], [0, 4, 0.02]]) { g.save(); g.translate(FX + x, FY + y); g.rotate(a); g.fillStyle = '#1d0f08'; g.strokeStyle = `rgba(255,110,30,${0.25 + 0.55 * power})`; g.lineWidth = 2; g.beginPath(); g.roundRect(-58, -9, 116, 18, 8); g.fill(); g.stroke(); g.restore(); }

      // fire: soft lights that rise, cool and go out
      const want = calm ? 2 : power > 0.02 ? 1 + Math.round(power * 3) : 0;
      if (flames.length < 170) for (let i = 0; i < want; i++) { const r = (rnd() + rnd() - 1) * 52 * (0.45 + 0.55 * power), all = (0.42 + rnd() * 0.5) * (0.5 + 0.6 * power); flames.push({ x: FX + r, y: FY + 8 - Math.abs(r) * 0.1, vx: -r * 0.9, vy: -(150 + rnd() * 190) * (0.5 + 0.62 * power), life: all, all, size: (34 + rnd() * 34) * (0.45 + 0.6 * power) }); }
      const push = held ? 0 : blow * dir * 950; g.globalCompositeOperation = 'lighter';
      for (let i = flames.length - 1; i >= 0; i--) { const f = flames[i]; f.life -= dt; if (f.life <= 0) { flames.splice(i, 1); continue; } f.vx += (push + Math.sin(now / 130 + f.y / 34) * 130) * dt; f.x += f.vx * dt; f.y += f.vy * dt; const k = f.life / f.all, z = f.size * (0.35 + 0.75 * k); g.globalAlpha = Math.min(1, k * 1.5) * (k > 0.66 ? 0.2 : 0.34); g.drawImage(k > 0.66 ? hot : k > 0.3 ? warm : red, f.x - z, f.y - z * 1.35, z * 2, z * 2.7); }
      if (!calm && power > 0.1 && rnd() < dt * 9 * power) embers.push({ x: FX + (rnd() - 0.5) * 70, y: FY - 40, vx: (rnd() - 0.5) * 50, vy: -90 - rnd() * 150, life: 0.8 + rnd() * 1.1 });
      g.fillStyle = '#ffb45a'; for (let i = embers.length - 1; i >= 0; i--) { const q = embers[i]; q.life -= dt; if (q.life <= 0) { embers.splice(i, 1); continue; } q.vx += push * 0.6 * dt + Math.sin(now / 200 + i) * 3; q.x += q.vx * dt; q.y += q.vy * dt; g.globalAlpha = Math.min(1, q.life * 1.6); g.beginPath(); g.arc(q.x, q.y, 1.9, 0, 7); g.fill(); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      stones(true);

      // logs in the air
      for (let i = thrown.current.length - 1; i >= 0; i--) {
        const q = thrown.current[i], k = (now - q.at) / 320;
        if (k >= 1) { thrown.current.splice(i, 1); for (let j = 0; j < 14; j++) {
            if (q.wet) puffs.push({ x: FX + (rnd() - 0.5) * 60, y: FY - 20, vx: (rnd() - 0.5) * 50, vy: -90 - rnd() * 90, life: 1.1, all: 1.1, size: 40 + rnd() * 34 });
            else embers.push({ x: FX + (rnd() - 0.5) * 80, y: FY - 10, vx: (rnd() - 0.5) * 320, vy: -150 - rnd() * 240, life: 0.5 + rnd() * 0.5 });
          } continue; }
        const x = FX + (q.from - 0.5) * 860 * (1 - k), y = 850 + (FY - 850) * k - Math.sin(k * Math.PI) * 190; g.save(); g.translate(x, y); g.rotate(k * 5); g.fillStyle = q.wet ? '#3c4b4a' : '#7a4e2c'; g.strokeStyle = '#1a0e07'; g.lineWidth = 2; g.beginPath(); g.roundRect(-46, -11, 92, 22, 9); g.fill(); g.stroke(); g.restore();
      }
      if (n.end === 'out' && now - ended < 1600 && rnd() < dt * 40) puffs.push({ x: FX + (rnd() - 0.5) * 24, y: FY, vx: (rnd() - 0.5) * 20, vy: -110 - rnd() * 60, life: 1.7, all: 1.7, size: 34 + rnd() * 34 });
      for (let i = puffs.length - 1; i >= 0; i--) { const q = puffs[i]; q.life -= dt; if (q.life <= 0) { puffs.splice(i, 1); continue; } q.x += (q.vx + Math.sin(now / 300 + q.y / 50) * 26) * dt; q.y += q.vy * dt; const k = 1 - q.life / q.all, z = q.size * (0.6 + k * 1.7); g.globalAlpha = 0.24 * Math.sin(Math.min(1, k * 1.1) * Math.PI); g.drawImage(smoke, q.x - z, q.y - z, z * 2, z * 2); }
      g.globalAlpha = 1;

      for (const k of ['left', 'right'] as const) if (up[k] > 0.02) drawHand(g, k, up[k], Math.min(1, light), false);
      // the first gust shows its own answer, once
      if (w && w.i === 0 && !hand.current) drawHand(g, w.side, w.at < 0 ? ease(Math.min(1, (1 + w.at) * 2)) : 1 - w.at, Math.min(1, light), true);
      if (!told && !acted.current && now - born > DEMO_AFTER) { told = true; setShow(true); }
      if (!n.end && now > crack) { crack = now + 260 + rnd() * 900; play('crackle', { vol: 0.1 + 0.2 * power, rate: 0.8 + rnd() * 0.5 }); }
    };
    born = performance.now(); raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); window.clearTimeout(first); ro.disconnect(); if (night.current === n) night.current = null;
      cv.removeEventListener('pointerdown', pd); cv.removeEventListener('pointermove', pm); cv.removeEventListener('pointerup', pu); cv.removeEventListener('pointercancel', pu); window.removeEventListener('blur', pu);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
    };
  }, [turn, calm, onEnd, put]);

  const dryOne = logs.findIndex(l => !l.used);
  return (
    <GameFrame name="Keep the fire" best={best} onClose={onClose}>
      <div className={s.cave}><canvas ref={view} role="img" aria-label="A fire at the mouth of a cave, at night" /></div>
      <div className={s.pile} data-over={end ? '' : undefined}>
        {logs.map((l, k) => (
          <button key={`${turn}:${k}`} type="button" className={s.log} aria-label={l.wet ? 'A wet log' : 'A dry log'} disabled={l.used || !!end} data-used={l.used ? '' : undefined} data-show={show && k === dryOne ? '' : undefined} onClick={() => put(k)}><Log wet={l.wet} k={k} /></button>
        ))}
      </div>
      {got !== null && <Round n={got} label={got ? `Morning. ${got} of 3 stars.` : 'The fire went out.'} onAgain={again} />}
    </GameFrame>
  );
}
