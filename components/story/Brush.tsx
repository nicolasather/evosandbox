'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { play, unlockAudio } from '@/lib/craft/audio';
import { svg, type GlyphNode } from '@/lib/glyphs';
import { prefersReducedMotion } from '@/lib/perf';
import { BRUSH, brush, CELL, COLS, newDirt, PATCH, pickThree, SECONDS, shown, stars, type Dirt } from '@/lib/story/games/brush';
import { GameFrame, Round } from './GameFrame';
import s from './games.module.css';

/* BRUSH. The patch is four layers: the pit with the thing in it, the hard earth, the loose earth on top, and the crumbs in the air.
   The two layers of earth are drawn once and rubbed out cell by cell, so a frame is four pictures and a few dots. */

export interface BrushItem extends GlyphNode { n: string }
interface Loaded { id: string; cat: string; node: BrushItem; img: HTMLImageElement; shape: Uint8Array }
interface Crumb { x: number; y: number; vx: number; vy: number; r: number; life: number; c: string }
type Phase = 'play' | 'right' | 'wrong';

const K = 2;                                   // canvas pixels per patch pixel
const THING = 300, TX = (PATCH.w - THING) / 2, TY = (PATCH.h - THING) / 2;
const DEMO_AFTER = 4000, DEMO_MS = 2200;

const paint = (node: GlyphNode, colour: string, width: number): string => {
  const mark = svg(node, { sw: width }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" ').replaceAll('currentColor', colour);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(mark)}`;
};
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function load(node: BrushItem): Promise<Loaded | null> {
  return new Promise(done => {
    const img = new Image();
    img.onerror = () => done(null);
    img.onload = () => {
      const c = canvas(24, 24), g = c.getContext('2d', { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data;
      done({ id: node.id, cat: node.cat, node, img, shape: Uint8Array.from({ length: 576 }, (_, i) => (d[i * 4 + 3] > 50 ? 1 : 0)) });
    };
    img.src = paint(node, '#f6e7c6', 2.2);
  });
}

/** Blotches where the earth is hard: a few soft-edged islands, never all over. */
function hardPlaces(rnd: () => number) {
  const spots = Array.from({ length: 7 }, () => ({ x: rnd() * PATCH.w, y: rnd() * PATCH.h, r: 42 + rnd() * 52, k: rnd() * 6 }));
  return (x: number, y: number) => spots.some(o => { const a = Math.atan2(y - o.y, x - o.x); return Math.hypot(x - o.x, y - o.y) < o.r * (1 + 0.16 * Math.sin(a * 3 + o.k) + 0.09 * Math.sin(a * 7 + o.k * 2)); });
}

/** A layer of earth in pencil: a wash, then thousands of short strokes that follow the ground, then pebbles. */
function earth(rnd: () => number, hard: boolean, where: (x: number, y: number) => boolean): HTMLCanvasElement {
  const c = canvas(PATCH.w * K, PATCH.h * K), g = c.getContext('2d')!;
  g.scale(K, K);
  if (hard) { g.fillStyle = '#372a1f'; for (let y = 0; y < PATCH.h; y += CELL) for (let x = 0; x < PATCH.w; x += CELL) if (where(x + CELL / 2, y + CELL / 2)) { g.beginPath(); g.arc(x + CELL / 2, y + CELL / 2, CELL * 0.95, 0, 7); g.fill(); } }
  else {
    const w = g.createLinearGradient(0, 0, PATCH.w, PATCH.h); w.addColorStop(0, '#77593a'); w.addColorStop(0.5, '#694d32'); w.addColorStop(1, '#58402a');
    g.fillStyle = w; g.fillRect(0, 0, PATCH.w, PATCH.h);
  }
  const inks = hard ? ['#1d150f', '#5b4634', '#241a13', '#6d5641'] : ['#3f2c1b', '#8f6f4b', '#4a3521', '#a98660', '#553d27'];
  g.lineCap = 'round';
  const n = hard ? 5200 : 6400;
  for (let i = 0; i < n; i++) {
    const x = rnd() * PATCH.w, y = rnd() * PATCH.h; if (hard && !where(x, y)) continue;
    const lie = hard ? (i % 2 ? 0.85 : -0.75) : Math.sin(x / 90) * 0.35 + Math.cos(y / 70) * 0.3, L = (hard ? 5 : 7) + rnd() * 10;
    g.globalAlpha = 0.2 + rnd() * 0.4; g.strokeStyle = inks[Math.floor(rnd() * inks.length)]; g.lineWidth = 0.5 + rnd() * 1.1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(lie) * L, y + Math.sin(lie) * L); g.stroke();
  }
  for (let i = 0; i < (hard ? 60 : 46); i++) {
    const x = rnd() * PATCH.w, y = rnd() * PATCH.h, r = 1.6 + rnd() * rnd() * 8; if (hard && !where(x, y)) continue;
    g.globalAlpha = 1; g.fillStyle = hard ? '#4c3b2d' : '#8d7151'; g.strokeStyle = hard ? '#16100b' : '#38281a'; g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, r, r * 0.72, rnd() * 3, 0, 7); g.fill(); g.stroke();
    g.globalAlpha = 0.5; g.strokeStyle = '#c9a77c'; g.beginPath(); g.arc(x - r * 0.1, y - r * 0.1, r * 0.6, 3.5, 5.2); g.stroke();
  }
  g.globalAlpha = 1;
  return c;
}

/** The pit: cool, dark, lit from above, with the strokes of the trowel. */
function pit(rnd: () => number): HTMLCanvasElement {
  const c = canvas(PATCH.w * K, PATCH.h * K), g = c.getContext('2d')!;
  g.scale(K, K);
  const w = g.createRadialGradient(PATCH.w / 2, PATCH.h * 0.42, 20, PATCH.w / 2, PATCH.h / 2, 340); w.addColorStop(0, '#2c231b'); w.addColorStop(1, '#100c09');
  g.fillStyle = w; g.fillRect(0, 0, PATCH.w, PATCH.h);
  for (let i = 0; i < 1500; i++) { g.globalAlpha = 0.05 + rnd() * 0.16; g.strokeStyle = i % 3 ? '#000' : '#6f5a43'; g.lineWidth = 0.8; const x = rnd() * PATCH.w, y = rnd() * PATCH.h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + rnd() * 16, y - 2 + rnd() * 4); g.stroke(); }
  g.globalAlpha = 1;
  return c;
}

/** The rubber: a soft, slightly ragged dot. */
function rubber(): HTMLCanvasElement {
  const r = CELL * 1.15 * K, c = canvas(r * 2, r * 2), g = c.getContext('2d')!, w = g.createRadialGradient(r, r, r * 0.45, r, r, r);
  w.addColorStop(0, '#000'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = w; g.fillRect(0, 0, r * 2, r * 2);
  return c;
}

function drawBrush(g: CanvasRenderingContext2D, x: number, y: number, lean: number, alpha: number) {
  g.save(); g.translate(x, y); g.rotate(0.5 + lean); g.globalAlpha = alpha;
  g.fillStyle = '#d9b173'; g.strokeStyle = '#3a2614'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(-BRUSH / 2, 5); for (let i = 0; i <= 8; i++) g.lineTo(-BRUSH / 2 + (BRUSH * i) / 8, i % 2 ? 9 : 4); g.lineTo(13, -22); g.lineTo(-13, -22); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(i * 3.4, -21); g.lineTo(i * 6, 3); } g.globalAlpha = alpha * 0.45; g.stroke(); g.globalAlpha = alpha;
  g.fillStyle = '#9a8f7e'; g.fillRect(-14.5, -33, 29, 12); g.strokeRect(-14.5, -33, 29, 12);
  g.fillStyle = '#7b4a26'; g.beginPath(); g.moveTo(-9, -33); g.quadraticCurveTo(-6, -62, -7.5, -104); g.quadraticCurveTo(0, -113, 7.5, -104); g.quadraticCurveTo(6, -62, 9, -33); g.closePath(); g.fill(); g.stroke();
  g.restore();
}

export function BrushGame({ items, best, onEnd, onClose }: { items: readonly BrushItem[]; best: number; onEnd: (stars: number) => void; onClose: () => void }) {
  const view = useRef<HTMLCanvasElement>(null);
  const [pool, setPool] = useState<Loaded[] | null>(null);
  const [round, setRound] = useState<{ thing: Loaded; choices: Loaded[]; key: number } | null>(null);
  const [phase, setPhase] = useState<Phase>('play');
  const [picked, setPicked] = useState<string | null>(null);
  const [got, setGot] = useState<number | null>(null);
  const calm = useMemo(() => prefersReducedMotion(), []);
  const live = useRef<{ dirt: Dirt | null; phase: Phase; endAt: number; up: boolean }>({ dirt: null, phase: 'play', endAt: 0, up: false });

  useEffect(() => {
    let on = true;
    void Promise.all(items.map(load)).then(l => { if (on) setPool(l.filter((x): x is Loaded => !!x)); });
    return () => { on = false; };
  }, [items]);

  const deal = useCallback((from: Loaded[], last?: string) => {
    const p = pickThree(from, Math.random, last); if (!p) return;
    setPhase('play'); setPicked(null); setGot(null);
    setRound(r => ({ ...p, key: (r?.key ?? 0) + 1 }));
  }, []);
  useEffect(() => {
    if (!pool || round) return;
    const t = window.setTimeout(() => deal(pool), 0);
    return () => window.clearTimeout(t);
  }, [pool, round, deal]);

  const choose = useCallback((c: Loaded) => {
    const v = live.current; if (!round || v.phase !== 'play' || !v.dirt) return;
    const right = c.id === round.thing.id, n = stars(right, shown(v.dirt), v.up);
    v.phase = right ? 'right' : 'wrong'; v.endAt = performance.now();
    setPicked(c.id); setPhase(v.phase);
    unlockAudio(); play(right ? 'pop' : 'thud', { vol: 0.7 });
    window.setTimeout(() => { setGot(n); if (n) play('chime', { vol: 0.5 }); onEnd(n); }, right && !calm ? 1200 : 700);
  }, [round, calm, onEnd]);

  // one round on the canvas
  useEffect(() => {
    const cv = view.current; if (!cv || !round) return;
    const g = cv.getContext('2d')!, rnd = Math.random;
    cv.width = PATCH.w * K; cv.height = PATCH.h * K;
    const mask = canvas(PATCH.w, PATCH.h), mg = mask.getContext('2d', { willReadFrequently: true })!;
    mg.drawImage(round.thing.img, TX, TY, THING, THING);
    const ink = mg.getImageData(0, 0, PATCH.w, PATCH.h).data;
    const hardAt = hardPlaces(rnd);
    const dirt = newDirt(hardAt, (x, y) => { for (let b = -3; b <= 3; b += 2) for (let a = -3; a <= 3; a += 2) if (ink[((Math.floor(y + b) * PATCH.w) + Math.floor(x + a)) * 4 + 3] > 60) return true; return false; });
    const ground = pit(rnd), crust = earth(rnd, true, hardAt), soil = earth(rnd, false, () => true), dab = rubber(), top = canvas(PATCH.w * K, PATCH.h * K), tg = top.getContext('2d')!;
    const cg = crust.getContext('2d')!, sg = soil.getContext('2d')!;
    for (const x of [cg, sg]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; }
    const v = live.current; v.dirt = dirt; v.phase = 'play'; v.endAt = 0; v.up = false;
    const crumbs: Crumb[] = [], born = performance.now();
    let hand = { x: PATCH.w / 2, y: PATCH.h / 2, in: false }, down = false, last: { x: number; y: number } | null = null, lean = 0, acted = false, demoAt = 0, swept = false, rustle = 0, stale = true, raf = 0, before = born;

    const rub = (i: number, left: number) => {
      const x = ((i % COLS) + 0.5) * CELL * K, y = (Math.floor(i / COLS) + 0.5) * CELL * K, k = dab.width / 2;
      const layer = dirt.hard[i] && left === 0 ? cg : sg;
      const q = k * (0.95 + rnd() * 0.5), jx = (rnd() - 0.5) * CELL * K * 0.7, jy = (rnd() - 0.5) * CELL * K * 0.7; layer.drawImage(dab, x + jx - q, y + jy - q, q * 2, q * 2); stale = true;
      if (!calm && rnd() < 0.3 && crumbs.length < 260) crumbs.push({ x: x / K, y: y / K, vx: (rnd() - 0.5) * 150 + lean * 260, vy: -40 - rnd() * 130, r: 0.8 + rnd() * 2.4, life: 0.5 + rnd() * 0.5, c: layer === cg ? '#5b4634' : '#a98660' });
    };
    const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * PATCH.w, y: ((e.clientY - r.top) / r.height) * PATCH.h }; };
    const go = (to: { x: number; y: number }, now: number) => {
      if (v.phase !== 'play') return;
      const from = last ?? to; acted = true;
      lean = lean * 0.7 + Math.max(-0.5, Math.min(0.5, (to.x - from.x) / 40)) * 0.3;
      brush(dirt, from.x, from.y, to.x, to.y, now, rub); last = to;
      if (now > rustle && Math.hypot(to.x - from.x, to.y - from.y) > 3) { rustle = now + 110; play('rustle', { vol: 0.16, rate: 0.9 + rnd() * 0.5 }); }
    };
    const pd = (e: PointerEvent) => { if (e.button) return; unlockAudio(); down = true; cv.setPointerCapture?.(e.pointerId); const p = at(e); hand = { ...p, in: true }; last = p; go(p, performance.now()); };
    const pm = (e: PointerEvent) => { const p = at(e); hand = { ...p, in: true }; if (down) go(p, performance.now()); };
    const pu = () => { down = false; last = null; };
    const out = (e: PointerEvent) => { if (!down) hand = { ...hand, in: false }; if (e.pointerType === 'touch') hand = { ...hand, in: false }; };
    const key = (e: KeyboardEvent) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, [number, number]>)[e.key]; if (!d || v.phase !== 'play') return;
      e.preventDefault(); last = { x: hand.x, y: hand.y };
      hand = { x: Math.max(0, Math.min(PATCH.w, hand.x + d[0] * 22)), y: Math.max(0, Math.min(PATCH.h, hand.y + d[1] * 22)), in: true };
      go(hand, performance.now() + (e.repeat ? 0 : 1)); last = null;
    };
    cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); cv.addEventListener('pointerleave', out);
    window.addEventListener('keydown', key);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - before) / 1000); before = now;
      const t = (now - born) / 1000, over = v.phase !== 'play', since = over ? (now - v.endAt) / 1000 : 0;
      if (!over && !v.up && t > SECONDS) v.up = true;
      const fall = over ? Math.min(1, since / 0.35) : v.up ? Math.min(1, (t - SECONDS) / 1.4) : 0;
      if (over && !swept) {
        swept = true;
        if (!calm) for (let i = 0; i < 150; i++) { const a = rnd() * 6.3, p = 120 + rnd() * 420; crumbs.push({ x: PATCH.w / 2 + Math.cos(a) * rnd() * 230, y: PATCH.h / 2 + Math.sin(a) * rnd() * 160, vx: Math.cos(a) * p, vy: Math.sin(a) * p - 150, r: 1 + rnd() * 3.4, life: 0.5 + rnd() * 0.6, c: i % 3 ? '#a98660' : '#5b4634' }); }
      }
      const share = shown(dirt), seen = Math.max(share, fall);
      g.setTransform(K, 0, 0, K, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(ground, 0, 0, PATCH.w, PATCH.h);
      // the more of it is seen, the more light it gives back
      const glow = g.createRadialGradient(PATCH.w / 2, PATCH.h / 2, 10, PATCH.w / 2, PATCH.h / 2, 220);
      glow.addColorStop(0, `rgba(240,183,102,${0.06 + seen * (v.phase === 'right' ? 0.4 : 0.2)})`); glow.addColorStop(1, 'rgba(240,183,102,0)');
      g.fillStyle = glow; g.fillRect(0, 0, PATCH.w, PATCH.h);
      const jump = v.phase === 'right' && !calm ? Math.min(1, since / 1.2) : 0;
      if (jump < 1 && jump > 0) {
        const up = Math.sin(Math.min(1, jump * 1.15) * Math.PI) * 46, size = THING * (1 + 0.16 * Math.sin(jump * Math.PI)), turn = Math.cos(jump * Math.PI * 2);
        g.save(); g.translate(PATCH.w / 2, PATCH.h / 2 - up); g.scale(Math.abs(turn) < 0.04 ? 0.04 : turn, 1); g.drawImage(round.thing.img, -size / 2, -size / 2, size, size); g.restore();
      } else { g.globalAlpha = v.phase === 'wrong' ? 0.55 : 0.62 + 0.38 * seen; g.drawImage(round.thing.img, TX, TY, THING, THING); g.globalAlpha = 1; }
      if (fall < 1) {
        // the two layers and the shadow they throw into the pit, put together only when something was brushed away
        if (stale) { stale = false; tg.clearRect(0, 0, top.width, top.height); tg.shadowColor = 'rgba(0,0,0,.75)'; tg.shadowBlur = 7 * K; tg.shadowOffsetY = 3 * K; tg.drawImage(crust, 0, 0); tg.drawImage(soil, 0, 0); }
        g.globalAlpha = 1 - fall; g.drawImage(top, 0, 0, PATCH.w, PATCH.h); g.globalAlpha = 1;
      }
      for (let i = crumbs.length - 1; i >= 0; i--) {
        const c = crumbs[i]; c.life -= dt; if (c.life <= 0) { crumbs.splice(i, 1); continue; }
        c.vy += 620 * dt; c.x += c.vx * dt; c.y += c.vy * dt;
        g.globalAlpha = Math.min(1, c.life * 3); g.fillStyle = c.c; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      // the daylight that is left, along the lower edge
      if (!over) { g.fillStyle = 'rgba(240,183,102,.75)'; g.fillRect(0, PATCH.h - 3, PATCH.w * Math.max(0, 1 - t / SECONDS), 3); }
      if (!over && !acted && now - born > DEMO_AFTER && !demoAt) demoAt = now;
      const demo = demoAt && !acted ? (now - demoAt) / DEMO_MS : 2;
      if (demo < 1) { const k = demo * 3, side = Math.floor(k) % 2 ? 1 - (k % 1) : k % 1; drawBrush(g, 150 + side * 260, 130 + demo * 150, side - 0.5, calm ? 0.55 : 0.55 * Math.sin(demo * Math.PI) + 0.1); }
      if (hand.in && !over) drawBrush(g, hand.x, hand.y, lean, 1);
      if (!down) lean *= 0.9;
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', key); cv.removeEventListener('pointerdown', pd); cv.removeEventListener('pointermove', pm); cv.removeEventListener('pointerup', pu); cv.removeEventListener('pointercancel', pu); cv.removeEventListener('pointerleave', out); };
  }, [round, calm]);

  // 1, 2, 3 answer as well
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const c = round?.choices[Number(e.key) - 1]; if (c) choose(c); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [round, choose]);

  const over = phase !== 'play';
  return (
    <GameFrame name="Brush" best={best} onClose={onClose}>
      <div className={s.dig} data-over={over ? '' : undefined}><canvas ref={view} aria-label="A patch of earth with something under it" role="img" /></div>
      <div className={s.picks} data-over={over ? '' : undefined} style={got !== null ? { visibility: 'hidden' } : undefined}>
        {round?.choices.map(c => (
          <button key={`${round.key}:${c.id}`} type="button" className={s.pick} aria-label={c.node.n} disabled={over}
            data-was={over ? (c.id === round.thing.id ? 'right' : c.id === picked ? 'wrong' : undefined) : undefined}
            onClick={() => choose(c)} dangerouslySetInnerHTML={{ __html: svg(c.node) }} />
        ))}
      </div>
      {got !== null && round && pool && <Round n={got} label={got ? `Right: ${round.thing.node.n}. ${got} of 3 stars.` : `It was ${round.thing.node.n}.`} onAgain={() => deal(pool, round.thing.id)} />}
    </GameFrame>
  );
}
